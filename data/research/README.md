# Research datasets

As of 2026-11-20. These are bounded research facts and unresolved queues, not a production parts catalog, repair guide or buying list. There are **zero actionable compatibility rows**.

| File | Grain / purpose |
|---|---|
| `equipment.json` | Ten purposively selected family research groups; branded full models remain separate in compatibility records |
| `parts.json` | Twenty-one distinct original OEM numbers; current approved replacement null unless explicitly established |
| `compatibility.json` | One bounded model/component relationship or unresolved question;24 verified originals,12 unresolved |
| `sources-equipment.json` | OEM, certification, regional installed-type and data-rights observations |
| `sources-parts.json` | Original OEM compatibility authority, restrictions and clearly separated retailer observations |
| `sources-competitive.json` | Official competitor features, pricing and integration evidence |
| `sources-regional.json` | Supplier access and JaySystems positioning observations |
| `competitors.json` | Seven product records; documented features mean vendor-described, not independently tested |
| `claims.json` | Seventeen consequential claims with evidence state, artifact/source references, limitations and next checks |
| `scenarios/emergency-board.json` | Explicitly synthetic50-unit planning fixture; no real SKU, quote or failure probability |
| `templates/` | Empty anonymous pilot event and weekly metric headers, not real customer records |

Source identifiers reference the four source tables. Each records publisher, exact URL, retrieval date, revision/locator, observation, limitations and access state. A retrieval date is not the document date or a live availability guarantee. Original mapping sources use `manufacturer_parts_list` or `manufacturer_parts_list_distributor_hosted`; retailer claims cannot establish compatibility.

`verification_status: verified` means original OEM applicability within the full-model scope. `actionable: false` is a separate exclusion gate, with `exclusion_reason`. It must not be inferred from a price or a non-null part number. `approved_replacement_number: null` means unknown, not “no supersession exists.” Unresolved candidates use `unapproved_candidate_number`; this field must never feed recommendations.

The compatibility `equipment_model` field preserves full revision suffixes. `revision_or_serial_scope` describes the source limit; “no serial range specified” is not proof of compatibility with every field-modified unit. `page_reference` uses printed1-based PDF page numbers. Family research groups spanning sibling brands are not interchangeability assertions. Catalog descriptions are preserved even when field terminology differs.

Prices are USD indexed public snapshots with supplier, observed-on date, source and freshness caveats. They are not net contractor/delivered prices or local reservations. No authenticated distributor account, raw AHRI dataset, full copyrighted catalog or complete customer record is included. Commercial reuse rights for OEM/distributor data are unresolved; repository MIT licensing does not convey rights in external sources.

```bash
python3 scripts/research/validate_datasets.py
python3 scripts/research/stocking_scenario.py
python3 -m unittest discover -s tests/research -v
```

These standard-library commands work without importing the baseline application, whose CSV adapter is broken at the inspected commit. The validator checks IDs, dates, references, exact-model evidence structure, price fields, feature states and eligibility gates. It cannot prove OEM correctness, completeness, safety, current procurement approval or licensing. See [source register](../../docs/research/source-register.md) and [methodology](../../docs/research/stocking-methodology.md).
