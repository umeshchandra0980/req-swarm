from __future__ import annotations

import asyncio
import time
from datetime import datetime, timezone
from typing import Any, Callable, Dict, Optional


class DataSourceConnector:
    """
    Unified data-source abstraction for ResQSwarm 2.0.
    Provides source attribution, UTC timestamps, response validation,
    TTL caching, rate-limiting, bounded retries, and honest failure reporting.
    """

    def __init__(
        self,
        source_name: str,
        cadence: str = "real-time",
        cache_ttl_sec: float = 300.0,
        min_interval_sec: float = 0.0,
        max_retries: int = 2,
    ) -> None:
        self.source_name = source_name
        self.cadence = cadence
        self.cache_ttl_sec = cache_ttl_sec
        self.min_interval_sec = min_interval_sec
        self.max_retries = max_retries
        self._cache: Dict[str, tuple[float, Any]] = {}
        self._last_call_ts: float = 0.0
        self.last_success_at: Optional[str] = None
        self.last_error: Optional[str] = None

    async def execute(
        self,
        cache_key: str,
        fetcher: Callable[[], Any],
        validator: Optional[Callable[[Any], bool]] = None,
    ) -> Dict[str, Any]:
        cached = self._cache.get(cache_key)
        if cached and (time.time() - cached[0]) < self.cache_ttl_sec:
            return {
                "ok": True,
                "status": "CONNECTED",
                "cached": True,
                "source": self.source_name,
                "cadence": self.cadence,
                "fetched_at": self.last_success_at or datetime.now(timezone.utc).isoformat(),
                "data": cached[1],
                "error": None,
            }

        if self.min_interval_sec > 0:
            elapsed = time.time() - self._last_call_ts
            if elapsed < self.min_interval_sec:
                await asyncio.sleep(self.min_interval_sec - elapsed)
        self._last_call_ts = time.time()

        last_err = ""
        for attempt in range(self.max_retries):
            try:
                raw = await fetcher()
                if validator and not validator(raw):
                    raise ValueError(f"Schema validation failed for {self.source_name}")
                now_iso = datetime.now(timezone.utc).isoformat()
                self.last_success_at = now_iso
                self.last_error = None
                self._cache[cache_key] = (time.time(), raw)
                return {
                    "ok": True,
                    "status": "CONNECTED",
                    "cached": False,
                    "source": self.source_name,
                    "cadence": self.cadence,
                    "fetched_at": now_iso,
                    "data": raw,
                    "error": None,
                }
            except Exception as exc:
                last_err = str(exc)
                if attempt < self.max_retries - 1:
                    await asyncio.sleep(0.4 * (attempt + 1))

        self.last_error = last_err
        return {
            "ok": False,
            "status": "UNAVAILABLE",
            "cached": False,
            "source": self.source_name,
            "cadence": self.cadence,
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "data": None,
            "error": last_err,
        }
