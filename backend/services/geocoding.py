from __future__ import annotations

import asyncio
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx

NOMINATIM_URL = "https://nominatim.openstreetmap.org"
USER_AGENT = "ResQSwarm-DisasterIntelligence/2.0 (contact@resqswarm.local)"

_cache: Dict[str, TupleEntry] = {}  # type: ignore[name-defined]
_last_nominatim_ts: float = 0.0
_CACHE_TTL_SEC = 3600.0


class _CacheEntry:
    def __init__(self, data: Any) -> None:
        self.data = data
        self.ts = time.time()


_geo_cache: Dict[str, _CacheEntry] = {}


async def _throttle_nominatim() -> None:
    global _last_nominatim_ts
    elapsed = time.time() - _last_nominatim_ts
    if elapsed < 1.05:
        await asyncio.sleep(1.05 - elapsed)
    _last_nominatim_ts = time.time()


async def search_cities(query: str, country: Optional[str] = None, limit: int = 6) -> Dict[str, Any]:
    """Autocomplete / search cities via OpenStreetMap Nominatim."""
    q = query.strip()
    if not q:
        return {"results": [], "provider": "OpenStreetMap Nominatim", "cached": False, "error": None}

    cache_key = f"search:{q.lower()}:{(country or '').lower()}:{limit}"
    cached = _geo_cache.get(cache_key)
    if cached and (time.time() - cached.ts) < _CACHE_TTL_SEC:
        return {"results": cached.data, "provider": "OpenStreetMap Nominatim", "cached": True, "error": None}

    params: Dict[str, Any] = {
        "q": f"{q}, {country}" if country else q,
        "format": "jsonv2",
        "addressdetails": 1,
        "limit": limit,
        "featuretype": "city",
    }

    await _throttle_nominatim()
    try:
        async with httpx.AsyncClient(timeout=10.0, headers={"User-Agent": USER_AGENT}) as client:
            resp = await client.get(f"{NOMINATIM_URL}/search", params=params)
            if resp.status_code != 200:
                return {
                    "results": [],
                    "provider": "OpenStreetMap Nominatim",
                    "cached": False,
                    "error": f"Nominatim HTTP {resp.status_code}",
                }
            raw = resp.json()
            results: List[Dict[str, Any]] = []
            for item in raw:
                addr = item.get("address", {})
                city_name = (
                    addr.get("city")
                    or addr.get("town")
                    or addr.get("village")
                    or addr.get("municipality")
                    or item.get("name")
                    or q
                )
                results.append(
                    {
                        "display_name": item.get("display_name", ""),
                        "city": city_name,
                        "state": addr.get("state", ""),
                        "country": addr.get("country", ""),
                        "country_code": addr.get("country_code", "").upper(),
                        "lat": float(item["lat"]),
                        "lng": float(item["lon"]),
                        "boundingbox": [float(x) for x in item.get("boundingbox", [])],
                        "osm_type": item.get("osm_type"),
                        "osm_id": item.get("osm_id"),
                    }
                )
            _geo_cache[cache_key] = _CacheEntry(results)
            return {
                "results": results,
                "provider": "OpenStreetMap Nominatim",
                "cached": False,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "error": None,
            }
    except Exception as exc:
        return {
            "results": [],
            "provider": "OpenStreetMap Nominatim",
            "cached": False,
            "error": str(exc),
        }


async def geocode_city(
    city: str, state: Optional[str] = None, country: Optional[str] = None
) -> Dict[str, Any]:
    """Resolves a city's coordinates, admin boundaries, and metadata via Nominatim."""
    parts = [p.strip() for p in [city, state, country] if p and p.strip()]
    full_query = ", ".join(parts)
    cache_key = f"city:{full_query.lower()}"
    cached = _geo_cache.get(cache_key)
    if cached and (time.time() - cached.ts) < _CACHE_TTL_SEC:
        return {**cached.data, "cached": True}

    params = {
        "q": full_query,
        "format": "jsonv2",
        "addressdetails": 1,
        "polygon_geojson": 0,
        "limit": 1,
    }
    await _throttle_nominatim()
    try:
        async with httpx.AsyncClient(timeout=10.0, headers={"User-Agent": USER_AGENT}) as client:
            resp = await client.get(f"{NOMINATIM_URL}/search", params=params)
            resp.raise_for_status()
            items = resp.json()
            if not items:
                return {"found": False, "error": f"City '{full_query}' not found in Nominatim", "provider": "OpenStreetMap Nominatim"}
            item = items[0]
            addr = item.get("address", {})
            resolved = {
                "found": True,
                "city": addr.get("city") or addr.get("town") or addr.get("state_district") or item.get("name") or city,
                "state": addr.get("state", state or ""),
                "country": addr.get("country", country or ""),
                "display_name": item.get("display_name", full_query),
                "lat": float(item["lat"]),
                "lng": float(item["lon"]),
                "boundingbox": [float(x) for x in item.get("boundingbox", [])],
                "provider": "OpenStreetMap Nominatim",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "cached": False,
                "error": None,
            }
            _geo_cache[cache_key] = _CacheEntry(resolved)
            return resolved
    except Exception as exc:
        return {"found": False, "error": str(exc), "provider": "OpenStreetMap Nominatim"}


async def reverse_geocode(lat: float, lng: float) -> Dict[str, Any]:
    await _throttle_nominatim()
    try:
        async with httpx.AsyncClient(timeout=10.0, headers={"User-Agent": USER_AGENT}) as client:
            resp = await client.get(
                f"{NOMINATIM_URL}/reverse",
                params={"lat": lat, "lon": lng, "format": "jsonv2", "addressdetails": 1},
            )
            resp.raise_for_status()
            item = resp.json()
            addr = item.get("address", {})
            return {
                "found": True,
                "city": addr.get("city") or addr.get("town") or addr.get("village") or addr.get("county") or "Unknown",
                "state": addr.get("state", ""),
                "country": addr.get("country", ""),
                "lat": lat,
                "lng": lng,
                "provider": "OpenStreetMap Nominatim",
            }
    except Exception as exc:
        return {"found": False, "error": str(exc), "provider": "OpenStreetMap Nominatim"}
