#!/usr/bin/env bash
# Restaure un dump (.sql ou .sql.gz) dans la base du serveur, app arrêtée pendant l'import.
set -euo pipefail
cd "$(dirname "$0")/.."

CONTEXT="${NITROZ_CONTEXT:-nitroz}"
ENV_FILE="deploy/.env.production"
COMPOSE_FILE="deploy/docker-compose.yml"
DUMP="${1:?usage: deploy/restore.sh <dump.sql[.gz]>}"

if [ ! -f "$DUMP" ]; then
  echo "restore: $DUMP introuvable" >&2
  exit 1
fi
read -r -p "Écraser la base de '$CONTEXT' avec $DUMP ? [y/N] " answer
if [ "$answer" != "y" ]; then
  exit 1
fi

compose() {
  docker --context "$CONTEXT" compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" "$@"
}

had_app="$(compose ps -a -q app)"
compose stop app
compose up -d --wait mysql
if [[ "$DUMP" == *.gz ]]; then
  gunzip -c "$DUMP"
else
  cat "$DUMP"
fi | compose exec -T mysql sh -c 'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"'
# premier import : l'app sera démarrée par pnpm run deploy
if [ -n "$had_app" ]; then
  compose start app
fi

echo "restore: $DUMP importé"
