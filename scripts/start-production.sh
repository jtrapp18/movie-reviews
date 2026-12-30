#!/usr/bin/env bash

set -euo pipefail

# Start the Flask API with the built React frontend, mirroring the Docker/Railway setup.

# shellcheck disable=SC1091
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/common.sh"

cd "${REPO_ROOT}"

export FLASK_ENV=production
export PORT="${PORT:-8000}"

echo "Building frontend..."
"${SCRIPTS_DIR}/build-frontend.sh"

if [[ -d "${REPO_ROOT}/.venv" ]]; then
  echo "Activating virtualenv..."
  activate_venv
fi

if [[ ! -f "${REPO_ROOT}/server/.env" ]]; then
  echo "Warning: server/.env is missing. The API may fail to start without database settings." >&2
fi

echo "Installing Python dependencies..."
pip install --no-cache-dir -r requirements.txt
pip install -e ./server
use_local_package

echo "Starting Gunicorn on 0.0.0.0:${PORT}..."
exec gunicorn --chdir server --log-level info -b 0.0.0.0:"${PORT}" app:app
