#!/bin/bash
# Sends examples/ to the public bucket behind media.timegennie.app (Cloudflare R2), then compares both sides.
# It adds and replaces, never deletes, so old links keep working. --check only compares.
# Key file: R2_ENV_FILE, by default /etc/timegennie/r2.env. The apps never get this key.
set -euo pipefail
cd "$(dirname "$0")/.."

set -a
# shellcheck disable=SC1090
. "${R2_ENV_FILE:-/etc/timegennie/r2.env}"
set +a

export RCLONE_CONFIG_R2_TYPE=s3 RCLONE_CONFIG_R2_PROVIDER=Cloudflare RCLONE_CONFIG_R2_ACL=private
export RCLONE_CONFIG_R2_ENDPOINT="${R2_ENDPOINT:-https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com}"
export RCLONE_CONFIG_R2_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID" RCLONE_CONFIG_R2_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY"

rclone() {
  # -e NAME takes the value from this shell, so the key never appears on a command line.
  docker run --rm -v "$PWD/examples:/examples:ro" \
    -e RCLONE_CONFIG_R2_TYPE -e RCLONE_CONFIG_R2_PROVIDER -e RCLONE_CONFIG_R2_ACL \
    -e RCLONE_CONFIG_R2_ENDPOINT -e RCLONE_CONFIG_R2_ACCESS_KEY_ID -e RCLONE_CONFIG_R2_SECRET_ACCESS_KEY \
    rclone/rclone:1.71.2 "$@"
}

if [ "${1:-}" != "--check" ]; then
  rclone copy /examples "r2:${R2_BUCKET}/examples" \
    --checksum --s3-no-check-bucket --transfers 8 \
    --header-upload "Cache-Control: public, max-age=604800" \
    --stats 30s --stats-one-line
fi
rclone check /examples "r2:${R2_BUCKET}/examples" --one-way --s3-no-check-bucket
