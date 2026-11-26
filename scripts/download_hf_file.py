"""Download a Hugging Face Hub file to an explicit destination."""
from __future__ import annotations

import argparse
import shutil
from pathlib import Path

from huggingface_hub import hf_hub_download


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo-id", required=True)
    parser.add_argument("--filename", required=True)
    parser.add_argument("--repo-type", default="dataset")
    parser.add_argument("--destination", type=Path, required=True)
    args = parser.parse_args()

    args.destination.parent.mkdir(parents=True, exist_ok=True)
    cached = Path(hf_hub_download(
        repo_id=args.repo_id,
        filename=args.filename,
        repo_type=args.repo_type,
        force_download=False,
    ))
    if cached.resolve() != args.destination.resolve():
        shutil.copyfile(cached, args.destination)
    print(f"Downloaded {args.repo_id}/{args.filename} -> {args.destination}")


if __name__ == "__main__":
    main()
