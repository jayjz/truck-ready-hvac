# FOUNDRY-002 · Customer Zero qualification

**TECH_PASS for local synthetic use, 2026-12-27 ET.** Branch `feat/foundry-truckready-v2` began at verified FOUNDRY-001 tip `2dc8f4ed9c124827e9f941c64f6161d955b3c08a`. Day isolation and fleet changes are in 5376717, intake in bbc61e5, portable runtime and final tests in `73491019a5e7e93c020bca9071cab2c65435e6ef`. Tested web tree `8b163f2891d0ef01f6b286df1971b819cf116abe`. The handoff adds documentation and reviewed captures. Obtain its SHA with `git log -1 --format=%H -- docs/verification/FOUNDRY-002.md`. The generated index records the exact packaged HEAD. No customer trial, hosting, production approval or DNS change.

## Acceptance evidence

| Gate | Observed result |
|---|---|
| Regression | All commands below exited 0. Python 57 passed, zero skipped, 401/413 statements covered (97%). Ruff, formatting, pip check, mypy and dataset validation clean. Rehabilitation ancestor 62532d2 and preserved paths verified. 15/15 manifest hashes matched Git blobs. Windows byte replay and archive SHA256 `1306102c9d74245aea21a946145f567c0cbe97ed73e38664baa2e3dbeb275ee9`. Zero actionable equipment mappings. |
| [Domain](../../web/tests/domain.test.mjs) | 11 passed, no skips. Python oracle and fixed results, 125 combinations, shared scarcity and hidden truck reservations, isolated dates, absent and partial stock, explicit empty inventory, conflicting headers, duplicate demand, malformed counts, edits and corrupted packets. [Schema 3 changes](../ARCHITECTURE.md#reservation-and-reporting-rules). |
| [Browser](../../web/tests/customer.spec.mjs) | 17 passed, no skips including three [original journeys](../../web/tests/journey.spec.mjs). Production preview on loopback. Chromium 161.0.8219.4 at 390×844, 768×1024 and 1440×900 CSS pixels. No horizontal page overflow or axe WCAG 2.0/2.1 A/AA violations at the five onboarding and dispatch checkpoints per size. Original journeys also exercised keyboard, pair import, invalid inputs, stock changes, print, PDF, hostile text, offline packet and resets. |
| [Four source documents](../../web/public/customer-zero/) | Uploaded unchanged CSV (8 job lines), XLSX (9 stock rows), DOCX (1 stock row) and PDF (2 tickets). 8 trucks, 9 jobs across two days, 10 stock rows. Duplicate truck blocked. Edited NW-102 site and renamed Van 08 to Service 8 in the preview tests. JSON preserved the changes. The standalone run retained original names. |
| Independent totals | Dec 28 has 18 demanded units. Five fully covered jobs use 11 units, two partial jobs use one each. Of the remaining 5, shop stock covers 1 for NW-107 and 2 for NW-108. NW-106 and NW-108 need 1 more each, estimated $17 for 2/2 priced units. Van 08 alone has 0 staged, 2 shop and 1 external. Dec 29 NW-109 starts again from the original Van 02 count, 2/2 staged. Recount before a real departure. |
| Standalone and privacy | Copied just the HTML into a separate test directory. Chromium went offline before opening the file at phone width. Only the entry and local blob script were permitted by the request assertion. Imported all four files, checked eight work order IDs, downloaded JSON and the offline packet. On loopback, the desktop run stayed online with off-origin traffic denied. Other sizes went offline before selection. In both editions zero observed requests or WebSockets after selection through export. Empty local/session storage checked on preview. No browser warnings or errors in these journeys. |
| [Negative controls](../../web/tests/controls/) | Each format on disk and preview rejected malformed files and duplicate quantity headings. Missing quantity blocked plan creation until edited. Also rejected formula XLSX and a CSV exceeding the reader cap. An aligned PDF table was accepted. Corrupt Office/PDF controls include deliberately wrong file signatures. These checks do not cover every parser failure. |
| Build | Clean npm install, lint, types, build and digest succeeded. Public npm audit returned zero known vulnerabilities at qualification. Checked 105 registry origins and SHA512 integrity fields. Bundled 12 license notices in THIRD-PARTY.txt and embedded them in the portable file. Inspected installed CSV Parse 7.0.3 (MIT), PDF.js 6.5.438 (Apache-2.0), zip.js 2.29.0 (BSD-3-Clause). Browser XML and decompression APIs handle bounded Office packages. Optional Node canvas binaries are excluded from browser notices. |

The test clock for Customer Zero screenshots is fixed at 2026-12-28 06:30 UTC. Vite flagged the large inline worker bundle and two Lucide client directives. Playwright emitted terminal color warnings. The single-file edition deliberately includes the PDF worker at startup. App requests were monitored through Playwright, with no packet capture of other device processes. No claims about browser extensions, device sync, physical phones, Safari, a human accessibility audit or an unassisted owner trial. Review [format limits](../CSV_FORMAT.md) and protect downloaded files. Session-only plans disappear on reload.

## Captures

[Four selected files](foundry-002/files-390.png) · [Fleet](foundry-002/fleet-768.png) · [Desktop review](foundry-002/review-1440.png) · [Phone review](foundry-002/review-390.png) · [Desktop dispatch](foundry-002/dispatch-1440.png) · [Phone dispatch](foundry-002/dispatch-390.png) · [Shop and external split](foundry-002/departure-390.png)

## Reproduction

Windows, Python 3.12.15, Node 25.0.0, npm 11.11.0, Playwright 1.66.1. Reused the constrained .venv and checkout-local Chromium from [the baseline setup](FOUNDRY-001.md#reproduce). For a fresh checkout, prepare that environment first. Run from the root with preview stopped. Chromium installation is needed only once, after npm ci and before browser tests.

```powershell
$env:Path = "$PWD\.venv\Scripts;$env:Path"
$env:PYTHONUTF8 = '1'
python -m pip check
ruff check app.py src tests scripts/research
ruff format --check app.py src tests scripts/research
mypy src app.py
pytest -p no:cacheprovider --basetemp=.venv/foundry-verify -v --cov=truck_ready --cov-report=term-missing
python scripts/research/validate_datasets.py
python scripts/verify_foundry.py
ruff check scripts/verify_foundry.py scripts/package_foundry.py web/tests/reference.py scripts/customer_zero_samples.py
ruff format --check scripts/verify_foundry.py scripts/package_foundry.py web/tests/reference.py scripts/customer_zero_samples.py
Set-Location web
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd audit --registry=https://registry.npmjs.org
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run digest
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD\.browsers"
# First setup only
# .\node_modules\.bin\playwright.cmd install chromium --only-shell
npm.cmd run test:e2e
Set-Location ..
python scripts/package_foundry.py
```

[Quick start](../../web/public/START-HERE.txt) and [synthetic generator](../../scripts/customer_zero_samples.py). Samples are committed and require no generator to run the tests. For fixture maintenance only, the generator uses the v1 environment's fpdf2 plus openpyxl 3.1.5, python-docx 1.2.0, lxml 6.2.1 and et-xmlfile 2.0.0 under .venv/fixture-libs. No generator runs in the shipped app.

| Local artifact | SHA256 |
|---|---|
| exports/truck-ready-customer-zero.zip | `dfd08821299309dd9b14147fd115b2351c2146d2b7d3f0570acb891d82eed4f1` |
| web/dist/Truck-Ready.html | `6321e1bbbe5b09c55520ad8d694fc358e9f779e999fa1ae8c5a1451bb3d97e80` |
| web/dist sorted manifest from npm run digest | `ed670a7e60507cb656607c8858ecdefa1a5988c16d44a13a27ca41fd6d582dd5` |

The ZIP contains only the app, instructions and four allowlisted synthetic documents. Packaging checks CRC and compares unpacked bytes. The local exports/customer-zero-sha256.txt lists all 15 captures, distribution files, ZIP and lockfile. Builds and archives are ignored by Git.

## Vercel readiness for truckready.jaysystems.dev

Static build verified locally. Hosting remains untested and requires separate approval. Do not connect Git, create infrastructure, start a deployment or change DNS during qualification.

1. After approval confirm an authorized plan for business use with no overages and check automatic preview behavior. Stop if these conditions are unavailable. Use only the reviewed SHA. Follow [Vercel build settings](https://vercel.com/docs/builds/configure-a-build) and [Vite guidance](https://vercel.com/docs/frameworks/frontend/vite).
2. Set the project root to `web`, framework to Vite, install to `npm ci --ignore-scripts --no-audit --no-fund`, build to `npm run build` and output to `dist`. Confirm the builder resolves a [supported Node version](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) satisfying the package range and record it. Recheck build results on that host. No functions, environment secrets, server upload path, analytics or injected toolbar needed. Exclude real documents from the repository and public directory.
3. The origin root serves index.html. Fragment routes #dispatch, #stock and #packet require no rewrites. Preserve the content policy including connect-src 'none', data fonts and blob workers. Require HTTPS. On an approved preview check load, reload, four synthetic imports, no post-selection traffic, keyboard, mobile and packet downloads. Test the downloaded standalone app offline again.
4. Require explicit owner acceptance before any promotion or domain binding. Use the provider's project-specific domain instructions only with DNS authorization. Recheck TLS and synthetic flows on the final hostname. If those checks fail, stop rollout and restore the previous approved static build under the owner's change process.

**Next eligible iteration** — observe one first-time dispatcher using the offline synthetic kit without coaching, including a quantity correction and a technician packet handoff.
