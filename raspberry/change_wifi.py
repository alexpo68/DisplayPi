#!/usr/bin/python3 -I
"""Update only the dedicated DisplayPi access point, with no arbitrary commands."""

import os
from pathlib import Path
import re
import subprocess
import sys


NMCLI = "/usr/bin/nmcli"
PROFILE = "DisplayPi"
PASSWORD_PROPERTY = "802-11-wireless-security.psk"
PENDING = Path("/run/displaypi-wifi-pending")
HELPER = "/usr/local/libexec/displaypi-change-wifi"


def command(*args, timeout=10):
    result = subprocess.run(args, check=True, capture_output=True, text=True, timeout=timeout)
    return result.stdout.rstrip("\n")


def activate():
    previous = PENDING.read_text()
    try:
        command(NMCLI, "--wait", "25", "connection", "up", PROFILE, timeout=35)
        return 0
    except (OSError, subprocess.SubprocessError):
        command(NMCLI, "connection", "modify", PROFILE, PASSWORD_PROPERTY, previous)
        command(NMCLI, "--wait", "25", "connection", "up", PROFILE, timeout=35)
        return 1
    finally:
        PENDING.unlink(missing_ok=True)


def main():
    if os.geteuid() != 0:
        return 2
    if sys.argv[1:] == ["--activate"]:
        return activate()
    if len(sys.argv) != 1:
        return 2
    password = sys.stdin.readline(65).rstrip("\n")
    if not re.fullmatch(r"[ -~]{8,63}", password):
        return 2
    profile = command(NMCLI, "-g", "802-11-wireless.mode,802-11-wireless.ssid", "connection", "show", PROFILE)
    if profile.splitlines() != ["ap", PROFILE]:
        return 2
    previous = command(NMCLI, "--escape", "no", "--show-secrets", "-g", PASSWORD_PROPERTY, "connection", "show", PROFILE)
    # Keep the previous credential in root-only transient storage until the AP
    # has been reactivated. A concurrent change can retry once it is complete.
    fd = os.open(PENDING, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    with os.fdopen(fd, "w") as stream:
        stream.write(previous)
    try:
        command(NMCLI, "connection", "modify", PROFILE, PASSWORD_PROPERTY, password)
        # Allow the web response to reach the phone before reactivating the AP.
        command("/usr/bin/systemd-run", "--quiet", "--collect", "--on-active=4s",
                HELPER, "--activate")
    except (OSError, subprocess.SubprocessError):
        try:
            command(NMCLI, "connection", "modify", PROFILE, PASSWORD_PROPERTY, previous)
        finally:
            PENDING.unlink(missing_ok=True)
        return 1
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, subprocess.SubprocessError):
        sys.exit(1)
