# Une image par cible, depuis la racine du dépôt (voir deploy/docker-compose.yml)
ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-slim AS base
WORKDIR /app
# sans .git, le `prepare` de la racine n'a rien à installer
ENV HUSKY=0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY api/package.json api/
COPY front/package.json front/
COPY e2e/package.json e2e/
RUN npm install -g "$(node -p 'require("./package.json").packageManager')"

# build : dépendances complètes, puis api/dist et front/dist
FROM base AS build
RUN pnpm install --frozen-lockfile
COPY api api
COPY front front
# la version (git describe, posée par deploy.sh), affichée en pied de page et transmise à Faro
ARG APP_VERSION
RUN VITE_APP_VERSION=$APP_VERSION pnpm build

# api : dépendances de production et JS compilé
FROM base AS api
ARG GIT_COMMIT=unknown
LABEL org.opencontainers.image.revision=$GIT_COMMIT
ENV NODE_ENV=production \
    TZ=Europe/Paris
RUN pnpm install --prod --frozen-lockfile --filter ./api
COPY --from=build --chown=node:node /app/api/dist api/dist
# fiches lues à la demande : l'API remonte depuis dist/ jusqu'à /app/chapitres
COPY --chown=node:node chapitres chapitres
USER node
# igo lit le package.json le plus proche (api/) et les migrations dans dist/sql
WORKDIR /app/api/dist
EXPOSE 3000
CMD ["node", "app.js"]

# web : Caddy sert le front statique et relaie /api
FROM caddy:2-alpine AS web
ARG GIT_COMMIT=unknown
LABEL org.opencontainers.image.revision=$GIT_COMMIT
COPY deploy/caddy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/front/dist /srv

# backup : mysqldump de l'image MySQL, restic pour l'envoi hors du serveur
FROM mysql:8.4 AS backup
COPY --from=restic/restic:0.18.1 /usr/bin/restic /usr/local/bin/restic
COPY deploy/backup/ /usr/local/bin/
ENTRYPOINT ["backup-loop"]
