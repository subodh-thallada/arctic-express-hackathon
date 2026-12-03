#!/usr/bin/env bash
# The free gate. Run before every commit (AGENTS.md "Gates"). No step calls a paid API: the backend tests clear every key.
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
# backend/: typecheck and unit tests, every key cleared by vitest.config.ts.
if [ -d backend ]; then
  (cd backend && { [ -d node_modules ] || npm ci --no-audit --no-fund; } && npm run typecheck && npm test)
fi
