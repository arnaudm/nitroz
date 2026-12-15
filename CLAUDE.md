@README.md

Ce qui suit ne s'adresse qu'à l'assistant. Les `README.md` de `api/`, `front/`
et `e2e/` arrivent avec le `CLAUDE.md` de leur paquet.

## Commun

- **Avant de livrer**, si du code a changé : `pnpm lint && pnpm typecheck &&
  pnpm test`, et `pnpm test:e2e` dès qu'un écran change, après
  `pnpm --filter ./front build`.
- **À ne pas défaire** :
  - pas d'autre interrupteur d'observabilité que `OTEL_EXPORTER_OTLP_ENDPOINT`
    et `VITE_FARO_URL` : leur absence désactive tout ;
  - `import './instrumentation'` reste la première ligne de `api/app.ts`, et
    `instrumentation.ts` commence par `import '@igojs/server/env'` ; rien de
    l'application n'y est importé ;
  - `beforeSend` dans `front/src/observability.ts` n'échantillonne que les
    événements ; exceptions, Web Vitals et spans passent toujours ;
  - la langue du code et les conventions des README s'appliquent telles
    qu'écrites, sans réinterprétation au cas par cas.
- **Environnement local** : MySQL et Redis tournent déjà, ne pas lancer
  `docker compose`. Pas de `pnpm reseed` ni de suppression de données sans
  accord ; un `ALTER TABLE` qui suit le schéma se fait et se dit.
- **Secrets** : dans les `.env`, jamais versionnés ni affichés ; lire
  `api/.env` ou `deploy/.env.production` en masquant
  (`sed -E 's/=.+/=<rempli>/'`).
- **Demander d'abord** : ce qui change le périmètre ou ce que voit l'élève ou le
  parent (une recommandation argumentée, pas une liste d'options), et tout ce
  qui sort du poste (push, GitHub, prod, message à un tiers).
- **Git** : indexer nommément ses fichiers (jamais `git add -A`) et donner le
  message, selon « Commits » du README. Commiter seulement sur demande ; ni
  `--no-verify`, ni réécriture d'historique.
- **Arbre partagé** : d'autres sessions peuvent écrire en même temps. Partir de
  l'état actuel d'un fichier, ne pas revenir sur ce qu'on n'a pas écrit ; un
  test rouge hors de son travail se relance, puis se signale.
- **Le produit** : règles en tête de `docs/03-specs/backlog.md` ; « 3ème » pour la
  classe. La réponse attendue ne part jamais vers le navigateur avant le
  corrigé. Le bilan d'entrée ordonne le parcours, il ne le verrouille jamais :
  ce qu'il change tient dans `liftChapters`.
- **Rapport** : court, en français — ce qui a changé, les vérifications et leur
  résultat réel, ce qui n'a pas été vérifié, ce qui reste.

## Développer une US

1. Lire `docs/03-specs/us/US-xx.md` en entier et l'écran existant : pour ce qui
   est livré, le site fait référence.
2. L'API d'abord, puis le front, selon « Ajouter un domaine » et les
   `CLAUDE.md` de paquet. Un changement de schéma : nouveau fichier daté dans
   `api/sql/`, jamais une migration déjà jouée modifiée ; un terme métier
   nouveau, dans `docs/03-specs/glossaire.md`.
3. Les tests au plus bas (README, « Les tests »).
4. Marquer l'US livrée : « ✅ Livrée le JJ/MM/AAAA » dans `backlog.md`, et une
   ligne « Livrée le … » sous le titre de l'US avec les choix faits. Ce que l'US
   ne tranche pas : le choix le plus simple, noté dans l'US.

## Corriger une anomalie

1. Établir les faits avant toute hypothèse : la base (`answers`, `attempts`,
   `study_sessions`), la fiche (marque, entrée du `::: correction`), la trace
   (comparer ses lignes au fichier ; `tsx watch` peut tourner sur un code
   périmé). Une correction par l'IA se rejoue sur le vrai modèle, plusieurs
   fois, sur des réponses voisines.
2. Nommer la cause racine, preuve à l'appui, et la corriger, pas le symptôme.
   Ce qui se vérifie (valeur, calcul, format) se vérifie par une règle, pas par
   l'IA.
3. Un test qui échoue avant le correctif et passe après. Les anomalies voisines
   se signalent, sans les corriger d'office.

## Relire

Délimiter (`git diff`, ou `git log --grep 'US-xx'`), puis vérifier :

- **chaque puce et critère de l'US** : le code qui le fait, le test qui le
  prouve ; ce qui manque, ce qui diffère, ce qui est en plus ;
- **les cas limites** : autre rôle (adulte en encouragement : ni notes, ni
  réponses, ni récompenses), élève non suivi, ressource absente, séance finie,
  3ᵉ essai, action rejouée ;
- **les conventions** des `CLAUDE.md` de paquet, l'accessibilité ;
- **la prod** : droits sur chaque route, fuite de réponse attendue ou de
  corrigé, e-mails plafonnés avec liens par `appUrl`, colonne ajoutée partout
  (SQL, modèle, DTO, doc), variable d'environnement présente dans
  `deploy/docker-compose.yml` et les `.example`.

Rapport : un verdict, puis les constats du plus grave au moins grave
(bloquant, à corriger, au plus trois suggestions), chacun avec `fichier:ligne`
et un scénario concret. Un doute se dit comme tel.

## UX/UI

- Design system : `front/README.md` (« Système de design ») et la page `/ds` ;
  aucune couleur en dur.
- Pour qui : un élève de 3ème avec un TDAH. Montrer plutôt que dire, une idée
  par bloc. Style « Passe de saison » : vivant, pas épuré.
- Animations : chacune dit quelque chose, une fois, 1,5 s au plus, sous
  `motion-safe:`. Outils : `Reveal`, `AnimatedText`, `riseClass`.
- Regarder l'écran avant et après, à 390 px et sur grand écran (un spec E2E
  jetable qui prend des captures). Signaler les textes réécrits.

## Contenu (chapitres)

- Lire `chapitres/README.md` et les specs `format-exercices.md` et
  `format-corrige.md` une fois par session, et de nouveau si `git log` les
  montre modifiés. Un chapitre voisin donne le style.
- Ce que ces consignes ne disent pas : un texte d'auteur se recopie depuis une
  source (domaine public), jamais de mémoire ; un doute de programme se
  signale ; une page se regarde en image (`sips`) ; une réponse douteuse se
  teste sur le vrai correcteur (`grading.ts`, `math.ts`).
- Le code n'est pas touché depuis une tâche de contenu : un besoin du
  correcteur se signale.

## Specs

`docs/03-specs/` et `docs/01-cadrage/plan-du-site.md`, pas de code. Le format
d'une US, ses règles et sa numérotation sont en tête de `backlog.md` ; les
décisions ouvertes dans sa section « À trancher ». Le plan
du site et le glossaire suivent dans le même geste.

## Technique transverse

Dépendances (README, « Dépendances »), outillage, CI, build, observabilité,
sécurité. Une majeure à la fois, notes de version lues avant. Vérifier aussi
`pnpm install --frozen-lockfile` et `pnpm build` ; signaler tout avertissement
nouveau. Dette connue : « Tâches techniques » du backlog.

## Déployer et la prod

Procédure, commandes et diagnostics : `deploy/hetzner.md`. La prod sert de
vrais élèves et la base n'existe qu'en un exemplaire.

- Tout passe par `docker --context nitroz` (`dc`), jamais de modification à la
  main sur le serveur.
- Avant : vérifications vertes, sauvegarde si migration, variable nouvelle
  présente dans le compose et les deux `.env.production*`. `pnpm run deploy` en
  tâche de fond. Après : commit en ligne, `dc ps`, codes HTTP, logs sans erreur.
- **Confirmation explicite** avant tout geste irréversible : restauration,
  `dc down`, volume, `prune -a`, redémarrage, pare-feu, `restic forget`.
  Jamais `dc down -v`. Une commande de vérification ne fait que lire.
- Ne jamais contacter la prod pour « vérifier qu'on peut déployer » : ça se
  vérifie en local.

## Stratégie

Positionnement, nom, cible, adoption, discours. Référence :
`docs/01-cadrage/projet.md`.

- Acquis : le TDAH guide la conception, pas l'affiche ; tout en ligne ; pas que
  le brevet ; Nitroz sur nitroz.fr ; gratuit sans date de fin ; du CM1 à la 2nde
  (CM1 ouvert le 10/12/2026, 2nde le 15/12/2026). L'avis de l'élève compte pour le style, le nom et le ton.
- Sources datées pour ce qui vient de dehors. Un nom ne se propose qu'avec son
  .fr vérifié (`whois`). Rien de privé dans une recherche (ni noms, ni TDAH).
