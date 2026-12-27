"""Translate contractor CSVs into validated domain models."""

from __future__ import annotations

import csv
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from io import StringIO
from pathlib import Path
from typing import Protocol, TypeVar

from pydantic import ValidationError

from truck_ready.core import default_parts_for_job_type
from truck_ready.models import InventoryItem, Job

INVENTORY_COLUMNS = {"sku", "name", "quantity"}
JOB_COLUMNS = {"job_id", "job_type", "customer_name", "scheduled_date"}
Model = TypeVar("Model", InventoryItem, Job)


class ReadableCSV(Protocol):
    def read(self) -> str | bytes: ...


Source = str | Path | ReadableCSV


class CSVLoadError(Exception):
    """A file or row error with context suitable for the upload screen."""

    def __init__(self, message: str, *, row: int | None = None) -> None:
        self.row = row
        self.detail = message
        super().__init__(f"Row {row}: {message}" if row is not None else message)


@contextmanager
def _text_lines(source: Source) -> Iterator[Iterator[str]]:
    if isinstance(source, (str, Path)):
        with Path(source).open(encoding="utf-8-sig", newline="") as stream:
            yield iter(stream)
    else:
        content = source.read()
        if isinstance(content, bytes):
            content = content.decode("utf-8-sig")
        with StringIO(content.removeprefix("\ufeff"), newline="") as stream:
            yield iter(stream)


def _validate_row(
    parse: Callable[[dict[str, str]], Model],
    data: dict[str, str],
    label: str,
    line: int,
) -> Model:
    try:
        return parse(data)
    except ValidationError as exc:
        error = exc.errors()[0]
        field = ".".join(str(part) for part in error["loc"])
        raise CSVLoadError(
            f"Invalid {label} data ({field}): {error['msg']}", row=line
        ) from exc
    except ValueError as exc:
        raise CSVLoadError(str(exc), row=line) from exc


def _load_csv(
    source: Source,
    required: set[str],
    label: str,
    parse: Callable[[dict[str, str]], Model],
) -> tuple[list[Model], list[str]]:
    records: list[Model] = []
    warnings: list[str] = []
    line = 1
    try:
        with _text_lines(source) as stream:
            reader = csv.reader(stream, strict=True)
            for header in reader:
                if any(cell.strip() for cell in header):
                    break
            else:
                return records, warnings

            columns = [cell.strip().lower().replace(" ", "_") for cell in header]
            named = [column for column in columns if column]
            if len(named) != len(set(named)):
                raise CSVLoadError(f"{label.title()} CSV has duplicate column names.")
            missing = sorted(required - set(named))
            if missing:
                raise CSVLoadError(
                    f"{label.title()} CSV is missing required column(s): "
                    f"{', '.join(missing)}."
                )

            while True:
                line = reader.line_num + 1
                row = next(reader, None)
                if row is None:
                    break
                if not row or (len(row) == 1 and not row[0].strip()):
                    continue
                if len(row) > len(columns):
                    warnings.append(f"Row {line} skipped: more values than columns.")
                    continue
                data = {
                    column: value
                    for column, raw in zip(columns, row, strict=False)
                    if column and (value := raw.strip())
                }
                try:
                    records.append(_validate_row(parse, data, label, line))
                except CSVLoadError as exc:
                    warnings.append(f"Row {line} skipped: {exc.detail}")
    except UnicodeDecodeError as exc:
        raise CSVLoadError(f"{label.title()} CSV must be encoded as UTF-8.") from exc
    except csv.Error as exc:
        raise CSVLoadError(f"Malformed {label} CSV: {exc}", row=line) from exc
    except OSError as exc:
        raise CSVLoadError(
            f"Unable to read {label} CSV: {exc.strerror or exc}"
        ) from exc
    return records, warnings


def load_inventory_csv(source: Source) -> tuple[list[InventoryItem], list[str]]:
    """Load inventory records and report skipped invalid rows."""
    return _load_csv(
        source, INVENTORY_COLUMNS, "inventory", InventoryItem.model_validate
    )


def _required_parts(raw: str) -> list[dict[str, str]]:
    parts = []
    for entry in raw.split(";"):
        if not entry.strip():
            continue
        fields = [field.strip() for field in entry.split(":")]
        if len(fields) not in (2, 3):
            raise ValueError(
                "required_parts entries must be SKU:qty or SKU:qty:urgency."
            )
        sku, quantity, *urgency = fields
        part = {"sku": sku, "name": sku, "quantity_needed": quantity}
        if urgency:
            part["urgency"] = urgency[0].lower()
        parts.append(part)
    if not parts:
        raise ValueError("required_parts must contain at least one SKU:qty entry.")
    return parts


def _parse_job(data: dict[str, str]) -> Job:
    raw = data.pop("required_parts", "")
    if raw:
        return Job.model_validate({**data, "required_parts": _required_parts(raw)})
    job = Job.model_validate(data)
    job.required_parts = default_parts_for_job_type(job.job_type)
    return job


def load_jobs_csv(source: Source) -> tuple[list[Job], list[str]]:
    """Load jobs and use job-type defaults when required_parts is blank."""
    return _load_csv(source, JOB_COLUMNS, "job", _parse_job)
