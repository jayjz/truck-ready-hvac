"""Validate the research evidence boundary using only the Python standard library.

This checks structure and provenance references, not whether an OEM assertion is
true or whether data reuse is licensed. Source review remains a separate gate.
"""

from __future__ import annotations

import json
import math
import re
import sys
from collections import Counter
from datetime import date
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data/research"
AS_OF = date(2026, 11, 20)
OEM_MAPPING_TYPES = {
    "manufacturer_parts_list",
    "manufacturer_parts_list_distributor_hosted",
}
SOURCE_FIELDS = {
    "id",
    "title",
    "url",
    "publisher",
    "source_type",
    "retrieved_on",
    "document_revision",
    "locator",
    "observation",
    "limitations",
    "access_status",
}
MAPPING_FIELDS = {
    "id",
    "equipment_id",
    "manufacturer",
    "brand",
    "equipment_model",
    "revision_or_serial_scope",
    "part_id",
    "component_category",
    "oem_part_number",
    "approved_replacement_number",
    "compatibility_restrictions",
    "source_ids",
    "document_revision",
    "page_reference",
    "verification_status",
    "retrieved_on",
    "actionable",
    "price",
    "availability",
}


def read_tables(directory: Path = DATA) -> dict[str, list[dict[str, Any]]]:
    tables = {}
    for path in sorted(directory.glob("*.json")):
        if path.name == "manifest.json":
            continue
        value = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(value, list) or not all(
            isinstance(row, dict) for row in value
        ):
            raise ValueError(f"{path.name}: expected an array of objects")
        tables[path.stem] = value
    return tables


def validate(tables: dict[str, list[dict[str, Any]]]) -> list[str]:
    errors: list[str] = []

    def check(condition: bool, message: str) -> None:
        if not condition:
            errors.append(message)

    def dated(value: Any, context: str) -> None:
        try:
            check(date.fromisoformat(value) <= AS_OF, f"{context}: future date")
        except (ValueError, TypeError):
            errors.append(f"{context}: expected ISO date")

    for required in ("equipment", "parts", "compatibility", "competitors", "claims"):
        check(
            required in tables and bool(tables[required]),
            f"Missing/nonempty table: {required}",
        )
    sources: dict[str, dict[str, Any]] = {}
    for name, rows in tables.items():
        ids = [row.get("id") for row in rows]
        check(all(isinstance(v, str) and v for v in ids), f"{name}: missing IDs")
        check(len(ids) == len(set(ids)), f"{name}: duplicate IDs")
        if name.startswith("sources-"):
            for row in rows:
                key = row.get("id", "?")
                check(row.keys() >= SOURCE_FIELDS, f"{key}: missing source fields")
                check(key not in sources, f"{key}: duplicated across source tables")
                sources[key] = row
                url = urlparse(row.get("url", ""))
                check(
                    url.scheme == "https" and bool(url.netloc),
                    f"{key}: source URL must be HTTPS",
                )
                dated(row.get("retrieved_on"), key)
                for field in (
                    "title",
                    "publisher",
                    "locator",
                    "observation",
                    "limitations",
                    "access_status",
                ):
                    check(bool(row.get(field)), f"{key}: missing {field}")

    def refs(value: Any, context: str) -> None:
        if isinstance(value, dict):
            for key, item in value.items():
                if key == "source_id" or key.endswith("_source_id"):
                    check(item in sources, f"{context}: unknown source {item}")
                elif key == "source_ids" or key.endswith("_source_ids"):
                    check(
                        isinstance(item, list),
                        f"{context}: source references must be lists",
                    )
                    if isinstance(item, list):
                        for source_id in item:
                            check(
                                source_id in sources,
                                f"{context}: unknown source {source_id}",
                            )
                else:
                    refs(item, context)
        elif isinstance(value, list):
            for item in value:
                refs(item, context)

    for name, rows in tables.items():
        if not name.startswith("sources-"):
            for row in rows:
                refs(row, row.get("id", name))

    equipment = {row["id"]: row for row in tables.get("equipment", [])}
    parts = {row["id"]: row for row in tables.get("parts", [])}
    for row in equipment.values():
        check(bool(row.get("source_ids")), f"{row['id']}: equipment lacks evidence")
        check(
            row.get("market_status")
            in {"current_marketed", "legacy_documented", "unresolved"},
            f"{row['id']}: unknown marketing state",
        )
        check(
            bool(row.get("regional_prevalence_status")),
            f"{row['id']}: missing regional evidence state",
        )
    for row in parts.values():
        check(
            bool(row.get("oem_part_number")) and bool(row.get("source_ids")),
            f"{row['id']}: missing OEM number/evidence",
        )

    for row in tables.get("compatibility", []):
        key = row.get("id", "?")
        check(row.keys() >= MAPPING_FIELDS, f"{key}: missing compatibility fields")
        check(row.get("equipment_id") in equipment, f"{key}: unknown equipment")
        dated(row.get("retrieved_on"), key)
        status = row.get("verification_status")
        check(
            status in {"verified", "unresolved"}, f"{key}: unknown verification state"
        )
        check(type(row.get("actionable")) is bool, f"{key}: actionable must be boolean")
        check(
            bool(row.get("compatibility_restrictions")), f"{key}: missing restrictions"
        )
        if row.get("part_id") is not None:
            part = parts.get(row["part_id"], {})
            check(bool(part), f"{key}: unknown part")
            check(
                part.get("oem_part_number") == row.get("oem_part_number"),
                f"{key}: part-number mismatch",
            )
            check(
                part.get("category") == row.get("component_category"),
                f"{key}: category mismatch",
            )
        if status == "verified":
            for field in (
                "manufacturer",
                "brand",
                "part_id",
                "revision_or_serial_scope",
                "document_revision",
                "page_reference",
            ):
                check(bool(row.get(field)), f"{key}: verified row missing {field}")
            model = row.get("equipment_model", "")
            check(
                bool(re.fullmatch(r"[A-Z0-9-]{10,}", model)),
                f"{key}: full model required, no family/wildcard",
            )
            check(
                any(
                    sources.get(s, {}).get("source_type") in OEM_MAPPING_TYPES
                    and sources.get(s, {}).get("access_status")
                    in {"retrieved_public", "retrieved_public_local_pdf"}
                    for s in row.get("source_ids", [])
                ),
                f"{key}: original relationship lacks authoritative OEM table",
            )
        if row.get("actionable"):
            check(
                status == "verified", f"{key}: unresolved mapping cannot be actionable"
            )
            check(
                row.get("current_replacement_verified") is True,
                f"{key}: current replacement gate missing",
            )
            check(
                bool(row.get("current_part_number")),
                f"{key}: current approved number missing",
            )
            approval_refs = row.get("current_approval_source_ids", [])
            check(bool(approval_refs), f"{key}: current approval evidence missing")
            check(
                any(
                    sources.get(s, {})
                    .get("source_type", "")
                    .startswith("manufacturer_")
                    for s in approval_refs
                ),
                f"{key}: retailer cannot authorize current replacement",
            )
            check(
                not row.get("exclusion_reason"),
                f"{key}: excluded row cannot be actionable",
            )
        else:
            check(
                bool(row.get("exclusion_reason")), f"{key}: excluded row needs a reason"
            )
        for field in ("price", "availability"):
            snapshot = row.get(field)
            if snapshot is not None:
                check(
                    isinstance(snapshot, dict),
                    f"{key}: snapshot must be an object or null",
                )
                if not isinstance(snapshot, dict):
                    continue
                dated(snapshot.get("as_of"), f"{key}/{field}")
                check(
                    bool(snapshot.get("supplier")) and bool(snapshot.get("source_id")),
                    f"{key}: untraceable {field}",
                )
                if field == "price":
                    amount = snapshot.get("amount")
                    check(
                        type(amount) in (int, float)
                        and math.isfinite(amount)
                        and amount >= 0,
                        f"{key}: invalid price",
                    )
                    check(snapshot.get("currency") == "USD", f"{key}: missing currency")

    for row in tables.get("competitors", []):
        for feature, evidence in row.get("features", {}).items():
            status = evidence.get("status")
            check(
                status in {"documented", "unresolved"},
                f"{row['id']}/{feature}: unsupported feature state",
            )
            if status == "documented":
                check(
                    bool(evidence.get("source_ids")),
                    f"{row['id']}/{feature}: documented claim lacks source",
                )
    for row in tables.get("claims", []):
        check(
            row.get("state") in {"SUPPORTED", "INFERRED", "UNRESOLVED", "CONFLICTED"},
            f"{row['id']}: invalid claim state",
        )
        check(
            bool(row.get("source_ids") or row.get("artifact_refs")),
            f"{row['id']}: untraceable claim",
        )
        check(
            bool(row.get("limitations")) and bool(row.get("next_check")),
            f"{row['id']}: missing limits/next check",
        )
    return errors


def coverage(tables: dict[str, list[dict[str, Any]]]) -> dict[str, Any]:
    rows = tables["compatibility"]
    originals = [row for row in rows if row["verification_status"] == "verified"]
    return {
        "as_of": AS_OF.isoformat(),
        "equipment_families_investigated": len(tables["equipment"]),
        "marketing_states": dict(
            Counter(row["market_status"] for row in tables["equipment"])
        ),
        "distinct_original_oem_numbers": len(tables["parts"]),
        "verified_original_mappings": len(originals),
        "exact_models_with_original_evidence": len(
            {row["equipment_model"] for row in originals}
        ),
        "families_with_original_evidence": len(
            {row["equipment_id"] for row in originals}
        ),
        "unresolved_compatibility_records": sum(
            row["verification_status"] == "unresolved" for row in rows
        ),
        "actionable_mappings": sum(row["actionable"] for row in rows),
        "competitors": len(tables["competitors"]),
        "source_records": sum(
            len(rows) for name, rows in tables.items() if name.startswith("sources-")
        ),
        "consequential_claims": len(tables["claims"]),
    }


def main() -> None:
    tables = read_tables()
    errors = validate(tables)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        raise SystemExit(1)
    print(json.dumps({"validation": "PASS", "coverage": coverage(tables)}, indent=2))


if __name__ == "__main__":
    main()
