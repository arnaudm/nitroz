# Journal des versions

Ce qui change pour les élèves et les adultes qui les suivent, version par version.
Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et les
numéros [SemVer](https://semver.org/lang/fr/) : un correctif ou une fiche reprise
monte le dernier chiffre, une US livrée le deuxième, un changement qui casse ce
que voient les élèves le premier. Publier une version :
[deploy/hetzner.md](deploy/hetzner.md), « Publier une version ».

## [Non publié]

## [1.1.1] - 2026-12-16

### Corrigé

- La correction automatique accepte des réponses justes qu'elle refusait : un
  intervalle avec une espace contre un crochet (« [ -2 ; 5] ») ; une ligne de
  code avec ou sans espaces autour des signes (« n=n+1 »), ou entre guillemets
  simples ; une réponse en expression suivie de son unité (« 6√5 cm ») ; une
  expression avec l'infini ou une valeur absolue. Une tolérance avec une virgule
  (« à 0,5 près ») s'applique enfin.
- Les PDF du CM1, de la 4ème et de la 3ème ont le nouvel en-tête : un titre long
  ne touche plus le logo.

## [1.1.0] - 2026-12-15

### Ajouté

- La 2nde, ouverte à l'inscription (US-71) : neuf matières, dont la SES (11
  chapitres) et la SNT (17 chapitres), deux matières nouvelles sur le site.
- Le choix de la classe montre toutes les classes du CM1 à la 2nde, avec l'année
  scolaire ; celles qui ne sont pas encore sur Nitroz sont grisées.

### Modifié

- Sous « Toutes les matières », une classe sans examen ne dit plus que ses
  chapitres commencent par les maths et le français.
- Les mentions légales disent que les fiches suivent les programmes officiels,
  et non plus ceux du seul cycle 4.
- La page `/ds` (le design system) est servie en production, hors des menus et
  non indexée.

### Corrigé

- Les chapitres de 2nde, relus matière par matière après leur ouverture : faits
  et chiffres revérifiés à la source, textes d'auteurs comparés mot à mot,
  réponses recalculées. Entre autres : un vers attribué à Corneille qui n'existe
  pas (F08) et une phrase prêtée à Las Casas (H04), remplacés par des textes
  vérifiés ; le mulet (S04), né d'un âne et d'une jument ; le bon article de la
  Convention pour une manifestation interdite (E04) ; une « erreur fréquente » qui
  décrivait la bonne méthode (C05) ; des consignes qui admettaient deux réponses
  (M09, S05, G06, N05) ; des réponses justes jusque-là refusées.
- Dans l'en-tête d'une fiche imprimée, un titre long ne touche plus le logo.

## [1.0.0] - 2026-12-15

Première version numérotée. Le site est en ligne depuis fin novembre 2026 : les US
livrées avant cette date sont dans [le backlog](docs/03-specs/backlog.md).

### Ajouté

- La version déployée en pied de page.
- Nitroz sur l'écran d'accueil d'un téléphone (US-70), avec les gestes de Safari
  sur iPhone et ceux de Firefox sur Android.
- Les dix premiers chapitres de 2nde dans sept matières (US-71). Le parcours reste
  fermé à l'inscription.

### Corrigé

- Des encadrés de cours signalés « pas compris » : F0b (le pluriel) et M0b
  (dépasser 10) en CM1, M01 (nombres relatifs) en 4ème. Dans F0b, le piège avait
  un exemple faux, et la feuille 2 comptait « le jeu bruyant » comme à revoir.

[Non publié]: https://github.com/arnaudm/nitroz/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/arnaudm/nitroz/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/arnaudm/nitroz/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/arnaudm/nitroz/releases/tag/v1.0.0
