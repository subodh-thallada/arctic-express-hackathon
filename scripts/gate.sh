#!/usr/bin/env bash
# The free gate. Run before every commit (AGENTS.md "Gates").
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/boundary_check.py
# web/: the frontend. Typecheck, unit tests, production build; all local, no network calls.
if [ -f web/package.json ]; then
  [ -d web/node_modules ] || npm --prefix web ci --silent
  npm --prefix web run --silent typecheck
  npm --prefix web run --silent test
  NEXT_DIST_DIR=.next-gate npm --prefix web run --silent build
fi
