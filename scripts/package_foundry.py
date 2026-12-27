"""Produce a repeatable static ZIP and a local artifact index after browser checks."""

import hashlib
import subprocess
import zipfile
from pathlib import Path


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    dist = Path("web/dist")
    output = Path("exports")
    output.mkdir(exist_ok=True)
    archive = output / "truck-ready-v2.zip"
    files = sorted(p for p in dist.rglob("*") if p.is_file())
    if not (dist / "index.html").is_file() or not (dist / "THIRD-PARTY.txt").is_file():
        raise SystemExit("Run the web build first.")
    images = sorted(Path("web/test-results").glob("board-*.png"))
    if len(images) != 3:
        raise SystemExit("Run the three viewport checks first.")
    with zipfile.ZipFile(archive, "w") as bundle:
        for path in files:
            name = path.relative_to(dist).as_posix()
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            bundle.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(archive) as bundle:
        if bundle.testzip() is not None:
            raise SystemExit("ZIP integrity check failed.")
    sha = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
    artifacts = [archive, *images, *files, Path("web/package-lock.json")]
    report = [
        f"Source HEAD {sha}",
        *(f"{digest(p)}  {p.as_posix()}" for p in artifacts),
    ]
    (output / "foundry-sha256.txt").write_bytes(("\n".join(report) + "\n").encode())
    print("\n".join(report[:5]))


if __name__ == "__main__":
    main()
