from __future__ import annotations

import time
from datetime import datetime, timezone
from typing import Any, Dict, List

import httpx

OVERPASS_URL = "https://overpass-api.de/api/interpreter"
_facility_cache: Dict[str, tuple[float, Dict[str, Any]]] = {}
_FACILITY_TTL_SEC = 1800.0


async def fetch_emergency_facilities(lat: float, lng: float, radius_m: int = 8000) -> Dict[str, Any]:
    """
    Fetches real emergency facilities (hospitals, fire stations, police stations)
    around (lat, lng) using OpenStreetMap Overpass API.
    """
    cache_key = f"{round(lat, 2)}:{round(lng, 2)}:{radius_m}"
    cached = _facility_cache.get(cache_key)
    if cached and (time.time() - cached[0]) < _FACILITY_TTL_SEC:
        return {**cached[1], "cached": True}

    query = f"""
    [out:json][timeout:10];
    (
      node["amenity"="hospital"](around:{radius_m},{lat},{lng});
      node["amenity"="fire_station"](around:{radius_m},{lat},{lng});
      node["amenity"="police"](around:{radius_m},{lat},{lng});
    );
    out body 25;
    """
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.post(OVERPASS_URL, data={"data": query})
            resp.raise_for_status()
            data = resp.json()

        facilities: List[Dict[str, Any]] = []
        for el in data.get("elements", [])[:25]:
            tags = el.get("tags", {})
            amenity = tags.get("amenity", "facility")
            name = tags.get("name") or f"{amenity.replace('_', ' ').title()}"
            facilities.append(
                {
                    "id": str(el.get("id")),
                    "name": name,
                    "type": amenity,
                    "lat": float(el["lat"]),
                    "lng": float(el["lon"]),
                    "source": "OpenStreetMap Overpass API",
                }
            )

        result = {
            "facilities": facilities,
            "provider": "OpenStreetMap Overpass API",
            "status": "CONNECTED",
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "cached": False,
            "error": None,
        }
        _facility_cache[cache_key] = (time.time(), result)
        return result
    except Exception as exc:
        return {
            "facilities": [],
            "provider": "OpenStreetMap Overpass API",
            "status": "UNAVAILABLE",
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "cached": False,
            "error": str(exc),
        }
