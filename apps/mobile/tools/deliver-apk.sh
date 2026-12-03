#!/usr/bin/env bash
# Copies the built APK to the network share under a unique name and prunes old builds.
# Same convention as genniefer/apps/mobile/tools/deliver-apk.sh (the family's).
#
#   ./tools/deliver-apk.sh            → test build:    timegennie-mobile-<version>-t<N>.apk (N auto-increments)
#   ./tools/deliver-apk.sh --release  → release build: timegennie-mobile-<version>.apk (refuses to overwrite)
#   APK_KEEP=5 ./tools/deliver-apk.sh → keep 5 latest builds (default 3)
#
# The share is not mounted (that would need sudo): PowerShell copies it, with the source path in the
# form Windows sees (`wslpath -w` → \\wsl.localhost\...). On macOS the share is the one Finder mounted
# (smb://5600G/@work → /Volumes/@work), copied with plain cp. When the share is unreachable, Downloads.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APK="$ROOT/android/app/build/outputs/apk/release/app-release.apk"
SHARE='\\5600G\@work\TIMEGENNIE\apk'
FALLBACK_DIR="/mnt/c/Users/glue0/Downloads"
MAC=0; [ "$(uname)" = Darwin ] && MAC=1
if [ "$MAC" = 1 ]; then
  SHARE_ROOT="${APK_SHARE_ROOT:-/Volumes/@work}"
  SHARE="$SHARE_ROOT/TIMEGENNIE/apk"
  FALLBACK_DIR="$HOME/Downloads"
fi
mtime() { stat -c %Y "$1" 2>/dev/null || stat -f %m "$1"; }
hhmm()  { date -d "@$1" '+%H:%M' 2>/dev/null || date -r "$1" '+%H:%M'; }
KEEP="${APK_KEEP:-3}"
PREFIX="timegennie-mobile"

[ -f "$APK" ] || { echo "ERROR: no APK, did the build run? ($APK)" >&2; exit 1; }
VERSION="$(node -p "require('$ROOT/app.json').expo.version")"

AGE=$(( $(date +%s) - $(mtime "$APK") ))
[ "$AGE" -gt 600 ] && echo "⚠️  the APK is $((AGE / 60)) min old, Gradle may not have repacked it"

ps() { powershell.exe -NoProfile -Command "$1" 2>/dev/null | tr -d '\r'; }

USE_SHARE=0
if [ "$MAC" = 1 ]; then
  [ -d "$SHARE_ROOT" ] && mkdir -p "$SHARE" 2>/dev/null && USE_SHARE=1   # like New-Item -Force below
elif [ "$(ps "Test-Path '\\\\5600G\\@work'")" = "True" ]; then
  [ "$(ps "Test-Path '$SHARE'")" = "True" ] || ps "New-Item -ItemType Directory -Path '$SHARE' -Force | Out-Null"
  [ "$(ps "Test-Path '$SHARE'")" = "True" ] && USE_SHARE=1
fi
[ "$USE_SHARE" = 1 ] || echo "⚠️  share $SHARE unreachable, saving to $FALLBACK_DIR"

if [ "$USE_SHARE" = 1 ] && [ "$MAC" = 1 ]; then
  LISTING="$(ls "$SHARE" 2>/dev/null | grep "^$PREFIX-.*\.apk$" || true)"
elif [ "$USE_SHARE" = 1 ]; then
  LISTING="$(ps "Get-ChildItem -LiteralPath '$SHARE' -Filter '$PREFIX-*.apk' | Select-Object -ExpandProperty Name")"
else
  LISTING="$(ls "$FALLBACK_DIR" 2>/dev/null | grep "^$PREFIX-.*\.apk$" || true)"
fi

RELEASE_NAME="$PREFIX-${VERSION}.apk"
RELEASE_EXISTS=0
echo "$LISTING" | grep -qx "$RELEASE_NAME" && RELEASE_EXISTS=1

if [ "${1:-}" = "--release" ]; then
  [ "$RELEASE_EXISTS" = 1 ] && { echo "ERROR: $RELEASE_NAME exists, bump the version instead of overwriting" >&2; exit 1; }
  NAME="$RELEASE_NAME"
elif [ "${1:-}" != "--test" ] && [ "$RELEASE_EXISTS" = 0 ]; then
  NAME="$RELEASE_NAME"   # first build of this version → release name
else
  COUNTER="$ROOT/tools/.apk-counter"
  [ -f "$COUNTER" ] && read -r STORED_V STORED_N < "$COUNTER" || true
  STORED_V="${STORED_V:-}"; STORED_N="${STORED_N:-0}"
  [ "$STORED_V" = "$VERSION" ] || STORED_N=0
  SEEN=$(echo "$LISTING" | sed -n "s/^$PREFIX-${VERSION}-t\([0-9][0-9]*\)\.apk$/\1/p" | sort -n | tail -1)
  BASE=$(( STORED_N > ${SEEN:-0} ? STORED_N : ${SEEN:-0} ))
  N=$(( BASE + 1 ))
  echo "$VERSION $N" > "$COUNTER"
  NAME="$PREFIX-${VERSION}-t${N}.apk"
fi

if [ "$USE_SHARE" = 1 ] && [ "$MAC" = 1 ]; then
  cp "$APK" "$SHARE/$NAME"
  WHERE="$SHARE"
elif [ "$USE_SHARE" = 1 ]; then
  SRC_WIN="$(wslpath -w "$APK")"
  ps "Copy-Item -LiteralPath '$SRC_WIN' -Destination '$SHARE\\$NAME' -Force" >/dev/null
  WHERE="$SHARE"
else
  cp "$APK" "$FALLBACK_DIR/$NAME"
  WHERE="$FALLBACK_DIR"
fi
echo "✅ $NAME → $WHERE  ($(du -h "$APK" | cut -f1), built $(hhmm "$(mtime "$APK")"))"

# prune: keep KEEP newest (version, -t number); the release build of the current version is protected
if [ "$KEEP" -gt 0 ]; then
  OLD=$(printf '%s\n%s\n' "$LISTING" "$NAME" | sed -n \
        -e "s/^$PREFIX-\([0-9.][0-9.]*\)-t\([0-9][0-9]*\)\.apk$/\1 \2 &/p" \
        -e "s/^$PREFIX-\([0-9.][0-9.]*\)\.apk$/\1 0 &/p" \
      | sort -k1,1Vr -k2,2nr | tail -n +$((KEEP + 1)) | awk '{print $3}')
  for f in $OLD; do
    [ "$f" = "$NAME" ] && continue
    [ "$f" = "$RELEASE_NAME" ] && continue
    if [ "$USE_SHARE" = 1 ] && [ "$MAC" = 1 ]; then rm -f "$SHARE/$f"
    elif [ "$USE_SHARE" = 1 ]; then ps "Remove-Item -LiteralPath '$SHARE\\$f' -Force" >/dev/null; else rm -f "$FALLBACK_DIR/$f"; fi
    echo "   🗑  removed $f"
  done
fi
