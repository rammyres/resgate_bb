#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

echo "==> git pull"
git pull

echo "==> docker compose down"
docker compose down

echo "==> docker compose up -d --build"
docker compose up -d --build

echo "==> status"
docker compose ps