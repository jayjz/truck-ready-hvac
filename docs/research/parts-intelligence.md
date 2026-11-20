# Parts intelligence and procurement limits

Retrieved 2026-11-20. These are research records, separate from repair instructions and from a buy list.

## Actual coverage

The datasets contain **24 verified original OEM model-to-part mappings**, covering **21 distinct part numbers, four full equipment models and three furnace families**. There are **12 explicitly unresolved records**. **Zero mappings are currently eligible for an unconditional stocking recommendation** (`actionable: false` on every row). Original catalog compatibility is supported; current supersessions, contractor equipment applicability, acquisition terms and economic inputs remain unresolved. A successful JSON validation does not replace those checks.

| Family | Exact equipment scope inspected | Original mappings | Original authority |
|---|---|---:|---|
| Goodman GMH95 | GMH950703BXAD, table model M7 | 11 | [OEM RP-408E, July 2010](https://www.supplyhouse.com/product_files/Goodman-GMH950905DXAA-Replacement-Parts-List.pdf), printed pp. 2–3, 7, 9, 11; PART-002 |
| Goodman GM9S96 | GM9S960603BNAA (M3), GM9S960603BNAB (M4) | 10 | [OEM RP-G2346A, January 2023](https://mobile.goodmanmfg.com/mobileapp/stellent/pdf/infoPdf/Lit/RP-G2346A.pdf), printed pp. 2–3, 7, 9, 11; PART-001 |
| Daikin DM96VC | DM96VC0603BNAC (M3) | 3 | [OEM RP-D2312B, May 2021](https://cdn.daikincloud.io/PIM/Assets/Documents/267130280.pdf), printed pp. 2–3; PART-004 |

The ten-family landscape is a research selection, not ten families with purchase-ready parts coverage. Carrier 59TP6, Bryant 926T, Payne PG96VAT, Trane/American Standard S9V2, Lennox EL296V, Amana AM9S96 and Rheem/Ruud R96V have no verified full-model original component mapping in this dataset. Their unresolved records remain in the compatibility table. Shared corporate ownership never extends a Goodman mapping to Amana or Daikin, a Carrier mapping to Bryant/Payne, or a Rheem mapping to Ruud.

## The revision issue changes the product

**SUPPORTED:** Goodman assigns PCBBF163 to GM9S960603BNAA and PCBBF166 to GM9S960603BNAB. The final revision characters matter even where the capacity/cabinet stem is identical. A contractor entering only `GM9S960603BN` must receive an unresolved item, not either board. This conclusion is limited to the original parts table, not a current replacement approval. [RP-G2346A, pp. 3 and 7](https://mobile.goodmanmfg.com/mobileapp/stellent/pdf/infoPdf/Lit/RP-G2346A.pdf).

**UNRESOLVED:** A retailer marks the historical GMH95 board PCBBF122S discontinued and suggests PCBBF162S. No OEM supersession approval was verified in this run, so the replacement number is deliberately null; the retailer's candidate is preserved only on an unresolved record. [SupplyHouse discontinued-product page](https://www.supplyhouse.com/Goodman-Amana-PCBBF122S-Integrated-Control-Board), PART-007.

**SUPPORTED restriction, UNRESOLVED exact match:** Lennox kit 22K51 includes control 107045-XX and limits its application to the documented communicating-enabled equipment scope with a 120V igniter; 95V systems are excluded. These restrictions do not establish applicability to an unspecified EL296V full model or a modified installed unit. [Lennox 508281-01, March 2022, p. 1](https://tech.lennoxintl.com/C03e7o14l/VIu12Ch2uV/508281-01.pdf), PART-003.

The Daikin B document is explicitly historical. A [later C edition](https://manuals.plus/m/50ccd9550e0f269ee77b39d88ebd7a6bfedf231e9ba5541d119f527583f2308f.pdf) was discovered through an indexed OEM cover excerpt on a third-party mirror (PART-011); direct PDF retrieval failed. This run did not inspect its parts table or obtain current procurement approval. The original board and valve rows therefore stay excluded. [Original Daikin B edition](https://cdn.daikincloud.io/PIM/Assets/Documents/267130280.pdf).

## Component coverage and commercial priority

| Category investigated | Evidence result | Stocking implication to validate |
|---|---|---|
| Control boards | Exact original board examples with revision distinction; current supersessions unresolved | Test pooled shop stock before replicating an expensive, narrow-coverage board across trucks. |
| Flame sensors | Exact original mappings in all three sampled families | Potential truck candidate only after confirmed current part, demand and coverage. Do not substitute based on shape. |
| Hot-surface igniters | Exact original Goodman mappings; unsuffixed and S-suffixed numbers preserved separately | Small size can support truck stock if consumption supports it; no inferred suffix substitution. |
| Spark ignition | Component manufacturer documentation inspected; no equipment-OEM mapping to the selected samples | Excluded. A universal module cross-reference is a lead for verification, not appliance-OEM approval. [Copeland All-Spark application document, p. 1](https://media.copeland.com/e9730bbf-a03f-466c-9163-b16b010a8a5d/0037-7822003_50D50U-843_EN_FR_final.042121.pdf), PART-008. |
| Pressure switches | Exact original examples; GMH95 sample has two separate numbered switches | Keep switches and positions distinct. Pressure/color similarity cannot authorize replacement. |
| Primary, auxiliary and manual reset limits | Original primary/manual-reset mappings verified; no separate auxiliary category inferred. RP-G2346A labels0130F00038 a primary limit (QTY 2), distinct from20162903. | Preserve OEM terminology and multiple devices; current safety-component applicability must be reviewed before stocking. |
| Rollout switches | No separately verified rollout mapping; catalog manual-reset limits not silently relabeled | Excluded pending exact OEM nomenclature and application evidence. |
| Gas valves | Original full-model examples; fuel/conversion/as-built state not established | Excluded until equipment and approved valve application are confirmed. |
| Two-pole and three-pole contactors | Component manufacturer catalog verifies distinct poles/load/coil choices; no selected equipment mapping | Requires the associated outdoor unit's own OEM mapping. A gas furnace family does not establish condenser compatibility. [Schneider 8910CT9301R03/21 tables](https://productinfo.se.com/dpc_catalog/8910ct9301-definite-purpose-control-contactors-catalog/English/DPC%20Contactors.xml/$/Class8910TypesDPAndDPA-965F45DD), PART-009. |
| Capacitors | One exact original GMH95 blower capacitor | This is not an outdoor dual-run capacitor mapping. Current service part and demand still needed. |
| Transformers | Exact original OEM numbers in both Goodman samples | Same voltage/VA is insufficient substitution evidence; broad coverage must be demonstrated. |
| Blower/inducer motors, condensate components, fuses and filters | Listed as next candidates; no added actionable mapping in this run | Ask shops which actually cause costly trips. Avoid expanding the catalog before demand and exact equipment scope justify it. |

The stock-location suggestions in the last column are hypotheses. Prices, turnover, travel and supplier access determine the result; this table is not a prescribed truck stock list.

## Price and availability observations

Two exact-number retailer price observations were obtained: 0130F00008S at **USD 85.95** with an In Stock label on [Supplies Depot](https://www.suppliesdepot.com/product/goodman-0130f00008s-hot-surface-ignitor) (PART-005), and 0130F00010 at **USD 54.99** with a shipping stock label on [Parts Town](https://www.partstown.com/p/goodman/gdm0130f00010) (PART-006). These are indexed public observations retrieved on 2026-11-20, not live quotes. Neither establishes contractor net price, tax/freight, MA/NH branch inventory or after-hours access. No actual board cost, local lead time or emergency procurement fee was verified. Such inputs must not be copied from the synthetic scenario into a customer recommendation.

## Promotion rules and next checks

`verification_status: verified` means the **bounded original OEM relationship** was inspected. `actionable` is a separate gate. Unknown current replacement numbers remain null; no electrical/physical similarity rule promotes a row. An unresolved row may contain a clearly labeled unapproved candidate, but it cannot participate in demand coverage or stocking calculations.

Before a pilot recommendation, obtain the contractor's complete model and relevant revision/serial scope, reconcile field changes with an authorized OEM lookup, confirm the current OEM number or explicit supersession, and retain the exact approval source and restrictions. Then obtain the contractor's supplier/branch quote, emergency access and inventory/demand inputs. [Trane's public product-search help](https://www.comfortsite.com/Resources/Application/EnUS/Trane/PartsHelp/Trane_Print.pdf) illustrates why model/serial lookup and assembly selection are a distinct verification step; it does not supply an S9V2 mapping (PART-010).

Commercial reuse permission is unresolved for manufacturer/distributor catalog material. Only small factual research records, citations and bounded observations are included; no full catalog or authenticated distributor data was copied. Seek written data rights or a permitted contractor-specific review workflow before productizing a reusable catalog. Failure/consumption rates and regional model installation counts were not established by these documents.

Canonical records: [parts](../../data/research/parts.json), [compatibility and unresolved queue](../../data/research/compatibility.json), [sources](../../data/research/sources-parts.json). Retrieval was through public web access; no account login, purchases or access-control bypass was performed.
