#!/usr/bin/env bash
# Atualiza o Resgate BB: puxa a última versão do git e reinicia o
# container via docker compose (rebuild incluso, já que o código vai
# embutido na imagem — não há bind mount).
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
