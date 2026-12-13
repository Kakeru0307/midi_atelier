"""ローカル開発用 FastAPI（Modal と同契約）。"""

from __future__ import annotations

import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import BackgroundTasks, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from job_pipeline import create_generation, run_generation_job, verify_user

load_dotenv()


class GenerateBody(BaseModel):
    text: str = Field(min_length=2, max_length=2000)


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


@app.post("/api/generate")
def generate(
    body: GenerateBody,
    background_tasks: BackgroundTasks,
    authorization: str | None = Header(default=None),
):
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Bearer token required")
    token = authorization.split(" ", 1)[1].strip()
    try:
        user = verify_user(token)
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc

    text = body.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="text required")

    try:
        generation_id = create_generation(user["id"], text)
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
