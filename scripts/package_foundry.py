"""Package just the standalone app, instructions and allowlisted fictional samples."""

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
    archive = output / "truck-ready-customer-zero.zip"
    files = sorted(p for p in dist.rglob("*") if p.is_file())
    if not (dist / "index.html").is_file() or not (dist / "THIRD-PARTY.txt").is_file():
        raise SystemExit("Run the web build first.")
    kit = [dist / "Truck-Ready.html", dist / "START-HERE.txt"]
    for name in (
        "dispatch-tickets.pdf",
        "service-schedule.csv",
        "shop-count.docx",
        "van-counts.xlsx",
    ):
        kit.append(dist / "customer-zero" / name)
    for item in kit[1:]:
        if digest(item) != digest(Path("web/public") / item.relative_to(dist)):
            raise SystemExit(f"Stale sample or instructions: {item.name}")
    results = Path("web/test-results")
    images = [
        results / f"{view}-{width}.png"
        for view in ("files", "fleet", "review", "dispatch", "departure")
        for width in (390, 768, 1440)
    ]
    if any(not image.is_file() for image in images):
        raise SystemExit("Run the three viewport checks first.")
    with zipfile.ZipFile(archive, "w") as bundle:
        for path in kit:
            name = path.relative_to(dist).as_posix()
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            bundle.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(archive) as bundle:
        if bundle.testzip() is not None or any(
            bundle.read(p.relative_to(dist).as_posix()) != p.read_bytes() for p in kit
        ):
            raise SystemExit("ZIP integrity check failed.")
    sha = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
    artifacts = [archive, *images, *files, Path("web/package-lock.json")]
    report = [
        f"Source HEAD {sha}",
        *(f"{digest(p)}  {p.as_posix()}" for p in artifacts),
    ]
    (output / "customer-zero-sha256.txt").write_bytes(
        ("\n".join(report) + "\n").encode()
    )
    print("\n".join(report[:5]))


if __name__ == "__main__":
    main()
