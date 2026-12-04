# Projet : Nitroz

## Les acquis
- Le site s'appelle **Nitroz**, sur nitroz.fr (23/11/2026). Il ne porte pas que sur le brevet : le brevet 2027 n'est que le premier parcours.
- **Tout en ligne** : les feuilles se font et se corrigent à l'écran ; les PDF ne sont qu'un à-côté.
- **Gratuit, sans date de fin** (30/11/2026).
- **Le collège d'abord** : la 3ème, puis la 4ème, ouverte le 03/12/2026 ([parcours.md](../../chapitres/4eme-2026-2027/parcours.md)). Le primaire est écarté pour l'instant (30/11/2026).
- **Le TDAH guide la conception, pas l'affiche.**
- **L'avis de l'élève compte** pour le style, le nom et le ton.

Le détail du site (pages, règles, ce qui est écarté) est dans le [plan du site](plan-du-site.md).

## À l'origine
- Élève en 3e, brevet en **juin 2027** (écrits les 24, 25 et 28 juin).
- TDAH. N'a eu que **4 semaines de cours** : on couvre **tout le programme de 3e**, en reprenant les bases si besoin.
- Matières prioritaires : **maths** et **français** (coefficient 2 chacune).
- Autres matières couvertes : histoire, géographie, EMC, physique-chimie, SVT, technologie (2 des 3 sciences sont tirées au sort, donc on révise les 3).

Les dossiers sont dans `chapitres/3eme-2026-2027/`, le premier parcours (voir [parcours.md](../../chapitres/3eme-2026-2027/parcours.md)).

| Matière | Dossier | Codes | Liste des chapitres |
|---|---|---|---|
| Maths | `maths/` | M01… | [maths.md](../../chapitres/3eme-2026-2027/maths.md) |
| Français | `francais/` | F01… | [francais.md](../../chapitres/3eme-2026-2027/francais.md) |
| Histoire | `histoire/` | H01… | [histoire.md](../../chapitres/3eme-2026-2027/histoire.md) |
| Géographie | `geographie/` | G01… | [geographie.md](../../chapitres/3eme-2026-2027/geographie.md) |
| EMC | `emc/` | E01… | [emc.md](../../chapitres/3eme-2026-2027/emc.md) |
| Physique-chimie | `physique-chimie/` | P01… | [physique-chimie.md](../../chapitres/3eme-2026-2027/physique-chimie.md) |
| SVT | `svt/` | S01… | [svt.md](../../chapitres/3eme-2026-2027/svt.md) |
| Technologie | `technologie/` | T01… | [technologie.md](../../chapitres/3eme-2026-2027/technologie.md) |

## Format des supports
Les consignes détaillées de rédaction sont dans [chapitres/README.md](../../chapitres/README.md).

Pour chaque chapitre :
- **1 fiche de cours A4** : un seul chapitre, des blocs courts, un encadré « À retenir » (3 à 5 points), au moins un exemple corrigé.
- **2 feuilles d'exercices**, de **15 à 20 min chacune**, du plus simple au plus difficile ; la dernière dans le style du brevet.
- **Un corrigé**, montré à l'élève après la réussite d'une feuille ou son 3e essai, et aux adultes qui le suivent.

## Principes d'adaptation au TDAH
- Une notion à la fois, peu de texte, beaucoup d'espace.
- Même code couleur dans toutes les fiches (définition / méthode / piège / exemple).
- Consignes courtes, numérotées, un verbe d'action.
- Cases à cocher pour voir l'avancement.
- Des réussites rapides en début de séance (exercices faciles d'abord).

## Organisation des fichiers
Voir le [README](../../README.md) pour l'arborescence, et [chapitres/README.md](../../chapitres/README.md) avec les formats des [exercices](../03-specs/format-exercices.md) et du [corrigé](../03-specs/format-corrige.md) pour la syntaxe des fiches.
- Un dossier par parcours (programme et année), puis un dossier par chapitre : `chapitres/<parcours>/<matiere>/<CODE>-<nom>/` (ex. `chapitres/3eme-2026-2027/maths/M01-calculs-de-base/`). Voir [parcours.md](../../chapitres/3eme-2026-2027/parcours.md).
- Dans chaque dossier : `cours.md`, `feuille-1.md`, `feuille-2.md`, `corrige.md`. Le type de fiche et le numéro viennent du nom du fichier, le code vient du dossier.
- Frontmatter : `titre`, et pour les feuilles `duree` et `calculatrice` (voir [chapitres/README.md](../../chapitres/README.md)).
- Une fiche de cours ou d'exercices doit tenir sur **1 page** : `pnpm pdf` affiche ⚠️ sinon.

## Décisions
- Source des fiches : **Markdown** (formules en LaTeX). Le site les lit et les affiche ; les PDF sont l'impression de ses pages (US-49).
- Référence des programmes : **cycle 4** pour le français et les maths, voir [brevet-2027.md](../../chapitres/3eme-2026-2027/brevet-2027.md).

## Les idées de départ (novembre 2026)

Gardées pour l'historique : ce qu'elles sont devenues est dans le [plan du site](plan-du-site.md). Le site est livré ; le retour à J+21 est abandonné (03/12/2026) ; les points, la carte de progression, les paliers, les saisons et les niveaux sont écartés (24/11/2026) ; les jokers sont devenus les deux jours qu'on peut manquer par semaine ; les badges reviennent avec [US-56](../03-specs/us/US-56.md).

### Site
- Liste des chapitres avec leur état (pas commencé / en cours / acquis).
- Progression visuelle et série de jours travaillés.
- Révisions espacées : faire revenir un chapitre acquis après J+2, J+7, J+21.
- Quiz rapides d'automatismes.

### Gamification
- **Récompense immédiate** à la fin de chaque séance : animation, points, case qui se remplit.
- Récompenser l'**effort** (séance terminée), pas seulement la réussite.
- **Carte de progression** : chaque chapitre est une étape, le brevet est l'arrivée ; un sujet type brevet sert de « boss » de fin de chapitre.
- **Série de jours avec jokers** (1 à 2 par semaine), pour qu'un jour raté ne casse pas tout.
- **Paliers liés à des récompenses réelles**, négociées avec lui à l'avance.
- Petites surprises de temps en temps : badges cachés, bonus.
- À éviter : pertes de points, classements, interface trop chargée, points qui s'obtiennent en refaisant les exercices faciles.
- Prévoir d'ajouter de la nouveauté au fil des mois (nouveaux badges, saisons), car l'effet s'use.
- Validation : feuilles corrigées à l'écran par le site, pas de feuilles papier à faire valider (voir [plan-du-site.md](plan-du-site.md)).
