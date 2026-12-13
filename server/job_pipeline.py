"""form 生成ジョブ: text → generate_form → WAV → Supabase Storage/DB."""

from __future__ import annotations

import os
import sys
import traceback
from pathlib import Path
from typing import Any

from wav_render import midi_to_wav

REPO = Path(__file__).resolve().parents[2]
PRTTYPE = REPO / "kenkyuu" / "prttype"
MIDI_ATELIER = Path(__file__).resolve().parents[1]
LOCAL_MIDI = MIDI_ATELIER / "midi"

if str(PRTTYPE) not in sys.path:
    sys.path.insert(0, str(PRTTYPE))


def _supabase():
    from supabase import create_client

    url = os.environ["SUPABASE_URL"]
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    return create_client(url, key)


def _allowed_email() -> str:
    return os.environ.get("ALLOWED_EMAIL", "").strip().lower()


def verify_user(access_token: str) -> dict[str, Any]:
    sb = _supabase()
    user = sb.auth.get_user(access_token)
    if user is None or user.user is None:
        raise PermissionError("invalid token")
    email = (user.user.email or "").strip().lower()
    allowed = _allowed_email()
    if not allowed or email != allowed:
        raise PermissionError("email not allowed")
    return {"id": user.user.id, "email": email}


def create_generation(user_id: str, text: str) -> str:
    sb = _supabase()
    row = (
        sb.table("generations")
        .insert(
            {
                "user_id": user_id,
                "text": text,
                "status": "queued",
            }
        )
        .execute()
    )
    return row.data[0]["id"]


def _update(generation_id: str, **fields: Any) -> None:
    sb = _supabase()
    sb.table("generations").update(fields).eq("id", generation_id).execute()


def run_generation_job(generation_id: str, user_id: str, text: str) -> None:
    LOCAL_MIDI.mkdir(parents=True, exist_ok=True)
    _update(generation_id, status="running")
    try:
        from generate_form import generate_form, _resolve_home_mode
        from sample_structure_params import resolve_structure_params
        from song_form import sample_song_form

        params = resolve_structure_params(
            text=text,
            va_source="condition",
        )
        home_mode = _resolve_home_mode(params.progression, params.mode or None)
        form = sample_song_form(
            home_progression=params.progression,
            home_mode=home_mode,
            va=params.va,
            bpm=params.bpm,
            song_energy=params.energy,
            form_source="fseq",
            music_scores=params.music_scores,
        )
        out_midi = LOCAL_MIDI / f"{generation_id}.mid"
        path = generate_form(
            progression=params.progression,
            key=params.key,
            bpm=params.bpm,
            bars_per_chord=params.bars_per_chord,
            form=form,
            home_mode=home_mode,
            text=text,
            va=params.va,
            output=out_midi,
            music_scores=params.music_scores,
        )
        out_wav = LOCAL_MIDI / f"{generation_id}.wav"
        midi_to_wav(Path(path), out_wav)

        midi_key = f"{user_id}/{generation_id}.mid"
        wav_key = f"{user_id}/{generation_id}.wav"
        sb = _supabase()
        sb.storage.from_("generations").upload(
            midi_key,
            Path(path).read_bytes(),
            {"content-type": "audio/midi", "upsert": "true"},
        )
        sb.storage.from_("generations").upload(
            wav_key,
            out_wav.read_bytes(),
            {"content-type": "audio/wav", "upsert": "true"},
        )
        _update(
            generation_id,
            status="ready",
            wav_path=wav_key,
            midi_path=midi_key,
            bpm=float(params.bpm),
            key=str(params.key),
            progression=str(params.progression),
            template_id=getattr(form, "template_id", None),
            error=None,
        )
    except Exception as exc:  # noqa: BLE001
        traceback.print_exc()
        _update(generation_id, status="failed", error=str(exc)[:500])
