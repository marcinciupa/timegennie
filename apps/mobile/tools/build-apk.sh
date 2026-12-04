#!/usr/bin/env bash
# One command: version bump → gates (tsc) → prebuild when needed → gradle → APK verification → delivery.
# Same procedure as genniefer/apps/mobile/tools/build-apk.sh (the family's house convention), paths derived from
# the script location. See README.md ("A local APK").
#
#   ./tools/build-apk.sh                 → build the current version (test iteration)
#   ./tools/build-apk.sh --bump          → patch +1 (1.0.3 → 1.0.4, versionCode +1) and build
#   ./tools/build-apk.sh --api URL       → bake this API base URL into the bundle (EXPO_PUBLIC_API_URL)
#   ./tools/build-apk.sh --site URL      → the landing's URL (EXPO_PUBLIC_SITE_URL: the blog, the legal pages); by
#                                          default the API's host on the landing's dev port 3208 when the API is
#                                          the panel's dev port 3218, else https://timegennie.app
#   ./tools/build-apk.sh --verify a,b    → also check that the strings "a" and "b" are in the APK bundle
#   ./tools/build-apk.sh --no-deliver    → build, do not copy to the share
#   ./tools/build-apk.sh --skip-checks   → skip tsc (only when you know why)
#   ./tools/build-apk.sh --prebuild      → force `expo prebuild` (native config changed)
#   ./tools/build-apk.sh --release       → release file name at delivery (see deliver-apk.sh)
#
# Three traps this script closes for good:
#   1. `expo prebuild` overwrites the Gradle pin and deletes `local.properties` → re-pin AFTER prebuild.
#   2. Gradle can be a no-op and leave the previous APK → we check that a fresh BUILD_ID is in the bundle.
#   3. A stale Metro cache can bundle old JS → the bundle step runs with a reset cache.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

GRADLE_VER="9.3.1"    # Expo 57 / RN 0.86: the wrapper prebuild writes. Pinned so an SDK bump cannot drift it.
# macOS (Marcin's Mac): JDK and SDK from ~/Library/Android/env.sh; WSL: ~/Android/Sdk.
if [ "$(uname)" = Darwin ] && [ -f "$HOME/Library/Android/env.sh" ]; then . "$HOME/Library/Android/env.sh"; fi
if [ "$(uname)" = Darwin ]; then SDK_DIR="${ANDROID_HOME:-$HOME/Library/Android/sdk}"; else SDK_DIR="${ANDROID_HOME:-$HOME/Android/Sdk}"; fi
API_FILE="$ROOT/tools/api-url.txt"   # local default for test builds (gitignored); falls back to production

BUMP=0; VERIFY=""; DELIVER=1; CHECKS=1; PREBUILD=0; DELIVER_ARG=""; API="${EXPO_PUBLIC_API_URL:-}"; SITE="${EXPO_PUBLIC_SITE_URL:-}"
while [ $# -gt 0 ]; do
  case "$1" in
    --bump)        BUMP=1 ;;
    --api)         API="$2"; shift ;;
    --site)        SITE="$2"; shift ;;
    --verify)      VERIFY="$2"; shift ;;
    --no-deliver)  DELIVER=0 ;;
    --skip-checks) CHECKS=0 ;;
    --prebuild)    PREBUILD=1 ;;
    --release|--test) DELIVER_ARG="$1" ;;
    *) echo "Unknown argument: $1" >&2; exit 2 ;;
  esac
  shift
done
if [ -z "$API" ] && [ -f "$API_FILE" ]; then API="$(head -1 "$API_FILE" | tr -d '[:space:]')"; fi
API="${API:-https://app.timegennie.app}"
case "$API" in *:3218) SITE="${SITE:-${API%:3218}:3208}" ;; esac
SITE="${SITE:-https://timegennie.app}"

step() { echo -e "\n▸ $*"; }
T0=$(date +%s)

# ── 1. gates ─────────────────────────────────────────────────────────────────────────────────
if [ "$CHECKS" = 1 ]; then
  step "types (tsc --noEmit)"
  # Known, unrelated errors (phosphor's own source under RN 0.86) do not block a build.
  if ! npx tsc --noEmit > "${TMPDIR:-/tmp}"/timegennie-tsc.log 2>&1; then
    if grep -v -e '^node_modules/' "${TMPDIR:-/tmp}"/timegennie-tsc.log | grep -q 'error TS'; then cat "${TMPDIR:-/tmp}"/timegennie-tsc.log; exit 1; fi
  fi
fi

# ── 2. version bump (app.json: expo.version + expo.android.versionCode) ─────────────────────
OLD_VER="$(node -p "require('./app.json').expo.version")"
if [ "$BUMP" = 1 ]; then
  read -r NEW_VER NEW_CODE < <(node -e "
    const a=require('./app.json'); const [M,m,p]=a.expo.version.split('.').map(Number);
    const code=(a.expo.android&&a.expo.android.versionCode)||1; console.log([M,m,p+1].join('.'), code+1)")
  node -e "
    const fs=require('fs'); const a=JSON.parse(fs.readFileSync('app.json','utf8'));
    a.expo.version='$NEW_VER'; a.expo.android=a.expo.android||{}; a.expo.android.versionCode=$NEW_CODE;
    fs.writeFileSync('app.json', JSON.stringify(a,null,2)+'\n')"
  step "version $OLD_VER → $NEW_VER (versionCode $NEW_CODE)"
  PREBUILD=1   # the native project carries versionName/versionCode
  VER="$NEW_VER"
else
  VER="$OLD_VER"
  step "version unchanged: $VER"
fi

# ── 3. prebuild (only when needed) + repair what prebuild breaks ─────────────────────────────
[ -d android ] || PREBUILD=1
if [ "$PREBUILD" = 1 ]; then
  step "expo prebuild"
  CI=1 npx expo prebuild -p android --no-install 2>&1 | tail -2
fi
WRAPPER="android/gradle/wrapper/gradle-wrapper.properties"
if ! grep -q "gradle-${GRADLE_VER}-bin.zip" "$WRAPPER"; then
  sed -i.bak "s#distributionUrl=.*#distributionUrl=https\\\\://services.gradle.org/distributions/gradle-${GRADLE_VER}-bin.zip#" "$WRAPPER" && rm -f "$WRAPPER.bak"   # GNU and BSD sed
  echo "   Gradle pinned → $GRADLE_VER"
fi
echo "sdk.dir=$SDK_DIR" > android/local.properties
# A test build that talks to a dev server over plain http (a LAN address) needs cleartext allowed, which Android
# release builds block by default (24.11.2026: "CLEARTEXT communication not permitted"). An https API keeps it off.
MANIFEST="android/app/src/main/AndroidManifest.xml"
case "$API" in http://*) CLEAR=1 ;; *) CLEAR=0 ;; esac
CLEAR="$CLEAR" perl -0pi -e '
  s/\s+android:usesCleartextTraffic="[^"]*"//g;
  s/<application\b/<application android:usesCleartextTraffic="true"/ if $ENV{CLEAR};
' "$MANIFEST"
[ "$CLEAR" = 1 ] && echo "   cleartext http allowed (API is $API)"

# ── 4. build id in the bundle (restored after the build, so git stays clean) ─────────────────
BUILD_ID="${VER}-$(date +%Y%m%d-%H%M)"
BUILD_TS="$ROOT/lib/build.ts"
cp "$BUILD_TS" "${TMPDIR:-/tmp}"/timegennie-build.ts.bak
trap 'cp "${TMPDIR:-/tmp}"/timegennie-build.ts.bak "$BUILD_TS"' EXIT
printf "// Generated by tools/build-apk.sh for one build; the committed value is 'dev'.\nexport const BUILD_ID = '%s';\n" "$BUILD_ID" > "$BUILD_TS"

# ── 5. gradle (fresh Metro cache for the embedded bundle; no .env files: the URLs come from the flags only, so a
#      dev box's .env.local never slips into a build) ───────────────────────────────────────────
step "gradle assembleRelease  (API: $API, site: $SITE, build $BUILD_ID)"
rm -rf "${TMPDIR:-/tmp}"/metro-cache 2>/dev/null || true
( cd android && ANDROID_HOME="$SDK_DIR" ANDROID_SDK_ROOT="$SDK_DIR" EXPO_NO_DOTENV=1 EXPO_PUBLIC_API_URL="$API" EXPO_PUBLIC_SITE_URL="$SITE" \
    ./gradlew assembleRelease -x lint -x lintVitalRelease --no-daemon -q 2>&1 | grep -v '^Note:' | tail -5 )

# ── 6. verify: is what we built really in the APK ───────────────────────────────────────────
step "bundle check"
VERIFY="$BUILD_ID${VERIFY:+,$VERIFY}" python3 - <<'PY'
import os, sys, zipfile
apk = 'android/app/build/outputs/apk/release/app-release.apk'
raw = zipfile.ZipFile(apk).read('assets/index.android.bundle')
bad = []
for s in os.environ['VERIFY'].split(','):
    s = s.strip()
    if not s: continue
    hit = s.encode('utf8') in raw or s.encode('utf-16-le') in raw
    print(f'   {s:32} → {"ok" if hit else "MISSING"}')
    if not hit: bad.append(s)
if bad:
    print(f'❌ missing from the bundle: {", ".join(bad)} — the APK is stale or the change did not land', file=sys.stderr)
    sys.exit(1)
PY

# ── 7. delivery ──────────────────────────────────────────────────────────────────────────────
if [ "$DELIVER" = 1 ]; then
  step "delivery"
  ./tools/deliver-apk.sh ${DELIVER_ARG:+$DELIVER_ARG}
else
  echo -e "\n   (no delivery) $ROOT/android/app/build/outputs/apk/release/app-release.apk"
fi
echo "⏱  $(( ($(date +%s) - T0) / 60 ))m $(( ($(date +%s) - T0) % 60 ))s"
