#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

if [ ! -f .env ]; then
  echo "[openpig] missing .env, copy .env.example first"
  exit 1
fi

if [ ! -f src/data/mode.json ]; then
  cat > src/data/mode.json <<'JSON'
{
  "mode": "semi-auto",
  "allowRealExecution": false,
  "updatedAt": 0
}
JSON
fi

node src/index.js

echo "[openpig] payload => $ROOT_DIR/src/data/last-openclaw-payload.json"
