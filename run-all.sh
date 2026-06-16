#!/usr/bin/env bash
# Runs every Carebrew portal (client + server) and the Website in dev mode.
#
# Usage:
#   ./run-all.sh                  # start everything (skip install if node_modules exist)
#   ./run-all.sh --install        # force `npm install` in every package before starting
#   ./run-all.sh --install-only   # only install deps, don't start services
#   ./run-all.sh stop             # kill a running instance and every dev server it spawned
#   ./run-all.sh status           # show whether an instance is running
#
# Logs for each service go to ./logs/<service>.log
# Press Ctrl+C once to stop everything gracefully. Press Ctrl+C twice to force-kill.

set -u
# Job control: each background process becomes its own process-group leader,
# so `kill -TERM -$pid` takes down the whole tree (nest/vite/next + children).
set -m

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_DIR="$ROOT_DIR/logs"
PID_FILE="$ROOT_DIR/.run-all.pid"
mkdir -p "$LOG_DIR"

PORTALS=(
  AGENCY-PORTAL
  DOCTOR-PORTAL
  HOSPITAL-ADMIN-PORTAL
  HOSPITAL-MANAGEMENT-PORTAL
  INSURANCE-PORTAL
  PATIENT-PORTAL
  SUPER-ADMIN-PORTAL
  UNIFIED-PORTAL
)

# Patterns used by `stop` to sweep any stray dev servers that outlived the parent.
STRAY_PATTERNS=("nest start" "vite" "next dev" "next-server")

# ---------- subcommands ------------------------------------------------------

cmd_status() {
  if [ -f "$PID_FILE" ]; then
    local pid; pid="$(cat "$PID_FILE" 2>/dev/null || echo)"
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      echo "run-all.sh is running (pid $pid)"
      return 0
    fi
  fi
  echo "run-all.sh is not running"
  return 1
}

kill_tree() {
  # Recursively TERM every descendant of $1, then $1 itself.
  local pid="$1" sig="${2:-TERM}"
  local kids; kids="$(pgrep -P "$pid" 2>/dev/null || true)"
  for k in $kids; do kill_tree "$k" "$sig"; done
  kill -"$sig" "$pid" 2>/dev/null || true
}

cmd_stop() {
  local did_anything=0

  if [ -f "$PID_FILE" ]; then
    local pid; pid="$(cat "$PID_FILE" 2>/dev/null || echo)"
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      echo "==> Stopping run-all.sh (pid $pid) and its children..."
      kill_tree "$pid" TERM
      did_anything=1
    fi
    rm -f "$PID_FILE"
  fi

  # Sweep any dev servers that are still alive (e.g. parent was killed -9
  # earlier and left orphans behind).
  for pat in "${STRAY_PATTERNS[@]}"; do
    if pgrep -f "$pat" >/dev/null 2>&1; then
      echo "==> Terminating stray processes matching: $pat"
      pkill -TERM -f "$pat" 2>/dev/null || true
      did_anything=1
    fi
  done

  # Brief grace period, then force-kill anything still around.
  if [ "$did_anything" -eq 1 ]; then
    sleep 1
    for pat in "${STRAY_PATTERNS[@]}"; do
      pkill -KILL -f "$pat" 2>/dev/null || true
    done
    echo "==> Done."
  else
    echo "Nothing to stop."
  fi
}

# ---------- arg parsing ------------------------------------------------------

FORCE_INSTALL=0
INSTALL_ONLY=0
for arg in "$@"; do
  case "$arg" in
    stop)            cmd_stop; exit 0 ;;
    status)          cmd_status; exit $? ;;
    --install)       FORCE_INSTALL=1 ;;
    --install-only)  FORCE_INSTALL=1; INSTALL_ONLY=1 ;;
    -h|--help)
      sed -n '2,14p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *)
      echo "Unknown option: $arg" >&2
      exit 1
      ;;
  esac
done

# ---------- refuse to start if another instance is running -------------------

if [ -f "$PID_FILE" ]; then
  existing="$(cat "$PID_FILE" 2>/dev/null || echo)"
  if [ -n "$existing" ] && kill -0 "$existing" 2>/dev/null; then
    echo "run-all.sh is already running (pid $existing)." >&2
    echo "Run './run-all.sh stop' first, or './run-all.sh status'." >&2
    exit 1
  fi
  rm -f "$PID_FILE"
fi

# ---------- install ----------------------------------------------------------

install_if_needed() {
  local dir="$1"
  [ -f "$dir/package.json" ] || return 0
  if [ "$FORCE_INSTALL" -eq 1 ] || [ ! -d "$dir/node_modules" ]; then
    echo "[install] $dir"
    (cd "$dir" && npm install) || {
      echo "[install] FAILED in $dir" >&2
      return 1
    }
  fi
}

echo "==> Installing dependencies (where needed)"
for p in "${PORTALS[@]}"; do
  install_if_needed "$ROOT_DIR/$p/client"
  install_if_needed "$ROOT_DIR/$p/server"
done
install_if_needed "$ROOT_DIR/Website"

if [ "$INSTALL_ONLY" -eq 1 ]; then
  echo "==> Install-only mode: done."
  exit 0
fi

# ---------- start services ---------------------------------------------------

echo $$ > "$PID_FILE"

PIDS=()
NAMES=()
TAIL_PIDS=()

start_service() {
  local name="$1" dir="$2" cmd="$3"
  [ -f "$dir/package.json" ] || return 0
  local log="$LOG_DIR/$name.log"
  echo "[start] $name  (log: logs/$name.log)"
  ( cd "$dir" && exec bash -c "$cmd" ) >"$log" 2>&1 &
  PIDS+=($!)
  NAMES+=("$name")
}

SIGINT_COUNT=0
cleanup() {
  SIGINT_COUNT=$((SIGINT_COUNT + 1))

  # Second Ctrl+C: go nuclear immediately.
  if [ "$SIGINT_COUNT" -ge 2 ]; then
    echo
    echo "==> Force-killing everything..."
    # Silence the log tails first so the terminal stops flooding.
    for t in "${TAIL_PIDS[@]}"; do kill -KILL "$t" 2>/dev/null || true; done
    for pid in "${PIDS[@]}"; do
      [ -z "$pid" ] && continue
      kill -KILL -"$pid" 2>/dev/null || kill -KILL "$pid" 2>/dev/null || true
    done
    pkill -KILL -P $$ 2>/dev/null || true
    rm -f "$PID_FILE"
    exit 130
  fi

  echo
  echo "==> Stopping all services... (Ctrl+C again to force-kill)"
  # Kill tails first so output stops flooding while we shut services down.
  for t in "${TAIL_PIDS[@]}"; do kill -TERM "$t" 2>/dev/null || true; done
  # TERM each service's process group.
  for pid in "${PIDS[@]}"; do
    [ -z "$pid" ] && continue
    kill -TERM -"$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
  done
  # Short grace period, then force-kill stragglers.
  sleep 1
  for pid in "${PIDS[@]}"; do
    [ -z "$pid" ] && continue
    if kill -0 "$pid" 2>/dev/null; then
      kill -KILL -"$pid" 2>/dev/null || kill -KILL "$pid" 2>/dev/null || true
    fi
  done
  pkill -P $$ 2>/dev/null || true
  rm -f "$PID_FILE"
  echo "==> Done."
  exit 0
}
trap cleanup INT TERM

echo "==> Starting all services"
start_service "Website" "$ROOT_DIR/Website" "npm run dev"
for p in "${PORTALS[@]}"; do
  start_service "$p-server" "$ROOT_DIR/$p/server" "npm run start:dev"
  start_service "$p-client" "$ROOT_DIR/$p/client" "npm run dev"
done

echo
echo "==> All services launched. Tailing logs below."
echo "    Ctrl+C to stop everything (twice to force-kill)."
echo "    Or from another terminal: ./run-all.sh stop"
echo "    Individual logs: $LOG_DIR/<service>.log"
echo

# Prefix each line with the service name and stream all logs together.
for i in "${!NAMES[@]}"; do
  name="${NAMES[$i]}"
  ( tail -n 0 -F "$LOG_DIR/$name.log" 2>/dev/null | sed -u "s|^|[$name] |" ) &
  TAIL_PIDS+=($!)
done

# Stay alive until the user hits Ctrl+C. Report any service that exits, but
# don't tear the whole thing down just because one crashed.
while true; do
  for i in "${!PIDS[@]}"; do
    pid="${PIDS[$i]}"
    [ -z "$pid" ] && continue
    if ! kill -0 "$pid" 2>/dev/null; then
      wait "$pid" 2>/dev/null
      rc=$?
      echo "[!!] ${NAMES[$i]} exited (code $rc) — check logs/${NAMES[$i]}.log"
      PIDS[$i]=""
    fi
  done
  sleep 3
done
