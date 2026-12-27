# Foundry V2 demo acceptance and verification

Test behavior, not visual claims. Keep old assertions intact. Run required gates against the exact feature revision; record host, commands, versions, exit codes, skipped tests, coverage scope, artifact paths/digests and actual failures. Missing tooling is not a pass. Use deterministic synthetic fixtures, not actual customers. Tests must independently specify expected results rather than derive them from the implementation.

## A. Baseline and preservation (P0)

- Exact ancestry from rehabilitation `62532d2e078dc20a173c69e4d5f01791e820c3cd`, no main/rehab mutation, no unrelated changes. Read recorded rehab audit and preserve v1 data contracts, existing tests, evidence and archived research bytes. Fresh Python environment in checkout, inspect installed tool versions, run all commands in AGENTS.md. Compare replay with archived output (on PowerShell use a byte/hash comparison with an appropriate binary-safe output capture, not UTF-16 redirection). Report baseline failure, repair only necessary cause, rerun.
- Verify new public demo uses fictional data only; imported strings treated as text, not HTML, URLs, spreadsheet formulas, or trusted commands. No customer data, secrets, paid dependency/service, server storage or unapproved network activity.

## B. Domain correctness and negative controls (P0)

- Fixture #1: two jobs on one truck need three of the same SKU each; only four on truck. Total allocated equals four, total shortfall equals two, never six ready. Stable priority/order decides which job is short; shop pickup, if available, is distinct from on-truck readiness.
- Fixture #2: demand three, available one, stage one and pickup two; absent demanded SKU is represented in pickup plus a separate reorder suggestion, never additional same-quantity spend. Explicit empty stock yields shortages, empty jobs yields a clear non-ready/no-jobs state rather than a fictitious score.
- Fixture #3: multiple trucks and shop, same SKU; no duplicated stock capacity across assignments. Define scope and denominators, prove allocations cannot exceed source counts. Unknowns/invalid quantities/urgencies, duplicate or malformed IDs/headers, missing input, invalid dates in V2 and unconfirmed generic BOMs handled explicitly; no fail-open export. Preserve valid CSV v1 free-form date semantics or request explicit V2 date resolution.
- Fixture #4: change stock amount, truck assignment and job urgency; allocation and derived outputs update identically, scenario vs actual is obvious, reset recovers baseline. Simulate corrupted v2 export/import and verify rejection. Verify shared common-case behavior against Python v1 using paired expected outcomes; explain deliberate V2 differences.
- Use unit tests for pure engine, validation, import and export, plus browser behavior tests. Exercise restricted network/no external assets; inspect final diff for hidden calls, sensitive logs and new permissions.

## C. Actual user journey (P0)

Use available browser tooling and record exact viewport/device. At 390x844, 768x1024, 1440x900: select synthetic day/truck, inspect shortages and reasons, edit a count/assignment, see derived readiness update, upload valid and intentionally invalid files, clear/reset, complete reviewed stage checklist, save JSON, view printable packet. Check exported values independently against displayed source and fixture oracles, including Unicode, encoding, no stale payload, negative cases. Keyboard and focus, label controls, contrast, reduced-motion where used, no horizontal clipping or dead buttons. Capture one actual screenshot per viewport (no real data). Browser console/network failures must be resolved or disclosed. If browser unavailable, do all executable checks and mark visual/interaction gate pending; do not invent screenshots.

## D. Package and handoff (P0)

Run actual declared web clean dependency install, lint, typecheck, unit tests, browser tests, static build and local preview. Use lockfile and dependency hygiene; no paid or externally hosted calls. Inspect output path and local routing/refresh, no server secrets or deployment. Report exact commands to start from a fresh checkout; update README, ARCHITECTURE, CSV/contract documentation if applicable and MEMORIES/PLANS. Verify unchanged historic files and v1 checks, `git diff --check` and clean status after commit. Use feature SHA in receipt; publish only feature ref if authorized and included-only connection permits; do not open PR if it would automatically trigger unverified billable hosted CI. Owner decides merge, preview deployment and DNS separately.

Technical verdict: TECH_PASS only when all required local gates pass at exact final source (or clearly separate documented equivalent proof); otherwise TECH_FAIL with precise blocker and remaining acceptance. Demo-only proof is not production or customer validation.
