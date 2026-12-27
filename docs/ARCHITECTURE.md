# Architecture

> The architecture below describes the rehabilitated v1 runtime at the pinned base. The proposed **separate browser-first V2 demo** has its own [product and architecture contract](product/DEMO-V2.md) and [verification gates](verification/DEMO-GATES.md). Preserve v1; update with verified V2 implementation and explicitly document semantic differences before a candidate is called ready.

Truck Ready compares one current stock snapshot with the parts needed for submitted jobs. It produces a checklist for staging, pickup, and reorder, then renders that same checklist as JSON and PDF.

```mermaid
flowchart LR
    CSV[Jobs and inventory CSVs] --> Adapter[io.py]
    Demo[Demo Company] --> Seed[seed.py]
    Adapter --> Models[Pydantic Job and InventoryItem]
    Seed --> Models
    Models --> Core[core.py]
    Core --> Results[PartsCheckResult and PreDepartureChecklist]
    Results --> UI[Streamlit app]
    Results --> JSON[export.py]
    Results --> PDF[pdf.py]
```

## Runtime boundaries

| Location | Responsibility |
|---|---|
| `models.py` | Domain validation, identifier normalization, enums, and serialization schema. |
| `io.py` | Parse CSV v1 from paths or streams. Pass field values to Pydantic. Raise file errors and return row warnings with valid models to Python callers. Fill blank BOMs using the core defaults. |
| `core.py` | Build the stock index, calculate availability, and generate checklist decisions in memory. The checklist model stamps its generation time on construction. |
| `seed.py` | Provide fixed demo jobs and inventory. |
| `app.py` | Read the selected data source, gate checklist generation on valid uploads, render results, and offer the two downloads. The checklist is calculated from active inputs on each run, and download clicks reuse the displayed payload. CSV text interpolated into HTML is escaped. |
| `export.py` and `pdf.py` | Render the same checklist as self-contained JSON and a Letter-size PDF. JSON retains Unicode. The PDF uses standard fonts and replaces unsupported glyphs. |

## Decision rules

- Sum stock rows by normalized SKU. The first stock row supplies the SKU's descriptive metadata and reorder point. Inputs stay intact.
- Sum job demand by SKU. Keep the highest urgency and the set of related job IDs.
- Stage available units and pick up the remaining shortfall. A single SKU can appear in both sections.
- Suggest reorders for demanded SKUs at or below their reorder point, and for demanded SKUs absent from inventory.
- The aggregated score is the share of distinct required SKUs fully covered by the supplied inventory. Per-job cards compare that job's part lines with the full snapshot, so two individually ready jobs can compete for the same stock.
- Blank CSV BOMs use generic job-type defaults under CSV v1. Those defaults describe common parts for a job type. Equipment applicability requires separate exact-model evidence.

## Installation and verification

`pyproject.toml` declares direct dependencies and the Hatchling build backend. `requirements.txt` is the Streamlit runtime entry point and uses `constraints/runtime.txt`. The development install uses `constraints/dev.txt`. Both constraints are generated from the project metadata.

To refresh the pins, run these commands from the repository root with uv. Add `--upgrade` when deliberately updating existing pins. Then review the pin diff, run the clean installs and quality gates, and check the resolved packages against a dependency advisory service.

```bash
uv pip compile --universal --python-version 3.11 pyproject.toml -o constraints/runtime.txt
uv pip compile --universal --python-version 3.11 --extra dev -c constraints/runtime.txt pyproject.toml -o constraints/dev.txt
```

GitHub Actions runs lint, formatting, type checking, tests with coverage, dataset validation, and a reference replay comparison on CPython 3.11, 3.12, and 3.13. The Streamlit startup test exercises the demo and upload gate. Local browser verification exercises actual file upload and download.

## Hosting boundary

For a future Streamlit Community Cloud demo, the entry point is `app.py` and the installer reads `requirements.txt`. Choose a Python version from the CI matrix. Local verification used the runtime-only installer and Chromium. The hosted environment, repository settings, and access controls need a separate check before a real-data pilot.

The app has no user accounts or tenant-level authorization. Streamlit handles the live session, uploaded data, and generated media. Use synthetic or anonymized CSVs in shared demos. Checklist downloads include job IDs and part requirements. Treat downloaded artifacts as customer-controlled files.

## Research boundary

`data/research/` and `scripts/research/` support reproducible evidence review. The running app imports neither. All archived compatibility rows have `actionable: false`. A future integration depends on validated pilot inputs, permitted data use, and exact-scope current replacement evidence. [Commercial integration backlog](product/INTEGRATION_BACKLOG.md)
