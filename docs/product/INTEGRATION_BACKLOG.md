# Commercial MVP integration backlog

> This is the commercial stocking-research follow-on backlog. It is not the current demo execution plan. The owner-authorized V2 product demo is scoped by [DEMO-V2](DEMO-V2.md) and [PLANS.md](../../PLANS.md); no exact-model stocking recommendation has been approved. Preserve the evidence and defer live recommendation/real-data integration gates.

The existing app now completes the daily jobs-to-checklist workflow. The commercial recommendation workflow remains a product decision. Treat the [MVP specification](mvp-specification.md) and [execution plan](execution-plan.md) as the original proposal and research record.

## Retain, replace, and remove

| Decision | Recommendation |
|---|---|
| Retain | Keep the current CSV v1 upload, Pydantic domain models, pure daily checklist logic, and JSON/PDF export. Keep the archived evidence, provenance validator, deterministic replay, and synthetic fixture as review and regression assets. |
| Replace | For a future commercial stocking workflow, use contractor-confirmed full model/revision scope, eligible current OEM replacements, and dated operational evidence. Keep job-type defaults available for the existing checklist. Give cost, coverage, cash required and readiness their own fields and meanings. |
| Remove | Keep original-only, unresolved, stale, unlicensed, or out-of-scope records out of recommendation inputs. Remove fixture assumptions and synthetic economics from customer-facing results. Preserve the underlying research records and their exclusion reasons. |

The research snapshot has 24 verified original OEM mappings and zero actionable mappings. The replay's hypothetical savings and inventory choices depend on a synthetic scenario. A real cohort needs product, licensing, and evidence gates before recommendations can enter a pilot.

## Smallest viable architecture

Accept a small anonymous equipment cohort and existing stock through a separate additive adapter. Use existing loaders for jobs and inventory. Capture only the fields the first pilot demonstrates it needs, such as full model and revision, aggregate serviced count, exact SKU, branch price and timestamp, lead time, consumption or stockout history, and cash constraints. Keep Pydantic models at input and output boundaries.

Use a read-only, manually curated evidence input with exact-model scope, source locator, current substitution status, applicable restrictions, review timestamp, and exclusion reasons. Pass eligible candidates and contractor constraints into a small pure calculator. Port only reviewed comparison rules from the standalone replay, and test them with known expected results. The app should display the assumptions, excluded candidates, and owner review. Reuse the JSON and PDF rendering approach for a distinct reviewed recommendation report while preserving the daily checklist contract.

## Priorities and exit criteria

| Priority | Work | Exit criterion |
|---|---|---|
| P0 | Validate demand with a small manual cohort and the proposed paid offer. | A contractor shares anonymous counts, reviews the decision, and records a purchase or explicit pass decision on the paid pilot. |
| P0 | Clear evidence and permitted-use gates for the cohort. | Each eligible candidate has exact model scope, a current approved OEM replacement, a dated supplier quote or documented unknown, and documented permission for the intended data use. |
| P1 | Define Pydantic inputs and outputs and prove the pure calculation. | Reviewed scenarios cover truck, shop, special order, and insufficient evidence. Cash, cost, lead time, repeat depletion, unknown inputs, and exclusions are explicit. |
| P1 | Add the smallest assisted Streamlit review and offline report. | The owner can reproduce the decision from the report, inspect source locators and assumptions, and explicitly accept or reject a line. The existing checklist and exports still pass. |
| P2 | Measure pilot delivery cost and outcomes. | Review stockouts, trip counts, capital, and labor with denominators and actual usage. Decide whether to continue after observed payments and operating results. |

Defer broader catalog ingestion, ordering, integrations, and hosted real-data access until a pilot establishes demand and operating requirements.
