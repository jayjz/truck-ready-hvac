# Truck Ready HVAC

> **Foundry V2 demo kickoff (2026-12-26):** current implementation remains the rehabilitated v1 below. The new browser-first edition is a proposed bounded product revamp, not implemented or deployed by this documentation commit. Start with [AGENTS.md](AGENTS.md), [MEMORIES.md](MEMORIES.md), [PLANS.md](PLANS.md), and [the V2 demo contract](docs/product/DEMO-V2.md). Replace this status only with verified implementation evidence. The historical commercial stocking research is not an actionable equipment catalog.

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
