#!/usr/bin/env bash
# TimeGennie on the Android emulator, in Expo Go (family rule, ../../CLAUDE.md "The emulator preview runs in Expo
# Go", Marcin 01.12.2026). JS changes show in seconds (Fast Refresh); no build of our own.
#
#   ./tools/dev.sh            → emulator (if none runs), Metro on 3703 in Expo Go mode, opens the app in Expo Go
#   ./tools/dev.sh --clear    → Metro starts with an empty cache (after a change in .env.local: EXPO_PUBLIC_* are baked in)
#
# Mac (Apple Silicon): the SDK in ~/Library/Android/sdk, the emulator "Genniefer_Pixel" (arm64, shared by the family).
# Expo CLI installs the Expo Go that matches SDK 57 on the emulator the first time. Metro runs on TimeGennie's own port
# 3703 (Docker web 3701 + 2, family port rule); the panel (3218) and the landing (3208) from ../../scripts/dev-local.sh
# reach the emulator through `adb reverse`, so all three are localhost inside it.
# A debug or release APK (expo run:android) is for handing out only, never the everyday preview.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; cd "$ROOT"
PORT="${PORT:-3703}"
API_PORT="${API_PORT:-3218}"
SITE_PORT="${SITE_PORT:-3208}"
AVD="${AVD:-Genniefer_Pixel}"

. "$HOME/Library/Android/env.sh"
if ! adb devices | grep -q "emulator-"; then
  echo "▸ emulator $AVD"
  nohup emulator -avd "$AVD" -no-snapshot-save -no-boot-anim >"$HOME/Library/Android/emulator.log" 2>&1 &
  adb wait-for-device
fi
until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do sleep 2; done
for p in "$PORT" "$API_PORT" "$SITE_PORT"; do adb reverse "tcp:$p" "tcp:$p" >/dev/null; done

CLEAR=""; for a in "$@"; do [ "$a" = "--clear" ] && CLEAR="--clear"; done
echo "▸ Metro on http://localhost:$PORT (Ctrl+C stops it); the app opens in Expo Go when Metro is ready"
# Expo Go missing: `--android` makes Expo CLI install it; once it is there, open the app in it ourselves (the CLI's own
# opening can land in the browser's loading page)
if adb shell pm list packages | grep -q host.exp.exponent; then
  ( until curl -s "http://localhost:$PORT/status" | grep -q running; do sleep 2; done
    adb shell am start -a android.intent.action.VIEW -d "exp://localhost:$PORT" host.exp.exponent >/dev/null 2>&1 ) &
  exec npx expo start --go --port "$PORT" $CLEAR
fi
exec npx expo start --go --android --port "$PORT" $CLEAR
