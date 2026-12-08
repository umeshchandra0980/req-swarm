from __future__ import annotations

import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, TypedDict

from langgraph.graph import END, StateGraph

from services.groq_client import PRIMARY_MODEL, groq_structured_call


class CityAnalysisState(TypedDict):
    city: str
    state: str
    country: str
    lat: float
    lng: float
    display_name: str
    boundingbox: List[float]
    weather: Dict[str, Any]
    alerts: Dict[str, Any]
    facilities: List[Dict[str, Any]]
    city_context: Dict[str, Any]
    weather_analysis: Dict[str, Any]
    risk_assessments: List[Dict[str, Any]]
    intelligence_report: Dict[str, Any]
    execution_log: List[Dict[str, Any]]


def _deterministic_risks(weather: Dict[str, Any], alerts: Dict[str, Any], city: str) -> List[Dict[str, Any]]:
    curr = weather.get("current", {})
    hourly = weather.get("hourly_forecast", [])
    temp = float(curr.get("temperature_c") or 0)
    wind = float(curr.get("wind_speed_kmh") or 0)
    rain = float(curr.get("rain_mm") or 0)
    wmo = int(curr.get("weather_code") or 0)
    max_prob = max((float(h.get("precip_prob_pct") or 0) for h in hourly), default=0.0)
    max_precip_24h = sum(float(h.get("precipitation_mm") or 0) for h in hourly[:24])
    now = datetime.now(timezone.utc).isoformat()

    official_count = len(alerts.get("official_alerts", []))
    base_src = "Open-Meteo Observed & 24h Forecast"

    return [
        {
            "hazard_type": "Heavy Rainfall",
            "risk_category": "HIGH" if max_precip_24h >= 50 or rain >= 10 else ("MODERATE" if max_precip_24h >= 15 else "LOW"),
            "geographic_relevance": f"{city} urban & low-lying drainage zones",
            "source": base_src,
            "assessment_type": "OBSERVED_AND_FORECAST",
            "issued_at": now,
            "validity_period": "Next 24 hours",
            "evidence": f"Current rain: {rain} mm; 24h forecast accumulation: {max_precip_24h:.1f} mm; peak precip probability: {max_prob:.0f}%.",
        },
        {
            "hazard_type": "Flood-Related Weather Risk",
            "risk_category": "MODERATE" if max_precip_24h >= 40 else "LOW",
            "geographic_relevance": f"{city} floodplains (weather-derived only; no river gauge telemetry)",
            "source": base_src,
            "assessment_type": "FORECAST_RISK_ASSESSMENT",
            "issued_at": now,
            "validity_period": "Next 24 hours",
            "evidence": f"24h rainfall total {max_precip_24h:.1f} mm. Note: Rain alone does not confirm active flooding without official gauge/NDMA confirmation.",
        },
        {
            "hazard_type": "Heatwave",
            "risk_category": "HIGH" if temp >= 42 else ("MODERATE" if temp >= 37 else "LOW"),
            "geographic_relevance": f"{city} metropolitan area",
            "source": base_src,
            "assessment_type": "OBSERVED_WEATHER",
            "issued_at": now,
            "validity_period": "Current observation",
            "evidence": f"Observed temperature: {temp}°C (apparent {curr.get('apparent_temperature_c')}°C).",
        },
        {
            "hazard_type": "Thunderstorm",
            "risk_category": "HIGH" if wmo >= 95 else ("MODERATE" if max_prob >= 65 else "LOW"),
            "geographic_relevance": f"{city} region",
            "source": base_src,
            "assessment_type": "OBSERVED_AND_FORECAST",
            "issued_at": now,
            "validity_period": "Next 24 hours",
            "evidence": f"WMO weather code {wmo} ({curr.get('condition')}); max precip probability {max_prob:.0f}%.",
        },
        {
            "hazard_type": "Strong Winds",
            "risk_category": "HIGH" if wind >= 50 else ("MODERATE" if wind >= 30 else "LOW"),
            "geographic_relevance": f"{city} exposed corridors",
            "source": base_src,
            "assessment_type": "OBSERVED_WEATHER",
            "issued_at": now,
            "validity_period": "Current observation",
            "evidence": f"Observed wind speed {wind} km/h, gusts {curr.get('wind_gusts_kmh')} km/h.",
        },
        {
            "hazard_type": "Official CAP / Cyclone Warnings",
            "risk_category": "HIGH" if official_count > 0 else "LOW",
            "geographic_relevance": f"{city} / {alerts.get('checked_at', '')}",
            "source": "NDMA SACHET CAP Feed / IMD Status",
            "assessment_type": "OFFICIAL_GOVERNMENT_WARNING",
            "issued_at": now,
            "validity_period": "Active feed check",
            "evidence": f"{official_count} matching official CAP alert(s) found in NDMA SACHET RSS feed.",
        },
    ]


async def run_city_intelligence_graph(initial_state: CityAnalysisState) -> CityAnalysisState:
    """
    4-Agent LangGraph workflow for City Intelligence:
      City Intelligence Agent -> Weather Analysis Agent -> Disaster Risk Agent -> Master Orchestrator Agent
    """

    async def city_intelligence_node(state: CityAnalysisState) -> CityAnalysisState:
        t0 = time.perf_counter()
        facilities = state["facilities"]
        hosp = sum(1 for f in facilities if f.get("type") == "hospital")
        fire = sum(1 for f in facilities if f.get("type") == "fire_station")
        police = sum(1 for f in facilities if f.get("type") == "police")

        state["city_context"] = {
            "city": state["city"],
            "state": state["state"],
            "country": state["country"],
            "coordinates": {"lat": state["lat"], "lng": state["lng"]},
            "facility_counts": {"hospitals": hosp, "fire_stations": fire, "police": police, "total": len(facilities)},
            "data_source": "OpenStreetMap Nominatim & Overpass API",
        }
        dur = round((time.perf_counter() - t0) * 1000, 1)
        state["execution_log"].append(
            {
                "agent": "City Intelligence Agent",
                "model": "deterministic-geospatial",
                "status": "COMPLETED",
                "duration_ms": dur,
                "tokens": 0,
                "result": f"Resolved {state['city']} ({state['lat']:.4f}, {state['lng']:.4f}) with {len(facilities)} emergency facilities.",
            }
        )
        return state

    async def weather_analysis_node(state: CityAnalysisState) -> CityAnalysisState:
        curr = state["weather"].get("current", {})
        hourly = state["weather"].get("hourly_forecast", [])[:12]
        sys_p = (
            "You are the ResQSwarm Weather Analysis Agent. Analyze ONLY the provided observed weather and forecast JSON. "
            "Never invent temperatures, rainfall, or warnings. Return a JSON object with keys: "
            "summary (string), trend_next_12h (string), anomaly_flags (array of strings), confidence (HIGH|MEDIUM|LOW)."
        )
        usr_p = f"City: {state['city']}, {state['state']}, {state['country']}.\nObserved: {curr}\nNext 12h: {hourly}"
        parsed, meta = groq_structured_call(sys_p, usr_p, model_preference=PRIMARY_MODEL, max_tokens=450)

        if parsed:
            state["weather_analysis"] = parsed
        else:
            state["weather_analysis"] = {
                "summary": f"Observed {curr.get('condition', 'N/A')} at {curr.get('temperature_c', 'N/A')}°C, humidity {curr.get('humidity_pct', 'N/A')}%, wind {curr.get('wind_speed_kmh', 'N/A')} km/h.",
                "trend_next_12h": "Derived from Open-Meteo 24h hourly forecast.",
                "anomaly_flags": [],
                "confidence": "MEDIUM",
            }

        state["execution_log"].append(
            {
                "agent": "Weather Analysis Agent",
                "model": meta["model"],
                "status": meta["status"],
                "duration_ms": meta["duration_ms"],
                "tokens": meta.get("prompt_tokens", 0) + meta.get("completion_tokens", 0),
                "error": meta.get("error"),
                "result": state["weather_analysis"].get("summary", ""),
            }
        )
        return state

    async def disaster_risk_node(state: CityAnalysisState) -> CityAnalysisState:
        baseline_risks = _deterministic_risks(state["weather"], state["alerts"], state["city"])
        sys_p = (
            "You are the ResQSwarm Disaster Risk Agent. Review the deterministic hazard matrix and official alerts. "
            "Never label an area as flooded merely because it is raining. Clearly separate observed weather, forecast risk, "
            "and official warnings. Return JSON with key 'risk_adjustments': array of {hazard_type, note}."
        )
        usr_p = (
            f"City: {state['city']}.\nWeather Analysis: {state['weather_analysis']}\n"
            f"Official Alerts: {state['alerts'].get('official_alerts', [])}\nBaseline Matrix: {baseline_risks}"
        )
        parsed, meta = groq_structured_call(sys_p, usr_p, model_preference=PRIMARY_MODEL, max_tokens=500)
        if parsed and isinstance(parsed.get("risk_adjustments"), list):
            notes_by_type = {a.get("hazard_type"): a.get("note") for a in parsed["risk_adjustments"] if isinstance(a, dict)}
            for r in baseline_risks:
                if r["hazard_type"] in notes_by_type and notes_by_type[r["hazard_type"]]:
                    r["ai_note"] = notes_by_type[r["hazard_type"]]

        state["risk_assessments"] = baseline_risks
        state["execution_log"].append(
            {
                "agent": "Disaster Risk Agent",
                "model": meta["model"],
                "status": meta["status"],
                "duration_ms": meta["duration_ms"],
                "tokens": meta.get("prompt_tokens", 0) + meta.get("completion_tokens", 0),
                "error": meta.get("error"),
                "result": f"Evaluated {len(baseline_risks)} hazard dimensions using observed telemetry + official CAP feeds.",
            }
        )
        return state

    async def master_orchestrator_node(state: CityAnalysisState) -> CityAnalysisState:
        sys_p = (
            "You are the ResQSwarm Master Orchestrator Agent. Synthesize the verified city context, weather analysis, "
            "official warnings, and risk assessments into a factual City Intelligence Report. "
            "Do NOT invent any alerts or numbers. Explicitly mention missing data or unconfigured providers in information_gaps. "
            "Return JSON with keys: title, current_environmental_conditions, officially_reported_warnings, "
            "potential_concerns (array of strings), areas_requiring_verification (array of strings), "
            "preparedness_recommendations (array of strings), information_gaps (array of strings)."
        )
        usr_p = (
            f"City: {state['city']}, {state['state']}, {state['country']}\n"
            f"Weather Analysis: {state['weather_analysis']}\n"
            f"Official Alerts: {state['alerts']}\n"
            f"Risk Matrix: {state['risk_assessments']}\n"
            f"Facilities: {state['city_context'].get('facility_counts')}"
        )
        parsed, meta = groq_structured_call(sys_p, usr_p, model_preference=PRIMARY_MODEL, max_tokens=850)

        if parsed and parsed.get("current_environmental_conditions"):
            report = parsed
        else:
            curr = state["weather"].get("current", {})
            official = state["alerts"].get("official_alerts", [])
            report = {
                "title": f"{state['city']} City Intelligence",
                "current_environmental_conditions": (
                    f"{curr.get('condition', 'Observed conditions')} at {curr.get('temperature_c', 'N/A')}°C, "
                    f"humidity {curr.get('humidity_pct', 'N/A')}%, wind {curr.get('wind_speed_kmh', 'N/A')} km/h."
                ),
                "officially_reported_warnings": (
                    f"{len(official)} official NDMA SACHET warning(s) active."
                    if official
                    else "No matching official CAP warnings detected in NDMA SACHET feed for this city."
                ),
                "potential_concerns": [
                    f"{r['hazard_type']}: {r['risk_category']} ({r['evidence']})"
                    for r in state["risk_assessments"]
                    if r["risk_category"] in ("MODERATE", "HIGH")
                ] or ["No elevated weather hazards detected in current 24h window."],
                "areas_requiring_verification": [
                    "Local municipal drainage & ward-level river gauge telemetry (not publicly exposed via open APIs)."
                ],
                "preparedness_recommendations": [
                    "Monitor official NDMA SACHET and state disaster management bulletins.",
                    "Keep emergency contacts and nearest hospital/fire station locations accessible.",
                ],
                "information_gaps": [
                    p.get("name") + ": " + (p.get("error") or p.get("status"))
                    for p in state["weather"].get("providers", []) + state["alerts"].get("providers", [])
                    if p.get("status") != "CONNECTED"
                ],
            }

        report["generated_at"] = datetime.now(timezone.utc).isoformat()
        report["ai_provider"] = f"Groq ({meta['model']})" if meta["status"] == "SUCCESS" else "Deterministic Fallback"
        state["intelligence_report"] = report

        state["execution_log"].append(
            {
                "agent": "Master Orchestrator Agent",
                "model": meta["model"],
                "status": meta["status"],
                "duration_ms": meta["duration_ms"],
                "tokens": meta.get("prompt_tokens", 0) + meta.get("completion_tokens", 0),
                "error": meta.get("error"),
                "result": f"Compiled {report.get('title', state['city'])} report ({report['ai_provider']}).",
            }
        )
        return state

    graph = StateGraph(CityAnalysisState)
    graph.add_node("city_intelligence", city_intelligence_node)
    graph.add_node("weather_analysis", weather_analysis_node)
    graph.add_node("disaster_risk", disaster_risk_node)
    graph.add_node("master_orchestrator", master_orchestrator_node)

    graph.set_entry_point("city_intelligence")
    graph.add_edge("city_intelligence", "weather_analysis")
    graph.add_edge("weather_analysis", "disaster_risk")
    graph.add_edge("disaster_risk", "master_orchestrator")
    graph.add_edge("master_orchestrator", END)

    app = graph.compile()
    return await app.ainvoke(initial_state)
