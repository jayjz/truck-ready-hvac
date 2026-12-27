"""Offline research calculator. No production imports, compatibility lookup or orders.

Run from any directory: python3 scripts/research/stocking_scenario.py
Only the explicitly synthetic fixture is accepted. This is an event replay over
small candidate policies, not a probabilistic demand model or global optimizer.
"""

from __future__ import annotations

import argparse
import copy
import json
from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_FIXTURE = ROOT / "data/research/scenarios/emergency-board.json"
CENT = Decimal("0.01")


def money(value: Decimal) -> float:
    return float(value.quantize(CENT, rounding=ROUND_HALF_UP))


def dec(value: Any) -> Decimal:
    result = Decimal(str(value))
    if not result.is_finite() or result < 0:
        raise ValueError("Costs and quantities must be finite and nonnegative")
    return result


@dataclass(frozen=True)
class Policy:
    classification: str
    shop_quantity: int = 0
    per_truck_quantity: int = 0

    @property
    def identifier(self) -> str:
        return f"{self.classification}:shop={self.shop_quantity}:truck={self.per_truck_quantity}"


def validate_fixture(data: dict[str, Any]) -> None:
    if data.get("synthetic") is not True:
        raise ValueError("Research calculator accepts explicitly synthetic data only")
    for key in ("truck_count", "equipment_population", "horizon_days"):
        if type(data[key]) is not int or data[key] < 1:
            raise ValueError(f"{key} must be a positive integer")
    for key in ("existing_spares", "verified_covered_population_assumption"):
        if type(data[key]) is not int or data[key] < 0:
            raise ValueError(f"{key} must be a nonnegative integer")
    if data["verified_covered_population_assumption"] > data["equipment_population"]:
        raise ValueError("Covered population exceeds equipment population")
    for key in (
        "compatibility_confirmed_for_scenario",
        "operational_data_complete",
        "shop_accessible_after_hours",
    ):
        if type(data[key]) is not bool:
            raise ValueError(f"{key} must be boolean")
    for key in (
        "unit_cost_usd",
        "annual_carrying_rate",
        "horizon_obsolescence_loss_fraction",
        "incremental_capital_budget_usd",
        "replenishment_days",
        "shop_setup_cost_usd",
        "fleet_setup_cost_usd",
    ):
        dec(data[key])
    if dec(data["horizon_obsolescence_loss_fraction"]) > 1:
        raise ValueError("Horizon loss fraction must be between zero and one")
    for key in ("supplier_stockout_event_costs_usd", "shop_delivery_event_costs_usd"):
        if not data[key]:
            raise ValueError(f"{key} requires explicit cost assumptions")
        for value in data[key].values():
            dec(value)
    for event in data["events"]:
        if not 0 <= dec(event["day"]) <= data["horizon_days"]:
            raise ValueError("Event day outside horizon")
        if (
            type(event["truck"]) is not int
            or not 0 <= event["truck"] < data["truck_count"]
        ):
            raise ValueError("Invalid truck index")
        if type(event["covered"]) is not bool or type(event["after_hours"]) is not bool:
            raise ValueError("Event coverage and after-hours flags must be boolean")
        if event["covered"] and data["verified_covered_population_assumption"] == 0:
            raise ValueError("Covered demand cannot have zero covered equipment")


def evaluate(data: dict[str, Any], policy: Policy) -> dict[str, Any]:
    """Replay demand chronologically; never reuse a spare before replenishment."""
    trucks = data["truck_count"]
    targets = {"shop": policy.shop_quantity}
    targets.update({f"truck-{i}": policy.per_truck_quantity for i in range(trucks)})
    stock = targets.copy()
    pending: list[tuple[Decimal, str]] = []
    total_spares = sum(targets.values())
    price = dec(data["unit_cost_usd"])
    investment = price * max(0, total_spares - data["existing_spares"])
    carrying = (
        price
        * total_spares
        * dec(data["annual_carrying_rate"])
        * dec(data["horizon_days"])
        / 365
    )
    loss = price * total_spares * dec(data["horizon_obsolescence_loss_fraction"])
    setup = dec(data["shop_setup_cost_usd"]) if policy.shop_quantity else Decimal(0)
    if policy.per_truck_quantity:
        setup += dec(data["fleet_setup_cost_usd"])
    stockout_cost = sum(map(dec, data["supplier_stockout_event_costs_usd"].values()))
    shop_cost = sum(map(dec, data["shop_delivery_event_costs_usd"].values()))
    events_cost = Decimal(0)
    trace: list[dict[str, Any]] = []
    served = {"truck": 0, "shop": 0, "supplier": 0}
    for event in sorted(data["events"], key=lambda e: dec(e["day"])):
        day = dec(event["day"])
        remaining = []
        for arrival, location in pending:
            if arrival <= day:
                stock[location] += 1
            else:
                remaining.append((arrival, location))
        pending = remaining
        truck = f"truck-{event['truck']}"
        location = None
        if event["covered"] and stock[truck] > 0:
            location = truck
            mode = "truck"
            cost = Decimal(0)
        elif (
            event["covered"]
            and stock["shop"] > 0
            and (not event["after_hours"] or data["shop_accessible_after_hours"])
        ):
            location = "shop"
            mode = "shop"
            cost = shop_cost
        else:
            mode = "supplier"
            cost = stockout_cost
        if location is not None:
            stock[location] -= 1
            pending.append((day + dec(data["replenishment_days"]), location))
        served[mode] += 1
        events_cost += cost
        trace.append(
            {**event, "fulfillment": mode, "incremental_event_cost_usd": money(cost)}
        )
    total = carrying + loss + setup + events_cost
    return {
        "policy": policy.identifier,
        "classification": policy.classification,
        "shop_quantity": policy.shop_quantity,
        "per_truck_quantity": policy.per_truck_quantity,
        "total_spares": total_spares,
        "target_stock_value_usd": money(price * total_spares),
        "incremental_working_capital_usd": money(investment),
        "within_capital_budget": investment
        <= dec(data["incremental_capital_budget_usd"]),
        "carrying_expense_usd": money(carrying),
        "assumed_inventory_loss_usd": money(loss),
        "setup_expense_usd": money(setup),
        "event_expense_usd": money(events_cost),
        "comparison_cost_usd": money(total),
        "events_served": served,
        "trace": trace,
    }


def run_scenario(data: dict[str, Any]) -> dict[str, Any]:
    validate_fixture(data)
    heading = {
        "id": data["id"],
        "synthetic": True,
        "warning": "Conditional research illustration; no real part purchase or savings claim.",
        "equipment_population": data["equipment_population"],
        "covered_population_assumption": data["verified_covered_population_assumption"],
        "demand_events_assumed": len(data["events"]),
    }
    if (
        not data["compatibility_confirmed_for_scenario"]
        or not data["operational_data_complete"]
    ):
        return {
            **heading,
            "recommendation": "EXCLUDED_PENDING_EVIDENCE",
            "alternatives": [],
        }
    policies = [Policy("SPECIAL_ORDER")]
    policies.extend(
        Policy("CENTRAL_SHOP_INVENTORY", shop_quantity=q) for q in (1, 2, 3)
    )
    policies.extend(
        Policy("STANDARD_TRUCK_STOCK", per_truck_quantity=q) for q in (1, 2)
    )
    alternatives = [evaluate(data, policy) for policy in policies]
    eligible = [a for a in alternatives if a["within_capital_budget"]]
    # Deterministic tie-break: lower capital, then fewer spares, then stable ID.
    best = min(
        eligible,
        key=lambda a: (
            a["comparison_cost_usd"],
            a["incremental_working_capital_usd"],
            a["total_spares"],
            a["policy"],
        ),
    )
    return {
        **heading,
        "recommendation": best["classification"],
        "selected_policy": best["policy"],
        "comparison_cost_usd": best["comparison_cost_usd"],
        "conditional_cost_difference_vs_special_order_usd": money(
            dec(alternatives[0]["comparison_cost_usd"])
            - dec(best["comparison_cost_usd"])
        ),
        "alternatives": alternatives,
    }


def sensitivity_cases(data: dict[str, Any]) -> list[dict[str, Any]]:
    cases: list[tuple[str, dict[str, Any]]] = []
    for count in (0, 1, 3, 6, 12):
        case = copy.deepcopy(data)
        case["events"] = [
            {
                "day": (i + 1) * 25,
                "truck": i % data["truck_count"],
                "after_hours": True,
                "covered": True,
            }
            for i in range(count)
        ]
        cases.append((f"assumed_events_{count}", case))
    for label, changes in (
        ("shop_closed_after_hours", {"shop_accessible_after_hours": False}),
        (
            "shop_closed_budget_1000",
            {
                "shop_accessible_after_hours": False,
                "incremental_capital_budget_usd": 1000,
            },
        ),
        ("budget_200", {"incremental_capital_budget_usd": 200}),
        (
            "supplier_event_cost_40",
            {"supplier_stockout_event_costs_usd": {"all_in_assumption": 40}},
        ),
        ("compatibility_unresolved", {"compatibility_confirmed_for_scenario": False}),
        ("operational_inputs_missing", {"operational_data_complete": False}),
    ):
        case = copy.deepcopy(data)
        case.update(changes)
        cases.append((label, case))
    clustered = copy.deepcopy(data)
    for i, event in enumerate(clustered["events"]):
        event["day"] = 30 + i
    cases.append(("clustered_3_events_in_7_day_lead_time", clustered))
    partial = copy.deepcopy(data)
    partial["verified_covered_population_assumption"] = 25
    partial["events"][1]["covered"] = False
    partial["events"][2]["covered"] = False
    cases.append(("only_25_units_covered_and_1_of_3_events_covered", partial))
    cheap = copy.deepcopy(data)
    cheap["unit_cost_usd"] = 20
    cheap["events"] = copy.deepcopy(cases[4][1]["events"])
    cases.append(("cheap_part_20_dollars_12_events", cheap))
    return [{"case": label, **run_scenario(case)} for label, case in cases]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fixture", nargs="?", type=Path, default=DEFAULT_FIXTURE)
    args = parser.parse_args()
    data = json.loads(args.fixture.read_text(encoding="utf-8"))
    print(
        json.dumps(
            {"baseline": run_scenario(data), "sensitivities": sensitivity_cases(data)},
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
