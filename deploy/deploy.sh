#!/usr/bin/env bash
# Build et (re)démarre la stack sur le serveur via le contexte Docker SSH.
set -euo pipefail
cd "$(dirname "$0")/.."

CONTEXT="${NITROZ_CONTEXT:-nitroz}"
ENV_FILE="deploy/.env.production"
COMPOSE_FILE="deploy/docker-compose.yml"

fail() {
  echo "deploy: $1" >&2
  exit 1
}

[ -f "$ENV_FILE" ] || fail "$ENV_FILE manquant (voir deploy/.env.production.example)"
[ "$(git rev-parse --abbrev-ref HEAD)" = "main" ] || fail "déploiement depuis la branche main uniquement"
[ -z "$(git status --porcelain)" ] || fail "modifications non commitées"
docker context inspect "$CONTEXT" > /dev/null 2>&1 || fail "contexte Docker '$CONTEXT' absent (voir deploy/hetzner.md)"

export NODE_VERSION GIT_COMMIT APP_VERSION
NODE_VERSION="$(cat .nvmrc)"
GIT_COMMIT="$(git rev-parse --short HEAD)"
# le dernier tag (v1.2.0), suivi des commits venus après lui (v1.2.0-3-gabc1234)
APP_VERSION="$(git describe --tags --always)"

echo "deploy: $APP_VERSION ($GIT_COMMIT) → $CONTEXT"
docker --context "$CONTEXT" compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d --build --wait --remove-orphans
docker --context "$CONTEXT" image prune -f > /dev/null
# le cache de build grossit à chaque déploiement : 40 Go de disque
docker --context "$CONTEXT" builder prune -f --filter until=168h > /dev/null
docker --context "$CONTEXT" compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" ps
