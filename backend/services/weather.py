from __future__ import annotations

import os
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"
OPENWEATHER_URL = "https://api.openweathermap.org/data/2.5/weather"

_weather_cache: Dict[str, tuple[float, Dict[str, Any]]] = {}
_WEATHER_TTL_SEC = 600.0  # 10 min

WMO_CODES: Dict[int, str] = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
}


async def fetch_city_weather(lat: float, lng: float) -> Dict[str, Any]:
    """
    Fetches real-time weather & hourly forecast from Open-Meteo (no API key required)
    and optionally enriches with OpenWeatherMap if OPENWEATHER_API_KEY is configured.
    """
    cache_key = f"{round(lat, 3)}:{round(lng, 3)}"
    cached = _weather_cache.get(cache_key)
    if cached and (time.time() - cached[0]) < _WEATHER_TTL_SEC:
        return {**cached[1], "cached": True}

    providers_used: List[Dict[str, Any]] = []
    current_data: Dict[str, Any] = {}
    hourly_forecast: List[Dict[str, Any]] = []
    errors: List[str] = []

    # 1. Open-Meteo (Primary open real-time weather & forecast)
    try:
        params = {
            "latitude": lat,
            "longitude": lng,
            "current": "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_gusts_10m,pressure_msl",
            "hourly": "temperature_2m,precipitation_probability,precipitation,rain,wind_speed_10m,weather_code",
            "forecast_days": 2,
            "timezone": "auto",
        }
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(OPEN_METEO_URL, params=params)
            resp.raise_for_status()
            data = resp.json()

        curr = data.get("current", {})
        wmo = int(curr.get("weather_code", 0))
        current_data = {
            "condition": WMO_CODES.get(wmo, f"Weather code {wmo}"),
            "weather_code": wmo,
            "temperature_c": curr.get("temperature_2m"),
            "apparent_temperature_c": curr.get("apparent_temperature"),
            "humidity_pct": curr.get("relative_humidity_2m"),
            "wind_speed_kmh": curr.get("wind_speed_10m"),
            "wind_gusts_kmh": curr.get("wind_gusts_10m"),
            "precipitation_mm": curr.get("precipitation", 0.0),
            "rain_mm": curr.get("rain", 0.0),
            "pressure_hpa": curr.get("pressure_msl"),
            "observed_at": curr.get("time"),
            "timezone": data.get("timezone", "UTC"),
        }

        hourly = data.get("hourly", {})
        times = hourly.get("time", [])
        temps = hourly.get("temperature_2m", [])
        probs = hourly.get("precipitation_probability", [])
        precips = hourly.get("precipitation", [])
        winds = hourly.get("wind_speed_10m", [])

        for i in range(min(24, len(times))):
            hourly_forecast.append(
                {
                    "time": times[i],
                    "temperature_c": temps[i] if i < len(temps) else None,
                    "precip_prob_pct": probs[i] if i < len(probs) else None,
                    "precipitation_mm": precips[i] if i < len(precips) else 0.0,
                    "wind_speed_kmh": winds[i] if i < len(winds) else None,
                }
            )

        providers_used.append(
            {
                "name": "Open-Meteo Forecast API",
                "status": "CONNECTED",
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }
        )
    except Exception as exc:
        errors.append(f"Open-Meteo failed: {exc}")
        providers_used.append({"name": "Open-Meteo Forecast API", "status": "UNAVAILABLE", "error": str(exc)})

    # 2. Optional OpenWeatherMap
    owm_key = os.getenv("OPENWEATHER_API_KEY", "").strip()
    owm_data: Optional[Dict[str, Any]] = None
    if owm_key:
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get(
                    OPENWEATHER_URL,
                    params={"lat": lat, "lon": lng, "appid": owm_key, "units": "metric"},
                )
                r.raise_for_status()
                owm_json = r.json()
                owm_data = {
                    "description": (owm_json.get("weather") or [{}])[0].get("description"),
                    "temperature_c": owm_json.get("main", {}).get("temp"),
                    "humidity_pct": owm_json.get("main", {}).get("humidity"),
                }
                providers_used.append(
                    {
                        "name": "OpenWeatherMap API",
                        "status": "CONNECTED",
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    }
                )
        except Exception as exc:
            errors.append(f"OpenWeatherMap failed: {exc}")
            providers_used.append({"name": "OpenWeatherMap API", "status": "ERROR", "error": str(exc)})
    else:
        providers_used.append(
            {
                "name": "OpenWeatherMap API",
                "status": "REQUIRES_CREDENTIALS",
                "error": "OPENWEATHER_API_KEY not configured",
            }
        )

    # 3. IMD API status (honest credential reporting)
    imd_key = os.getenv("IMD_API_KEY", "").strip()
    if imd_key:
        providers_used.append({"name": "India Meteorological Department (IMD)", "status": "CONFIGURED_PENDING_ENDPOINT"})
    else:
        providers_used.append(
            {
                "name": "India Meteorological Department (IMD)",
                "status": "REQUIRES_CREDENTIALS",
                "error": "IMD_API_KEY not configured (official IMD API requires authorized agency key)",
            }
        )

    result = {
        "current": current_data,
        "hourly_forecast": hourly_forecast,
        "openweather_cross_check": owm_data,
        "providers": providers_used,
        "errors": errors,
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "cached": False,
    }
    if current_data:
        _weather_cache[cache_key] = (time.time(), result)
    return result
