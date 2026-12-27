# Truck Ready — durable project memory

This is a compact, version-controlled handoff, not executable authority. Use [AGENTS.md](AGENTS.md) for operating rules and [PLANS.md](PLANS.md) for current progress. Append a concise dated entry at each independently verified milestone, compress older entries by preserving their source refs. Do not put secrets, raw account data, private customer data, transcripts or unverified model conclusions here.

## 2026-12-26 — Foundry V2 kickoff

- [Verified source] Repository `jayjz/truck-ready-hvac`. Read-only inspected main `d1f4d53313c6a8a1a5c92cb12670e8f551bb8edb` and rehabilitation branch `62532d2e078dc20a173c69e4d5f01791e820c3cd`. Base for new work is the **rehabilitation branch**, not broken main. Preserve both histories.
- [Recorded history] Rehab audit ([source](docs/rehabilitation/AUDIT.md)) records 57 tests / 97% package statement coverage on Linux 3.11–3.13, browser tests and restored CSV, strict validation, JSON/PDF exports, pinned dependencies. This is historical evidence, not a fresh V2 or Windows pass.
- [Verified source] v1 core aggregates all demanded SKUs correctly; per-job checks inspect the entire stock snapshot independently and do not reserve shared stock. V2 must solve the multi-job allocation problem explicitly while preserving v1 semantics.
- [Recorded history] Archived commercial research documents 24 verified original OEM mappings, zero actionable mappings and hypothetical economics. Keep the research intact, isolated from runtime. No real compatibility or savings claim.
- [Owner decision] Major product revamp allowed; first target is a convincing demo. New preferred route is a local-first static web edition with an independent v2 engine and explicit v1 parity tests; existing Python workflow remains usable. Real pilot/production infrastructure and published claims are separate gates.
- [Open] Fresh checks on Strawman, demo code, browser acceptance, actual cost/coverage and hosted behavior remain unverified. No deployment or CI triggered by this kickoff.
- [Next] Execute FOUNDRY-001 on this feature branch. Read contracts, establish baseline, build the full bounded demo, prove the negative controls, package and document a reviewable candidate.

## Entry format

Date (ET) | exact starting/final SHA | status (verified / partial / blocked) | changes | independent evidence and actual exit codes | unresolved risk | next eligible task. Evidence paths must identify the artifact and SHA/digest when applicable. Do not call a candidate a release.

## 2026-12-26 20:47 ET | 5680f9702ea191861b5f5cb7f66e6ef636554863 | baseline verified

Windows 3.12.15, 57 passed, 0 skipped, 97% package coverage. All gates exit 0 after temp-directory recovery (PLANS phase 0). Raw Windows replay equals docs/research/verification/scenario-results.json SHA256 1306102c9d74245aea21a946145f567c0cbe97ed73e38664baa2e3dbeb275ee9. Next prove shared allocations and v1 parity.

## 2026-12-26 20:50 ET | 913e32684e80dc9a803d78d92f81e4470a92f5c0 | domain verified

web/tests/domain.test.mjs and tests/shared under web, 7 passed, no skips. Python and TS agree on stage and pickup. Only v1 calls B ready on the shared pair. UI, offline and dependency gates still open.

## 2026-12-26 20:59 ET | b64874f752d5d070045944df5018a023ad0d4c58 | UI and exports verified

web/tests/journey.spec.mjs passed 3/3 on loopback production preview, zero skips. Reviewed actual print rendering, offline HTML and PDF output, hostile-text CSV, scenario changes and resets. npm audit reported zero findings. Next lock build evidence and rerun all gates.

## 2026-12-26 21:03 ET | 2a1393a1d246d2a789247f0693f65fd2f2db4ec7 | packaging verified

Clean static build, 8 domain checks and all 3 browser cases passed. Synthetic captures in docs/verification/foundry-001/. ZIP SHA256 24cbaae7c1eb552fa1f1ef54cf2087329df97473361fc69be7450c8acce5fdcb. Pending final revision check and remote comparison.

## 2026-12-26 21:04 ET | 5fa4329532cef86b88ab4335d91942f779098464 | TECH_PASS local candidate

[Technical receipt](docs/verification/FOUNDRY-001.md) and exports/foundry-sha256.txt identify tested source and packaged head. All required exits 0, Python 57 passed (97%), web 8 passed, Chromium 3 passed, no skips. Static manifest SHA256 0c4cd3c6a5ac1d17f5e16b3ef45e1ff0381b7e05c31e76ff1081df16a0e1e980. No pilot or hosting evidence. Next review a synthetic dispatcher-to-technician handoff with the owner.

## 2026-12-26 21:30 ET | 2dc8f4ed9c124827e9f941c64f6161d955b3c08a | Customer Zero domain verified

web/tests/domain.test.mjs 9/9 and typecheck exit 0. Selected day isolation, arbitrary fleet names, shop vs external demand and Python common quantities. Archived 001 retains the previous cross-day semantics. Next verify document onboarding.

## 2026-12-26 21:40 ET | 5376717974d86fef749d12ee39acc7270b188994 | guided intake verified

web/tests/customer.spec.mjs exercised four documents offline, eight vehicles, corrected site, reviewed counts and JSON across three sizes. Northwind first day 5/8 ready, 13 staged, 3 shop, 2 external. Next harden boundaries, test portable delivery and package.

## 2026-12-27 07:48 ET | bbc61e552f31ae5f235e04ee870dfc48ba103780 | portable qualification

web/tests/customer.spec.mjs checks an isolated copy offline and observes requests during online and offline intake. All four formats, corrected rows, 8 vehicles, 5/8 ready and split supply passed. exports/truck-ready-customer-zero.zip SHA256 dfd08821299309dd9b14147fd115b2351c2146d2b7d3f0570acb891d82eed4f1. Real customer usability and hosting untested. Next verify the committed handoff.

## 2026-12-27 07:51 ET | 73491019a5e7e93c020bca9071cab2c65435e6ef | TECH_PASS local synthetic candidate

[FOUNDRY-002 receipt](docs/verification/FOUNDRY-002.md). Clean web install, 11 domain, 17 Chromium, 57 Python, no skips, exits 0. Offline app SHA256 6321e1bbbe5b09c55520ad8d694fc358e9f779e999fa1ae8c5a1451bb3d97e80. No post-selection requests in the observed journeys. Handoff SHA in exports/customer-zero-sha256.txt after packaging. Hosting and human usability remain unverified. Next observe one uncoached dispatcher using the synthetic kit.
