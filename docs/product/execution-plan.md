# Commercial research execution plan

Started 2026-11-20. Owner: JaySystems. Target: independent residential HVAC contractors with 3–15 service technicians in Massachusetts and southern New Hampshire. Decision horizon: acquire paying customers within 30 days.

Research branch: `research/commercial-validation-2026-11-20`. Baseline: `d1f4d53` on `main`; fresh clone initially clean. No merge, deployment, publication, or full MVP implementation is authorized.

## Milestones

| Milestone | Status | Evidence / next action |
|---|---|---|
| M0 repository baseline | Complete, baseline fails | Clean clone at pinned commit; code/tests/CI inspected; exit codes: lint 1, format 0, pytest 2, mypy 1. CSV adapter contains self-importing tests. [Audit](../research/repository-audit.md) |
| M1 equipment and regional evidence | Complete, prevalence unresolved | Ten families: 5 marketed, 3 legacy/service, 2 current-status unresolved. Historical MA installed-type evidence; zero verified regional brand/model counts. [Landscape](../research/equipment-landscape.md) |
| M2 verified parts evidence | Complete within available evidence | 24 original OEM mappings / 21 numbers / 4 full models / 3 families; 12 unresolved rows; zero purchase-ready mappings. Current approval and rights remain commercial blockers. [Parts](../research/parts-intelligence.md) |
| M3 competitive and commercial evidence | Complete, customer validation pending | Seven products / 16 official source records; Bluon and Ply challenge broad novelty. Proposed $500 pilot and five discovery questions; no outreach sent. [Competition](../research/competitive-analysis.md), [pilot](../research/commercial-validation.md) |
| M4 deterministic stocking demonstration | Complete | Synthetic 50-unit replay and 15 meaningful research tests; four recommendation classes, access/lead-time/coverage/cost/budget sensitivity. [Method](../research/stocking-methodology.md) |
| M5 product and seven-day plan | Complete | Existing stack retained; narrow onboarding, reviewed evidence and offline output specified. Seven-day sequence below. [MVP](mvp-specification.md) |
| M6 final verification | Complete, baseline failures preserved | Dataset integrity, 15 research tests, new-code lint/format, local references, manifest and whitespace pass. Baseline remains nine lint findings, four pytest collection errors and fifteen mypy errors; application code unchanged. [Results](../research/verification/research-verification.json) |

## Operating rules

- Keep the existing pure core, CSV v1 contracts and offline checklist intact.
- Public sources only; no authenticated distributor bypass, scraped catalog redistribution or assumed commercial data rights.
- Authoritative compatibility evidence must state exact scope; sibling brands, model prefixes and electrical similarity do not establish interchangeability.
- Unknown failure rates, willingness to pay, regional model prevalence, net supplier prices and emergency availability remain unknown. Synthetic inputs stay separate from production evidence.
- Parallel research covers equipment, parts and competition; synthesis and verification remain the primary agent's responsibility.

## Progress and blockers

- Repository accessed through GitHub connector and cloned directly into the workspace; founder action unnecessary.
- README describes v0.2.0 pre-departure checklists, CSV input and JSON/PDF export. Equipment-informed recommendations are not yet implemented.
- Applicable repository `AGENTS.md` reviewed. User's explicit research/product decision authorizes this specification work; it does not authorize implementing the full expanded workflow.
- Baseline verification completed in an isolated temporary environment with declared development dependencies. Application code and dependency declarations remain unchanged; the CSV failure is the first implementation blocker.
- Research collected 60 source records and 17 consequential claim entries. A source record is not an independent corroboration; OEM tables and vendor help each have bounded roles.
- Firecrawl quota exhausted; remaining research continued through public web/PDF access. No new account, purchase, authenticated-system bypass or founder action was required. Server recovery interrupted researchers; files were checked and missing research resumed without replacing completed artifacts.
- Consolidation corrected a GM9S96 limit label to the actual OEM catalog's primary-limit terminology. The AA/AB control-board distinction was independently checked. Source inspection, not electrical similarity, governs mapping states.
- Independent bounded review found numeric-string event days could sort lexically in the research replay. Sorting now uses validated numeric values; a regression test confirms the one-shop-spare/$333 reference result. No other economic discrepancy was found for the supplied fixture.
- No interviews, vendor demos, supplier commitments, paid customers or actual savings were obtained during this research run. The commercial hypothesis remains unvalidated.

## Prioritized next seven implementation days

These are seven execution days after research handoff. Founder discovery runs alongside the minimum implementation. Stop dependent build work if no useful cohort or purchase-ready evidence can be obtained. The 30 calendar day acquisition horizon from 2026-11-20 ends 2026-12-20.

| Priority/day | Smallest implementation task | Commercial work in parallel | Exit criterion / dependency |
|---|---|---|---|
| P0 / Day 1 | Restore `io.py` loaders, resolve skip-row versus fail-file contract, remove package self-import failure; preserve CSV v1 | Schedule three owner conversations using the five questions; offer a short feasibility review | Package import, sample CSV load, existing focused tests and quality gates pass or remaining baseline defects explicitly fixed in that later patch |
| P0 / Day 2 | Add only the required exact-equipment/evidence boundary models and small additive adapter after seeing one real anonymous sheet | Obtain two exact model cohorts, existing stock and actual recent procurement/stockout counts from at least one shop | No customer identities needed; source scope/current replacement/data rights confirmed for at least one candidate; otherwise show exclusions and pause recommendation UI |
| P0 / Day 3 | Produce a manual source-linked readiness sheet with current quotes and alternatives using the reviewed methodology | Review with owner; test the $500 paid 30-day offer and capture objections/payment decision | Owner can assess cash, assumptions and missing facts; at least one actual purchase-ready line or explicit no-stock decision supported by operational data |
| P1 / Day 4 | If Day 3 demonstrates value, add small pure eligibility/comparison functions and Pydantic results in existing core/models; test unknown/revision/budget/lead-time cases | Compare same scenario with existing tools/distributor advice; request full vendor demo/quote only if needed | Deterministic result and reproducible evidence; no false match from partial model or unsupported replacement |
| P1 / Day 5 | Add thin Streamlit select/import, constraints and review panels; escape imported display text and distinguish demo source | Run timed assisted onboarding and ask whether founder work fits paid scope | Contractor effort ≤ 20 minutes target; founder time separately logged; unsupported rows visibly excluded |
| P1 / Day 6 | Extend existing JSON/PDF artifact only with reviewed recommendation/evidence fields and owner approval; preserve old checklist contract | Onboard first paid pilot if accepted; start all-call denominator and stockout logs | Offline artifact includes source/date/assumptions; no automatic order; complete scoped import→review→export check |
| P0 / Day 7 | Fix only observed pilot blockers, reconcile logs and update the evidence/unknown queue; avoid integration expansion | Seek second paid pilot, review interview funnel and delivery economics | Continue/change/stop decision; missing payments/demand/evidence prevent expansion, not trigger an architectural rewrite |

## Thirty-day commercial milestones and decision gates

- By Day 7: target ten completed owner interviews or document actual reach/refusal counts; at least three shops able to supply one useful anonymous cohort. These are proposed targets, not achieved results.
- By Day 14: target two paid $500 pilots with documented scopes and current evidence; no automatic renewal or guaranteed savings.
- Through Day 30: weekly 20-minute reviews, anonymous event/denominator logs, initial/closing stock value and actual delivery effort. No relevant failures means no validated stockout savings.
- At Day 30: renew only for owner-validated value and maintainable delivery economics. If incumbents or the distributor already solve the decision, consider implementation/readiness services. If owners will not pay or evidence maintenance exceeds the margin, stop the standalone product build.

## Remaining blockers and accountable next checks

| Blocker | Owner / next check | Affected work |
|---|---|---|
| Broken CSV/package import | Implementer restores boundary and reruns baseline gates | Any credible application demonstration |
| No current approved replacement coverage | Founder + authorized OEM/distributor evidence for exact customer units | All live parts stocking lines; original research mappings remain excluded |
| Unknown willingness to pay and avoidable costs | Founder conducts discovery and requests payment, records actual results | Commercial viability and price |
| Unknown regional model population/consumption | Pilot owner provides anonymous counts and dated issue history | Equipment-informed prioritization |
| Rights/refresh terms | Founder establishes permitted OEM/data-provider use; AHRI license only if actually needed | Reusable catalog ingestion; do not block manual evidence review on AHRI |
| Unknown supplier emergency access/net cost | Contractor confirms branch/SKU/fee/access/timestamp | Emergency cost estimates and location choice |
| Unproven recurring delivery margin | Founder logs time and direct costs against $500 / $149 proposed prices | Scaling beyond a concierge pilot |

## Handoff boundaries

No full MVP, runtime repair, new dependency declaration, merge, deployment, publication, supplier outreach or customer contact is performed in this research run. Changes remain uncommitted on the research branch. Artifact index: [source register](../research/source-register.md), [datasets](../../data/research/README.md), [MVP specification](mvp-specification.md), [verification](../research/verification/).
