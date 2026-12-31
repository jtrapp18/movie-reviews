#!/usr/bin/env bash

# Shared helpers for repo scripts. Source this file; do not execute it.

if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  echo "scripts/common.sh is meant to be sourced." >&2
  exit 1
fi

SCRIPTS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPTS_DIR}/.." && pwd)"

primary_checkout_root() {
  local git_common
  git_common="$(git -C "${REPO_ROOT}" rev-parse --path-format=absolute --git-common-dir 2>/dev/null || true)"
  if [[ -n "${git_common}" ]]; then
    dirname "${git_common}"
  else
    printf '%s\n' "${REPO_ROOT}"
  fi
}

PRIMARY_ROOT="$(primary_checkout_root)"

activate_venv() {
  if [[ -f "${REPO_ROOT}/.venv/bin/activate" ]]; then
    # shellcheck disable=SC1091
    source "${REPO_ROOT}/.venv/bin/activate"
    return 0
  fi

  echo "No .venv found. Run ./scripts/bootstrap.sh first." >&2
  return 1
}

use_local_package() {
  export PYTHONPATH="${REPO_ROOT}/server/src${PYTHONPATH:+:${PYTHONPATH}}"
}

node_major_version() {
  node -p "process.versions.node.split('.')[0]" 2>/dev/null || echo 0
}

ensure_node() {
  local major
  major="$(node_major_version)"
  if [[ "${major}" -ge 18 ]]; then
    return 0
  fi

  # Non-interactive shells skip ~/.bashrc, so nvm is not loaded and PATH can
  # fall back to Ubuntu's Node 12. Load the same nvm default used in a login shell.
  local nvm_dir="${NVM_DIR:-${HOME}/.nvm}"
  if [[ -s "${nvm_dir}/nvm.sh" ]]; then
    export NVM_DIR="${nvm_dir}"
    set +u
    # shellcheck disable=SC1091
    . "${nvm_dir}/nvm.sh"
    nvm use default >/dev/null
    set -u
  fi

  major="$(node_major_version)"
  if [[ "${major}" -ge 18 ]]; then
    return 0
  fi

  echo "Node 18+ is required. Current node: $(node --version 2>/dev/null || echo missing)" >&2
  return 1
}

port_in_use() {
  local port="$1"
  if command -v ss >/dev/null 2>&1; then
    ss -ltn | grep -q ":${port} "
    return $?
  fi
  if command -v lsof >/dev/null 2>&1; then
    lsof -iTCP:"${port}" -sTCP:LISTEN >/dev/null 2>&1
    return $?
  fi
  return 1
}

require_free_port() {
  local port="$1"
  local label="$2"

  if port_in_use "${port}"; then
    echo "${label} port ${port} is already in use." >&2
    return 1
  fi
}
