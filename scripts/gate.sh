#!/usr/bin/env bash
# The free gate. Run before every commit (AGENTS.md "Gates").
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/boundary_check.py
# frontend/: the web app. Unit tests, production build (writes next-env.d.ts), then a strict typecheck.
# All local, no network calls. The build goes to .next-gate so a running dev server keeps its .next.
if [ -f frontend/package.json ]; then
  [ -d frontend/node_modules ] || npm --prefix frontend ci --silent
  npm --prefix frontend run --silent test
  NEXT_DIST_DIR=.next-gate npm --prefix frontend run --silent build
  npm --prefix frontend run --silent typecheck
fi
