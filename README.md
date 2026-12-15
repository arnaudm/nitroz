# revisions

Fiches de cours et d'exercices adaptées à un élève avec un TDAH, et
l'application qui les sert. Contexte et décisions :
[docs/01-cadrage/projet.md](docs/01-cadrage/projet.md).

Application : API JSON [igo](https://github.com/igocreate/igo) et SPA React,
dans un seul dépôt. TypeScript, Node 24, pnpm.

## Démarrer

```bash
pnpm install
docker compose up -d   # MySQL + Valkey
pnpm migrate           # crée les tables
pnpm seed              # sans effet : pas de données de dev, un compte se crée par l'inscription
pnpm dev               # api sur :3000, front sur :5173
```

Ouvrir http://localhost:5173. Le front proxifie `/api` vers le back : le
navigateur ne voit qu'une seule origine, donc le cookie de session passe sans
CORS.

## Commandes

```bash
pnpm dev           # api et front en parallèle
pnpm build         # api/dist et front/dist
pnpm lint          # oxlint sur les trois paquets
pnpm format        # oxfmt sur tout le dépôt
pnpm typecheck     # tsc sur les trois paquets
pnpm test          # api et front — rapide, pas les E2E
pnpm test:e2e      # Playwright contre le build
pnpm migrate       # migrations SQL
pnpm seed          # joue api/seeds/, vide pour l'instant
pnpm reseed        # recrée la base vide et la migre (demande son nom)
pnpm pdf           # PDF des fiches — voir « Fiches et PDF »
pnpm eval:ai       # rejoue le jeu d'essai de la correction par l'IA (payant)
```

Une commande ciblée passe par un filtre : `pnpm --filter ./api test`.

## Structure

```
api/               API igo — voir api/README.md
front/             SPA React — voir front/README.md
e2e/               parcours Playwright — voir e2e/README.md
deploy/            observabilité et déploiement — voir deploy/README.md

docs/01-cadrage/   cadrage : projet, plan du site
  presentation.html    présentation du projet à l’élève, à ouvrir en premier
  styles.html          galerie des styles proposés, avec votes
  features.html        écrans de fonctionnalités proposés, avec votes
docs/02-maquettes/ maquette du site, archivée : le site fait référence
  index.html           la maquette, à ouvrir dans un navigateur (voir « La maquette »)
  ds.css               styles de la maquette ; le design system est la page /ds du front
chapitres/         un dossier par parcours (programme et année), puis un dossier par chapitre
  3eme-2026-2027/
    parcours.md        le parcours : nom, examen (lu par le site)
    brevet-2027.md     épreuves, dates et programmes de référence
    maths.md …         liste des chapitres prévus, par matière
    maths/M01-calculs-de-base/
      cours.md  feuille-1.md  feuille-2.md  corrige.md
      1-cours.pdf  2-feuille-1.pdf  3-corrige-1.pdf  4-feuille-2.pdf  5-corrige-2.pdf
scripts/pdf/       génération des PDF : imprime les pages du site (build.ts)
scripts/figures/   générateurs de figures (frise.py : frise depuis figures/frise.json ; cartes de géographie)
```

Trois paquets pnpm dans un dépôt : un commit porte un front et un back
cohérents, et le déploiement livre un seul artefact. `e2e` est un paquet comme
les deux autres, linté et typechecké avec eux ; ses tests démarrent l'API et le
front, et traversent les deux.

## Le contrat front/back

Le back expose du JSON sous `/api`, le front le consomme par des **URL
relatives**. Jamais de base URL absolue : c'est ce qui permet au même build de
tourner sur tous les environnements. En développement, Vite proxifie `/api` vers
igo ; en production, c'est Caddy.

**Les erreurs suivent RFC 9457.** Le back les émet avec `sendProblem`, le front
les lit avec `ApiError` : `fieldError(champ)` donne le message à afficher sous
un input. Le client teste `type` et `errors[].code`, jamais les libellés.

**Les types du front reflètent les DTO du back**, écrits à la main. S'ils
dérivent, ce sont les tests de feature qui le montrent.

## Ajouter un domaine

Les deux côtés se répondent, et le back sert d'abord :

```
api/app/features/<domaine>/     routes, controller, dto, modèle
front/src/features/<domaine>/   api.ts, types.ts, pages, sections, components
```

## Les tests

| Niveau             | Où                        | Ce qu'il couvre                     |
| ------------------ | ------------------------- | ----------------------------------- |
| Intégration back   | `api/test/`               | route → contrôleur → DTO → base     |
| Composant, feature | `front/src/**/*.test.tsx` | rendu, API simulée par MSW          |
| E2E                | `e2e/`                    | le câblage complet, navigateur réel |

Les E2E tournent contre le **build** du front, pas le serveur de développement :
c'est ce qui est déployé. Ils sont lents et restent peu nombreux ; tout ce qui
peut être couvert plus bas doit l'être plus bas. `pnpm test` ne les lance pas.
Ils portent aussi l'audit d'accessibilité : aucun écran ne doit présenter de
violation WCAG 2.1 AA.

## Dépendances

Dependabot ouvre une PR par mois : mineures et correctifs groupés, majeures
séparées puisqu'elles demandent un œil. Les quatre `package.json` du monorepo
sont surveillés depuis la racine, qui lit `pnpm-workspace.yaml` : ne pas lister
`api/`, `front/`, `e2e/` en plus, chaque PR arriverait en double et sans
lockfile. Les `0.x` (OpenTelemetry, katex, MathLive, oxfmt) ont leur propre groupe, une
mineure pouvant y casser ; `@types/node` reste sur la majeure de Node.

Les **mises à jour de sécurité** ne suivent pas ce rythme : elles arrivent dès
qu'un avis est publié. Mais rien dans `dependabot.yml` ne les déclenche, c'est un
réglage du dépôt — **Settings → Code security → Dependabot security updates** —
à activer une fois, à la création. Un projet qui l'oublie a le fichier sans les
alertes.

## Observabilité

**Rien n'est envoyé par défaut** : sans `OTEL_EXPORTER_OTLP_ENDPOINT` côté API
ni `VITE_FARO_URL` côté front, rien ne part — ni d'un poste de développement,
ni des E2E. **En production, ce n'est pas encore branché** : ce qui suit décrit
la cible ([`deploy/hetzner.md`](deploy/hetzner.md), « Observabilité »).

**L'API ne parle qu'à un collecteur local**,
[Grafana Alloy](https://grafana.com/docs/alloy/), en OTLP. Il relaie, filtre et
dérive les métriques, et collecte aussi ce qui ne parle pas OTLP : les logs, la
base, le cache. Changer de destination ne touche pas au code. Sans collecteur
en écoute, l'API n'envoie rien : c'est la première chose à vérifier quand
aucune donnée n'arrive.

**Le front poste au collecteur Faro hébergé**, qu'un navigateur peut atteindre :
erreurs JavaScript et Web Vitals se lisent dans Grafana → Frontend
Observability. Ses erreurs arrivent aussi dans Loki, sous `kind="exception"`.

La configuration d'Alloy, le tableau de bord, les alertes et leur mise en place
sont dans [`deploy/`](deploy/README.md).

### Nommer les séries

Une stack Grafana est partagée entre projets et entre environnements : tout
panneau et toute alerte filtre d'abord sur le projet, puis sur l'environnement.

| Étiquette | Valeur | Posée par |
|---|---|---|
| `service_namespace` | le projet (`revisions` ici) | l'API (`revisions` par défaut, `OTEL_RESOURCE_ATTRIBUTES` sinon), Faro, et Alloy sur les logs et sur les métriques machines, services et sondes (`SERVICE_NAMESPACE`) |
| `service_name` | l'unité déployée : `<projet>-api`, `<projet>-web`, `<projet>-front` pour le navigateur | l'API (`OTEL_SERVICE_NAME`), la config Faro |
| `deployment_environment_name` | `qualif`, `preprod`, `production`… | l'API (`ENVIRONMENT`) ; `environment` sur les logs, par Alloy |
| `instance` | la machine | l'API (`OTEL_RESOURCE_ATTRIBUTES=service.instance.id=…`) et Alloy (`INSTANCE_NAME`) |

- **Le nom ne porte pas l'environnement** : `<projet>-api` partout, pour
  comparer deux environnements sur un même panneau.
- **Un service est une unité déployée** — l'API, le front, un worker —, pas une
  page servie par le même processus. Le renommer perd son historique.
- **Dès deux machines, `service.instance.id` est obligatoire** : sans lui, leurs
  séries entrent en collision.
- **Les métriques machines n'ont pas d'environnement** : une machine peut en
  servir plusieurs.

## Production

Le front est un dossier de fichiers statiques servi par Caddy, l'API tourne
derrière lui sur la même origine ([`deploy/hetzner.md`](deploy/hetzner.md)). Le contrat, quelle que soit la conf :

- `index.html` n'est **jamais** mis en cache : il référence les assets du build
  courant. Les fichiers de `assets/`, hashés, se cachent sans limite ;
- tout chemin inconnu du front retombe sur `index.html` (`try_files`), sauf sous
  `assets/` : un fichier absent y répond 404. Un onglet resté ouvert sur l'ancien
  build se recharge alors (`front/src/lib/reload-on-new-build.ts`) ;
- `/api` est proxifié vers igo, avec `X-Forwarded-Proto` pour que HSTS soit posé ;
- `frame-ancestors` (ou `X-Frame-Options`) et HSTS sont posés par Caddy : la
  politique de sécurité de contenu du front est dans son `index.html`, mais une
  `<meta>` ne peut pas porter ces deux-là ;
- l'API parle OTLP à un collecteur local (Alloy, port 4318), jamais à une
  plateforme directement (pas encore branché, voir « Observabilité »).

`deploy/` en porte un exemple de chaque : voir [`deploy/README.md`](deploy/README.md).

## Langue du code

**Dans ce projet, tout le code est en anglais**, métier compris : c'est l'écart
choisi à la règle ci-dessous, et le [glossaire](docs/03-specs/glossaire.md) donne
la traduction de chaque terme métier. Le français reste pour ce que les gens
lisent : interface et adresses, commentaires, documentation, commits, libellés
de test, contenu des fiches.

La règle générale, dont ce projet s'écarte :
**le français porte le métier, l'anglais porte la technique.**

| En français | En anglais |
| --- | --- |
| Commentaires | Noms de variables, fonctions, classes |
| Messages de commit | Fichiers et dossiers techniques |
| Objets du domaine (`Demande`, `Animal`) | Bibliothèques, API, mots-clés |
| Découpage en features (`features/demandes/`) | Types et interfaces techniques |
| Documentation | Blocs `describe` techniques (`GET /api/books`) |
| Libellés de test (`it('liste les livres')`) | |
| Interface utilisateur | |

Le critère : **le nom désigne-t-il quelque chose dont le client parle ?** Si
oui, français. Sinon, anglais. Un modèle s'appelle `Demande` et vit dans
`features/demandes/` ; le middleware qui estampille une requête s'appelle
`tagRequest`, pas `marquerRequete`. Ça produit du franglais assumé
(`demande.partenaireId`) : traduire un domaine métier vers l'anglais ajoute une
charge mentale à chaque lecture et des contresens, pour un bénéfice nul quand
l'équipe et le client parlent français.

**Ce sont des préconisations.** Un client peut imposer autre chose — projet
repris, équipe internationale, contrainte contractuelle. La règle change alors,
mais reste uniforme sur le projet.

## Commits

[Conventional Commits](https://www.conventionalcommits.org), vérifiés par un
hook ; le pre-commit passe oxfmt et oxlint sur les fichiers indexés. Quand le
travail est rattaché à une US, son numéro ouvre le sujet :
`feat(front): [US-55] choisir un affichage clair ou sombre`. Un commit qui touche les deux
côtés est normal, c'est l'intérêt du dépôt unique.

## Fiches et PDF

### Générer les PDF

```sh
pnpm pdf             # tous les chapitres
pnpm pdf M02         # un seul chapitre
PARCOURS=4eme-2026-2027 pnpm pdf M02   # un autre parcours (la 3ème par défaut)
FICHES_DIR=/tmp/essai pnpm pdf        # des feuilles de test : <dossier>/<matière>/<chapitre>/, PDF écrits à côté
```

`pnpm pdf` imprime la page du site de chaque fiche (US-49) : il construit le front avec
la page `/impression/:code/:fiche` (`VITE_PRINT=true`, jamais dans le build déployé), la
sert depuis un serveur local qui lit les fiches comme l'API, sans base ni connexion, puis
l'imprime avec le Chrome du poste, piloté par le Playwright des E2E. La mise en page est
celle du site (`front/src/styles/fiche.css`) ; seule `front/src/styles/impression.css` fait
la différence avec l'écran. Le PDF du corrigé est la feuille corrigée de l'adulte (US-48).
Une fiche de cours ou une feuille qui déborde d'une page, ou dont le contenu est plus large
que la page, est signalée par ⚠️ ; la fin de la sortie liste les PDF dont le nombre de pages
a changé. Nécessite Google Chrome.

Frise chronologique (histoire) : décrire les événements dans `figures/frise.json` du chapitre, puis

```sh
python3 scripts/figures/frise.py chapitres/3eme-2026-2027/histoire/H01-…/figures/frise.json chapitres/3eme-2026-2027/histoire/H01-…/figures/frise.svg
```

Cartes de géographie, tracées depuis des coordonnées réelles ; chaque script écrit la carte complète et sa version muette dans le dossier donné :

```sh
G=chapitres/3eme-2026-2027/geographie
python3 scripts/figures/carte_france.py $G/G08-reperes-spatiaux/figures         # France : villes, fleuves, massifs
python3 scripts/figures/planisphere_outre_mer.py $G/G05-territoires-ultramarins/figures
python3 scripts/figures/planisphere_outre_mer.py $G/G08-reperes-spatiaux/figures g08   # numérotation propre à G08
python3 scripts/figures/carte_ue.py $G/G06-union-europeenne/figures
python3 scripts/figures/schema_acteurs.py $G/G04-amenagement-inegalites/figures
```

Figures de SVT sur le corps humain (S13, S14, S16, S17), écrites directement dans le dossier `figures/` de chaque chapitre : `python3 scripts/figures/figures_svt_corps_humain.py`.

Autres figures générées :

```sh
python3 scripts/figures/carte_g07.py $G/G07-france-europe-monde/figures      # planisphère France et UE
python3 scripts/figures/croquis_g09.py $G/G09-methode-croquis/figures        # figurés, croquis de la France, La Réunion
python3 scripts/figures/figures_svt_s04_s05.py <figures de S04> <figures de S05>
python3 scripts/figures/physique/p13.py      # circuits de P13 (et p14, p16, p17), écrits dans leur chapitre
```

Figures de 4ème (`Q=chapitres/4eme-2026-2027`) :

```sh
python3 scripts/figures/villes_mondiales.py $Q/geographie/G02-villes-connectees/figures
python3 scripts/figures/migrations_monde.py $Q/geographie/G03-monde-de-migrants/figures
python3 scripts/figures/planisphere_tourisme.py $Q/geographie/G04-tourisme-espaces/figures
python3 scripts/figures/planisphere_maritime.py $Q/geographie/G05-mers-oceans/figures
python3 scripts/figures/carte_etats_unis.py $Q/geographie/G06-etats-unis-mondialisation/figures
python3 scripts/figures/cartes_4eme_geo.py g07 $Q/geographie/G07-afrique-de-l-ouest/figures   # aussi g08, g09
python3 scripts/figures/carte_plaques.py <figures de S01> <figures de S02> <figures de S03>  # données en cache dans ~/.cache/nitroz-figures
python3 scripts/figures/svt_4eme_reproduction.py <figures de S04> <figures de S05> <figures de S06>
python3 scripts/figures/figures_svt_4eme_s07_s10.py            # S07 à S10, écrites dans leur chapitre
python3 scripts/figures/physique/p08_p10_4eme.py               # P08 à P10, écrites dans leur chapitre
```

Figures de 2nde (`D=chapitres/2nde-2026-2027`) :

```sh
python3 scripts/figures/2nde_maths_nombres.py                 # M01, M02 : droites graduées, intervalles
python3 scripts/figures/2nde_maths_fonctions.py               # M07, M09 : courbes
python3 scripts/figures/2nde_maths_vecteurs.py                # M08 : vecteurs (vérifie ses réponses par des assert)
python3 scripts/figures/2nde_cartes_geo.py g03 $D/geographie/G03-france-milieux/figures   # aussi g04, g05, g10
python3 scripts/figures/migrations_monde.py $D/geographie/G07-migrations-internationales/figures
python3 scripts/figures/planisphere_tourisme.py $D/geographie/G08-mobilites-touristiques/figures
python3 scripts/figures/physique/2nde_p01_p10.py              # P01, P03, P06, P08, écrites dans leur chapitre
python3 scripts/figures/2nde_svt_s01_s10.py                   # S01 à S10, écrites dans leur chapitre
python3 scripts/figures/2nde_ses.py                           # C02, C04, C06, C07, écrites dans leur chapitre
python3 scripts/figures/2nde_snt.py                           # N03, N06, N08 : graphes (vérifie ses calculs par des assert)
python3 scripts/figures/2nde_snt_n11_n17.py                   # N13 : graphes, N16 : mosaïque de Bayer ; vérifie chemins et sommes NMEA
```

### La maquette

Archivée : elle ne se régénère plus, et son générateur a disparu avec US-49. Pour la
consulter, ouvrir `docs/02-maquettes/index.html` : la maquette s’ouvre sur l’accueil du site, déconnecté ; le pied de page mène à la liste de toutes les pages (les formules utilisent KaTeX depuis `node_modules`).

### Écrire une fiche

Les consignes (rôle de chaque fiche, structure, ton, syntaxe, vérifications) sont dans [chapitres/README.md](chapitres/README.md).
