#!/bin/sh
set -eu

if [ "$(id -u)" -ne 0 ]; then
    echo "Eseguire come amministratore."
    exit 1
fi

here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
install -d -m 755 /etc/chromium/policies/managed
install -o root -g root -m 644 "$here/displaypi-kiosk-policy.json" /etc/chromium/policies/managed/displaypi-kiosk.json
install -o root -g root -m 644 "$here/99-displaypi-kiosk-pointer.rules" /etc/udev/rules.d/99-displaypi-kiosk-pointer.rules
udevadm control --reload-rules
udevadm trigger --subsystem-match=input
