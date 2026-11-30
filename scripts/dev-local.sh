#!/bin/bash
# TimeGennie on a Mac without Docker: Postgres 16 from npm, the app and the landing with hot reload.
# The family's way (genniefer, nitrogennie and genniecut run the same way; this one follows nitrogennie's script).
#
#   ./scripts/dev-local.sh          start everything and open the app in the browser
#   ./scripts/dev-local.sh stop     stop everything
#   ./scripts/dev-local.sh status   what is running
#
# App http://localhost:3218, landing http://localhost:3208, database on 5493 (the same port as Docker).
# Other ports: APP_PORT=3219 WEB_PORT=3209 ./scripts/dev-local.sh (when another project uses them).
# Postgres lives in ~/.local/timegennie-pg (outside the repo). Logs go to data/dev-*.log.
# Only one job loop may run per database: with the Docker app up, the dev app starts with POLLER=off.
set -u

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PG_HOME="$HOME/.local/timegennie-pg"
PG_DATA="$PG_HOME/data"
PG_PORT=5493
DB_URL="postgresql://timegennie:timegennie_local@localhost:$PG_PORT/timegennie"
APP_PORT="${APP_PORT:-3218}"
WEB_PORT="${WEB_PORT:-3208}"
LOGS="$ROOT/data"
mkdir -p "$LOGS" "$ROOT/data/media"

# The Postgres binaries: our own copy, or the same npm package another local app already installed.
PG_BIN="${PG_BIN:-}"
if [ -z "$PG_BIN" ]; then
  for d in "$PG_HOME" "$HOME"/.local/*-pg; do
    b="$d/node_modules/@embedded-postgres/darwin-arm64/native/bin"
    [ -x "$b/pg_ctl" ] && { PG_BIN="$b"; break; }
  done
fi

# Ours answers on that port (another project's dev server may sit on the same one).
ours() { curl -sL --max-time 60 "http://localhost:$1/" | grep -q "TimeGennie"; }
taken() { [ "$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "http://localhost:$1/")" != "000" ]; }

wait_for() { # port name
  printf "  waiting for %s" "$2"
  for _ in $(seq 1 90); do
    ours "$1" && { echo " ok"; return 0; }
    printf "."; sleep 2
  done
  echo " no answer, see $LOGS/dev-$2.log"; return 1
}

start_pg() {
  if [ -z "$PG_BIN" ]; then
    echo "Postgres is not installed. Run once:"
    echo "  mkdir -p $PG_HOME && cd $PG_HOME && npm init -y >/dev/null && npm install embedded-postgres@16.16.0-beta.19"
    echo "  npm install-scripts approve @embedded-postgres/darwin-arm64 && npm rebuild"
    exit 1
  fi
  if [ ! -d "$PG_DATA" ]; then
    mkdir -p "$PG_HOME"
    printf timegennie_local > "$PG_HOME/.pw"
    "$PG_BIN/initdb" -D "$PG_DATA" -U timegennie --pwfile="$PG_HOME/.pw" -A scram-sha-256 -E UTF8 --locale=C >"$PG_HOME/initdb.log" 2>&1
    rm -f "$PG_HOME/.pw"
  fi
  if "$PG_BIN/pg_ctl" -D "$PG_DATA" status >/dev/null 2>&1; then
    echo "database: already running"
  else
    "$PG_BIN/pg_ctl" -D "$PG_DATA" -o "-p $PG_PORT -k /tmp -c listen_addresses=127.0.0.1" -l "$PG_HOME/pg.log" -w start >/dev/null && echo "database: started on $PG_PORT"
  fi
  # Prisma creates the database on the first run and applies any new migrations.
  (cd "$ROOT/apps/app" && DATABASE_URL="$DB_URL" npx prisma migrate deploy 2>&1 | grep -E "applied|No pending|Error" | head -3)
}

start_app() {
  if ours "$APP_PORT"; then echo "app: already running"; return; fi
  if taken "$APP_PORT"; then echo "app: port $APP_PORT is used by something else, try APP_PORT=3219"; exit 1; fi
  local poller="${POLLER:-}"
  if [ -z "$poller" ] && taken 3702; then poller=off; echo "app: the Docker app is up, so this one runs with POLLER=off"; fi
  (cd "$ROOT/apps/app" && set -a && . ../../.env && set +a && \
    DATABASE_URL="$DB_URL" POLLER="${poller:-on}" MEDIA_DIR="$ROOT/data/media" \
    NEXTAUTH_URL="http://localhost:$APP_PORT" NEXT_PUBLIC_APP_URL="http://localhost:$APP_PORT" NEXT_PUBLIC_SITE_URL="http://localhost:$WEB_PORT" \
    nohup npx next dev -p "$APP_PORT" -H 127.0.0.1 >"$LOGS/dev-app.log" 2>&1 &)
  echo "app: starting on $APP_PORT"
}

start_web() {
  if ours "$WEB_PORT"; then echo "landing: already running"; return; fi
  if taken "$WEB_PORT"; then echo "landing: port $WEB_PORT is used by something else, try WEB_PORT=3209"; exit 1; fi
  (cd "$ROOT/apps/web" && NEXT_PUBLIC_APP_URL="http://localhost:$APP_PORT" NEXT_PUBLIC_SITE_URL="http://localhost:$WEB_PORT" \
    nohup npx next dev -p "$WEB_PORT" >"$LOGS/dev-web.log" 2>&1 &)
  echo "landing: starting on $WEB_PORT"
}

case "${1:-start}" in
  start)
    start_pg; start_app; start_web
    wait_for "$APP_PORT" app; wait_for "$WEB_PORT" web
    [ -n "${NO_OPEN:-}" ] || open "http://localhost:$APP_PORT" 2>/dev/null
    echo "App http://localhost:$APP_PORT  Landing http://localhost:$WEB_PORT"
    ;;
  stop)
    # only our own servers: another project's dev server may run on the same port
    pkill -f "$ROOT/apps/app/node_modules/.bin/next dev -p $APP_PORT" && echo "app: stopped"
    pkill -f "$ROOT/apps/web/node_modules/.bin/next dev -p $WEB_PORT" && echo "landing: stopped"
    [ -n "$PG_BIN" ] && "$PG_BIN/pg_ctl" -D "$PG_DATA" -m fast stop >/dev/null 2>&1 && echo "database: stopped"
    ;;
  status)
    [ -n "$PG_BIN" ] && "$PG_BIN/pg_ctl" -D "$PG_DATA" status >/dev/null 2>&1 && echo "database: running" || echo "database: off"
    ours "$APP_PORT" && echo "app: running on $APP_PORT" || echo "app: off ($APP_PORT)"
    ours "$WEB_PORT" && echo "landing: running on $WEB_PORT" || echo "landing: off ($WEB_PORT)"
    ;;
  *) echo "usage: $0 [start|stop|status]"; exit 1 ;;
esac
