#!/usr/bin/env bash
# The free gate. Run before every commit (AGENTS.md "Gates"). No step calls a paid API: the backend tests clear every key.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/boundary_check.py
# web/: the frontend. Unit tests, production build (writes next-env.d.ts), then a strict typecheck.
# All local, no network calls. The build goes to .next-gate so a running dev server keeps its .next.
if [ -f web/package.json ]; then
  [ -d web/node_modules ] || npm --prefix web ci --silent
  npm --prefix web run --silent test
  NEXT_DIST_DIR=.next-gate npm --prefix web run --silent build
  npm --prefix web run --silent typecheck
fi
# backend/: typecheck and unit tests, every key cleared by vitest.config.ts.
if [ -d backend ]; then
  (cd backend && { [ -d node_modules ] || npm ci --no-audit --no-fund; } && npm run typecheck && npm test)
fi
