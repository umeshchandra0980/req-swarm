import asyncio
import httpx
from main import app


async def run_tests():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Start disaster simulation
        r1 = await client.post("/api/simulation/start")
        assert r1.status_code == 200
        s1 = r1.json()
        assert s1["simulation_active"] is True
        assert s1["cycle"] == 1
        plan1 = s1["current_plan"]
        assert plan1 is not None
        assert plan1["approval_status"] == "AWAITING_APPROVAL"
        assert len(plan1["assignments"]) > 0
        print(
            f"[PASS] Cycle 1: {len(plan1['assignments'])} dispatches, "
            f"{plan1['total_demand_fulfillment_pct']}% fulfillment"
        )

        # 2. Introduce ROAD_BLOCKED disruption on R-BRIDGE-1
        r2 = await client.post(
            "/api/simulation/disruption",
            json={"disruption_type": "ROAD_BLOCKED", "target_id": "R-BRIDGE-1"},
        )
        assert r2.status_code == 200
        s2 = r2.json()
        assert s2["cycle"] == 2
        plan2 = s2["current_plan"]
        assert plan2["diff_from_previous"] is not None
        for a in plan2["assignments"]:
            assert "R-BRIDGE-1" not in a["route_road_ids"], f"Blocked road used in {a['id']}!"
        print(f"[PASS] Cycle 2 (R-BRIDGE-1 blocked): {plan2['diff_from_previous']['summary']}")

        # 3. Human-in-the-loop approval
        r3 = await client.post("/api/plan/approve", json={"operator_name": "Commander Rao"})
        assert r3.status_code == 200
        s3 = r3.json()
        assert s3["current_plan"]["approval_status"] == "APPROVED"
        assert all(a["status"] == "IN_TRANSIT" for a in s3["current_plan"]["assignments"])
        print("[PASS] Human-in-the-loop approval dispatched fleet")

        # 4. Insufficient inventory / supply depletion test
        r4 = await client.post(
            "/api/simulation/disruption",
            json={"disruption_type": "SUPPLY_DEPLETION", "target_id": "S1"},
        )
        assert r4.status_code == 200
        s4 = r4.json()
        assert len(s4["current_plan"]["shortages"]) > 0
        print(
            f"[PASS] Shortage honesty check: {len(s4['current_plan']['shortages'])} shortages reported explicitly"
        )


if __name__ == "__main__":
    asyncio.run(run_tests())
    print("ALL BACKEND TESTS PASSED")
