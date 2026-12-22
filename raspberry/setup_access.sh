#!/bin/sh
set -eu

if [ "$(id -u)" -ne 0 ]; then
    echo "Eseguire come amministratore."
    exit 1
fi

here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
install -d -m 755 /usr/local/libexec
install -o root -g root -m 755 "$here/change_wifi.py" /usr/local/libexec/displaypi-change-wifi
visudo -cf "$here/displaypi-wifi.sudoers"
install -o root -g root -m 440 "$here/displaypi-wifi.sudoers" /etc/sudoers.d/displaypi-wifi

if ! nmcli -g connection.uuid connection show DisplayPi >/dev/null 2>&1; then
    if [ "$#" -eq 1 ]; then
        # Migrate the original prototype hotspot once.
        [ "$(nmcli -g 802-11-wireless.mode connection show "$1")" = ap ]
        nmcli connection modify "$1" connection.id DisplayPi 802-11-wireless.ssid DisplayPi \
            802-11-wireless-security.psk 12345678 connection.autoconnect yes
    else
        nmcli connection add type wifi ifname wlan0 con-name DisplayPi ssid DisplayPi \
            802-11-wireless.mode ap 802-11-wireless.band bg wifi-sec.key-mgmt wpa-psk \
            wifi-sec.proto rsn wifi-sec.psk 12345678 ipv4.method shared \
            ipv4.addresses 192.168.4.1/24 ipv6.method disabled connection.autoconnect yes
    fi
fi

[ "$(nmcli -g 802-11-wireless.mode,802-11-wireless.ssid connection show DisplayPi)" = "ap
DisplayPi" ]
# Use the WPA2/AES profile verified on the Pi 3 with an Android S21,
# with optional management-frame protection disabled for compatibility.
nmcli connection modify DisplayPi 802-11-wireless.band bg 802-11-wireless.channel 6 \
    wifi-sec.key-mgmt wpa-psk wifi-sec.proto rsn wifi-sec.auth-alg open \
    wifi-sec.pairwise ccmp wifi-sec.group ccmp wifi-sec.pmf 1
nmcli radio wifi on
nmcli --wait 25 connection up DisplayPi
