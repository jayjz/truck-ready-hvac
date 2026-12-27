# Truck Ready V2 — execution plan

Active mission: [FOUNDRY-001](docs/operations/FOUNDRY-001.md). Target: locally runnable, deployable-but-not-deployed static demo. The product contract [DEMO-V2](docs/product/DEMO-V2.md) is normative for this mission. The [verification gates](docs/verification/DEMO-GATES.md) define evidence. Preserve previous research and the existing v1 runtime.

Maintain this document as a living plan. After each phase record actual commit, timestamps, observed commands/results, decisions and remaining work. Keep each phase independently testable. Mark completed only with evidence; do not manufacture timestamps or verdicts.

| Phase | Outcome | Gate | Status |
|---|---|---|---|
| 0 - Establish baseline | Exact rehab ancestry, clean isolated worktree, existing v1 clean install and regression, preserve research | Native checks or exact blocker, immutable evidence | Pending |
| 1 - Domain and contract | V2 typed normalized jobs, stock locations, demand allocations, shortage reasons, deterministic scenario/edit behavior | Independent expected-output fixtures, capacity conservation and v1 common-case parity | Pending |
| 2 - Flagship UX | Complete responsive field/service-manager journey with coherent design and working controls | Actual 3-viewport navigation, import and dispatch flows | Pending |
| 3 - Exports and resilience | Review/staging checklist, offline JSON/print, local-only data boundaries, truthful invalid/empty state handling | Actual downloads and print, reload, malformed input and zero-stock tests | Pending |
| 4 - Hardening and candidate | Dependency review, reproducible static build, docs, screenshots, demo script, review receipt | All required gates or explicit TECH_FAIL; feature commit and non-force remote verification if allowed | Pending |

## Progress / decision log

- 2026-12-26: repo inspection identifies the rehabilitated base and the product redesign opportunity. No implementation or fresh functional checks yet.
- Architecture default: add `web/` using React + TypeScript and static Vite build; no cloud backend. If an existing compatible browser stack is found, record comparative tradeoffs and use the smaller verified equivalent. No split-brain rule engines for V2; Python remains the v1 reference.
- Stop on a real authority, entitlement, unsafe data or unavailable dependency blocker. Otherwise make reversible local product decisions without repeated owner prompts. A missing future integration is not a reason to stall a valid demo.
