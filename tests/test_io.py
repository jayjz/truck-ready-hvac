"""Tests for CSV → domain model loaders."""

from __future__ import annotations

from io import BytesIO, StringIO
from pathlib import Path

import pytest

from truck_ready.io import CSVLoadError, load_inventory_csv, load_jobs_csv
from truck_ready.models import Urgency

SAMPLES = Path(__file__).resolve().parents[1] / "data" / "samples"


def test_load_inventory_from_sample_file() -> None:
    items, warnings = load_inventory_csv(SAMPLES / "inventory.csv")
    assert warnings == []
    assert len(items) >= 4
    skus = {i.sku for i in items}
    assert "CAP-45-5" in skus
    assert "LINESET-50" in skus
    lineset = next(i for i in items if i.sku == "LINESET-50")
    assert lineset.quantity == 0


def test_load_jobs_from_sample_file() -> None:
    jobs, warnings = load_jobs_csv(SAMPLES / "jobs.csv")
    assert warnings == []
    assert len(jobs) >= 2
    assert all(j.required_parts for j in jobs)


def test_inventory_missing_required_column() -> None:
    raw = StringIO("sku,name\nCAP-1,Cap\n")
    with pytest.raises(CSVLoadError, match="missing required column"):
        load_inventory_csv(raw)


def test_inventory_invalid_quantity() -> None:
    raw = StringIO("sku,name,quantity\nCAP-1,Cap,-3\n")
    items, warnings = load_inventory_csv(raw)
    assert len(items) == 0
    assert len(warnings) == 1
    assert warnings[0].startswith("Row 2 skipped: Invalid inventory data (quantity)")


def test_jobs_default_parts_when_column_empty() -> None:
    raw = StringIO(
        "job_id,job_type,customer_name,scheduled_date,required_parts\n"
        "JOB-1,Emergency_Repair,Test Customer,2026-07-28,\n"
    )
    jobs, warnings = load_jobs_csv(raw)
    assert warnings == []
    assert len(jobs) == 1
    assert any(p.sku.startswith("CAP-") for p in jobs[0].required_parts)


def test_jobs_explicit_required_parts() -> None:
    raw = StringIO(
        "job_id,job_type,customer_name,scheduled_date,required_parts\n"
        "JOB-9,Install,Test,2026-07-28,"
        "LINESET-50:1:critical;PAD-CONC:1:high\n"
    )
    jobs, warnings = load_jobs_csv(raw)
    assert warnings == []
    assert len(jobs) == 1
    parts = {p.sku: p for p in jobs[0].required_parts}
    assert parts["LINESET-50"].urgency == Urgency.CRITICAL
    assert parts["PAD-CONC"].quantity_needed == 1


def test_jobs_bad_parts_syntax() -> None:
    raw = StringIO(
        "job_id,job_type,customer_name,scheduled_date,required_parts\n"
        "JOB-9,Install,Test,2026-07-28,NOT-A-VALID-ENTRY\n"
    )
    jobs, warnings = load_jobs_csv(raw)
    assert len(jobs) == 0
    assert len(warnings) == 1
    assert warnings[0].startswith("Row 2 skipped: required_parts")


def test_binary_upload_accepts_bom_and_normalized_headers() -> None:
    source = BytesIO(
        "\ufeff SKU , Name , QUANTITY ,Extra\r\n cap-1,Cap,3,ignored\r\n".encode()
    )
    items, warnings = load_inventory_csv(source)
    assert [item.sku for item in items] == ["CAP-1"]
    assert items[0].quantity == 3
    assert items[0].reorder_point == 5
    assert warnings == []
    assert not source.closed


@pytest.mark.parametrize("content", ["", "sku,name,quantity\n"])
def test_empty_inventory_is_valid(content: str) -> None:
    assert load_inventory_csv(StringIO(content)) == ([], [])


def test_inventory_error_keeps_valid_rows_and_reports_physical_line() -> None:
    items, warnings = load_inventory_csv(
        StringIO('sku,name,quantity\n\nCAP-1,"Dual\nCap",2\nCAP-2,Single,no\n')
    )
    assert [item.sku for item in items] == ["CAP-1"]
    assert len(warnings) == 1
    assert warnings[0].startswith("Row 5 skipped: Invalid inventory data (quantity)")


def test_malformed_quoted_csv() -> None:
    with pytest.raises(CSVLoadError, match=r"Row 2: Malformed inventory CSV"):
        load_inventory_csv(StringIO('sku,name,quantity\nCAP-1,"Dual cap,3\n'))


def test_invalid_encoding() -> None:
    with pytest.raises(CSVLoadError, match="encoded as UTF-8"):
        load_inventory_csv(BytesIO(b"sku,name,quantity\nCAP-1,\xff,3"))


def test_duplicate_inventory_header() -> None:
    with pytest.raises(CSVLoadError, match="duplicate column names"):
        load_inventory_csv(StringIO("sku,name,quantity,Quantity\nCAP-1,Cap,3,2\n"))


def test_missing_file_has_csv_context(tmp_path: Path) -> None:
    with pytest.raises(CSVLoadError, match="Unable to read inventory CSV"):
        load_inventory_csv(tmp_path / "missing.csv")


@pytest.mark.parametrize(
    ("body", "field"),
    [
        ("JOB-9,,Test,2026-07-28,", "job_type"),
        ("JOB-9,Install,Test,,", "scheduled_date"),
        ("JOB-9,Install,Test,2026-07-28,CAP-1:1:asap", "required_parts.0.urgency"),
        ("JOB-9,Install,Test,2026-07-28,CAP-1:0", "required_parts.0.quantity_needed"),
    ],
)
def test_jobs_bad_field_has_row_and_field(body: str, field: str) -> None:
    jobs, warnings = load_jobs_csv(
        StringIO("job_id,job_type,customer_name,scheduled_date,required_parts\n" + body)
    )
    assert jobs == []
    assert len(warnings) == 1
    assert warnings[0].startswith(f"Row 2 skipped: Invalid job data ({field})")
