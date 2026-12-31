#!/usr/bin/env bash

set -euo pipefail

# Build the React frontend for production.

# shellcheck disable=SC1091
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/common.sh"

cd "${REPO_ROOT}/client"

ensure_node

if command -v npm >/dev/null 2>&1; then
  if [[ -f package-lock.json ]]; then
    npm ci
  else
    npm install
  fi
else
  echo "npm is not installed or not on PATH." >&2
  exit 1
fi

npm run build
