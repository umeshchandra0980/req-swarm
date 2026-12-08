from __future__ import annotations

from typing import Any, Dict, List, Optional
from models import DeliveryPlan, Supplier


def compute_replenishment_actions(
    suppliers: List[Supplier],
    plan: Optional[DeliveryPlan],
) -> List[Dict[str, Any]]:
    """
    Supply disruption monitoring & replenishment recommendation engine.
    Detects low-stock / depleted depots and explicit plan shortages,
    and recommends ranked REORDER, REBALANCE, or SWITCH_SUPPLIER actions.
    """
    actions: List[Dict[str, Any]] = []

    # 1. Monitor depot stock thresholds
    for s in suppliers:
        if s.inventory.food_kg < 300 or s.inventory.water_l < 500 or s.inventory.medicine_kits < 60:
            actions.append(
                {
                    "action_type": "REORDER",
                    "priority": "HIGH" if s.status == "DEPLETED" else "MEDIUM",
                    "target_supplier_id": s.id,
                    "target_supplier_name": s.name,
                    "recommended_qty": {
                        "food_kg": max(0.0, round(600 - s.inventory.food_kg, 0)),
                        "water_l": max(0.0, round(1000 - s.inventory.water_l, 0)),
                        "medicine_kits": max(0, 120 - s.inventory.medicine_kits),
                    },
                    "rationale": f"{s.name} inventory below safety threshold (status: {s.status}).",
                }
            )

    # 2. Address explicit unfulfilled shortages from active DeliveryPlan
    if plan and plan.shortages:
        for sh in plan.shortages:
            actions.append(
                {
                    "action_type": "EMERGENCY_PROCUREMENT",
                    "priority": "CRITICAL",
                    "village_id": sh.village_id,
                    "village_name": sh.village_name,
                    "resource": sh.resource,
                    "deficit_qty": sh.shortage_qty,
                    "rationale": f"Unfulfilled {sh.resource} deficit ({sh.shortage_qty}) for {sh.village_name}: {sh.reason}",
                }
            )

    return actions
