# Déploiement sur Hetzner

Docker Compose sur un serveur unique, piloté depuis le poste de dev via un
**contexte Docker SSH** : pas de registre, pas de CI, pas de clone git sur le
serveur. Les images sont construites sur le serveur à partir de la copie
locale.

```mermaid
flowchart LR
    navigateur([navigateur]) -->|nitroz.fr| caddy[caddy<br/>HTTPS, front]
    caddy -->|/api, /health| app[app<br/>node/igo]
    app --> mysql[(mysql)]
    app --> valkey[(valkey)]
    backup[backup<br/>chaque nuit] --> mysql
    backup -->|restic| s3[(Object Storage<br/>hors du serveur)]
```

| Fichier | Rôle |
|---|---|
| [Dockerfile](Dockerfile) | build pnpm (API + front), puis trois cibles : `api`, `web` (Caddy + front statique), `backup` (mysqldump + restic) |
| [docker-compose.yml](docker-compose.yml) | `app`, `caddy`, `mysql` (volume persistant), `valkey` (cache sans persistance), `backup` |
| [caddy/Caddyfile](caddy/Caddyfile) | certificat Let's Encrypt, en-têtes de sécurité, `/api` et `/health` vers l'API, le reste vers la SPA |
| [backup/](backup/) | le dump quotidien envoyé au dépôt restic, et sa rotation |
| [deploy.sh](deploy.sh) | `pnpm run deploy` : build et redémarrage |
| [backup.sh](backup.sh) | `pnpm run backup` : dump rapatrié dans `backups/` |
| [restore.sh](restore.sh) | `pnpm run restore <dump>` : import d'un dump |
| [bootstrap.sh](bootstrap.sh) | préparation du serveur, une fois |
| [.env.production.example](.env.production.example) | modèle des secrets |

Les migrations `api/sql/` sont jouées au démarrage de l'API (`auto_migrate`
d'igo en production). Le `docker-compose.yml` de la racine ne sert qu'au
développement local.

## Une fois

### Le serveur

Hetzner Cloud, Ubuntu LTS, 2 vCPU / 4 Go (gamme CX en x86 ou CAX en ARM, les
images se construisent sur place dans les deux cas), en Allemagne
(Falkenstein ou Nuremberg). Y poser sa clé SSH à la création, et activer les
sauvegardes de l'hébergeur.

```sh
ssh root@<IP> 'bash -s' < deploy/bootstrap.sh
```

[bootstrap.sh](bootstrap.sh), relançable : mises à jour automatiques, Docker,
utilisateur `deploy` (groupe `docker`, qui équivaut à root : clé dédiée),
SSH sans mot de passe ni root, `ufw` limité à SSH.

Docker contourne `ufw` pour les ports qu'il publie : le filtrage web se fait
dans le **pare-feu Hetzner**, à attacher au serveur.

| Port | Source | Rôle |
|---|---|---|
| TCP 22 | ses IP, ou toutes (clé seule) | SSH, déploiement |
| TCP 80 | toutes | challenge Let's Encrypt et redirection vers HTTPS |
| TCP 443 | toutes | le site |
| UDP 443 | toutes | HTTP/3, facultatif |

MySQL et Valkey ne sont pas publiés ; l'API n'écoute que sur `127.0.0.1:3000`.

### Le domaine

Chez le registrar, deux enregistrements A vers l'IP du serveur : `nitroz.fr`
et `www.nitroz.fr`. **Pas de AAAA** : en IPv6, Docker masque l'IP du client.
Les deux doivent résoudre avant le premier déploiement, sans quoi Caddy
n'obtient pas les certificats (il réessaie seul ensuite).

### Le dépôt des sauvegardes

Un bucket S3 hors du serveur, idéalement dans une autre région : Hetzner
Object Storage (*Object Storage → Create bucket*, privé, puis *S3
credentials*) ou n'importe quel S3. Renseigner `RESTIC_REPOSITORY` et les
clés ; restic crée le dépôt au premier démarrage de `backup`.

`RESTIC_PASSWORD` chiffre les sauvegardes : perdu, elles sont illisibles.

### Le poste de dev

```sh
docker context create nitroz --docker "host=ssh://deploy@<IP>"
cp deploy/.env.production.example deploy/.env.production   # puis renseigner
```

`deploy/.env.production` est ignoré par git : en garder une copie dans le
gestionnaire de mots de passe. Un autre nom de contexte se passe par
`NITROZ_CONTEXT`.

## Déployer

```sh
pnpm run deploy
```

Refusé hors de `main` ou avec des modifications non commitées : la prod
correspond toujours à un commit. Le déploiement attend que `/health/ready`
réponde, et échoue sinon. Retour arrière : `git revert` du commit fautif sur
`main`, puis déploiement ; si une migration a abîmé des données, restaurer.

### Publier une version

Les versions suivent [SemVer](https://semver.org/lang/fr/) depuis 1.0.0
(15/12/2026) : un correctif ou une fiche reprise monte le dernier chiffre, une US
livrée le deuxième, un changement qui casse ce que voient les élèves le premier.

Avant, dans [CHANGELOG.md](../CHANGELOG.md), la section « Non publié » prend le
numéro et la date, et ses liens de comparaison suivent.

```sh
pnpm -r --include-workspace-root exec npm pkg set version=1.1.0   # les quatre package.json
git commit -m "chore(release): 1.1.0" -- CHANGELOG.md package.json api/package.json front/package.json e2e/package.json
git tag -a v1.1.0 -m "1.1.0"
git push origin main v1.1.0
pnpm run deploy
```

Le pied de page affiche la version (`git describe --tags`, sans son « v ») :
« 1.1.0 » sur un tag, « 1.1.0-3-gabc1234 » sur un déploiement fait trois commits
plus tard. Faro la reçoit aussi ; les logs de l'API donnent celle de
`api/package.json`.

Les commandes suivantes supposent :

```sh
dc() { docker --context nitroz compose -f deploy/docker-compose.yml --env-file deploy/.env.production "$@"; }
```

| | |
|---|---|
| Logs de l'API (JSON) | `dc logs -f app` |
| Commit déployé | `docker --context nitroz inspect nitroz-app --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}'` |
| API en direct, Caddy en panne | `ssh -N -L 3000:127.0.0.1:3000 deploy@<IP>` puis `http://localhost:3000/api/…` |

## Diagnostiquer

- **Les logs de l'API** ne gardent que les requêtes en erreur (≥ 400), avec
  leur corps. Les robots qui sondent `/api/.env` ou `/api/graphql` sont du
  bruit.
- **Un e-mail** laisse deux lignes : `mailer.send: Sending mail <gabarit>`,
  puis `Message <gabarit> sent: 250 …` ou une erreur. S'il n'y a que la
  première, la connexion SMTP bloque : tester le port depuis le serveur
  (`timeout 6 bash -c "</dev/tcp/smtp.mandrillapp.com/587"`). Hetzner bloque
  les ports 25 et 465 en sortie, d'où le 587 en STARTTLS.
- **Un onglet resté ouvert pendant un déploiement** demande des fichiers du
  build précédent : Caddy répond 404 et le front recharge la page, une fois
  (`front/src/lib/reload-on-new-build.ts`). Un « Une erreur est survenue » qui
  persiste après ce rechargement a une autre cause.
- **Une erreur dans le navigateur** ne laisse aucune trace serveur tant que
  Faro n'est pas branché, quoi qu'en dise l'écran « L'incident a été
  signalé » : la reproduire avec Playwright.
- **Ressources** : `ssh deploy@<IP> 'df -h /; free -m'` et
  `docker --context nitroz system df` ; alerte au-delà de 80 % du disque.

## Sauvegardes

Trois niveaux :

1. **Chaque nuit**, le service `backup` envoie un dump au dépôt restic (7
   quotidiennes, 5 hebdomadaires, 12 mensuelles). Un `mysqldump` en échec fait
   échouer la sauvegarde au lieu d'en stocker une tronquée.
2. **Les sauvegardes Hetzner**, l'image entière du serveur.
3. **`pnpm run backup`**, avant une opération risquée : dump rapatrié dans
   `backups/`.

| | |
|---|---|
| Vérifier | `dc run --rm --entrypoint restic backup snapshots` |
| Sauvegarder maintenant | `dc run --rm --entrypoint backup-once backup` |
| Échecs | `dc logs backup` |
| Récupérer la dernière | `dc run --rm -T --entrypoint restic backup dump --host nitroz latest /nitroz.sql \| gzip > backups/restic.sql.gz` |
| Restaurer | `pnpm run restore backups/restic.sql.gz` |

Rien ne prévient encore d'une sauvegarde en échec : regarder `snapshots` de
temps en temps, jusqu'à ce qu'une alerte s'en charge.

## Observabilité

Pas encore branchée : sans `OTEL_EXPORTER_OTLP_ENDPOINT`, l'API n'envoie rien.
La mise en place (Alloy dans le compose, Grafana Cloud) suit le
[README](README.md) de ce dossier ; la sonde de disponibilité vise
`https://nitroz.fr/health/ready`.
