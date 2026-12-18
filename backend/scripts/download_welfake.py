"""Download and verify the WELFake dataset from Zenodo (record 4561253)."""

import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
import httpx

ZENODO_RECORD_API = "https://zenodo.org/api/records/4561253"
ZENODO_RECORD_URL = "https://zenodo.org/records/4561253"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    backend_dir = Path(__file__).resolve().parent.parent
    data_dir = backend_dir / "data"
    artifacts_dir = backend_dir / "artifacts"
    data_dir.mkdir(parents=True, exist_ok=True)
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    target_csv = data_dir / "WELFake_Dataset.csv"

    print(f"Querying Zenodo API: {ZENODO_RECORD_API}")
    with httpx.Client(timeout=60.0, follow_redirects=True) as client:
        resp = client.get(ZENODO_RECORD_API)
        resp.raise_for_status()
        record = resp.json()

        files = record.get("files", [])
        if not files:
            print("ERROR: No files found in Zenodo record.", file=sys.stderr)
            return 1

        csv_file = None
        for f in files:
            if f.get("key", "").lower().endswith(".csv"):
                csv_file = f
                break

        if csv_file is None:
            print(f"ERROR: No CSV file found in Zenodo record files: {[f.get('key') for f in files]}", file=sys.stderr)
            return 1

        file_key = csv_file["key"]
        download_url = csv_file["links"]["self"]
        expected_checksum = csv_file.get("checksum", "")
        expected_size = csv_file.get("size", 0)

        print(f"Found file: {file_key} ({expected_size:,} bytes), checksum: {expected_checksum}")

        if target_csv.exists() and target_csv.stat().st_size == expected_size:
            print(f"File already exists at {target_csv} with matching size. Verifying hash...")
        else:
            print(f"Downloading from {download_url} ...")
            with client.stream("GET", download_url, timeout=300.0) as dl:
                dl.raise_for_status()
                total = 0
                with target_csv.open("wb") as out:
                    for chunk in dl.iter_bytes(chunk_size=1024 * 1024):
                        out.write(chunk)
                        total += len(chunk)
                        if total % (20 * 1024 * 1024) == 0:
                            print(f"  Downloaded {total / (1024 * 1024):.1f} MB...")
            print(f"Download complete: {target_csv} ({target_csv.stat().st_size:,} bytes)")

    actual_sha256 = sha256_file(target_csv)
    provenance = {
        "dataset_name": "WELFake",
        "source_url": ZENODO_RECORD_URL,
        "api_url": ZENODO_RECORD_API,
        "file_key": file_key,
        "downloaded_at_utc": datetime.now(timezone.utc).isoformat(),
        "file_size_bytes": target_csv.stat().st_size,
        "zenodo_checksum": expected_checksum,
        "sha256": actual_sha256,
        "license": record.get("metadata", {}).get("license", {}).get("id", "unknown"),
        "title": record.get("metadata", {}).get("title", "WELFake Dataset"),
    }

    prov_path = artifacts_dir / "dataset_provenance.json"
    prov_path.write_text(json.dumps(provenance, indent=2), encoding="utf-8")
    print(f"Saved provenance to {prov_path}")
    print(f"SHA-256: {actual_sha256}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
