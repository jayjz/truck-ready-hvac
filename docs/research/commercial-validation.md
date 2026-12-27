# Commercial validation: sell a bounded readiness service

As of 2026-11-20. Decision: **INFERRED, conditional go for paid discovery and a manual pilot; no evidence yet for a scalable software business.** Initial buyer: owner or service manager of an independent residential HVAC shop with roughly 3–15 service technicians in Massachusetts or southern New Hampshire. The founder's field experience is useful for interviewing and reviewing evidence; it is not proof of demand or part compatibility.

## What would make this worth buying

The job is to decide which verified spares deserve scarce cash and space **before** an emergency. A customer could receive a short, source-linked readiness review: stock this quantity here, leave these items on order, and resolve these exact model/supersession gaps. The output should be useful even when it recommends buying nothing.

The broad software differentiation is challenged: Bluon already describes OEM/model intelligence, HCP exposes it in its workflow, and Ply describes usage-driven stock levels and supplier-aware procurement. Their joint installed-base/carrying-cost/emergency-access optimization remains unresolved, not proven absent. See [competitive analysis](competitive-analysis.md) and the inspected [HCP Bluon help](https://help.housecallpro.com/en/articles/11557855-bluon-integration), [Bluon ServiceTitan page](https://www.bluon.com/servicetitan), and [Ply pricing/features](https://www.getply.com/pricing/).

The remaining offer is a testable service advantage: a useful recommendation within two business days from a small anonymous count sheet, with a human checking current parts evidence and supplier constraints. No integration migration, automatic orders or sensitive customer records are required. Whether owners value that enough to pay is **UNRESOLVED**.

## Five discovery questions

Ask for recent behavior before explaining the product. Record answers and refusal reasons, not just expressions of interest.

1. “Walk me through the last no-heat call where a missing part caused another trip. What part and exact equipment were involved, how many extra hours/miles were incurred, and which costs did the business actually pay?”
2. “In your last 20 service calls, how many had a parts-related supply run or return visit? Can we verify that using anonymous issue counts or purchase records, including the calls that went fine?”
3. “How do you choose truck and shop stock now, who updates it, and what happened the last time an expensive spare sat unused or turned out to be the wrong revision?”
4. “Could you produce counts for your two most common full furnace models and the corresponding recent replacement purchases without customer names? What would prevent that, and which supplier can confirm current replacements and after-hours access?”
5. “If we review one actual cohort and show the evidence and cash tradeoff, who could approve a $500, 30-day pilot? What result would justify continuing, and what existing tool or supplier would you compare us against?”

Question five tests a proposed price, not an established market rate. If a buyer only wants dispatch software, a universal parts lookup or diagnosis advice, record the mismatch rather than expanding scope.

## Cold-call script — draft, not sent

“Hi, I'm Jay with JaySystems. I worked in HVAC service and installation. I'm testing a parts-readiness review for small service shops around Massachusetts and southern New Hampshire.

“When a no-heat call needs a board you don't have, the cost can be more than the part. I want to see whether a small, verified stock list would help your shop, or whether your supplier and current tools already handle it.

“Could we spend 15 minutes walking through one recent parts delay? I don't need customer names or access to your dispatch system. If there's a fit, I'd offer a $500, 30-day pilot covering a small equipment group and a weekly review. No savings promise or automatic purchases.”

If busy: “A ten-minute call with whoever handles service stock would be enough to start.” If already using an inventory system: “I'd compare the actual recommendation with what you already get. If it solves this, there's no reason to add another tool.” If asked about savings: “I can't estimate yours until we see your events, parts costs and access. The example calculation is synthetic.” Respect a refusal. This run sends no calls, email or messages.

## Proposed 30-day paid pilot

**Offer hypothesis:** $500 per contractor, paid upfront after a one-cohort feasibility check; no automatic renewal. Scope: one shop, its on-call rotation, up to ten exact model variants and twenty reviewed part lines. Start with the two variants for which current OEM evidence and procurement can actually be confirmed. The contractor buys approved parts directly and owns them; Truck Ready holds no inventory and takes no supplier commission. If purchase-ready coverage cannot be established, disclose that before accepting the pilot or offer a separately agreed evidence assessment.

| Period | Action | Evidence / decision |
|---|---|---|
| Days 1–3 | Owner interview, anonymous population counts, existing stock, recent event totals and supplier constraints; permission to use supplied documents | Feasible current compatibility coverage and agreed metric definitions; named stock owner |
| Days 4–7 | Review original/current OEM evidence and exact revisions with authorized sources; deliver ranked alternatives and unresolved queue | Owner approves a capped stock spend; unknowns cannot become buy lines |
| Days 8–14 | Stage approved stock; log all service-call denominators and stockout events; check one weekly summary | Confirm stock actually accessible, and distinguish wrong-part/diagnosis/access failures |
| Days 15–23 | Weekly 20-minute review; update counts, lead times and approved evidence; record usage and obsolete stock | Detect data-entry burden and whether recommendations are followed |
| Days 24–30 | Compare with baseline and actual event counterfactuals; close out stock value and chargeable support time | Written continue/change/stop decision; proposed $149/month follow-on is another unvalidated price test |

Baseline: prior 30 days of comparable service calls where reliable records exist, plus the same recent heating-season period if available. Label retrospective recall separately. If no reliable baseline exists, the pilot measures process feasibility and prospective events only; it cannot claim a percentage improvement. Do not withhold known useful stock from emergency jobs to create a control group.

## Pilot measurement contract

Keep an anonymous event ID, date, part/model reference, stock location, event cause, extra time/miles, supplier access and completion status. No addresses, homeowner names, invoices with identifying data or technician payroll details are necessary. A weekly aggregate denominator can be supplied separately. Templates: [events](../../data/research/templates/pilot-events.csv), [weekly metrics](../../data/research/templates/pilot-weekly.csv).

| Measure | Definition / denominator | Interpretation |
|---|---|---|
| Avoidable supply-house trips | Documented trips caused by missing eligible stock; count and per 100 service calls | Owner confirms a recommended available spare could have prevented it; exclude planned procurement and installs |
| Parts-related return visits | Additional customer visit because a required part was unavailable or wrong; count and per 100 service calls | Separate unknown diagnosis, incorrect mapping, supplier delay and inaccessible stock |
| Stockout overtime | Incremental paid overtime hours attributed to stockouts, with separately recorded regular hours | Do not count an hour again in return-visit labor; report dollars only with agreed rate |
| Inventory investment | Opening/closing serviceable inventory at landed cost, purchases, consumption and write-downs; by truck/shop | Cash purchases are not the same as operating cost; unused stock is not a saving |
| First-visit completion | Completed eligible service calls on first visit / all eligible service calls | Exclude planned installs/multi-visit work; report numerator, denominator and unknown completion separately |
| Administrative burden | Owner/technician minutes onboarding and per week; founder delivery/support minutes | Necessary to test adoption and supplier-data maintenance economics |

For each claimed avoided event, record what actually happened, what the baseline would have required, evidence for that counterfactual, and owner approval. Count shop delivery travel separately even when a supply-house trip is avoided. Avoided expenses, working capital and pilot fees must be presented separately. Weather, job mix, season and technician assignment can explain differences; a small uncontrolled pilot does not establish causality or annual failure rates.

**Proposed commercial gates, not market findings:** at least ten completed owner interviews; at least three able to supply one useful anonymous cohort; two paid pilots within 30 days. Continue only if buyers use the output, record outcomes with acceptable burden, and either observe owner-validated avoidable expense exceeding the fee plus incremental financing/loss/admin costs or explicitly renew for an independently valued readiness benefit. If there are no relevant failures in 30 days, report zero observed events and no validated operational savings. Renewal is evidence of willingness to pay, not proof of cost savings.

**Delivery-economics test:** at $500, target no more than four founder hours per pilot at an explicitly assumed internal $60/hour, leaving $260 before any data license, payment or other delivery costs. The $60 rate and four-hour target are planning inputs. Log actual effort; if OEM verification/maintenance consumes the margin, narrow the cohort, increase price with evidence, or pivot to an implementation service. A $149 follow-on cannot sustain repeated multi-hour catalog research.

## Regional supplier findings

| Supplier | Supported public observation | What still needs confirmation |
|---|---|---|
| F.W. Webb | MA/NH branch network; Fitchburg lists an emergency line. [REG-002](https://www.fwwebb.com/locations/branch.php?st=MA&city=Fitchburg), [REG-003](https://www.fwwebb.com/locations/index.php) | Exact branch/SKU, fee, release policy, account eligibility and current hours |
| Johnstone Supply | Lowell, Manchester, Portsmouth and Woburn branch listings; local price/availability requires store selection and sign-in. [REG-004](https://www.johnstonesupply.com/store589/contact-us) | Net contractor cost and emergency service for this branch; no account accessed |
| United Refrigeration | Salem NH, Manchester NH, Woburn and Springfield rows on official locator. [REG-005](https://www.uri.com/branchlocator) | Exact part on shelf and emergency access; unlabeled locator numbers are not an access guarantee |
| Homans Associates | Official line card lists Bryant/Carrier replacement parts, residential lines and target-region branches; some equipment is market-limited. [REG-006](https://resource.carrierenterprise.com/is/content/Watscocom/ce_hom_home_20251217_line-card_documentpdf) | Which branch handles the requested brand/model, current OEM replacement and lead time |
| Rheem channel at F.W. Webb | January 2025 distributor announcement describes Northeast HVAC/parts expansion. [REG-007](https://www.fwwebb.com/news/2025/partnership-with-rheem.php) | Branch-level coverage and availability; direct fetch later returned403 |

Distributor proximity does not establish local installed prevalence or emergency stock. Supplier-aware MVP inputs should initially be dated contractor-entered confirmations, not a scraping integration. No supplier outreach was sent in this run.

## Explicit blockers and next discriminating checks

- **UNRESOLVED demand and willingness to pay:** no interviews or paid pilots completed here. Run the five questions and request actual payment for the bounded offer.
- **UNRESOLVED current procurement coverage:** original OEM tables support only a narrow set; revalidate exact replacements and supplied unit revisions before any buying list. Keep excluded items visible.
- **SUPPORTED data-access constraint:** AHRI's public download is not a free commercial software feed. Use its licensing route if needed; see [landscape](equipment-landscape.md). OEM commercial reuse/redistribution rights also require review; public access alone grants no blanket catalog license.
- **SUPPORTED launch blocker:** baseline CSV imports fail; repair before presenting an upload demonstration. See [repository audit](repository-audit.md).
- **INFERRED positioning gap:** the inspected [JaySystems homepage](https://jaysystems.dev) is a personal engineering notebook with no observed Truck Ready pilot offer. Prepare one factual offer and contact path as a later implementation task; no site changes are made here. [REG-001]
- **UNRESOLVED defensibility:** prove faster time-to-decision and maintainable evidence against incumbent tools and distributor advice. Stop building if those already solve the owner's problem cheaply.

The paid readiness review can be tested before an integrated SaaS product exists. Evidence collection and customer commitments should drive the next build slice.
