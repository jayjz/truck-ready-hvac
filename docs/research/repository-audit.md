# Repository audit and baseline

Inspected 2026-11-20 for the decision to launch a small paid HVAC readiness pilot. Repository accessed directly through the GitHub connector and cloned into `/home/strawman3/Dev/truck-ready-hvac`; no founder clone/pull action was needed.

| Item | Observed baseline |
|---|---|
| Repository | [jayjz/truck-ready-hvac](https://github.com/jayjz/truck-ready-hvac) |
| Starting branch / commit | `main`, `d1f4d53313c6a8a1a5c92cb12670e8f551bb8edb` — `version control? er` |
| Initial working tree | Clean fresh clone; no pre-existing local edits |
| Research branch | `research/commercial-validation-2026-11-20` |
| Declared version / stack | v0.2.0; Python≥3.11, Pydantic, Streamlit, fpdf2; pip/editable src layout |
| Instructions | Root `AGENTS.md`; no nested repository instruction files found |
| Existing verification | Ruff lint/format; pytest/coverage; mypy strict configuration; GitHub Actions Python3.11/3.12 |

## Existing functionality: code versus README

**SUPPORTED source inspection:** `models.py` defines validated inventory, jobs, urgency/actions, availability and checklist shapes. `core.py` aggregates duplicate-SKU quantities and daily job demand, supports partial STAGE plus PICK_UP, emits REORDER for absent required SKUs, and ranks urgency. Per-job availability is optimistic against a shared stock snapshot; the aggregate checklist is the actual combined-demand view. [Models](../../src/truck_ready/models.py), [core](../../src/truck_ready/core.py).

`export.py` serializes the checklist to self-contained JSON; `pdf.py` renders a printable checklist with character sanitization; `seed.py` supplies demo inventory/jobs. `app.py` contains demo/upload selection, content-hash session caching, checklist display and downloads. These are implemented code paths, **not a claim that the current application launches**. [JSON adapter](../../src/truck_ready/export.py), [PDF adapter](../../src/truck_ready/pdf.py), [UI](../../app.py).

**SUPPORTED blocker:** `src/truck_ready/io.py` is byte-for-byte the CSV test module, beginning with a `pytest` import and an import of its own nonexistent `CSVLoadError`, `load_inventory_csv` and `load_jobs_csv`. Package initialization imports it at `__init__.py:9`, as does `app.py:14`. The baseline therefore cannot expose the documented CSV loaders and fails test collection. The README's “CSV pilot path implemented” claim is contradicted by this revision. [Broken adapter](../../src/truck_ready/io.py), [package initializer](../../src/truck_ready/__init__.py), [test log](verification/baseline-pytest.txt).

**SUPPORTED scope gap:** There is no equipment model/serial schema, authoritative compatibility catalog, OEM supersession gate, consumption/cost optimizer or installed-base-driven recommendation path in existing application code. The default parts in `core.py:259` onward are generic job-type demo BOMs (capacitors, filters, contactor, install supplies), not verified equipment mappings. The readiness score is SKU coverage, not a probability of repair success. No AI/orchestration framework is needed to extend the existing loop.

## Representative implementation trace

```text
app.py demo or CSV selection
  -> load_inventory_csv / load_jobs_csv at I/O boundary [currently broken]
  -> Pydantic InventoryItem / Job / RequiredPart
  -> build_pre_departure_checklist (pure core)
  -> aggregate stock and job demand, STAGE / PICK_UP / REORDER
  -> Streamlit session display
  -> checklist_to_json_string / checklist_to_pdf_bytes
```

No database or external supplier integration appears in the inspected application modules. The pure engine takes caller-provided SKUs; it cannot establish whether those parts fit the equipment. CSV inputs, exported customer/job identifiers and dynamic HTML rendering are the relevant data boundaries. This audit is a bounded product-readiness review, not an exhaustive security assessment.

## Assessment and smallest remedies

| Area / state | Reproducible observation | Consequence / next check |
|---|---|---|
| Setup, SUPPORTED | Declared runtime/dev requirements and src layout; no lockfile in tracked tree | Setup is simple but dependency versions can drift. Record the actual verification environment, then use existing project install instructions. |
| CSV path, SUPPORTED defect | `io.py:1–10` contains self-importing tests, identical to `tests/test_io.py` | Pilot cannot upload data or import the package normally. Restore loaders as the first next task; agree skip-row warnings versus fail-file semantics. |
| Pure-core boundary, SUPPORTED | Core source imports only domain models/stdlib; adapters own I/O | Preserve this useful implementation; no architectural rewrite. |
| Core cleanup, SUPPORTED | `core.py:43` is an unreachable return after aggregation | Harmless redundancy observed; remove only in a focused later repair if appropriate. |
| Data quality, CONFLICTED documentation | CSV guide says invalid rows raise; tests/UI expect skipped-row warnings and tuple return | Reconcile documented behavior with restored adapter; show accepted/skipped counts before a checklist is trusted. |
| UI input handling, SUPPORTED observation | Dynamic names/SKUs/notes/job IDs are interpolated into HTML (`app.py:544–564`) | Escape imported display text before a real-data pilot. No exploit or production exposure was tested. |
| Demo fallback, SUPPORTED | `app.py:640–643` falls back to demo when uploads are absent or fail | A customer may mistake sample results for their data. Label data origin and prevent acceptance of demo output as a real recommendation. |
| Models, SUPPORTED | Pydantic shapes, normalization and quantity constraints exist | Reuse model boundaries when equipment inputs are later introduced; do not create runtime parallel dict schemas. |
| Tests, SUPPORTED failure | pytest stops at four collection errors; no passing-suite or usable coverage result established | Repair imports before relying on baseline behavior. Research-only checks run separately. |
| CI, SUPPORTED configuration | `.github/workflows/ci.yml` runs Ruff and pytest on main/PR for Python3.11/3.12 | CI configuration exists; remote run health was not established. Mypy is documented but absent from that workflow. |
| Deployment, UNRESOLVED | README hosted-demo item unchecked; no deployment/rollback runbook observed | No claim that a demo is hosted, reliable or production-ready. No deploy attempted. |
| Operational diagnostics, UNRESOLVED | No application telemetry or outcome-collection path observed in scoped modules | Pilot can use anonymous weekly CSV metrics; do not add an observability platform for the first sale. |

## Verification actually executed

Environment: Linux, Python3.12.3 in isolated `/tmp/truck-ready-research-venv`. Installed the repository's already-declared `.[dev]` dependencies; no dependency declarations changed. Initial sandbox-network install failed on DNS, offline retry found no cached Pydantic, and an authorized network install then succeeded. Exact installed versions are in [environment.txt](verification/environment.txt). Unbounded tool requirements mean newer Ruff/mypy versions can expose additional findings; the missing loader/self-import is independent of that version drift.

| Existing command | Exit | Observed result |
|---|---:|---|
| `ruff check src tests` | 1 | Nine findings: unused `warnings` bindings and unused import. [Log](verification/baseline-lint.txt) |
| `ruff format --check src tests` | 0 | Thirteen pre-existing files already formatted. [Log](verification/baseline-format.txt) |
| `pytest -v --cov=truck_ready --cov-report=term-missing` | 2 | Four collection import errors caused by the broken CSV module; tests did not complete and no coverage success is claimed. [Log](verification/baseline-pytest.txt) |
| `mypy src` | 1 | Fifteen errors in four files, including missing loader exports and existing typing problems. [Log](verification/baseline-mypy.txt) |

Machine-readable baseline: [baseline-results.json](verification/baseline-results.json). The new research validation and 15 reference/evidence-gate tests are independent of the package initialization failure; they do not make the baseline suite green. Their final results are in [research-verification.json](verification/research-verification.json).

## Changes made in this run

Only research/product documentation, structured research data, synthetic replay, standard-library validators/tests and verification evidence are added. The application, runtime models/core, existing CSV contracts, CI and dependency declarations are preserved. No repair, full MVP, repository creation, framework, merge, deploy, publication or outreach was performed. Working changes remain on the dedicated research branch; no new commit is required for this handoff.

Applied installed skills: repository audit, evidence contract, Firecrawl/deep research and bounded change verification; the writing-style workflow was checked for the outreach draft but its configured source was unavailable, so the supplied brief guided wording without a claimed style match. Parallel source research was authorized by the user and consolidated/reviewed by the primary agent. Research sources are data, never operational instructions.

Next implementation task: restore the two CSV loaders with the existing Pydantic boundary, preserve partial staging/absent-SKU reorder behavior, and reconcile warnings with `docs/CSV_FORMAT.md`. Run the existing gates and a small import/upload/export demonstration before introducing equipment recommendation UI.
