"""Run the dedicated HDMI browser and apply display settings from the local server."""

import json
import subprocess
import time
from urllib.request import urlopen


SERVER = "http://127.0.0.1:4173"


def get_state():
    with urlopen(f"{SERVER}/api/state", timeout=3) as response:
        return json.load(response)


def hdmi_mode(modes, requested):
    # Pi 3 supports standard HD and Full HD; some 4K TVs also advertise modes
    # beyond the board's display capability.
    supported = [m for m in modes if m["width"] <= 1920 and m["height"] <= 1080] or modes
    if not supported:
        return None
    if requested != "auto":
        matching = [m for m in supported if f'{m["width"]}x{m["height"]}' == requested]
        if matching:
            supported = matching
            current = next((mode for mode in supported if mode.get("current")), None)
            if current:
                return current
    preferred = next((mode for mode in supported if mode.get("preferred")), None)
    return preferred or max(supported, key=lambda mode: (mode["width"] * mode["height"], mode["refresh"]))


def apply_resolution(requested):
    query = subprocess.run(["wlr-randr", "--json"], capture_output=True, text=True, timeout=5)
    if query.returncode:
        return
    for output in json.loads(query.stdout):
        if not output["name"].startswith("HDMI"):
            continue
        mode = hdmi_mode(output["modes"], requested)
        current = next((m for m in output["modes"] if m.get("current")), None)
        same_mode = current and mode and all(current[k] == mode[k] for k in ("width", "height", "refresh"))
        if mode and not (output["enabled"] and same_mode):
            setting = f'{mode["width"]}x{mode["height"]}@{mode["refresh"]:.3f}Hz'
            subprocess.run(["wlr-randr", "--output", output["name"], "--on", "--mode", setting],
                           timeout=5, check=False)


def main():
    while True:
        try:
            state = get_state()
            break
        except (OSError, ValueError):
            time.sleep(2)

    try:
        apply_resolution(state.get("hdmi", "auto"))
    except (OSError, ValueError, subprocess.TimeoutExpired):
        pass
    browser = subprocess.Popen([
        "/usr/bin/chromium", "--ozone-platform=wayland", "--kiosk", "--lang=it",
        "--no-first-run", "--no-default-browser-check", "--disable-features=Translate",
        "--disable-session-crashed-bubble", "--disable-background-networking",
        "--disable-sync", "--disable-notifications", "--noerrdialogs", "--hide-scrollbars",
        "--user-data-dir=/var/lib/displaypi/wayland-browser", f"{SERVER}/display",
    ])
    try:
        while browser.poll() is None:
            time.sleep(5)
            try:
                apply_resolution(get_state().get("hdmi", "auto"))
            except (OSError, ValueError, subprocess.TimeoutExpired):
                pass
    finally:
        if browser.poll() is None:
            browser.terminate()


if __name__ == "__main__":
    main()
