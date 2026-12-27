"""Meaningful research checks independent of the broken baseline package import."""

from __future__ import annotations

import copy
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/research"))

from stocking_scenario import DEFAULT_FIXTURE, run_scenario, sensitivity_cases  # noqa: E402
from validate_datasets import read_tables, validate  # noqa: E402


class StockingEvidenceTests(unittest.TestCase):
    def setUp(self) -> None:
        self.fixture = json.loads(DEFAULT_FIXTURE.read_text(encoding="utf-8"))

    def test_reference_economics_and_capital_are_distinct(self) -> None:
        result = run_scenario(self.fixture)
        self.assertEqual(result["recommendation"], "CENTRAL_SHOP_INVENTORY")
        self.assertEqual(result["comparison_cost_usd"], 333.00)
        self.assertEqual(
            result["conditional_cost_difference_vs_special_order_usd"], 855.00
        )
        selected = next(
            a
            for a in result["alternatives"]
            if a["policy"] == result["selected_policy"]
        )
        self.assertEqual(selected["incremental_working_capital_usd"], 275)
        self.assertEqual(
            selected["events_served"], {"truck": 0, "shop": 3, "supplier": 0}
        )

    def test_no_demand_is_not_created_from_fifty_installations(self) -> None:
        self.fixture["events"] = []
        result = run_scenario(self.fixture)
        self.assertEqual(result["recommendation"], "SPECIAL_ORDER")
        self.assertEqual(result["comparison_cost_usd"], 0)

    def test_numeric_string_days_are_replayed_in_chronological_order(self) -> None:
        for event in self.fixture["events"]:
            event["day"] = str(event["day"])
        result = run_scenario(self.fixture)
        self.assertEqual(
            result["selected_policy"], "CENTRAL_SHOP_INVENTORY:shop=1:truck=0"
        )
        self.assertEqual(result["comparison_cost_usd"], 333.00)

    def test_shop_depletion_during_lead_time(self) -> None:
        for i, event in enumerate(self.fixture["events"]):
            event["day"] = 30 + i
        result = run_scenario(self.fixture)
        one_shop = next(a for a in result["alternatives"] if a["shop_quantity"] == 1)
        self.assertEqual(
            one_shop["events_served"], {"truck": 0, "shop": 1, "supplier": 2}
        )
        self.assertEqual(one_shop["comparison_cost_usd"], 980.50)

    def test_same_truck_cannot_reuse_one_spare_on_consecutive_days(self) -> None:
        for i, event in enumerate(self.fixture["events"]):
            event.update(day=30 + i, truck=0)
        result = run_scenario(self.fixture)
        one_each = next(
            a for a in result["alternatives"] if a["per_truck_quantity"] == 1
        )
        self.assertEqual(one_each["events_served"]["supplier"], 2)

    def test_access_and_cash_limit_change_choice(self) -> None:
        self.fixture["shop_accessible_after_hours"] = False
        self.assertEqual(
            run_scenario(self.fixture)["recommendation"], "STANDARD_TRUCK_STOCK"
        )
        self.fixture["incremental_capital_budget_usd"] = 1000
        self.assertEqual(run_scenario(self.fixture)["recommendation"], "SPECIAL_ORDER")

    def test_unknown_compatibility_or_missing_cost_evidence_excludes(self) -> None:
        for key in (
            "compatibility_confirmed_for_scenario",
            "operational_data_complete",
        ):
            case = copy.deepcopy(self.fixture)
            case[key] = False
            result = run_scenario(case)
            self.assertEqual(result["recommendation"], "EXCLUDED_PENDING_EVIDENCE")
            self.assertEqual(result["alternatives"], [])

    def test_uncovered_equipment_is_not_counted_as_served(self) -> None:
        self.fixture["verified_covered_population_assumption"] = 25
        self.fixture["events"][1]["covered"] = False
        self.fixture["events"][2]["covered"] = False
        result = run_scenario(self.fixture)
        selected = next(
            a
            for a in result["alternatives"]
            if a["policy"] == result["selected_policy"]
        )
        self.assertEqual(selected["events_served"]["supplier"], 2)
        self.assertEqual(result["comparison_cost_usd"], 980.50)

    def test_bad_inputs_and_real_data_cannot_enter_research_replay(self) -> None:
        for key, bad in (
            ("synthetic", False),
            ("unit_cost_usd", -1),
            ("unit_cost_usd", float("nan")),
        ):
            case = copy.deepcopy(self.fixture)
            case[key] = bad
            with self.assertRaises(ValueError):
                run_scenario(case)

    def test_sensitivities_include_all_four_classes(self) -> None:
        classes = {case["recommendation"] for case in sensitivity_cases(self.fixture)}
        self.assertEqual(
            classes,
            {
                "CENTRAL_SHOP_INVENTORY",
                "STANDARD_TRUCK_STOCK",
                "SPECIAL_ORDER",
                "EXCLUDED_PENDING_EVIDENCE",
            },
        )


class DatasetGateTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tables = read_tables()

    def test_repository_evidence_tables_are_valid(self) -> None:
        self.assertEqual(validate(self.tables), [])

    def test_unresolved_or_original_only_rows_cannot_be_promoted(self) -> None:
        for index in (0, 24):
            altered = copy.deepcopy(self.tables)
            altered["compatibility"][index]["actionable"] = True
            self.assertTrue(
                any("current replacement gate" in e for e in validate(altered))
            )

    def test_retailer_cannot_replace_oem_mapping_evidence(self) -> None:
        self.tables["compatibility"][0]["source_ids"] = ["PART-007"]
        self.assertTrue(
            any("authoritative OEM table" in e for e in validate(self.tables))
        )

    def test_missing_provenance_and_part_number_mismatch_rejected(self) -> None:
        row = self.tables["compatibility"][0]
        row["source_ids"] = ["NO-SUCH-SOURCE"]
        row["oem_part_number"] = "UNSUPPORTED-REPLACEMENT"
        errors = validate(self.tables)
        self.assertTrue(any("unknown source" in e for e in errors))
        self.assertTrue(any("part-number mismatch" in e for e in errors))

    def test_partial_model_cannot_be_verified(self) -> None:
        self.tables["compatibility"][0]["equipment_model"] = "GMH95*"
        self.assertTrue(any("full model required" in e for e in validate(self.tables)))


if __name__ == "__main__":
    unittest.main()
