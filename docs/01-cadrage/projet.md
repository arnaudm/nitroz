# Projet : révisions brevet 2027

## Contexte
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
- **1 ou 2 feuilles d'exercices**, de **15 à 20 min chacune**, du plus simple au plus difficile ; la dernière dans le style du brevet.
- **Corrigé séparé** pour le parent.

## Principes d'adaptation au TDAH
- Une notion à la fois, peu de texte, beaucoup d'espace.
- Même code couleur dans toutes les fiches (définition / méthode / piège / exemple).
- Consignes courtes, numérotées, un verbe d'action.
- Cases à cocher pour voir l'avancement.
- Des réussites rapides en début de séance (exercices faciles d'abord).

## Organisation des fichiers
Voir le [README](../../README.md) pour l'arborescence et la syntaxe des fiches.
- Un dossier par parcours (programme et année), puis un dossier par chapitre : `chapitres/<parcours>/<matiere>/<CODE>-<nom>/` (ex. `chapitres/3eme-2026-2027/maths/M01-calculs-de-base/`). Voir [parcours.md](../../chapitres/3eme-2026-2027/parcours.md).
- Dans chaque dossier : `cours.md`, `exercices-1.md`, `exercices-2.md`, `corrige.md`. Le type de fiche et le numéro viennent du nom du fichier, le code vient du dossier.
- Frontmatter : seulement `titre` (et `duree` pour les exercices).
- Une fiche de cours ou d'exercices doit tenir sur **1 page** : `npm run pdf` affiche ⚠️ sinon.

## Décisions
- Source des fiches : **Markdown** (formules en LaTeX). On en tire les PDF à imprimer et, plus tard, le site de suivi.
- Référence des programmes : **cycle 4** pour le français et les maths, voir [brevet-2027.md](../../chapitres/3eme-2026-2027/brevet-2027.md).

## Idées pour la suite
- Site de suivi de l'avancement, adapté au TDAH : voir la section « Site » ci-dessous.

### Site (à faire plus tard)
- Liste des chapitres avec leur état (pas commencé / en cours / acquis).
- Progression visuelle et série de jours travaillés.
- Révisions espacées : faire revenir un chapitre acquis après J+2, J+7, J+21.
- Quiz rapides d'automatismes.

### Gamification (principes retenus)
- **Récompense immédiate** à la fin de chaque séance : animation, points, case qui se remplit.
- Récompenser l'**effort** (séance terminée), pas seulement la réussite.
- **Carte de progression** : chaque chapitre est une étape, le brevet est l'arrivée ; un sujet type brevet sert de « boss » de fin de chapitre.
- **Série de jours avec jokers** (1 à 2 par semaine), pour qu'un jour raté ne casse pas tout.
- **Paliers liés à des récompenses réelles**, négociées avec lui à l'avance.
- Petites surprises de temps en temps : badges cachés, bonus.
- À éviter : pertes de points, classements, interface trop chargée, points qui s'obtiennent en refaisant les exercices faciles.
- Prévoir d'ajouter de la nouveauté au fil des mois (nouveaux badges, saisons), car l'effet s'use.
- Validation : feuilles corrigées à l'écran par le site, pas de feuilles papier à faire valider (voir [plan-du-site.md](plan-du-site.md)).
