"""Modal デプロイ用。初回は Volume に ckpt / sf2 を載せてから deploy。

  modal volume create midi-atelier-ckpts
  modal deploy modal_app.py
"""

from __future__ import annotations

import os
from pathlib import Path

import modal

APP_NAME = "midi-atelier"
image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("fluidsynth", "fluid-soundfont-gm")
    .pip_install(
        "fastapi[standard]",
        "httpx",
        "supabase",
        "torch",
        "numpy",
        "muspy",
        "pretty_midi",
        "transformers",
        "sentencepiece",
        "python-dotenv",
    )
    .env({"SOUNDFONT": "/usr/share/sounds/sf2/FluidR3_GM.sf2"})
)

app = modal.App(APP_NAME)
ckpts = modal.Volume.from_name("midi-atelier-ckpts", create_if_missing=True)


@app.function(
    image=image,
    gpu="T4",
    timeout=60 * 30,
    secrets=[modal.Secret.from_name("midi-atelier-secrets")],
    volumes={"/ckpts": ckpts},
)
@modal.asgi_app()
def fastapi_app():
    # Modal 上では prttype を Volume か image に同梱する想定。
    # 開発初期はローカル FastAPI（app_local.py）を正とする。
    import sys

    root = Path("/ckpts")
    if (root / "prttype").is_dir():
        sys.path.insert(0, str(root / "prttype"))
    os.environ.setdefault("ALLOWED_EMAIL", os.environ.get("ALLOWED_EMAIL", ""))

    from fastapi import BackgroundTasks, FastAPI, Header, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel, Field

    # job_pipeline はデプロイ時に mount する。当面はスタブ応答。
    web = FastAPI(title="midi-atelier modal")
    web.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    class GenerateBody(BaseModel):
        text: str = Field(min_length=2, max_length=2000)

    @web.get("/health")
    def health():
        return {"ok": True, "runtime": "modal"}

    @web.post("/api/generate")
    def generate(
        body: GenerateBody,
        background_tasks: BackgroundTasks,
        authorization: str | None = Header(default=None),
    ):
        # Volume に server/ と prttype を置いたら job_pipeline を import する。
        try:
            sys.path.insert(0, str(root / "server"))
            from job_pipeline import (  # type: ignore
                create_generation,
                run_generation_job,
                verify_user,
            )
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(
                status_code=503,
                detail=f"Modal worker not fully mounted yet: {exc}",
            ) from exc

        if not authorization or not authorization.lower().startswith("bearer "):
            raise HTTPException(status_code=401, detail="Bearer token required")
        token = authorization.split(" ", 1)[1].strip()
        try:
            user = verify_user(token)
        except PermissionError as err:
            raise HTTPException(status_code=403, detail=str(err)) from err

        generation_id = create_generation(user["id"], body.text.strip())
        run_generation_job.spawn = getattr(run_generation_job, "spawn", None)
        background_tasks.add_task(run_generation_job, generation_id, user["id"], body.text.strip())
        return {"id": generation_id}

    return web
