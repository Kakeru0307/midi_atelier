"""MIDI → WAV via fluidsynth (reuses testMad soundfont discovery)."""

from __future__ import annotations

import os
import shutil
import subprocess
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
TESTMAD = REPO / "testMad"
SF_DIR = TESTMAD / "assets" / "soundfonts"
PRTtype_SF = REPO / "kenkyuu" / "prttype" / "assets" / "soundfonts"

DEFAULT_SF2_CANDIDATES = (
    Path(os.environ["SOUNDFONT"]) if os.environ.get("SOUNDFONT") else None,
    SF_DIR / "SGM-v2.01-NicePianosGuitarsBass-V1.2.sf2",
    SF_DIR / "default.sf2",
    PRTtype_SF / "SGM-v2.01-NicePianosGuitarsBass-V1.2.sf2",
    PRTtype_SF / "default.sf2",
    Path.home() / "soundfonts" / "default.sf2",
)


def find_fluidsynth() -> str:
    exe = shutil.which("fluidsynth")
    if exe:
        return exe
    local = (
        REPO
        / "data_local"
        / "tools"
        / "fluidsynth"
        / "fluidsynth-v2.6.3-win10-x64-cpp11"
        / "bin"
        / "fluidsynth.EXE"
    )
    if local.is_file():
        return str(local)
    raise FileNotFoundError("fluidsynth が見つかりません")


def resolve_soundfont() -> Path:
    for p in DEFAULT_SF2_CANDIDATES:
        if p is not None and p.is_file():
            return p
    raise FileNotFoundError("SoundFont (.sf2) がありません。SOUNDFONT を設定してください。")


def midi_to_wav(midi_path: Path, wav_path: Path) -> Path:
    """FluidSynth 2.x: options (-F/-r) を soundfont/midi より前に置く。"""
    midi_path = Path(midi_path).resolve()
    wav_path = Path(wav_path).resolve()
    wav_path.parent.mkdir(parents=True, exist_ok=True)
    if not midi_path.is_file():
        raise FileNotFoundError(f"MIDI がありません: {midi_path}")

    fs = find_fluidsynth()
    sf = resolve_soundfont().resolve()
    # testMad/scripts/midi_to_wav.py と同じ順
    cmd = [
        fs,
        "-ni",
        "-F",
        str(wav_path),
        "-r",
        "44100",
        str(sf),
        str(midi_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        detail = (proc.stderr or proc.stdout or "").strip()
        raise RuntimeError(
            f"fluidsynth failed ({proc.returncode}): {detail[-800:] or 'no output'}"
        )
    if not wav_path.is_file():
        raise RuntimeError(f"WAV が書けませんでした: {wav_path}")
    return wav_path
