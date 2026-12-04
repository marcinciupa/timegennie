#!/bin/bash
# Gives the admin API its own log and limit in nginx. Run once on the server, as root:  sudo bash scripts/admin-api-nginx.sh
# Why its own log: fail2ban reads the main log and bans after 40 errors a minute, so a script with an old key would lose the
# whole service for an hour. The limit stops guessing long before that matters.
set -euo pipefail
F="${1:-/etc/nginx/sites-available/timegennie.app}"
if grep -q timegennie_admin_api "$F"; then
  echo "Already set up in $F."
  exit 0
fi
BACKUP="$F.bak-admin-api"
cp -p "$F" "$BACKUP"
python3 - "$F" <<'PY'
import sys
path = sys.argv[1]
s = open(path).read()
zone = "limit_req_zone $binary_remote_addr zone=timegennie_oauth_reg:1m rate=5r/m;\n"
assert zone in s, "limit zone line not found"
s = s.replace(zone, zone + "# Admin API: 60 reads and 10 writes a minute per key in the app; this is the ceiling per address.\nlimit_req_zone $binary_remote_addr zone=timegennie_admin_api:1m rate=120r/m;\n", 1)
anchor = "    location = /oauth/register {\n"
assert anchor in s, "oauth location not found"
block = """    # Own log: fail2ban reads the main one, and a script with an old key must not earn a ban on the whole service.
    location /api/admin/ {
        access_log /var/log/nginx/timegennie-admin-api.access.log;
        limit_req zone=timegennie_admin_api burst=20 nodelay;
        limit_req_status 429;
        proxy_pass http://timegennie_app;
    }

"""
s = s.replace(anchor, block + anchor, 1)
open(path, "w").write(s)
PY
if [ -n "${1:-}" ]; then
  echo "Edited the copy $F."
  exit 0
fi
if nginx -t; then
  systemctl reload nginx
  echo "Done. The backup is $BACKUP."
else
  cp -p "$BACKUP" "$F"
  echo "nginx rejected the change, so the old file is back. Nothing was reloaded."
  exit 1
fi
