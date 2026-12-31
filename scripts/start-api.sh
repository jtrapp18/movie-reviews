#!/usr/bin/env bash

set -euo pipefail

# Start the Flask API for local development.

# shellcheck disable=SC1091
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/common.sh"

cd "${REPO_ROOT}"

require_free_port 5555 "Flask"

activate_venv
use_local_package

if [[ ! -f "${REPO_ROOT}/server/.env" ]]; then
  echo "Warning: server/.env is missing. The API may fail to start without database settings." >&2
fi

export FLASK_ENV=development

echo "Starting Flask server on http://localhost:5555"
cd "${REPO_ROOT}/server"
python app.py
