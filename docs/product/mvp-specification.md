# Commercial MVP specification

Status: proposed product decision, 2026-11-20. This research does not implement the full MVP. Target: a Massachusetts/southern New Hampshire residential HVAC owner with 3–15 technicians who can provide a small, anonymous serviced-equipment cohort. Business objective: two paid pilot customers within 30 days, as a test target rather than a forecast.

## Smallest useful output

A contractor-reviewed readiness sheet for a small cohort: exact equipment coverage, verified current replacement parts, current stock, recommended location/quantity, initial cash required, conditional operating-cost comparison, evidence links and unresolved items. A useful result can be “special order” or “insufficient evidence.” The product is a stocking decision aid, with no repair or diagnostic instructions.

Deliver the first pilot as a founder-assisted review using the existing Python/Streamlit application once its CSV import is repaired. Preserve the pure core, Pydantic domain boundary, CSV v1 contracts and JSON/PDF export. No ServiceTitan integration, LLM, agent framework, database service, new frontend, automated ordering or authentication platform is required for the first sale.

## Workflow and acceptance behavior

| Step | Contractor interaction | Required result |
|---|---|---|
| 1. Equipment | Select a supported family then enter full nameplate model/revision and count, or upload a small CSV | Normalize formatting only; preserve suffixes. Missing scope is unresolved, never fuzzy matched |
| 2. Components | View bounded OEM evidence and current replacement review | Original and supersession states separate; only approved exact-scope rows enter economics |
| 3. Constraints | Enter existing exact-SKU stock by location, recent consumption, net prices, trucks, access and costs | Unknown values remain unknown; synthetic estimates require explicit what-if label |
| 4. Alternatives | Compare shop, selected truck/rotation and special order under budget | Show target quantity, incremental purchase cash, hold/loss/admin cost and stockout exposure |
| 5. Review/export | Owner accepts or rejects each line; views unresolved queue; exports offline | Include assumptions, source locator/date, approval time and coverage limits in the saved artifact |

Baseline note: the existing job-type default BOM is generic demo data and is **not** equipment intelligence. It must never be used to fill a missing furnace component mapping. The current “readiness score” measures supplied-SKU availability, not chance of first-visit completion. Keep the meanings explicit.

## Onboarding without customer records

Offer a 20-minute assisted onboarding: owner selects two common exact variants from a recent install summary or nameplates and enters aggregate counts. Founder can transcribe with the owner's confirmation; no OCR service is needed. Do not require a comprehensive fleet census. Collect last-season component issue totals and a few recent stockout events, clearly marking recall versus records. Existing inventory CSV can be reused after the loader repair; all unknown equipment stays in an unresolved queue.

Proposed **separate, additive** equipment input (not implemented in CSV v1): `equipment_ref,brand,full_model,revision,serial_band,serviced_count,as_of`. Use an anonymous group reference; full individual serial numbers are unnecessary if a confirmed applicable band suffices. If exact serial evidence is necessary and unavailable, exclude that row. Count serviced population, not every installation ever sold.

Stock input adds location through an optional new adapter or separate file; preserve existing required inventory columns. Operational inputs can be one small form per shop. Pilot events and weekly denominators use [templates](../../data/research/templates/). No homeowner name, address, dispatch login or sensitive customer record is necessary. Existing jobs CSV requires a `customer_name`; use an anonymous reference if the pilot uses that existing flow. Do not silently change its required contract.

## Implementation boundary

| Existing location | Proposed responsibility in the next implementation run |
|---|---|
| `models.py` | Add explicit equipment scope, evidence status and recommendation enums/models only after one pilot proves required fields; avoid parallel runtime dictionaries |
| `core.py` | Pure deterministic eligibility and alternative comparison functions; never network/PDF/CSV/OEM scraping |
| `io.py` | Restore CSV loaders first; add a small equipment adapter with row-level errors and explicit accepted/skipped counts |
| `app.py` | Thin equipment/constraints/review panels; display evidence and unknowns; escape imported text; require explicit selection of demo versus real inputs |
| `export.py`, `pdf.py` | Reuse existing offline rendering; later add reviewed recommendation evidence without misrepresenting a checklist as an optimizer |
| `data/research/` | Research evidence and synthetic fixtures only; no automatic production catalog ingestion |

Before adding product rules, define Pydantic boundary validation, preserve existing core invariants, and move the reviewed methodology into small pure functions with meaningful tests. The standalone research replay is a reference experiment, not a production engine or warranty of catalog correctness. No import from `scripts/research` into the application.

## First pilot scope and release gates

- Start with one or two exact variants whose current evidence is confirmed. Ten investigated families are a research landscape, not ten purchase-ready catalogs.
- A current OEM replacement chain, exact scope and independent review are required for every purchase line. Original-only or contradictory rows remain excluded.
- Prices/availability have branch, timestamp, account basis and expiry. Supplier confirmation should be refreshed before approval; stale prices may remain in a labeled sensitivity view.
- Capture recommendation changes and owner approval in the exported artifact. No automatic purchase, hidden substitutions or claim of guaranteed repair success.
- Pass restored baseline import/CSV checks, existing quality gates and focused eligibility tests. Demonstrate partial staging and absent-SKU reorders still work.
- Prove one anonymous cohort can reach a reviewable output in under 20 minutes of contractor effort. Measure founder effort separately; manual research time is not free.

## Pilot success and non-goals

Use the measurement definitions and $500 proposed offer in [commercial validation](../research/commercial-validation.md). Track avoidable supplier trips, parts return visits, stockout overtime, inventory investment and first-visit completion with denominators. Zero relevant events means no observed savings; ask whether the customer independently values and renews the readiness service.

Out of scope: comprehensive inventory accounting, predictive failure probabilities, refrigerant/combustion configuration guidance, generalized compatibility matching, dispatch integrations, supplier login automation, catalog redistribution, automatic payment or orders, full fleet optimization and deploying the application during this research run.

The next implementation task is the baseline CSV import repair. In parallel with that later coding work, the founder should validate one exact cohort's current OEM/availability evidence and book discovery calls. A new recommendation interface is justified only when those inputs and customer demand exist.
