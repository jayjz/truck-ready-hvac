# Truck Ready HVAC

**Truck Ready V2 by JaySystems** is a local, browser-first dispatch demo. Select a truck, trace each shortage to a work order, try a stock change and take a reviewed checklist offline. It starts with fictional jobs. Use synthetic files only. Nothing is ordered or deployed.

## Launch V2

From the repository root in PowerShell with Node 25 and npm 11, run the following. On other systems use `npm` in place of `npm.cmd`.

```powershell
Set-Location web
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd run build
npm.cmd run preview
```

Open [the local board](http://127.0.0.1:4173/#dispatch). The static root is `web/dist/`. Keep the preview terminal running until you finish, then press Ctrl+C. No account or Python installation is required to run the web demo. Verification uses the isolated v1 environment for live parity.

## 90-second walkthrough

1. **0–20 seconds** — On July 28 at North depot, four of seven jobs have every unit on their assigned truck. Select Truck 01. Maple Court needs three dual run capacitors. Stage one and collect two from the shop.
2. **20–45 seconds** — Select the pencil beside the capacitor, change on hand to 3 and apply the scenario. Ready jobs on Truck 01 rise from 1/3 to 2/3. Pickup falls from three units to one. Reset the scenario.
3. **45–65 seconds** — Select Willow Hall. Harbor Point already holds one belt. Search `BLT-48` in Stock & demand to inspect the remaining shop reservation.
4. **65–90 seconds** — Open Packet, check review lines, then save JSON or use Offline copy. Open the downloaded HTML without a connection and print. Checkmarks record review only. Reload restores the demo.

[Technical receipt and screenshots](docs/verification/FOUNDRY-001.md) · [Allocation and boundaries](docs/ARCHITECTURE.md) · [Import contract](docs/CSV_FORMAT.md) · [Mission](docs/operations/FOUNDRY-001.md)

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
