# Journal des versions

Ce qui change pour les élèves et les adultes qui les suivent, version par version.
Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et les
numéros [SemVer](https://semver.org/lang/fr/) : un correctif ou une fiche reprise
monte le dernier chiffre, une US livrée le deuxième, un changement qui casse ce
que voient les élèves le premier. Publier une version :
[deploy/hetzner.md](deploy/hetzner.md), « Publier une version ».

## [Non publié]

### Ajouté

- La 2nde, ouverte à l'inscription (US-71) : neuf matières, dont la SES (11
  chapitres) et la SNT (10 chapitres sur 17), deux matières nouvelles sur le site.
- Le choix de la classe montre toutes les classes du CM1 à la 2nde, avec l'année
  scolaire ; celles qui ne sont pas encore sur Nitroz sont grisées.

### Modifié

- Sous « Toutes les matières », une classe sans examen ne dit plus que ses
  chapitres commencent par les maths et le français.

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

[Non publié]: https://github.com/arnaudm/nitroz/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/arnaudm/nitroz/releases/tag/v1.0.0
