"""Run the dedicated HDMI browser and apply display settings from the local server."""

import json
import re
import subprocess
import time
from urllib.request import urlopen


SERVER = "http://127.0.0.1:4173"


def get_state():
    with urlopen(f"{SERVER}/api/state", timeout=3) as response:
        return json.load(response)


def hdmi_mode(output, requested):
    modes = []
    current = None
    preferred = None
    for line in output:
        match = re.match(r"\s+(\S+)\s+([\d.]+.*)", line)
        if not match:
            continue
        mode, rates = match.groups()
        modes.append(mode)
        if "*" in rates:
            current = mode
        if "+" in rates and preferred is None:
            preferred = mode
    if not modes:
        return None, current
    return (requested if requested in modes else preferred or modes[0]), current


def apply_resolution(requested):
    query = subprocess.run(["xrandr", "--query"], capture_output=True, text=True, timeout=5)
    if query.returncode:
        return
    for section in re.split(r"\n(?=\S)", query.stdout):
        lines = section.splitlines()
        if not lines:
            continue
        match = re.match(r"(HDMI\S*) connected(?:\s|$)", lines[0])
        if not match:
            continue
        desired, current = hdmi_mode(lines[1:], requested)
        if desired and desired != current:
            subprocess.run(["xrandr", "--output", match.group(1), "--mode", desired], timeout=5, check=False)


def main():
    for command in (["xset", "s", "off"], ["xset", "-dpms"], ["xset", "s", "noblank"]):
        subprocess.run(command, check=False)
    while True:
        try:
            state = get_state()
            break
        except (OSError, ValueError):
            time.sleep(2)

    apply_resolution(state.get("hdmi", "auto"))
    window_manager = subprocess.Popen([
        "/usr/bin/matchbox-window-manager", "-use_titlebar", "no", "-use_cursor", "no",
    ])
    time.sleep(0.5)
    browser = subprocess.Popen([
        "/usr/bin/chromium", "--kiosk", "--no-first-run", "--no-default-browser-check",
        "--disable-session-crashed-bubble", "--disable-background-networking",
        "--disable-sync", "--disable-notifications", "--noerrdialogs", "--hide-scrollbars",
        "--user-data-dir=/var/lib/displaypi/kiosk-browser", f"{SERVER}/display",
    ])
    try:
        while browser.poll() is None and window_manager.poll() is None:
            time.sleep(5)
            try:
                apply_resolution(get_state().get("hdmi", "auto"))
            except (OSError, ValueError, subprocess.TimeoutExpired):
                pass
    finally:
        if browser.poll() is None:
            browser.terminate()
        if window_manager.poll() is None:
            window_manager.terminate()


if __name__ == "__main__":
    main()
