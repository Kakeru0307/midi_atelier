"""form 生成ジョブ: text → generate_form → WAV → Supabase Storage/DB."""

from __future__ import annotations

import os
import random
import sys
import threading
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

# ローカル聴取: 最大3並列
_GEN_SEM = threading.Semaphore(3)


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


def _normalize_label(label: str) -> str:
    cleaned = label.strip()
    if not cleaned:
        raise ValueError("label required")
    if len(cleaned) > 64:
        raise ValueError("label too long")
    return cleaned


def get_participant_by_label(label: str) -> dict[str, Any] | None:
    cleaned = _normalize_label(label)
    sb = _supabase()
    row = (
        sb.table("participants")
        .select("*")
        .eq("label", cleaned)
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    if not row.data:
        return None
    return row.data[0]


def create_participant(label: str) -> dict[str, Any]:
    cleaned = _normalize_label(label)
    sb = _supabase()
    row = (
        sb.table("participants")
        .insert({"label": cleaned})
        .execute()
    )
    return row.data[0]


def ensure_participant(label: str) -> dict[str, Any]:
    """同じ label なら既存行を返す（新規は insert）。"""
    existing = get_participant_by_label(label)
    if existing is not None:
        return existing
    return create_participant(label)


def get_generation_status(generation_id: str) -> str | None:
    sb = _supabase()
    row = (
        sb.table("generations")
        .select("status")
        .eq("id", generation_id)
        .limit(1)
        .execute()
    )
    if not row.data:
        return None
    return str(row.data[0]["status"])


def get_participant(participant_id: str) -> dict[str, Any] | None:
    sb = _supabase()
    row = (
        sb.table("participants")
        .select("*")
        .eq("id", participant_id)
        .limit(1)
        .execute()
    )
    if not row.data:
        return None
    return row.data[0]


def get_latest_listen_session_id(participant_id: str) -> str | None:
    sb = _supabase()
    row = (
        sb.table("listen_sessions")
        .select("id")
        .eq("participant_id", participant_id)
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    if not row.data:
        return None
    return row.data[0]["id"]


def create_generation(
    *,
    text: str,
    user_id: str | None = None,
    participant_id: str | None = None,
    listen_session_id: str | None = None,
    text_index: int | None = None,
    slot: int | None = None,
) -> str:
    if not user_id and not participant_id:
        raise ValueError("user_id or participant_id required")
    payload: dict[str, Any] = {
        "text": text,
        "status": "queued",
    }
    if user_id:
        payload["user_id"] = user_id
    if participant_id:
        payload["participant_id"] = participant_id
    if listen_session_id:
        payload["listen_session_id"] = listen_session_id
    if text_index is not None:
        payload["text_index"] = text_index
    if slot is not None:
        payload["slot"] = slot
    sb = _supabase()
    row = sb.table("generations").insert(payload).execute()
    return row.data[0]["id"]


def _update(generation_id: str, **fields: Any) -> None:
    sb = _supabase()
    sb.table("generations").update(fields).eq("id", generation_id).execute()


def create_listen_session(participant_id: str, texts: list[str]) -> dict[str, Any]:
    if len(texts) != 6:
        raise ValueError("exactly 6 texts required")
    cleaned = [t.strip() for t in texts]
    if any(len(t) < 2 for t in cleaned):
        raise ValueError("each text must be at least 2 characters")
    if get_participant(participant_id) is None:
        raise ValueError("participant not found")

    sb = _supabase()
    session = (
        sb.table("listen_sessions")
        .insert({"participant_id": participant_id, "texts": cleaned})
        .execute()
    ).data[0]
    session_id = session["id"]

    slots = random.sample(range(6), 3)
    generation_ids: list[str] = []
    for slot, text_index in enumerate(slots):
        gid = create_generation(
            text=cleaned[text_index],
            participant_id=participant_id,
            listen_session_id=session_id,
            text_index=text_index,
            slot=slot,
        )
        generation_ids.append(gid)

    return {
        "session": session,
        "generation_ids": generation_ids,
        "initial_text_indices": slots,
    }


def get_listen_session(session_id: str) -> dict[str, Any] | None:
    sb = _supabase()
    sess = (
        sb.table("listen_sessions")
        .select("*")
        .eq("id", session_id)
        .limit(1)
        .execute()
    )
    if not sess.data:
        return None
    session = sess.data[0]
    gens = (
        sb.table("generations")
        .select(
            "id, text, status, error, wav_path, midi_path, bpm, key, "
            "text_index, slot, created_at, updated_at"
        )
        .eq("listen_session_id", session_id)
        .order("created_at")
        .execute()
    ).data

    # slot 0..2 の最新行（差し替え後は新しい方が正）
    by_slot: dict[int, dict[str, Any]] = {}
    for g in gens:
        slot = g.get("slot")
        if slot is None:
            continue
        prev = by_slot.get(slot)
        if prev is None or g["created_at"] >= prev["created_at"]:
            by_slot[slot] = g

    slots_out = [by_slot[i] for i in range(3) if i in by_slot]
    return {"session": session, "slots": slots_out, "all_generations": gens}


def _used_text_indices(session_id: str) -> set[int]:
    sb = _supabase()
    rows = (
        sb.table("generations")
        .select("text_index")
        .eq("listen_session_id", session_id)
        .execute()
    ).data
    return {int(r["text_index"]) for r in rows if r.get("text_index") is not None}


def _start_job_thread(
    generation_id: str,
    owner_id: str,
    text: str,
    *,
    listen_session_id: str | None = None,
    slot: int | None = None,
) -> None:
    threading.Thread(
        target=run_generation_job,
        args=(generation_id, owner_id, text),
        kwargs={
            "listen_session_id": listen_session_id,
            "slot": slot,
        },
        daemon=True,
    ).start()


def _schedule_replacement(
    *,
    listen_session_id: str,
    participant_id: str,
    slot: int,
    texts: list[str],
) -> str | None:
    used = _used_text_indices(listen_session_id)
    remaining = [i for i in range(6) if i not in used]
    if not remaining:
        return None
    text_index = random.choice(remaining)
    gid = create_generation(
        text=texts[text_index],
        participant_id=participant_id,
        listen_session_id=listen_session_id,
        text_index=text_index,
        slot=slot,
    )
    _start_job_thread(
        gid,
        participant_id,
        texts[text_index],
        listen_session_id=listen_session_id,
        slot=slot,
    )
    return gid


def run_generation_job(
    generation_id: str,
    owner_id: str,
    text: str,
    *,
    listen_session_id: str | None = None,
    slot: int | None = None,
) -> None:
    """owner_id は storage パス用（user_id または participant_id）。"""
    LOCAL_MIDI.mkdir(parents=True, exist_ok=True)
    with _GEN_SEM:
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

            midi_key = f"{owner_id}/{generation_id}.mid"
            wav_key = f"{owner_id}/{generation_id}.wav"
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
            if listen_session_id is not None and slot is not None:
                sb = _supabase()
                sess = (
                    sb.table("listen_sessions")
                    .select("texts, participant_id")
                    .eq("id", listen_session_id)
                    .limit(1)
                    .execute()
                )
                if sess.data:
                    row = sess.data[0]
                    _schedule_replacement(
                        listen_session_id=listen_session_id,
                        participant_id=row["participant_id"],
                        slot=slot,
                        texts=list(row["texts"]),
                    )
