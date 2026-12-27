# Truck Ready HVAC — engineering operating contract

Read this file before editing. For the current project state read [MEMORIES.md](MEMORIES.md), the active [PLANS.md](PLANS.md), [V2 demo product contract](docs/product/DEMO-V2.md), and [demo verification gates](docs/verification/DEMO-GATES.md). For the current bounded mission read [FOUNDRY-001](docs/operations/FOUNDRY-001.md). Inspect the code, not just these documents.

## Outcome

Build a distinctive, useful pre-departure control center for an independent HVAC shop: know which scheduled jobs are genuinely ready, which stock must be staged or acquired, and what a technician needs offline. V2 is a deliberate redesign, not cosmetic repair or a full field-service ERP. Preserve the rehabilitated Python/Streamlit application and its evidence as a working v1 reference.

## Engineering invariants

- Pure domain computation, typed validated boundary inputs, separate import/export and presentation. Preserve existing Python public models/CSV v1 behavior; do not regress v1 core, adapters, PDF or JSON. For the new browser edition, keep one typed v2 domain engine; renderers consume its derived state rather than duplicating arithmetic. Define overlapping v1/v2 semantics through shared fixtures and independent comparison; label deliberate v2 changes. No silent reinterpretation of historical readiness.
- Quantity conservation: a physical stock unit can satisfy at most one assigned demand. Partial staging must show both STAGE and PICK_UP; absent SKU must preserve pickup and reorder suggestion as distinct actions, not double-counting procurement need. Never infer that a generic job-type part is compatible with exact equipment. Missing data is not zero; bad inputs block export with useful row errors. Do not claim a verified job is complete or a purchase/repair authorized.
- Make decisions transparent: stable sorting/tie-breaks, explicit eligibility and constraints, explain shortfalls, coverage and costs with denominators. Distinguish exact entered BOM, advisory defaults, unknowns, scenario versus observed data. No invented field effectiveness, safety or compatibility.
- Product decisions are reversible within the demo contract: brand, responsive layout, interactions, UI components, v2 data model and bounded feature code. No automatic orders, tool/agent runtime, paid services, remote auth/cloud database, safety diagnosis, recommendation engine based on unlicensed or unverified equipment data, or silent schema changes. No actual customer names, addresses, credentials, private identifiers or raw production data in prompts, logs, screenshots, Git or hosted demo.
- Owner authorizes feature branch edits, local tests and non-force feature publication for this mission; no default-branch merge, production deploy, DNS, billing, secret creation, external publishing or infrastructure/authorization changes. No package installs outside the authorized isolated checkout; use approved free public package sources or already cached dependencies. No BYOK, model fallback, auto credits, or paid API. If blocked, preserve evidence and stop the affected operation. No new LOTR registration or scheduler.
- Preserve `docs/research/`, `data/research/`, `scripts/research/`, and their recorded evidence. The commercial research has zero actionable exact-model mappings; never promote these to actual stock recommendations without new approved independent evidence. Existing verification logs are historical.

## How to work

1. Verify exact branch/HEAD, worktree status and source ancestry; inspect v1 fixtures, tests and archived contracts before changing anything. Do not overwrite the rehab branch, main, another checkout, or unrelated work.
2. Update PLANS.md with checkpoints, decisions, actual progress, blockers and evidence. Use concise durable MEMORIES.md entries: source/commit, date, observed outcome, evidence path, remaining questions, next safe step; never treat agent prose as approval. Do not store raw sessions or duplicate enormous logs.
3. Deliver a real working vertical slice, run gates, then iterate. Spend frontier context on difficult design and correctness, not replaying every file. Use deterministic scripts for fixtures, tests, checksums, and dependency checks; use minimal project context and explicit negative controls.
4. Keep source and documentation synchronized; record the actual launch/build commands. Make small coherent commits after verified checkpoints, no force push. Verify exact final feature SHA and report test exit codes/skips, screenshots and artifact digests. A green test is not an editorial or deployment decision.
5. Do not stop after a plan, boilerplate or screenshots alone. Finish the authorized demo or return the exact remaining blocker. No fabricated results. Update [MEMORIES.md](MEMORIES.md) and [PLANS.md](PLANS.md) before handoff.

## V2 local verification

Keep the v1 dev environment in the repository's .venv for the paired oracle. Run `python scripts/verify_foundry.py` at root for ancestry, preservation, manifest and binary replay. In web/ use Node 25, `npm ci --ignore-scripts --no-audit --no-fund`, `npm audit`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run digest` and `npm run test:e2e`. Install matching Playwright Chromium inside web/.browsers as described in [the receipt](docs/verification/FOUNDRY-001.md). The browser suite starts the production preview at loopback port 4173. Stop any manual preview before the suite. Keep generated artifacts in ignored output directories except reviewed synthetic screenshots. Package with `python scripts/package_foundry.py` from root after verification.

## Existing v1 verification (Python 3.11–3.13)

From an isolated environment, install `python -m pip install -c constraints/dev.txt -e ".[dev]"` and run `python -m pip check`, `ruff check app.py src tests scripts/research`, `ruff format --check app.py src tests scripts/research`, `mypy src app.py`, `pytest -v --cov=truck_ready --cov-report=term-missing`, and `python scripts/research/validate_datasets.py`. Run the canonical research replay and compare against its archived output without normalizing away drift. The v2 contract defines separate web tests and browser gates. Use observed version-matched framework docs and test tools; no dependency churn for its own sake.
