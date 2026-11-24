#!/usr/bin/env bash
# Dump MySQL du serveur, rapatrié en local dans backups/ (en plus des sauvegardes restic quotidiennes).
set -euo pipefail
cd "$(dirname "$0")/.."

CONTEXT="${NITROZ_CONTEXT:-nitroz}"
ENV_FILE="deploy/.env.production"
COMPOSE_FILE="deploy/docker-compose.yml"
OUT="backups/nitroz-$(date +%Y%m%d-%H%M).sql.gz"

mkdir -p backups
docker --context "$CONTEXT" compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T mysql \
  sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines "$MYSQL_DATABASE"' \
  | gzip > "$OUT"

echo "backup: $OUT ($(du -h "$OUT" | cut -f1))"
