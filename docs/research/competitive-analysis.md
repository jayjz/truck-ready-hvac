# Competitive analysis

Evidence retrieved 2026-11-20. Scope: the six named products plus Bluon and XOi as closer equipment/parts alternatives. Structured records: [`competitors.json`](../../data/research/competitors.json); source observations and revisions: [`sources-competitive.json`](../../data/research/sources-competitive.json).

## Commercial conclusion

**INFERRED: pursue a narrow paid validation service; do not claim equipment intelligence is a new category.** Bluon already markets model-based parts and asset intelligence, including preferred-distributor lookup inside ServiceTitan. Housecall Pro documents a Bluon integration for OEM BOMs and replacements. These are direct substitutes for substantial parts of the proposed differentiation. Their public descriptions do not independently establish mapping accuracy. ([Bluon/ServiceTitan, COMP-014](https://www.bluon.com/servicetitan), [HCP/Bluon, COMP-007](https://help.housecallpro.com/en/articles/11557855-bluon-integration))

**SUPPORTED: usage-based replenishment and supplier-aware purchasing are established capabilities.** Ply documents automatic stock levels from 30-day usage and supplier selection using price, lead time and reliability. **UNRESOLVED:** whether it combines installed-equipment coverage, emergency-access costs and inventory carrying costs to decide truck versus shop versus special order. Ask for that exact demonstration. ([Ply, COMP-013](https://www.getply.com/pricing/))

The remaining hypothesis is operational: a 3–15-tech contractor will pay JaySystems to turn a small, verified equipment cohort into a practical stock decision quickly, with assumptions and exclusions visible. That depends on customer pain, data access, delivery cost and willingness to pay. It is not a defensible software moat yet. An owner’s spreadsheet, distributor counter staff and an experienced service manager are also substitutes; discovery must compare against their actual decisions.

## Capability comparison

`D` means documented in an inspected vendor source, including the named integration. It does not mean independently tested or accurate for every model. `U` means unresolved in this research, never proven absent. “Economic” means joint stock-location/carrying-cost/stockout-cost selection, not reporting margins or selecting a cheap supplier.

| Product / path | Equipment-specific stock selection | Installed-base intelligence | OEM parts mapping | Supplier-aware procurement | Emergency stockout risk | Economic truck/shop optimization |
|---|---|---|---|---|---|---|
| ServiceTitan native + Bluon | U | D: native equipment records | D: Bluon-described | D: native POs + Bluon lookup | U | U |
| Housecall Pro + Bluon / Ply | U | D: property profiles | D: Bluon-described | D: Ply RFQs; HCP Bluon ordering excluded in cited help | U | U |
| FieldEdge + Ply | U | U in inspected sources | U | D: Ply procurement | U | U |
| Jobber + Ply | U | U in inspected sources | U | D: Ply procurement | U | U |
| Ply | U | U | U | D: catalogs, RFQs, supplier selection | U | U; usage min/max is D |
| Bluon | U | D: model/asset enrichment | D: vendor-described | D: PartsConnect | U | U |
| XOi / Bluon historical release | U | U in inspected release | D: parts lookup described; scope U | D: local supplier ordering described | U | U |

Evidence by row is detailed below and in the structured feature records. Native and partner features are kept distinct; combining products in a row does not establish one unified optimization workflow.

## What the documentation establishes

**ServiceTitan.** Stock templates contain user-entered min/max quantities for trucks or warehouses, and invoice consumption can trigger replenishment. Inventory tracking in the pricebook and account configuration are required. The supplied template URL redirects to the current article. ([COMP-001](https://help.servicetitan.com/v1/docs/create-and-edit-inventory-templates))

The two supplied truck-replenishment articles describe vendor setup, invoice materials and PO workflows, but explicitly warn that most users now follow updated processes. QuickBooks item-matching requirements from those older pages must be confirmed for the actual account. ([Setup, COMP-002](https://help.servicetitan.com/docs/set-up-your-account-for-truck-inventory-replenishment), [workflows, COMP-003](https://help.servicetitan.com/docs/truck-inventory-replenishment-workflows)) Native equipment records support model/serial information, spreadsheet import and age-based reporting. This establishes installed records, not failure-rate forecasts. ([COMP-004](https://help.servicetitan.com/docs/track-and-manage-installed-equipment))

**Housecall Pro.** Bluon’s documented path saves equipment information to property profiles. It requires internet and HVAC eligibility, but no separate Bluon account. Its August 2026 help says direct parts ordering through HCP Bluon is not offered at that stage. ([COMP-007](https://help.housecallpro.com/en/articles/11557855-bluon-integration)) Ply is a separate inventory/procurement path requiring active accounts in both services and an authorized connection. ([COMP-006](https://help.housecallpro.com/en/articles/10431432-ply-inventory-management-integration-overview))

**FieldEdge.** Its pricing comparison lists replenishment and purchases; the native warehouse feature’s footnote requires QuickBooks Desktop Enterprise with Advanced Inventory. The page retains an expired May 2024 promotion, so current terms need confirmation. ([COMP-009](https://fieldedge.com/pricing/)) Its October 20, 2026 announcement documents bringing work orders into Ply and keeping material catalogs aligned. ([COMP-010](https://fieldedge.com/news/fieldedge-ply/))

**Jobber.** Ply’s September 2026 integration help describes job/material synchronization, kit deductions and stock-availability display. POs do not synchronize directly; reconciled links appear in job notes. Custom-field wording conflicts within the article and needs a demo check. ([COMP-012](https://help.getply.com/en/articles/16415707-jobber-ply-what-syncs))

**Bluon and XOi.** Bluon also offers model documentation and replacement-part data to contractors and FSM vendors; no data license was obtained here. ([COMP-015](https://www.bluon.com/)) XOi’s inspected parts-ordering announcement is dated October 24, 2023. It establishes a historical Bluon workflow, not present package availability or price. ([COMP-016](https://xoi.io/blog/ai-product-release))

## Public pricing and integration costs

USD observations on 2026-11-20; annual figures are monthly equivalents with annual billing. Prices exclude applicable tax and are not quotes for the complete inventory/parts stack. Count office users as well as technicians.

| Product | Public observation | Commercial uncertainty |
|---|---|---|
| ServiceTitan | Per-technician pricing; numeric amount withheld. [COMP-005](https://www.servicetitan.com/pricing) | Inventory entitlement, minimum seats, onboarding, term and Bluon fees need a written quote. |
| HCP | Generic standard page: Essentials 5 users $149 annual / $189 monthly; MAX 8 users $299 / $329, then $35 per extra user monthly. [COMP-008](https://www.housecallpro.com/pricing/) | Dynamic industry selector and promotions; these are not confirmed HVAC package totals. Ply and eligibility need confirmation. |
| FieldEdge | Request pricing. [COMP-009](https://fieldedge.com/pricing/) | Accounting requirements, mobile seats and Ply costs. |
| Jobber | Connect 5-user variant $149 annual / $199 no-commitment monthly; 15-user variant $299 / $399. [COMP-011](https://www.getjobber.com/pricing/) | One-year commitments paid monthly differ. Extra-user rate not corroborated in recovered page; Ply and eligible tier need confirmation. |
| Ply | Quote by trucks plus warehouses; unlimited users; monthly/annual options. FSM integrations included; API add-on. [COMP-013](https://www.getply.com/pricing/) | Numeric price unavailable; Plus needed for advanced supplier procurement. |
| Bluon / XOi | No applicable numeric price established from inspected pages. [COMP-014](https://www.bluon.com/servicetitan), [COMP-016](https://xoi.io/blog/ai-product-release) | ServiceTitan Bluon requires a separate business subscription; HCP account requirements differ. |

## Questions that could overturn the opportunity

Use the same contractor-owned, de-identified example in vendor demos: 50 exact-model furnaces, five trucks, known board revisions, current stock, supplier hours and contractor costs.

1. Can the product recommend **one shop board versus five truck boards**, with the financial assumptions shown? Is installed population used, or only past consumption/min/max rules?
2. Can it demonstrate the exact OEM revision/serial evidence and current supersession chain, then refuse an incomplete model number?
3. Does emergency availability mean a specific branch can release the exact part after hours, including fee and travel time? How fresh is that confirmation?
4. What data entry, integrations, account permissions, subscriptions and setup time are necessary for a five-tech shop? What is the complete written price?
5. Can existing software and the distributor already produce the same useful decision in under an hour? If so, why would the owner buy Truck Ready separately?

**Decision gates:** stop building a standalone inventory platform if an incumbent already solves the target shop’s actual workflow at acceptable cost. Consider a readiness assessment or implementation service if customers need help configuring existing tools. Continue the narrow product only if owners pay for a materially easier decision, evidence can be maintained economically, and pilots show attributable operational value.

## Limits

This review inspected 16 official public sources and seven product records; it did not log into products, run vendor demos, audit their OEM mappings, obtain commercial quotes or interview customers. Vendor pages are evidence of documented features, not independent savings studies. Sources share vendor origins; they are not independent corroboration. Firecrawl reached its account quota during collection, and remaining originals were inspected with the public web tool. Current access and feature entitlements remain vendor-demo questions.
