#!/bin/sh
set -eu
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Imposta ANDROID_HOME alla directory SDK Android}"
: "${JAVA_HOME:?Imposta JAVA_HOME alla directory del JDK}"
export PATH="${JAVA_HOME}/bin:${PATH}"
SIGN_DIR="${DISPLAYPI_SIGNING_DIR:-${HOME}/.local/share/displaypi-android}"
mkdir -p "$SIGN_DIR"
KEY="$SIGN_DIR/test-signing.jks"
if [ ! -f "$KEY" ]; then
  "$JAVA_HOME/bin/keytool" -genkeypair -keystore "$KEY" -storepass android -keypass android \
    -alias displaypi-test -dname "CN=DisplayPi Local Test" -keyalg RSA -keysize 2048 -validity 3650
fi
export DISPLAYPI_ANDROID_KEYSTORE="$KEY"
"${GRADLE:-gradle}" --no-daemon assembleDebug
cp build/outputs/apk/debug/DisplayPiAndroid-debug.apk DisplayPi-Android.apk
"$ANDROID_HOME/build-tools/34.0.0/apksigner" verify DisplayPi-Android.apk
