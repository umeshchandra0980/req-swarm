from __future__ import annotations

import hashlib
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from typing import Any, Dict, List

import httpx

from services.base_connector import DataSourceConnector

SACHET_RSS_URL = "https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml"
USGS_INDIA_SEISMIC_URL = (
    "https://earthquake.usgs.gov/fdsnws/event/1/query"
    "?format=geojson&limit=15&minlatitude=6&maxlatitude=38&minlongitude=68&maxlongitude=98"
)

_sachet_connector = DataSourceConnector(
    source_name="NDMA SACHET CAP RSS",
    cadence="15m",
    cache_ttl_sec=600.0,
    max_retries=2,
)
_seismic_connector = DataSourceConnector(
    source_name="Seismic Feed (USGS India Region / NCS Reference)",
    cadence="5m",
    cache_ttl_sec=300.0,
    max_retries=2,
)


def _event_hash(source: str, title: str, ts: str) -> str:
    return hashlib.sha256(f"{source}|{title}|{ts}".encode("utf-8")).hexdigest()[:16]


async def ingest_india_disasters() -> Dict[str, Any]:
    """
    India-focused disaster event ingestion service:
    1. NDMA SACHET CAP alerts (with SHA-256 deduplication)
    2. India-region seismic events (latitude 6..38, longitude 68..98)
    """

    async def _fetch_sachet() -> List[Dict[str, Any]]:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True) as client:
            resp = await client.get(
                SACHET_RSS_URL,
                headers={"User-Agent": "ResQSwarm-IndiaDisasterIngestion/2.0"},
            )
            resp.raise_for_status()
            if "<rss" not in resp.text.lower():
                raise ValueError("Invalid SACHET RSS XML payload")
            root = ET.fromstring(resp.text)
            events: List[Dict[str, Any]] = []
            seen = set()
            for item in root.findall(".//item")[:30]:
                title = (item.findtext("title") or "").strip()
                desc = (item.findtext("description") or "").strip()
                pub = (item.findtext("pubDate") or "").strip()
                link = (item.findtext("link") or "").strip()
                eid = _event_hash("SACHET", title, pub)
                if eid in seen:
                    continue
                seen.add(eid)
                events.append(
                    {
                        "id": f"CAP-{eid}",
                        "category": "OFFICIAL_CAP_ALERT",
                        "title": title,
                        "description": desc[:280],
                        "issued_at": pub,
                        "link": link,
                        "source": "NDMA SACHET CAP RSS",
                    }
                )
            return events

    async def _fetch_seismic() -> List[Dict[str, Any]]:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(USGS_INDIA_SEISMIC_URL)
            resp.raise_for_status()
            data = resp.json()
            events: List[Dict[str, Any]] = []
            for feat in data.get("features", [])[:15]:
                props = feat.get("properties", {})
                coords = feat.get("geometry", {}).get("coordinates", [0, 0, 0])
                mag = props.get("mag")
                place = props.get("place", "India Region")
                ts_ms = props.get("time") or 0
                iso = datetime.fromtimestamp(ts_ms / 1000.0, tz=timezone.utc).isoformat()
                eid = _event_hash("SEISMIC", str(place), str(ts_ms))
                events.append(
                    {
                        "id": f"EQ-{eid}",
                        "category": "SEISMIC_EVENT",
                        "title": f"M{mag} Earthquake — {place}",
                        "magnitude": mag,
                        "depth_km": coords[2] if len(coords) > 2 else None,
                        "lat": coords[1] if len(coords) > 1 else None,
                        "lng": coords[0] if len(coords) > 0 else None,
                        "issued_at": iso,
                        "source": "USGS FDSNWS (India Bounding Box)",
                    }
                )
            return events

    sachet_res = await _sachet_connector.execute("sachet_india", _fetch_sachet, lambda x: isinstance(x, list))
    seismic_res = await _seismic_connector.execute("seismic_india", _fetch_seismic, lambda x: isinstance(x, list))

    combined = (sachet_res["data"] or []) + (seismic_res["data"] or [])
    return {
        "events": combined,
        "sachet": {k: sachet_res[k] for k in ("ok", "status", "source", "fetched_at", "error", "cached")},
        "seismic": {k: seismic_res[k] for k in ("ok", "status", "source", "fetched_at", "error", "cached")},
        "ingested_at": datetime.now(timezone.utc).isoformat(),
    }
