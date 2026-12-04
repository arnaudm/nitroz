# revisions — api

API JSON sur [igo](https://github.com/igocreate/igo). TypeScript, Node 24.

## Commandes

```bash
pnpm start        # tsx watch
pnpm migrate      # migrations SQL
pnpm seed         # joue seeds/, vide pour l'instant
pnpm reseed       # recrée la base, migre, vide Valkey et rejoue seeds/
pnpm test         # mocha — vraie base, isolée par transaction
pnpm lint         # oxlint
pnpm format       # oxfmt
pnpm typecheck    # tsc --noEmit
pnpm build        # -> dist/
pnpm serve        # dist/, configuré par l'environnement : pas de .env dans dist
```

Depuis la racine : `pnpm --filter ./api test`. MySQL et Valkey doivent tourner
(`docker compose up -d`) ; la base de test est recréée et migrée à chaque
exécution.

## Structure

```
app/
  features/<domaine>/       un dossier par domaine, auto-contenu
    <domaine>.routes.ts     les endpoints
    <domaine>.controller.ts thin : service ou modèle -> DTO
    <domaine>.dto.ts        schémas entrants + serialize sortant
    <domaine>.service.ts    logique métier, dès qu'elle branche
  models/                   les modèles ORM, un par table (noms : docs/03-specs/glossaire.md)
  shared/                   ce qui est transversal — authentication, services
  config.ts                 surcharge de la config igo
  routes.ts                 montage
sql/                        migrations, une par fichier daté
seeds/                      données de dev, jouées à la demande (aucune : un compte se crée par l'inscription)
content/                    le test des fiches : les vérifications 1 à 17 (declared-checks.ts) et la
                            lecture des défauts connus (a-reprendre.ts, depuis chapitres/<parcours>/a-reprendre.tsv, US-52)
test/                       miroir de app/
```

Les modèles sont tous dans `models/` : le modèle de données est pensé d'un bloc,
et la plupart des tables servent plusieurs features.

Une feature peut importer chez une autre (`../accounts/accounts.service`) :
l'organisation porte la propriété, pas l'isolation.

## Configuration

igo lit `app/config.ts` s'il existe. Les secrets de session viennent du `.env`,
jamais de ce fichier.

Les logs de requêtes entrantes et d'appels sortants ne gardent que les erreurs
par défaut (`400`). Tant que l'observabilité n'est pas branchée, poser
`LOG_REQUESTS=true` dans le `.env` : ce sont alors les seules traces d'activité.

## Conventions

**Les routes API se montent avec `app.api()`** — le préfixe `/api` vient de
`config.api.prefix`, jamais réécrit à la main.

**La validation est portée par le schéma attaché au handler**, jamais par un
appel dans le contrôleur :

```ts
export const create: ApiHandler<{ body: typeof dto.CreateBook }> = async (
  req,
  res: Response<dto.Book>,
) => { … };
create.body = dto.CreateBook;
```

`req.body` et `req.query` arrivent validés et coercés. Pas de `parseInt`, pas de
garde manuelle sur un champ requis.

**Le DTO est la barrière.** Un contrôleur ne renvoie jamais un modèle ORM :
`res.json(dto.serialize(book))`. Ajouter une colonne au modèle n'expose rien
tant qu'elle n'est pas nommée dans `serialize()`. Chaque réponse a son
interface dans le DTO, en type de retour du sérialiseur et en `res: Response<T>`
dans le handler : `res.json` vérifie le contrat.

**Les erreurs sont des documents RFC 9457**, via `sendProblem(res, status, …)`.
Un cas métier mérite son propre `type` (`/problems/role-conflict`) — c'est ce que
le client teste, jamais le libellé.

**La logique métier vit dans les services**, pas dans les contrôleurs, dès
qu'elle dépasse un appel au modèle.

**Une route protégée passe par `requireAuth`** (`shared/authentication.ts`),
qui répond 401 quand personne n'est en session. Ce que le projet fait de
`req.session.userId` — charger l'utilisateur, vérifier un rôle — lui appartient ;
le 403, connu mais sans droit sur la ressource, se répond dans le contrôleur par
`sendProblem(res, 403, { type })`. Une garde est générique sur les paramètres de
route (`<P>(req: Request<P>, …)`) : typée `RequestHandler`, elle imposerait ses
paramètres au handler qui la suit.

**Les logs portent des champs, pas des phrases** : `logger.info('book created',
{ book_id })` plutôt qu'une chaîne interpolée. L'identifiant de requête est
ajouté tout seul.

## Tests

Tout contrôleur API a un test d'intégration couvrant au minimum : le cas
nominal, la validation (400), l'entité absente (404), et l'accès refusé quand la
route est protégée.

Les tests passent par `dev.agent` contre la vraie base. Les mocks ne servent que
pour les dépendances externes — API tierces, SMTP.

## Documentation

- [Routes et API JSON](https://igocreate.github.io/igo/server/api)
- [ORM](https://igocreate.github.io/igo/db/models)
- [Logs](https://igocreate.github.io/igo/server/logging)
