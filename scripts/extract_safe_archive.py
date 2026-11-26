"""Safely extract a trusted-by-user dataset archive into a dedicated directory."""
from __future__ import annotations

import argparse
import os
from pathlib import Path
from zipfile import ZipFile


def safe_extract(archive: Path, destination: Path) -> None:
    destination = destination.resolve()
    destination.mkdir(parents=True, exist_ok=True)
    with ZipFile(archive) as zf:
        for member in zf.infolist():
            target = (destination / member.filename).resolve()
            if os.path.commonpath((str(destination), str(target))) != str(destination):
                raise RuntimeError(f"Unsafe archive member path: {member.filename}")
        zf.extractall(destination)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--archive", type=Path, required=True)
    parser.add_argument("--destination", type=Path, required=True)
    args = parser.parse_args()
    safe_extract(args.archive, args.destination)
    print(f"Extracted {args.archive} -> {args.destination}")


if __name__ == "__main__":
    main()
