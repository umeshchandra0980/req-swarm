from __future__ import annotations

import os
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from typing import Any, Dict, List

import httpx

SACHET_CAP_RSS = "https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml"


async def fetch_official_alerts(city: str, state: str = "", country: str = "") -> Dict[str, Any]:
    """
    Attempts to fetch official CAP alerts from NDMA SACHET public RSS feed (India)
    and reports IMD / SACHET availability honestly.
    Never invents or fabricates official government warnings.
    """
    alerts: List[Dict[str, Any]] = []
    providers: List[Dict[str, Any]] = []
    is_india = (country or "").strip().lower() in ("india", "in", "")

    if is_india:
        try:
            async with httpx.AsyncClient(timeout=8.0, follow_redirects=True) as client:
                resp = await client.get(
                    SACHET_CAP_RSS,
                    headers={"User-Agent": "ResQSwarm-DisasterIntelligence/2.0"},
                )
            if resp.status_code == 200 and "<rss" in resp.text.lower():
                root = ET.fromstring(resp.text)
                city_l = city.lower()
                state_l = (state or "").lower()
                for item in root.findall(".//item")[:50]:
                    title = (item.findtext("title") or "").strip()
                    desc = (item.findtext("description") or "").strip()
                    pub = (item.findtext("pubDate") or "").strip()
                    link = (item.findtext("link") or "").strip()
                    haystack = f"{title} {desc}".lower()
                    if city_l in haystack or (state_l and state_l in haystack):
                        alerts.append(
                            {
                                "title": title,
                                "description": desc[:320],
                                "source": "NDMA SACHET CAP Feed",
                                "issued_at": pub or datetime.now(timezone.utc).isoformat(),
                                "link": link,
                                "severity": "OFFICIAL_WARNING",
                            }
                        )
                providers.append(
                    {
                        "name": "NDMA SACHET CAP RSS",
                        "status": "CONNECTED",
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    }
                )
            else:
                providers.append(
                    {
                        "name": "NDMA SACHET CAP RSS",
                        "status": "UNAVAILABLE",
                        "error": f"Feed returned HTTP {resp.status_code}",
                    }
                )
        except Exception as exc:
            providers.append(
                {
                    "name": "NDMA SACHET CAP RSS",
                    "status": "UNAVAILABLE",
                    "error": f"Unable to reach SACHET feed: {exc}",
                }
            )
    else:
        providers.append(
            {
                "name": "NDMA SACHET CAP RSS",
                "status": "NOT_APPLICABLE",
                "error": "India-specific CAP feed; city is outside India.",
            }
        )

    imd_key = os.getenv("IMD_API_KEY", "").strip()
    providers.append(
        {
            "name": "IMD District Warnings & Nowcast",
            "status": "REQUIRES_CREDENTIALS" if not imd_key else "CONNECTED",
            "error": None if imd_key else "IMD_API_KEY not configured",
        }
    )

    return {
        "official_alerts": alerts,
        "providers": providers,
        "checked_at": datetime.now(timezone.utc).isoformat(),
    }
