# Architecture

## V2 static browser edition

React and TypeScript live under `web/`. Vite emits `dist/` with local typefaces, SVGs, icons, styles and script. The three hash views share one memory-only plan. No remote state, telemetry, service worker, supplier calls or equipment catalog. The North and South demo depots are independent fixtures. Changing depot starts its baseline. Reload discards imports, changes and reviews. Each day projects the source snapshot independently. Customer Zero runs from the static site or one offline HTML file. The build inlines the worker as a blob. The portable build also embeds CSS, scripts, fonts, artwork and notices, hashes the script for its content policy and denies connections. The local file needs no service worker. Protect the source and downloads on disk.

| Path in web/src | Contract |
|---|---|
| fixtures/demo.ts, csv.ts | Synthetic day or explicitly scoped CSV pair. Browser file reads with fatal UTF-8 decoding. No merge or sample fallback. |
| intake/ | Bounded readers, normalized fields and source references, editable fleet and row review. Apply replaces the active plan only on confirmation. File names stay in review. See [document limits](CSV_FORMAT.md). |
| domain/model.ts | Strict `truck-ready/input/3` validator. One depot, source, distinct truck names, jobs and stock. Immutable count replacement, assignment, urgency and review scenarios. |
| domain/engine.ts | Pure allocation, bins, states, summaries and per-line actions. One result feeds all views. |
| main.tsx, board.tsx, forms.tsx | Routing, session state, dispatch projection, inventory and modal validation. |
| packet.ts, departure.tsx | Versioned JSON, review state, browser print and standalone HTML. Input text is rendered as text. The HTML copy serializes the rendered checklist with inert review marks and a deny-by-default content policy. |

### Reservation and reporting rules

- Aggregate stock by location and trimmed uppercase SKU, first row supplies metadata. Select the departure day before reserving. For each confirmed part line, sort critical, high, medium, low, then ascending ISO date, normalized job ID in code-unit order, original line index. Time controls display only. This changes schema 2, which let future jobs consume today's stock. Recount for the next departure. There is no carry-forward, replenishment or truck sharing.
- Reserve from the assigned truck, then reserve the remaining need at the shop. For each line, need = stage + gap and gap = shop + unresolved supply. Pickup now means the reserved shop quantity. Each location has on hand = allocated + free. A truck's unmet column feeds shop demand. Summing both unmet columns would double count. Absent listings provide no allocatable units. Missing files and invalid fields block import.
- The truck scope filters the already allocated day for summary and export. Additional technician, highest line urgency and state filters only narrow schedule rows. Stock shows all locations for the selected day. Changing a count replaces the aggregate at exactly one location. Scenarios stay separate from the base. Scope or input changes clear review marks.
- Ready jobs have all required units on truck. Partial jobs have some, not ready jobs have none. Unresolved generic lists remain in the job denominator but reserve nothing until explicitly reviewed. No jobs yields no score or packet. Any unresolved job in packet scope blocks export. V1 scores distinct fully stocked SKUs in aggregate and checks jobs against a reusable snapshot. On the paired fixture both engines stage four CAP and one FUSE, need two CAP and two BELT, and suggest BELT review. V1 scores 0.33 and calls B ready. V2 allocates three CAP to A first, leaving only one for B. Neither job is ready.
- For active demand at or below a truck's original reorder point, or absent there, flag reorder per related line. V2 omits v1's speculative order quantity. Estimated USD covers only unsourced units with prices from the truck or shop listing, rounded to cents per unit. Display the priced unit count over total short units. Unknown prices remain null. No order, repair or compatibility conclusion follows.

### Departure JSON

`truck-ready/departure/3` carries UTC snapshot time (`generatedAt`), source, depot, scenario flag, day/truck scope, selected jobs with part origins and allocation lines, summary, reviewed action keys and notice. Actions specify job, tech, truck, SKU, name, urgency, reason and quantity. STAGE, PICK_UP (shop) and SOURCE (unresolved) carry positive units. Unlike schema 2, summary.pickup equals summary.shop. Compare v1 pickup against schema 3 gap. REORDER has null quantity. Stable review keys are job ID, original line index and action separated by pipes. The verifier accepts the serialized field order against a supplied matching source snapshot. It checks arithmetic and structure, provides no authentication, and never imports reports into inventory. The packet HTML and browser-saved PDF are offline handouts. The separate Truck-Ready.html file runs the entire app.

## V1 reference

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
