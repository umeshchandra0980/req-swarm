import asyncio
import httpx

BASE = "http://127.0.0.1:8000"


async def main():
    async with httpx.AsyncClient(base_url=BASE, timeout=45.0) as client:
        # 1. Real Groq AI Health Check
        r_ai = await client.get("/api/ai/health?probe=true")
        assert r_ai.status_code == 200
        ai = r_ai.json()
        print(f"[AI HEALTH] connected={ai['connected']}, primary={ai['primary_model']}, active={ai.get('active_model')}, latency={ai['latency_ms']}ms")
        assert ai["connected"] is True, f"Groq health failed: {ai}"

        # 2. Analyze Hyderabad (Real Nominatim + Open-Meteo + Overpass + NDMA SACHET + Groq LangGraph)
        r_hyd = await client.post("/api/agents/analyze-city", json={"city": "Hyderabad", "state": "Telangana", "country": "India"})
        assert r_hyd.status_code == 200, r_hyd.text
        hyd = r_hyd.json()
        print(f"[HYDERABAD] {hyd['city']} ({hyd['lat']}, {hyd['lng']}) | Temp: {hyd['weather']['current']['temperature_c']}°C | Facilities: {len(hyd['facilities'])} | AI: {hyd['intelligence_report']['ai_provider']}")
        assert "Groq" in hyd["intelligence_report"]["ai_provider"]

        # 3. Analyze Chennai (Second Indian city)
        r_maa = await client.post("/api/agents/analyze-city", json={"city": "Chennai", "state": "Tamil Nadu", "country": "India"})
        assert r_maa.status_code == 200, r_maa.text
        maa = r_maa.json()
        print(f"[CHENNAI] {maa['city']} ({maa['lat']}, {maa['lng']}) | Temp: {maa['weather']['current']['temperature_c']}°C | AI: {maa['intelligence_report']['ai_provider']}")

        # 4. Emergency Response + Re-plan + Agent Status
        r_em = await client.post("/api/agents/emergency-response")
        assert r_em.status_code == 200
        em = r_em.json()
        print(f"[EMERGENCY] Cycle #{em['cycle']} | Dispatches: {len(em['current_plan']['assignments'])} | Mode: {em['reasoning_mode']}")

        r_rep = await client.post("/api/agents/replan")
        assert r_rep.status_code == 200
        rep = r_rep.json()
        print(f"[REPLAN] Cycle #{rep['cycle']} | Diff: {rep['current_plan']['diff_from_previous']['summary']}")

        r_st = await client.get("/api/agents/status")
        assert r_st.status_code == 200
        st = r_st.json()
        print(f"[AGENT STATUS] {len(st['agents'])} agents, {len(st['execution_log'])} execution log entries")


if __name__ == "__main__":
    asyncio.run(main())
    print("ALL RESQSWARM 2.0 REAL API + GROQ TESTS PASSED")
