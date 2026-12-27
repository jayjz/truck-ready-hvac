# Truck Ready HVAC

**Truck Ready V2 by JaySystems** helps a dispatcher check which jobs have all parts on board, which parts to collect at the shop and which still need a supplier. Customer Zero is a local pilot candidate. The opening board is fictional.

## Open the offline kit

Extract `exports/truck-ready-customer-zero.zip` and open **Truck-Ready.html** in a current Chromium browser. No server, account or connection is required. The ZIP is a local build output. The four [practice files](web/public/customer-zero/) and [quick start](web/public/START-HERE.txt) are in the repository.

1. Choose **New plan** and select all four practice documents. Check the file summaries.
2. Choose **Set up fleet**, name the depot Northwind Air and verify all eight truck names.
3. Choose **Review rows**. Check the 20 lines against the originals. Correct any errors, confirm the review and choose **Create plan**.
4. On December 28, 2026 expect 5 of 8 jobs ready, 13 units to stage, 3 at the shop and 2 still to source. Select Van 08, open **Packet** and save an **Offline copy**. This copy is a read-only checklist. Keep the app HTML for future plans.

Each day starts from the same counts. Recount before planning another departure. Reload discards session data. Protect exported files separately. Neither orders nor equipment compatibility are verified.

## Build from source

From the root in PowerShell with Node 25 and npm 11, run the following. Use `npm` on other platforms.

```powershell
Set-Location web
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd run build
npm.cmd run preview
```

Open [local dispatch](http://127.0.0.1:4173/#dispatch) and stop preview with Ctrl+C. The build also creates `web/dist/Truck-Ready.html`. The [qualification receipt](docs/verification/FOUNDRY-002.md) covers verification, packaging, screenshots and deployment readiness. See [allocation](docs/ARCHITECTURE.md) and [supported layouts](docs/CSV_FORMAT.md). The [original demo receipt](docs/verification/FOUNDRY-001.md) records earlier behavior.

## V1 reference

Truck Ready turns scheduled jobs and truck stock into a pre-departure checklist. It shows what to stage, what to pick up, and which required parts to reorder. Download the checklist as JSON or a printable PDF for use offline.

## Run locally

Use CPython 3.11–3.13. Create a virtual environment and install the package with its pinned runtime dependencies.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
streamlit run app.py --server.address=127.0.0.1
```

On Windows, activate the environment with `.venv\Scripts\Activate.ps1` in PowerShell.

Choose **Demo Company** to explore the checklist. To use your own data, choose **Upload CSVs** and supply both files. Start with the [sample inventory](data/samples/inventory.csv), [sample jobs](data/samples/jobs.csv), or the templates in the sidebar. Fix any reported row or file errors, then open **Offline Export** to download either format. [CSV format and error behavior](docs/CSV_FORMAT.md)

Run locally with real job files. Use synthetic or anonymized files in a shared demo. The current app has no sign-in, account isolation, or durable uploaded-file storage. [Architecture and deployment boundaries](docs/ARCHITECTURE.md)

## Development

In a fresh activated environment, run the same quality gates as CI.

```bash
python -m pip install -c constraints/dev.txt -e ".[dev]"
python -m pip check
ruff check app.py src tests scripts/research
ruff format --check app.py src tests scripts/research
mypy src app.py
pytest -v --cov=truck_ready --cov-report=term-missing
python scripts/research/validate_datasets.py
python scripts/research/stocking_scenario.py > /tmp/truck-ready-scenario.json
cmp /tmp/truck-ready-scenario.json docs/research/verification/scenario-results.json
```

Direct runtime and development requirements live in `pyproject.toml`. The generated constraints pin the resolved versions, including transitive dependencies and Python/platform markers. [Dependency maintenance and verification](docs/ARCHITECTURE.md#installation-and-verification)

## Project references

- [Repository rehabilitation audit and evidence](docs/rehabilitation/AUDIT.md)
- [Prioritized commercial integration backlog](docs/product/INTEGRATION_BACKLOG.md)
- [Archived commercial research](docs/research/commercial-validation.md)
- [MIT license](LICENSE)
