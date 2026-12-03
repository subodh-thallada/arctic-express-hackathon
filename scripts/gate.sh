#!/usr/bin/env bash
# The free gate. Run before every commit (AGENTS.md "Gates"). No step calls a paid API: the backend tests clear every key.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/boundary_check.py
if [ -d backend ]; then
  (cd backend && { [ -d node_modules ] || npm ci --no-audit --no-fund; } && npm run typecheck && npm test)
fi
