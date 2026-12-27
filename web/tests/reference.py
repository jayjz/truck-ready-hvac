"""Exercise the unmodified v1 adapter and core on the shared synthetic pair."""

import json
from pathlib import Path

from truck_ready import (
    build_pre_departure_checklist,
    check_all_jobs,
    load_inventory_csv,
    load_jobs_csv,
)

root = Path(__file__).parent / "shared"
inventory, warnings = load_inventory_csv(root / "inventory.csv")
assert not warnings
jobs, warnings = load_jobs_csv(root / "jobs.csv")
assert not warnings
p = build_pre_departure_checklist(jobs, inventory)
print(
    json.dumps(
        {
            "stage": {i.sku: i.quantity for i in p.items_to_stage},
            "pickup": {i.sku: i.quantity for i in p.items_missing},
            "reorder": [i.sku for i in p.reorder_suggestions],
            "score": p.overall_readiness_score,
            "ready": [
                j.job_id for j in check_all_jobs(jobs, inventory) if j.is_fully_ready
            ],
        }
    )
)
