# Stocking methodology and synthetic emergency replay

Decision state: **INFERRED design, demonstrated on synthetic inputs**. No observed failure probabilities, realized savings or live purchase recommendations are established. This research proposes stocking locations and quantities; it supplies no diagnosis, repair or installation instructions.

## Evidence gate before economics

Each candidate must resolve brand, full equipment model including revision suffix, any applicable serial range, original OEM number, current approved replacement, and restrictions from an authoritative source. A family prefix is a search key, not compatibility. Preserve one-way supersession chains; never assume the reverse is valid. Unknown serial applicability, conflicted sources, obsolete originals without an OEM replacement chain, or an unapproved substitution produce **Excluded pending additional evidence**. Customer or distributor confirmation must itself identify exact scope and authority; a verbal guess is insufficient.

The research catalog distinguishes a **verified original mapping** from **actionable procurement**. The former means an OEM table supports the original component in its bounded historical scope. It does not mean the component can currently be bought, substituted or installed. Public retail pricing is commercial context only. See [parts intelligence](parts-intelligence.md) and [source register](source-register.md).

Missing cost/access/consumption evidence also prevents a firm buying recommendation. A synthetic what-if can be displayed separately with assumptions visible. A verified zero consumption count is different from missing records. No-demand evidence does not justify declaring zero future failures.

## Minimum contractor inputs

| Input | Minimal capture | Effect |
|---|---|---|
| Serviced population | Count by full model/revision; serial band only when source needs it | Counts compatible units; does not create a failure probability |
| Observed demand | Component issues/stockout events over a dated exposure window, distinguishing jobs, parts, warranty replacements and returns | Defines observed consumption and replay chronology |
| Existing stock | Exact SKU, quantity, location, serviceable status, open orders | Determines shortage, available coverage and incremental cash required |
| Economics | Net landed price, loaded incremental overtime and regular labor, extra mileage, procurement fees | Compares distinct avoidable costs without counting the same hours twice |
| Supply | Actual supplier/branch, quote time, lead time, weekend/after-hours access, fee, minimum pack and returns | Determines replenishment exposure and alternative procurement cost |
| Constraints | Number of trucks, usable storage, parts budget, runner availability, shop access | Limits feasible placement policies |
| Carry/loss | Chosen financing/storage rate and explicit horizon obsolete/damaged stock write-down | Makes expensive idle spares visible |

Use an anonymous count sheet and recent purchase/issue totals. Duplicate service visits must not become duplicate installed units. Equipment installed last year is not automatically still maintained by this contractor. Remove retired units and split revisions; do not multiply fleet count by generic internet failure rates. With incomplete history, ask for counts of recent known events and evaluate bounds rather than extrapolating a precise annual forecast.

## Deterministic comparison

For each part and planning horizon `H`, replay the same dated demand events under candidate policies: special order; one, two or three central spares; one or two per truck. The demonstration compares six alternatives. A real pilot can include a single on-call truck and a shop/truck combination after the contractor supplies its rotation. This bounded search is not a global fleet optimizer.

For policy `p`:

```text
Qp = total target spares across locations
incremental working capital = max(Qp - usable existing spares, 0) × landed cost
holding expense = Qp × landed cost × annual carrying rate × H / 365
assumed inventory loss = Qp × landed cost × horizon loss fraction
comparison cost = holding expense + assumed inventory loss + setup/admin expense
                  + sum(incremental fulfillment cost for each replayed event)
```

The horizon loss fraction is a chosen inventory write-down scenario, not component failure probability. Full target stock over the horizon is a conservative holding approximation. Material cost for consumed repair parts is common across placement alternatives and excluded from ranking; show it separately when preparing a cash forecast. Initial spare purchases tie up capital and are **not** also charged in full as operating expense. Conversely, an apparent operating saving is not instant recovery of the entire working capital. No resale credit is assumed for excess existing stock.

Replay in date order. Each used spare decrements that location; an assumed replenishment arrives only after the configured lead time. Concurrent demand can exhaust stock. A truck spare covers only that truck unless a documented transfer policy is modeled. Central delivery requires actual shop access and someone to transport the part; otherwise that event follows the supplier path. Uncovered equipment events remain stockouts for this candidate. Unknown future event chronology is an uncertainty, not a reason to ignore clustering.

Reject policies above incremental capital or storage limits. Choose the lowest comparison cost; ties prefer lower cash, fewer spares, then stable policy identifier. Across parts, review a ranked list of marginal cost differences per incremental dollar and apply the total budget cumulatively. The reference calculator evaluates one part; it does not solve portfolio budget allocation or supplier minimum packs. Preserve rejected alternatives so contractors can inspect the tradeoff.

| Classification | Decision rule |
|---|---|
| Standard truck stock | Feasible truck placement beats shop and order alternatives under the reviewed scenario; identify specific trucks/rotation rather than silently multiplying every SKU across the fleet |
| Central shop inventory | Shared accessible stock wins, with delivery/runner cost and remaining delay included |
| Special order | No-stock policy wins or all stocked alternatives exceed the budget; show residual emergency exposure |
| Excluded pending additional evidence | Compatibility or material operational inputs are unresolved; show exactly what evidence is missing |

Do not monetize customer dissatisfaction, speculative lost lifetime value, or revenue during a delay by default. Include penalties only if the contractor supplies a documented incremental cost. A supplier trip saved is not necessarily a vehicle trip saved: a shop runner still travels.

## Reference scenario: fifty installed furnaces

Run using only the standard library, from the repository root:

```bash
python3 scripts/research/stocking_scenario.py
python3 -m unittest discover -s tests/research -v
```

Inputs: [emergency-board.json](../../data/research/scenarios/emergency-board.json). Output: [scenario-results.json](verification/scenario-results.json). The hypothetical board has the label `SYNTHETIC-CONTROL-BOARD`; it is not a catalog SKU. Exact OEM eligibility for all fifty units is assumed **only inside the exercise**. Three separate demand events over 365 days are supplied explicitly, across three of five trucks. Fifty installations alone imply no demand.

All dollar figures below are synthetic USD. Price $275, seven-day replenishment, 25% annual carrying cost, 10% horizon loss assumption, $2,000 incremental capital limit, zero existing spares. Supplier stockout cost is $396: $225 distinct overtime + $36 mileage + $60 separate regular return labor + $75 assumed opening fee. Accessible shop delivery costs $72.25: $56.25 runner labor + $16 mileage. Setup is $20 for shop or $40 fleet-wide. Emergency supplier fees are hypothetical and not attributed to a regional branch.

| Policy | Initial spare capital | Carry + loss + setup | Event expense | Comparison cost |
|---|---:|---:|---:|---:|
| Special order | $0 | $0 | $1,188 | $1,188 |
| One central spare | $275 | $116.25 | $216.75 | **$333** |
| Two central spares | $550 | $212.50 | $216.75 | $429.25 |
| Three central spares | $825 | $308.75 | $216.75 | $525.50 |
| One on each of five trucks | $1,375 | $521.25 | $0 | $521.25 |
| Two on each truck | $2,750 | $1,002.50 | $0 | Infeasible: capital limit |

Conditional annual comparison difference for one central spare is $855 versus special order. This is **not** a measured saving or a promise. The reference scenario could be mitigated if an eligible part is serviceable and accessible when needed. Central stock still entails delivery travel, labor and delay. Without those conditions it cannot prevent the described emergency stockout.

Break-even at these assumptions is `(68.75 carry + 27.50 loss + 20 setup) / (396 - 72.25) = 0.359` assumed covered events per year. This threshold describes the arithmetic, not the chance of a board failure. One spare on every truck overtakes one central spare at roughly `(521.25 - 116.25) / 72.25 = 5.61` separated covered events, assuming successful replenishment and the specified routing.

## Sensitivity and falsification

| Changed synthetic input | Selected class | Comparison cost | Implication |
|---|---|---:|---|
| Zero assumed events | Special order | $0 | Installed population alone does not justify stock |
| One event | Central shop | $188.50 | Large event costs can justify a shared spare in the scenario |
| Six or twelve separated events | Truck stock | $521.25 | Frequent use changes the placement economics |
| Shop inaccessible after hours | Truck stock | $521.25 | Access is as important as catalog correctness |
| Shop inaccessible, budget $1,000 | Special order | $1,188 | Preferred stocked alternative is unaffordable |
| Spare budget $200 | Special order | $1,188 | Capital is a separate decision constraint |
| Supplier event costs only $40 | Special order | $120 | Emergency procurement can be the cheaper alternative |
| Three events within seven-day lead time, on different trucks | Truck stock | $521.25 | One shop spare cannot serve all three before restocking |
| Only 25 units in eligible scope, only one of three events covered | Central shop | $980.50 | Savings shrink to $207.50; uncovered events remain exposed |
| $20 component and twelve separated events | Truck stock | $75 | Cheap frequent components have different economics from OEM boards |
| Unresolved compatibility or missing operational inputs | Excluded | — | No purchasing recommendation |

Use contractor low/base/high event counts, landed-price range, real after-hours alternatives and clustered demand before buying. If a class changes across plausible inputs, label it **sensitive: contractor review** and show the switching value. No synthetic scenario should silently become the default customer forecast. Thirty days can reveal process value and willingness to pay; it usually cannot estimate rare board failures or establish annual savings.
