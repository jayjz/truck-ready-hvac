"""Check v1 and research preservation from the repository root, including Windows."""

import hashlib
import json
import subprocess
import sys
from pathlib import Path

BASE = "62532d2e078dc20a173c69e4d5f01791e820c3cd"


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def main() -> None:
    subprocess.run(["git", "merge-base", "--is-ancestor", BASE, "HEAD"], check=True)
    subprocess.run(
        [
            "git",
            "diff",
            "--exit-code",
            BASE,
            "--",
            "src",
            "app.py",
            "data",
            "tests",
            "constraints",
            ".github",
            "docs/research",
            "docs/rehabilitation",
            "scripts/research",
            "pyproject.toml",
            "requirements.txt",
        ],
        check=True,
    )
    # The manifest covers Git blobs. Working tree line endings vary by checkout.
    records = json.loads(Path("data/research/manifest.json").read_bytes())["files"]
    for record in records:
        data = subprocess.check_output(["git", "show", "HEAD:" + record["path"]])
        if sha(data) != record["sha256"]:
            raise SystemExit("Manifest mismatch " + record["path"])
    print(f"{len(records)} manifest checksums matched")
    # Capture stdout directly. Compare both local files without newline conversion.
    replay = subprocess.check_output(
        [sys.executable, "scripts/research/stocking_scenario.py"]
    )
    archived = Path("docs/research/verification/scenario-results.json").read_bytes()
    print("Replay", sha(replay), "archive", sha(archived))
    if replay != archived:
        raise SystemExit("Raw replay differs from archive")


if __name__ == "__main__":
    main()
