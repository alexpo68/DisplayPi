"""DisplayPi local server, with no third-party runtime dependencies."""
import argparse
import base64
import binascii
import json
import hmac
import ipaddress
import mimetypes
import os
import re
import secrets
import subprocess
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs

from ai import PROVIDERS, generate
from weather import WeatherService, location

STATIC = Path(__file__).parent / "static"
ANDROID_APK = Path(__file__).parent / "android" / "DisplayPi-Android.apk"
IMAGE_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
ASSET_RE = re.compile(r"[a-f0-9]{32}\.(jpg|png|webp)")
MAX_BODY = 24 * 1024 * 1024
FONTS = ["Arial", "Georgia", "Verdana", "Trebuchet MS", "Courier New"]
PRIVATE_NETWORKS = tuple(ipaddress.IPv4Network(cidr) for cidr in (
    "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16",
))
PIN_RE = re.compile(r"[0-9]{4,8}")
WIFI_HELPER = Path("/usr/local/libexec/displaypi-change-wifi")


def initial_state():
    return {
        "name": "Accoglienza", "width": 1920, "height": 1080,
        "background": "#113b36", "fit": "contain", "hdmi": "auto",
        "widgets": [
            {"id": "welcome", "type": "text", "name": "Titolo", "x": 110, "y": 120, "w": 1320, "h": 140,
             "text": "Benvenuti!", "font": "Georgia", "size": 115, "color": "#ffffff", "bg": "#113b36", "align": "left", "bold": False, "padding": 0, "asset": "", "original": "", "maxChars": 35, "imageFit": "cover", "radius": 0},
            {"id": "subtitle", "type": "text", "name": "Messaggio", "x": 115, "y": 300, "w": 1120, "h": 220,
             "text": "Le informazioni che cerchi,\nsempre a portata di sguardo.", "font": "Arial", "size": 57, "color": "#d0e9d8", "bg": "#113b36", "align": "left", "bold": False, "padding": 0, "asset": "", "original": "", "maxChars": 100, "imageFit": "cover", "radius": 0},
            {"id": "time", "type": "clock", "name": "Orologio", "x": 1310, "y": 100, "w": 490, "h": 110,
             "text": "", "font": "Arial", "size": 76, "color": "#d0e9d8", "bg": "#113b36", "align": "right", "bold": False, "padding": 0, "asset": "", "original": "", "maxChars": 30, "imageFit": "cover", "radius": 0},
            {"id": "notice", "type": "text", "name": "Riquadro informativo", "x": 115, "y": 665, "w": 1690, "h": 300,
             "text": "Uno spazio per le tue idee.\nPersonalizza questo schermo dal pannello di amministrazione.", "font": "Arial", "size": 48, "color": "#103a34", "bg": "#e6e9ce", "align": "left", "bold": False, "padding": 50, "asset": "", "original": "", "maxChars": 160, "imageFit": "cover", "radius": 32},
        ],
    }


def integer(value, low, high, default):
    try:
        return max(low, min(high, int(value)))
    except (ValueError, TypeError, OverflowError):
        return max(low, min(high, default))


def color(value, default):
    return value if isinstance(value, str) and re.fullmatch(r"#[0-9a-fA-F]{6}", value) else default


def string(value, maximum, default=""):
    return value[:maximum] if isinstance(value, str) else default


def choice(value, options, default):
    return value if value in options else default


def asset_name(value):
    return value if isinstance(value, str) and ASSET_RE.fullmatch(value) else ""


def validate_widgets(items, width, height):
    widgets = []
    for item in items[:60]:
        w = integer(item.get("w"), 60, width, 400)
        h = integer(item.get("h"), 40, height, 180)
        widget = {
            "id": string(item.get("id"), 80) or secrets.token_hex(8),
            "type": choice(item.get("type"), ["text", "image", "clock", "weather"], "text"),
            "name": string(item.get("name"), 80, "Riquadro"),
            "x": integer(item.get("x"), 0, width - w, 0), "y": integer(item.get("y"), 0, height - h, 0),
            "w": w, "h": h, "text": string(item.get("text"), 5000),
            "size": integer(item.get("size"), 12, 300, 52),
            "font": choice(item.get("font"), FONTS, "Arial"),
            "color": color(item.get("color"), "#ffffff"), "bg": color(item.get("bg"), "#113b36"),
            "align": choice(item.get("align"), ["left", "center", "right"], "left"),
            "bold": bool(item.get("bold")), "padding": integer(item.get("padding"), 0, 150, 16),
            "radius": integer(item.get("radius"), 0, 120, 0),
            "asset": asset_name(item.get("asset")), "original": asset_name(item.get("original")),
            "maxChars": integer(item.get("maxChars"), 1, 1500, 140),
            "imageFit": choice(item.get("imageFit"), ["cover", "contain"], "cover"),
        }
        if widget["type"] == "weather":
            widget["weatherMode"] = choice(item.get("weatherMode"), ["both", "now", "tomorrow"], "both")
        if widget["id"] not in [w["id"] for w in widgets]:
            widgets.append(widget)
    return widgets


def validate_state(raw):
    width = integer(raw.get("width"), 320, 3840, 1920)
    height = integer(raw.get("height"), 240, 2160, 1080)
    name = string(raw.get("name"), 100, "Schermo") or "Schermo"
    # Preserve the single page of previous releases as the first slide.
    if not isinstance(raw.get("slides"), list):
        raw = {**raw, "slides": [{
            "id": "slide-1", "name": name, "background": raw.get("background", "#113b36"),
            "widgets": raw.get("widgets", []), "enabled": True, "duration": None,
        }]}
    slides = []
    seen = set()
    for item in raw["slides"]:
        if not isinstance(item, dict):
            continue
        identity = string(item.get("id"), 80) or secrets.token_hex(8)
        if identity in seen:
            identity = secrets.token_hex(8)
        seen.add(identity)
        duration = item.get("duration")
        slides.append({
            "id": identity, "name": string(item.get("name"), 100, "Slide") or "Slide",
            "background": color(item.get("background"), "#113b36"),
            "enabled": bool(item.get("enabled", True)),
            "duration": None if duration is None or duration == "" else integer(duration, 1, 3600, 12),
            "widgets": validate_widgets(item.get("widgets", []), width, height),
        })
    if not slides:
        slides.append({"id": "slide-1", "name": "Slide 1", "background": "#113b36",
                       "enabled": True, "duration": None, "widgets": []})
    return {
        "name": name, "width": width, "height": height,
        "fit": choice(raw.get("fit"), ["contain", "cover", "stretch"], "contain"),
        "hdmi": choice(raw.get("hdmi"), ["auto", "1280x720", "1920x1080"], "auto"),
        "defaultDuration": integer(raw.get("defaultDuration"), 1, 3600, 12),
        "revision": integer(raw.get("revision"), 0, 2**53-2, 0),
        "weather": location(raw.get("weather")),
        "slides": slides,
    }


class Store:
    def __init__(self, path):
        self.root = path
        self.root.mkdir(parents=True, exist_ok=True)
        self.assets = path / "assets"
        self.assets.mkdir(exist_ok=True)
        self.lock = threading.RLock()
        self.player = None
        saved = self.read("state.json", initial_state())
        canonical = validate_state(saved)
        if saved != canonical:
            self.write("state.json", canonical)
        self.weather = WeatherService(self)

    def read(self, name, default):
        with self.lock:
            try:
                return json.loads((self.root / name).read_text())
            except FileNotFoundError:
                return default

    def write(self, name, data):
        with self.lock:
            dest = self.root / name
            temp = self.root / (name + ".tmp")
            fd = os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, "w") as stream:
                json.dump(data, stream, ensure_ascii=False)
            os.replace(temp, dest)

    def image(self, data_url):
        try:
            prefix, payload = data_url.split(";base64,", 1)
            mime = prefix.removeprefix("data:")
            binary = base64.b64decode(payload, validate=True)
            extension = IMAGE_TYPES[mime]
        except (ValueError, KeyError, AttributeError, binascii.Error):
            raise ValueError("Formato immagine non supportato. Usa JPEG, PNG o WebP.") from None
        signature_ok = (mime == "image/jpeg" and binary.startswith(b"\xff\xd8\xff") or
            mime == "image/png" and binary.startswith(b"\x89PNG\r\n\x1a\n") or
            mime == "image/webp" and binary.startswith(b"RIFF") and binary[8:12] == b"WEBP")
        if not signature_ok or len(binary) > 16 * 1024 * 1024:
            raise ValueError("Immagine non valida oppure troppo grande (massimo 16 MB).")
        name = secrets.token_hex(16) + extension
        (self.assets / name).write_bytes(binary)
        return name

    def provider(self, provider):
        defaults = PROVIDERS[provider]
        saved = self.read("providers.json", {}).get(provider, {})
        key = saved.get("key") or os.getenv("OPENAI_API_KEY" if provider == "openai" else "GEMINI_API_KEY", "")
        return {"key": key, "text_model": saved.get("text_model", defaults["text_model"]),
                "image_model": saved.get("image_model", defaults["image_model"])}

    def public_providers(self):
        return {key: {"name": value["name"], "pricing": value["pricing"],
                      "configured": bool(self.provider(key)["key"]),
                      "text_model": self.provider(key)["text_model"],
                      "image_model": self.provider(key)["image_model"]} for key, value in PROVIDERS.items()}


class Handler(BaseHTTPRequestHandler):
    server_version = "DisplayPi/0.1"

    @property
    def store(self):
        return self.server.store

    def log_message(self, fmt, *args):
        return

    def send_data(self, status, data, mime, cache="no-store", attachment=None):
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", cache)
        self.send_header("X-Content-Type-Options", "nosniff")
        if attachment:
            self.send_header("Content-Disposition", f'attachment; filename="{attachment}"')
        self.end_headers()
        self.wfile.write(data)

    def json(self, data, status=200):
        self.send_data(status, json.dumps(data, ensure_ascii=False).encode(), "application/json; charset=utf-8")

    def read_json(self):
        size = int(self.headers.get("Content-Length", "0"))
        if size <= 0 or size > MAX_BODY:
            raise ValueError("Richiesta vuota o troppo grande.")
        return json.loads(self.rfile.read(size))

    def file(self, path, cache="no-store"):
        if not path.is_file():
            return self.json({"error": "File non trovato."}, 404)
        mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        self.send_data(200, path.read_bytes(), mime, cache)

    def authorized(self):
        pin = getattr(self.server, "lan_pin", None)
        if pin is None:
            return True
        if getattr(self.server, "device_mode", False):
            address = ipaddress.IPv4Address(self.client_address[0])
            if address.is_loopback:
                return True
            if not any(address in network for network in PRIVATE_NETWORKS):
                self.json({"error": "Accesso consentito solo dalla rete locale."}, 403)
                return False
        expected = "Basic " + base64.b64encode(f"displaypi:{pin}".encode()).decode()
        if hmac.compare_digest(self.headers.get("Authorization", ""), expected):
            return True
        data = b'Accesso DisplayPi: utente displaypi e PIN locale.'
        self.send_response(401)
        self.send_header("WWW-Authenticate", 'Basic realm="DisplayPi", charset="UTF-8"')
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)
        return False

    def do_GET(self):
        if not self.authorized():
            return
        path = urlparse(self.path).path
        if path in ["/", "/admin"]:
            return self.file(STATIC / "admin.html")
        if path == "/display":
            return self.file(STATIC / "display.html")
        if path == "/android":
            if not ANDROID_APK.is_file():
                return self.json({"error": "App Android non disponibile."}, 404)
            return self.send_data(200, ANDROID_APK.read_bytes(), "application/vnd.android.package-archive", attachment="DisplayPi-Android.apk")
        if path == "/api/state":
            return self.json(self.store.read("state.json", None))
        if path == "/api/providers":
            return self.json(self.store.public_providers())
        if path == "/api/player":
            return self.json(self.store.player or {})
        if path == "/api/access":
            enabled = getattr(self.server, "device_mode", False)
            return self.json({"enabled": enabled, "ssid": "DisplayPi",
                              "wifiAvailable": enabled and WIFI_HELPER.is_file()})
        if path == "/api/weather":
            query = parse_qs(urlparse(self.path).query)
            config = self.store.read("state.json", {})["weather"]
            if "latitude" in query or "longitude" in query:
                config = {**config, **{key: query[key][0] for key in ("latitude", "longitude") if key in query}}
            try:
                result = self.store.weather.forecast(config)
            except ValueError as error:
                return self.json({"error": str(error)}, 400)
            return self.json(result, 200 if result.get("available") else 503)
        if path == "/api/weather/search":
            query = parse_qs(urlparse(self.path).query)
            try:
                return self.json(self.store.weather.search(query.get("q", [""])[0]))
            except ValueError as error:
                return self.json({"error": str(error)}, 400)
        if path.startswith("/static/") and path[8:] in [
            "admin.css", "admin.js", "display.css", "display.js", "renderer.js", "playlist.js", "weather-view.js", "local-ai.js"
        ]:
            return self.file(STATIC / path[8:])
        if path.startswith("/assets/") and asset_name(path[8:]):
            return self.file(self.store.assets / path[8:], "public, max-age=31536000, immutable")
        return self.json({"error": "Pagina non trovata."}, 404)

    def do_POST(self):
        self.mutate()

    def do_PUT(self):
        self.mutate()

    def mutate(self):
        if not self.authorized():
            return
        try:
            # This prototype defaults to loopback; reject cross-origin browser writes.
            origin = self.headers.get("Origin")
            if origin and urlparse(origin).netloc != self.headers.get("Host"):
                return self.json({"error": "Origine non autorizzata."}, 403)
            path = urlparse(self.path).path
            data = self.read_json()
            if path in ("/api/access/pin", "/api/access/wifi") and self.command == "POST":
                if not getattr(self.server, "device_mode", False):
                    return self.json({"error": "Impostazione disponibile sul Raspberry."}, 403)
                with self.store.lock:
                    current_pin = data.get("currentPin", "")
                    if not isinstance(current_pin, str) or not PIN_RE.fullmatch(current_pin) or not hmac.compare_digest(current_pin, self.server.lan_pin):
                        return self.json({"error": "PIN attuale non corretto."}, 400)
                    if path == "/api/access/pin":
                        new_pin = data.get("pin", "")
                        if not isinstance(new_pin, str) or not PIN_RE.fullmatch(new_pin):
                            raise ValueError("Il nuovo PIN deve contenere da 4 a 8 cifre.")
                        self.store.write("access.json", {"pin": new_pin})
                        self.server.lan_pin = new_pin
                    else:
                        password = data.get("password", "")
                        if not isinstance(password, str) or not re.fullmatch(r"[ -~]{8,63}", password):
                            raise ValueError("La password Wi-Fi deve contenere da 8 a 63 caratteri ASCII.")
                        try:
                            subprocess.run(["/usr/bin/sudo", "-n", str(WIFI_HELPER)],
                                           input=password + "\n", text=True, capture_output=True,
                                           timeout=15, check=True)
                        except (OSError, subprocess.SubprocessError):
                            return self.json({"error": "Impossibile aggiornare la rete Wi-Fi. Riprova."}, 503)
                return self.json({"ok": True})
            if path == "/api/state" and self.command == "PUT":
                state = validate_state(data)
                with self.store.lock:
                    current = self.store.read("state.json", None)
                    if "revision" not in data and ("slides" not in data and current["revision"] != 0):
                        return self.json({"error": "Aggiorna il pannello per pubblicare la sequenza di slide."}, 409)
                    if state["revision"] != current["revision"]:
                        return self.json({"error": "La pagina pubblicata è cambiata. La tua bozza è ancora disponibile."}, 409)
                    state["revision"] = current["revision"] + 1
                    self.store.write("state.json", state)
                return self.json(state)
            if path == "/api/assets":
                original = self.store.image(data["original"]) if data.get("original") else ""
                asset = self.store.image(data["data"])
                return self.json({"asset": asset, "original": original or asset}, 201)
            if path == "/api/player":
                if getattr(self.server, "device_mode", False) and not ipaddress.IPv4Address(self.client_address[0]).is_loopback:
                    return self.json({"ok": True})
                self.store.player = {
                    "width": integer(data.get("width"), 0, 10000, 0),
                    "height": integer(data.get("height"), 0, 10000, 0),
                    "slideId": string(data.get("slideId"), 80), "slideName": string(data.get("slideName"), 100),
                    "updated": time.time(),
                }
                return self.json({"ok": True})
            if path == "/api/providers":
                provider = data.get("provider")
                if provider not in PROVIDERS:
                    raise ValueError("Fornitore sconosciuto.")
                with self.store.lock:
                    current = self.store.read("providers.json", {})
                    saved = current.get(provider, {})
                    if data.get("key"):
                        saved["key"] = string(data["key"], 500)
                    if data.get("clear"):
                        saved.pop("key", None)
                    for field in ("text_model", "image_model"):
                        if field in data:
                            saved[field] = string(data[field], 120).strip()
                    current[provider] = saved
                    self.store.write("providers.json", current)
                return self.json(self.store.public_providers())
            if path == "/api/generate":
                provider, kind = data.get("provider"), data.get("kind")
                if provider not in PROVIDERS or kind not in ("text", "image"):
                    raise ValueError("Fornitore o tipo di contenuto non valido.")
                prompt = string(data.get("prompt"), 6000)
                if not prompt.strip():
                    raise ValueError("Scrivi una richiesta prima di generare.")
                references = data.get("references", [])[:3]
                if not all(isinstance(r, str) and r.startswith(("data:image/jpeg;base64,", "data:image/png;base64,", "data:image/webp;base64,")) for r in references):
                    raise ValueError("Formato foto di riferimento non supportato.")
                result = generate(provider, self.store.provider(provider), kind, prompt,
                    integer(data.get("width"), 60, 3840, 1000), integer(data.get("height"), 40, 2160, 700),
                    integer(data.get("maxChars"), 1, 1500, 140), references, string(data.get("operation"), 30, "create"))
                if kind == "text" and not result.get("text"):
                    raise ValueError("Il modello non ha restituito un testo.")
                return self.json(result)
            return self.json({"error": "Operazione non disponibile."}, 404)
        except (ValueError, KeyError, TypeError, AttributeError) as error:
            message = str(error) if isinstance(error, ValueError) else "Dati della richiesta non validi."
            return self.json({"error": message}, 400)
        except (OSError, IndexError):
            return self.json({"error": "Impossibile completare l'operazione."}, 500)


def main():
    parser = argparse.ArgumentParser(description="DisplayPi — server locale")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=4173)
    access = parser.add_mutually_exclusive_group()
    access.add_argument("--lan-host", help="Indirizzo IPv4 locale per accesso temporaneo da telefono.")
    access.add_argument("--device", action="store_true", help="Installazione Raspberry con accesso da reti private e PIN persistente.")
    parser.add_argument("--data-dir", type=Path, default=Path(os.environ.get(
        "DISPLAYPI_DATA", str(Path.home() / ".local/share/displaypi"))))
    args = parser.parse_args()
    if not ipaddress.ip_address(args.host).is_loopback:
        parser.error("Usa --lan-host per abilitare l'accesso dalla rete locale con PIN.")
    store = Store(args.data_dir)
    device_pin = store.read("access.json", {}).get("pin", os.environ.get("DISPLAYPI_LAN_PIN", "1234")) if args.device else None
    if args.device and (not isinstance(device_pin, str) or not PIN_RE.fullmatch(device_pin)):
        parser.error("Il PIN del dispositivo deve contenere da 4 a 8 cifre.")
    server = ThreadingHTTPServer(("0.0.0.0" if args.device else args.host, args.port), Handler)
    server.store = store
    if args.device:
        server.device_mode = True
        server.lan_pin = device_pin
    lan_server = None
    if args.lan_host:
        address = ipaddress.IPv4Address(args.lan_host)
        if not address.is_private or address.is_loopback or address.is_unspecified:
            parser.error("--lan-host deve essere un indirizzo IPv4 privato del computer.")
        lan_server = ThreadingHTTPServer((args.lan_host, args.port), Handler)
        lan_server.store = server.store
        lan_server.lan_pin = os.environ.get("DISPLAYPI_LAN_PIN") or f"{secrets.randbelow(900000) + 100000:06d}"
        if not PIN_RE.fullmatch(lan_server.lan_pin):
            parser.error("Il PIN locale deve contenere da 4 a 8 cifre.")
        threading.Thread(target=lan_server.serve_forever, daemon=True).start()
        print(f"Android: http://{args.lan_host}:{args.port}/admin — utente displaypi — PIN {lan_server.lan_pin}", flush=True)
    print(f"DisplayPi: http://{args.host}:{args.port}/admin", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        if lan_server:
            lan_server.shutdown()
            lan_server.server_close()


if __name__ == "__main__":
    main()
