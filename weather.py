"""Small cached Open-Meteo client for the local signage player."""
import json
import math
import os
import threading
import time
import urllib.error
import urllib.request
from urllib.parse import urlencode

DEFAULT_LOCATION = {"city": "Roma", "latitude": 41.9028, "longitude": 12.4964}
CACHE_SECONDS = 600
RETRY_SECONDS = 60


def location(value, strict=False):
    if not isinstance(value, dict):
        value = {}
    city = value.get("city")
    city = city.strip()[:100] if isinstance(city, str) else DEFAULT_LOCATION["city"]
    result = {"city": city or DEFAULT_LOCATION["city"]}
    for key, limit in (("latitude", 90), ("longitude", 180)):
        try:
            number = float(value.get(key, DEFAULT_LOCATION[key]))
            if not math.isfinite(number) or not -limit <= number <= limit:
                raise ValueError()
        except (ValueError, TypeError, OverflowError):
            if strict:
                raise ValueError("Coordinate meteo non valide.") from None
            number = DEFAULT_LOCATION[key]
        result[key] = round(number, 4)
    return result


def get_json(host, path, query):
    key = os.getenv("OPEN_METEO_API_KEY", "")
    if key:
        host = "customer-" + host
        query = {**query, "apikey": key}
    url = f"https://{host}{path}?{urlencode(query)}"
    request = urllib.request.Request(url, headers={"User-Agent": "DisplayPi/0.1"})
    with urllib.request.urlopen(request, timeout=8) as response:
        return json.load(response)


def finite(value):
    return value if isinstance(value, (int, float)) and math.isfinite(value) else None


def forecast_values(result):
    current = result["current"]
    daily = result["daily"]
    dates = daily["time"]
    return {
        "current": {
            "temperature": finite(current.get("temperature_2m")),
            "humidity": finite(current.get("relative_humidity_2m")),
            "code": finite(current.get("weather_code")),
            "time": current.get("time", ""),
        },
        "tomorrow": {
            "date": dates[1],
            "temperatureMin": finite(daily["temperature_2m_min"][1]),
            "temperatureMax": finite(daily["temperature_2m_max"][1]),
            "rain": finite(daily["precipitation_probability_max"][1]),
            "code": finite(daily["weather_code"][1]),
        },
        "timeZone": result.get("timezone", ""),
    }


class WeatherService:
    def __init__(self, store):
        self.store = store
        self.lock = threading.Lock()
        self.cache = store.read("weather-cache.json", {})
        self.attempted = {}

    def forecast(self, config):
        config = location(config, strict=True)
        cache_key = f'{config["latitude"]},{config["longitude"]}'
        with self.lock:
            now = time.time()
            saved = self.cache.get(cache_key)
            if saved and now - saved["updatedAt"] < CACHE_SECONDS:
                return {**saved, "stale": False}
            if now - self.attempted.get(cache_key, 0) >= RETRY_SECONDS:
                self.attempted[cache_key] = now
                try:
                    raw = get_json("api.open-meteo.com", "/v1/forecast", {
                        "latitude": config["latitude"], "longitude": config["longitude"],
                        "current": "temperature_2m,relative_humidity_2m,weather_code",
                        "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
                        "forecast_days": 2, "timezone": "auto",
                    })
                    data = {**forecast_values(raw), "available": True, "updatedAt": time.time()}
                    self.cache[cache_key] = data
                    try:
                        self.store.write("weather-cache.json", self.cache)
                    except OSError:
                        pass  # The current in-memory forecast is still useful.
                    return {**data, "stale": False}
                except (OSError, ValueError, KeyError, TypeError, IndexError):
                    pass
            if saved:
                return {**saved, "stale": True}
            return {"available": False, "error": "Meteo temporaneamente non disponibile."}

    def search(self, query):
        query = str(query).strip()[:100]
        if len(query) < 2:
            raise ValueError("Scrivi almeno due caratteri per cercare una località.")
        try:
            data = get_json("geocoding-api.open-meteo.com", "/v1/search", {
                "name": query, "count": 8, "language": "it", "format": "json",
            })
        except (OSError, ValueError):
            raise ValueError("Ricerca località temporaneamente non disponibile.") from None
        results = []
        for item in data.get("results", []):
            result = location({"city": item.get("name"), "latitude": item.get("latitude"),
                               "longitude": item.get("longitude")}, strict=True)
            result["description"] = ", ".join(filter(None, (item.get("admin1"), item.get("country"))))
            results.append(result)
        return results
