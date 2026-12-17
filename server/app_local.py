"""ローカル開発用 FastAPI（Modal と同契約 + 聴取参加者 API）。"""

from __future__ import annotations

import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import BackgroundTasks, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from job_pipeline import (
    LOCAL_MIDI,
    create_generation,
    create_listen_session,
    ensure_participant,
    get_generation_status,
    get_latest_listen_session_id,
    get_listen_session,
    get_participant,
    run_generation_job,
    verify_user,
)

load_dotenv()


class GenerateBody(BaseModel):
    text: str = Field(min_length=2, max_length=2000)


class ParticipantBody(BaseModel):
    label: str = Field(min_length=1, max_length=64)


class ListenSessionBody(BaseModel):
    participant_id: str
    texts: list[str] = Field(min_length=6, max_length=6)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    yield


app = FastAPI(title="midi-atelier local", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"ok": True}


def _enqueue_listen_job(
    background_tasks: BackgroundTasks,
    generation_id: str,
    participant_id: str,
    text: str,
    listen_session_id: str,
    slot: int,
) -> None:
    background_tasks.add_task(
        run_generation_job,
        generation_id,
        participant_id,
        text,
        listen_session_id=listen_session_id,
        slot=slot,
    )


@app.post("/api/participants")
def participants_create(body: ParticipantBody):
    try:
        row = ensure_participant(body.label)
        active_session_id = get_latest_listen_session_id(row["id"])
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"participant create failed: {exc}") from exc
    return {
        "id": row["id"],
        "label": row["label"],
        "active_session_id": active_session_id,
    }


@app.post("/api/listen-sessions")
def listen_sessions_create(body: ListenSessionBody, background_tasks: BackgroundTasks):
    if get_participant(body.participant_id) is None:
        raise HTTPException(status_code=404, detail="participant not found")
    try:
        started = create_listen_session(body.participant_id, body.texts)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"session create failed: {exc}") from exc

    session = started["session"]
    session_id = session["id"]
    detail = get_listen_session(session_id)
    if detail is None:
        raise HTTPException(status_code=500, detail="session missing after create")

    for g in detail["slots"]:
        _enqueue_listen_job(
            background_tasks,
            g["id"],
            body.participant_id,
            g["text"],
            session_id,
            int(g["slot"]),
        )

    return {
        "id": session_id,
        "participant_id": body.participant_id,
        "texts": session["texts"],
        "slots": detail["slots"],
    }


@app.get("/api/listen-sessions/{session_id}")
def listen_sessions_get(session_id: str):
    detail = get_listen_session(session_id)
    if detail is None:
        raise HTTPException(status_code=404, detail="session not found")
    return {
        "id": session_id,
        "participant_id": detail["session"]["participant_id"],
        "texts": detail["session"]["texts"],
        "slots": detail["slots"],
    }


@app.get("/api/generations/{generation_id}/status")
def generation_status(generation_id: str):
    status = get_generation_status(generation_id)
    if status is None:
        raise HTTPException(status_code=404, detail="not found")
    return {"id": generation_id, "status": status}


@app.get("/api/generations/{generation_id}/wav")
def generation_wav(generation_id: str):
    path = Path(LOCAL_MIDI) / f"{generation_id}.wav"
    if not path.is_file():
        raise HTTPException(status_code=404, detail="wav not ready")
    return FileResponse(
        path,
        media_type="audio/wav",
        filename=f"{generation_id}.wav",
        content_disposition_type="inline",
    )


@app.post("/api/generate")
def generate(
    body: GenerateBody,
    background_tasks: BackgroundTasks,
    authorization: str | None = Header(default=None),
    x_participant_id: str | None = Header(default=None, alias="X-Participant-Id"),
    x_guest: str | None = Header(default=None, alias="X-Guest"),
):
    text = body.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="text required")

    # ホームのゲスト生成: 履歴に出さない（user_id なし）
    if x_guest == "1":
        try:
            guest = ensure_participant("__guest__")
            generation_id = create_generation(
                text=text,
                participant_id=guest["id"],
            )
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=500, detail=f"db insert failed: {exc}") from exc
        background_tasks.add_task(
            run_generation_job,
            generation_id,
            guest["id"],
            text,
        )
        return {"id": generation_id}

    # 参加者: Google Bearer なしで X-Participant-Id
    if x_participant_id:
        if get_participant(x_participant_id) is None:
            raise HTTPException(status_code=404, detail="participant not found")
        try:
            generation_id = create_generation(
                text=text,
                participant_id=x_participant_id,
            )
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=500, detail=f"db insert failed: {exc}") from exc
        background_tasks.add_task(
            run_generation_job,
            generation_id,
            x_participant_id,
            text,
        )
        return {"id": generation_id}

    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Bearer token or X-Participant-Id required")
    token = authorization.split(" ", 1)[1].strip()
    try:
        user = verify_user(token)
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc

    try:
        generation_id = create_generation(text=text, user_id=user["id"])
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"db insert failed: {exc}") from exc

    background_tasks.add_task(run_generation_job, generation_id, user["id"], text)
    return {"id": generation_id}


def main() -> None:
    import uvicorn

    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run("app_local:app", host=host, port=port, reload=False)


if __name__ == "__main__":
    main()
