#!/usr/bin/env bash

set -euo pipefail

# Prepare a checkout for local development: venv, Python deps, frontend deps, pre-commit.

# shellcheck disable=SC1091
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/common.sh"

python_can_create_venv() {
  local python_bin="$1"
  "${python_bin}" -c "import ensurepip, venv" >/dev/null 2>&1
}

find_python() {
  local candidate
  for candidate in \
    "${PYTHON:-}" \
    "$(command -v python3.8 2>/dev/null || true)" \
    "${HOME}/.pyenv/versions/3.8.13/bin/python" \
    "$(command -v python3 2>/dev/null || true)"
  do
    if [[ -n "${candidate}" && -x "${candidate}" ]] && python_can_create_venv "${candidate}"; then
      printf '%s\n' "${candidate}"
      return 0
    fi
  done

  echo "No Python with venv/ensurepip found. Install python3-venv or use the project's Python 3.8." >&2
  return 1
}

cd "${REPO_ROOT}"

ensure_node

if ! command -v npm >/dev/null 2>&1; then
  echo "npm is required to install frontend dependencies." >&2
  exit 1
fi

PYTHON_BIN="$(find_python)"

# A linked .venv belongs to another checkout. Replace the link with a local env.
if [[ -L "${REPO_ROOT}/.venv" ]]; then
  echo "Replacing linked .venv with a local virtualenv..."
  rm "${REPO_ROOT}/.venv"
fi

if [[ ! -x "${REPO_ROOT}/.venv/bin/python" || ! -x "${REPO_ROOT}/.venv/bin/pip" ]]; then
  echo "Creating .venv with ${PYTHON_BIN}..."
  rm -rf "${REPO_ROOT}/.venv"
  "${PYTHON_BIN}" -m venv "${REPO_ROOT}/.venv"
fi

# shellcheck disable=SC1091
source "${REPO_ROOT}/.venv/bin/activate"

echo "Installing Python requirements..."
python -m pip install --upgrade pip
python -m pip install -r "${REPO_ROOT}/requirements.txt" -r "${REPO_ROOT}/requirements-dev.txt"
python -m pip install -e "${REPO_ROOT}/server"

echo "Installing frontend dependencies..."
(
  cd "${REPO_ROOT}/client"
  if [[ -f package-lock.json ]]; then
    npm ci
  else
    npm install
  fi
)

if [[ ! -f "${REPO_ROOT}/server/.env" && ! -L "${REPO_ROOT}/server/.env" ]]; then
  if [[ "${PRIMARY_ROOT}" != "${REPO_ROOT}" && -f "${PRIMARY_ROOT}/server/.env" ]]; then
    cp "${PRIMARY_ROOT}/server/.env" "${REPO_ROOT}/server/.env"
    echo "Copied server/.env from the primary checkout."
  else
    echo "Warning: server/.env is missing. Copy it in before starting the API." >&2
  fi
fi

echo "Installing pre-commit hooks..."
pre-commit install
pre-commit install-hooks

echo
echo "Bootstrap complete."
echo "Start the servers with: ./scripts/start.sh"
