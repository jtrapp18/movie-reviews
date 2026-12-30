#!/usr/bin/env bash

set -euo pipefail

# Start the local Flask API and Vite frontend together.

# shellcheck disable=SC1091
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/common.sh"

API_PID=""
FE_PID=""

stop_pid() {
  local pid="$1"
  if [[ -n "${pid}" ]] && kill -0 "${pid}" 2>/dev/null; then
    pkill -P "${pid}" 2>/dev/null || true
    kill "${pid}" 2>/dev/null || true
  fi
}

cleanup() {
  trap - EXIT INT TERM
  stop_pid "${FE_PID}"
  stop_pid "${API_PID}"
  wait || true
}

trap cleanup EXIT INT TERM

cd "${REPO_ROOT}"

require_free_port 5555 "Flask"
require_free_port 5173 "Vite"

activate_venv
use_local_package
ensure_node

if [[ ! -d "${REPO_ROOT}/client/node_modules" ]]; then
  echo "Frontend dependencies are missing. Run ./scripts/bootstrap.sh first." >&2
  exit 1
fi

if [[ ! -f "${REPO_ROOT}/server/.env" ]]; then
  echo "Warning: server/.env is missing. The API may fail to start without database settings." >&2
fi

export FLASK_ENV=development

echo "Starting Flask on http://localhost:5555"
(
  cd "${REPO_ROOT}/server"
  python app.py
) &
API_PID=$!

echo "Starting Vite on http://localhost:5173"
(
  cd "${REPO_ROOT}/client"
  npm run dev -- --host 127.0.0.1 --port 5173
) &
FE_PID=$!

echo "Open http://localhost:5173"
echo "Press Ctrl+C to stop both servers."

wait -n "${API_PID}" "${FE_PID}"
