# FOUNDRY-001 · Technical receipt

**TECH_PASS — local demo gates, 2026-12-26 ET.** The feature is `feat/foundry-truckready-v2`. Runtime candidate `5fa4329532cef86b88ab4335d91942f779098464`, web tree `a42273549d88b9eb14e7e6bbd922e993adc8378e`. The handoff commit adds this receipt and updates the two project logs. Read its exact SHA with `git log -1 --format=%H -- docs/verification/FOUNDRY-001.md`. The local artifact index `exports/foundry-sha256.txt` records HEAD after packaging and is regenerated outside Git.

Clean starting feature `5680f9702ea191861b5f5cb7f66e6ef636554863` directly follows rehabilitation `62532d2e078dc20a173c69e4d5f01791e820c3cd`. Main was `d1f4d53313c6a8a1a5c92cb12670e8f551bb8edb`. Reviewed the feature delta, dependency inputs, generated output and browser requests. Changes are confined to web/, two local evidence scripts, active documentation and synthetic captures. No runtime research imports, remote assets, writes to browser storage or new permissions found. A bounded screen cannot establish the absence of all possible leaks.

## Acceptance

| Gate | Observed local result |
|---|---|
| A · Preservation | Fresh checkout-local venv and constrained install. 57 tests passed, zero skips. 401 of 413 v1 package statements covered (97%). Ruff lint, format, strict mypy and pip check passed. No change to Python app, tests, samples, constraints, CI or archived research. Validator found zero actionable mappings. All 15 manifest hashes matched Git blobs. Raw Windows replay matched the checkout archive, 144,904 bytes, SHA256 `1306102c9d74245aea21a946145f567c0cbe97ed73e38664baa2e3dbeb275ee9`. No newline rewriting. |
| B · Engine | [8 Node tests](../../web/tests/domain.test.mjs) passed with zero skips. Shared CSV pair against live Python and fixed expected quantities, 125 stock combinations, contested four units against six, one plus two split, absent and zero stock, hidden jobs, date and ID ties, edits, advisory review, bad identifiers, malformed CSV and stale or corrupted packet rejection. [Scoring differences](../ARCHITECTURE.md#reservation-and-reporting-rules). No V2 line coverage measurement. |
| C · Journeys | [3 Playwright cases](../../web/tests/journey.spec.mjs) passed, zero skips. Chromium 161.0.8219.4 at CSS sizes below with reduced motion. Each selected day, depot, truck, technician, urgency, state and work orders. Tested keyboard focus and activation, stock and assignment edits, resets, JSON before and after, valid and invalid file pairs, empty files, generic review, reload and print. Axe WCAG A/AA checks at board, count dialog, stock, invalid import and packet found no violations in scope. No observed horizontal page overflow at tested checkpoints, off-origin app requests, console warnings, errors or failed requests. |
| C · Artifacts | The hostile-text Unicode fixture preserved literal markup and formula-like text. Five review marks remained five, with one staged and three to source, including two quantity-free reorder suggestions. The print control was intercepted to assert invocation. Chromium separately printed the actual print layout to PDF and reopened downloaded standalone HTML with networking disabled and printed it to PDF. Reviewed print screenshot. Files are in web/test-results/ until the next suite. No physical printer or OS dialog validation. |
| D · Packaging | Two clean installations reproduced the same static manifest, ZIP and screenshot hashes. 91 npm lock entries have public registry URLs and SHA512 integrity. npm audit reported zero known vulnerabilities at check time. Build bundled ten license notices. Preview served web/dist on loopback with hash navigation and reload. No hosted testing, release or infrastructure changes. |

## Reproduce

Windows x64, Python 3.12.15, pip 25.0.1, Ruff 0.17.6, mypy 2.4.1, pytest 9.2.0, Node 25.0.0, npm 11.11.0, React 19.3.1, TypeScript 7.1.2, Vite 8.4.6 and Playwright 1.66.1. The following setup and verification commands succeeded with exit 0. Start at the repository root in PowerShell. The environment setup and Chromium download are one-time steps. The last browser command owns port 4173 while running.

```powershell
python -m venv .venv
$env:Path = "$PWD\.venv\Scripts;$env:Path"
$env:PYTHONUTF8 = '1'
python -m pip install --disable-pip-version-check -c constraints/dev.txt -e ".[dev]"
python -m pip check
ruff check app.py src tests scripts/research
ruff format --check app.py src tests scripts/research
mypy src app.py
pytest -p no:cacheprovider --basetemp=.venv/foundry-verify -v --cov=truck_ready --cov-report=term-missing
python scripts/research/validate_datasets.py
python scripts/verify_foundry.py
ruff check scripts/verify_foundry.py scripts/package_foundry.py web/tests/reference.py
ruff format --check scripts/verify_foundry.py scripts/package_foundry.py web/tests/reference.py
Set-Location web
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd audit --registry=https://registry.npmjs.org
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run digest
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD\.browsers"
.\node_modules\.bin\playwright.cmd install chromium --only-shell
npm.cmd run test:e2e
Set-Location ..
python scripts/package_foundry.py
git diff --check 5680f97 HEAD
git status --short
```

See the [launch and 90-second demo](../../README.md#launch-v2). Installation needed approved free package access. Initial pytest had two setup errors from Windows temp permissions, then passed with local temp and a cache warning. Final runs disabled pytest caching. An early truncated validator pipe was rerun in full. Early browser runs caught a script policy warning, a selector mismatch and a fixture with literal backslashes. Corrected all three and reran. Biome's descending specificity style rule is off for the responsive sheet. Vite warns about two Lucide client directives in the client-only bundle. Playwright child processes warned about overlapping terminal color settings. Neither warning came from the browser.

## Artifact SHA256

| Artifact | Digest |
|---|---|
| [Desktop 1440 × 900](foundry-001/board-1440.png) | `f5f853fc64025069b3b579b928f5a8b55f2685ed5adc7213331686576a788ec2` |
| [Tablet 768 × 1024](foundry-001/board-768.png) | `bb1d013f5a8f20d835ef66cb5caf85d8c70c783ca6892a62e84846959094afa4` |
| [Mobile 390 × 844](foundry-001/board-390.png) | `0e3fb77b9cc98dc47e1b77f5a71a88f18f639abff942437cec6ccad9ccb1b146` |
| web/package-lock.json | `713bde87ffc68016ca00fe43f3c8d75a34d7cbf49d1a99b962d1608aee07247b` |
| Sorted dist manifest | `0c4cd3c6a5ac1d17f5e16b3ef45e1ff0381b7e05c31e76ff1081df16a0e1e980` |
| exports/truck-ready-v2.zip | `24cbaae7c1eb552fa1f1ef54cf2087329df97473361fc69be7450c8acce5fdcb` |

## Owner decision

Review the fictional walkthrough for dispatch clarity. The single next iteration is a supervised synthetic dispatcher-to-technician handoff, recording where the distinction between truck, shop and unsourced units is misunderstood. Field use, compatibility, production access, merge, deployment and DNS remain outside this proof.
