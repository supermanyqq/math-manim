#!/usr/bin/env python3
"""Speed up all audio files under media/audios by 1.2x using ffmpeg."""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

SPEED = 1.2
DEFAULT_RELATIVE_INPUT = Path("media") / "audios"
SUPPORTED_EXTENSIONS = {".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg"}


def resolve_input_dir() -> Path:
    """Find the media/audios directory by walking up from this file.

    Handles being placed in the project root or inside classes/.
    """
    here = Path(__file__).resolve().parent
    for base in [here, *here.parents]:
        candidate = base / DEFAULT_RELATIVE_INPUT
        if candidate.exists():
            return candidate
    print(
        f"Could not find {DEFAULT_RELATIVE_INPUT} relative to {here}.",
        file=sys.stderr,
    )
    sys.exit(1)


INPUT_DIR = resolve_input_dir()
OUTPUT_DIR = INPUT_DIR / "speedup_1.2x"


def ensure_ffmpeg_available() -> None:
    if shutil.which("ffmpeg") is None:
        print("ffmpeg is not available in PATH. Please install it first.", file=sys.stderr)
        sys.exit(1)


def iter_audio_files(base_dir: Path):
    for path in base_dir.rglob("*"):
        if not path.is_file():
            continue
        if OUTPUT_DIR in path.parents:
            continue  # skip already generated files
        if path.suffix.lower() in SUPPORTED_EXTENSIONS:
            yield path


def speed_up_audio(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(src),
        "-filter:a",
        f"atempo={SPEED}",
        str(dst),
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"Failed to process {src}: {result.stderr}", file=sys.stderr)
        return
    print(f"Wrote {dst}")


def main() -> None:
    ensure_ffmpeg_available()
    if not INPUT_DIR.exists():
        print(f"Input directory does not exist: {INPUT_DIR}", file=sys.stderr)
        sys.exit(1)

    any_processed = False
    for audio_path in iter_audio_files(INPUT_DIR):
        rel = audio_path.relative_to(INPUT_DIR)
        out_name = f"{audio_path.stem}_1.2x{audio_path.suffix}"
        out_path = OUTPUT_DIR / rel.with_name(out_name)
        speed_up_audio(audio_path, out_path)
        any_processed = True

    if not any_processed:
        print("No supported audio files found to process.")


if __name__ == "__main__":
    main()
