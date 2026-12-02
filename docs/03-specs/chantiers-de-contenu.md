# Chantiers de contenu

À mener en parallèle du développement, selon les [consignes de rédaction](../../chapitres/README.md). Ce qui est fait se lit dans l'historique git.

| Chantier | Pour |
|---|---|
| Régénérer tous les PDF au format de US-52, puis mettre le format en production ([ci-dessous](#mettre-les-feuilles-au-format-de-us-52)) | US-52 |
| Les indices `::: indice` d'exercice, ou de question (`::: indice exN-x`) : d'abord les 14 chapitres sans encadré « Méthode », puis les exercices les plus souvent à revoir. Environ 430 exercices, au fil de l'eau ([format des exercices](format-exercices.md#lindice-dun-exercice)) | US-52 |
| `formule` sur les zones qui en ont besoin (équation de réaction, ions, puissance de dix), que le test ne repère pas : au fil de l'eau, en relecture | US-52 |
| Ouvrir la 4ème : le seuil est atteint (8 chapitres de maths, 4 de français). `ouvert: oui` dans `chapitres/4eme-2026-2027/parcours.md` ouvre l'inscription, sur décision de l'utilisateur | US-42 |

## Mettre les feuilles au format de US-52

Les feuilles et leurs corrigés sont au format de US-52 depuis le 02/12/2026 (lot 9, `a-reprendre.tsv` vide dans les deux parcours). Reste la dernière étape.

**D'ici là, les PDF de `chapitres/` ne se régénèrent pas** : la page se vérifie sur une copie du parcours, avec `FICHES_DIR=<copie> pnpm pdf <CODE>` (décidé par l'utilisateur le 02/12/2026).

**La dernière étape : tous les PDF, une seule fois**, dans un commit à part : `pnpm pdf`, puis `PARCOURS=4eme-2026-2027 pnpm pdf` ; une page par fiche, sans ⚠️. Le nouveau format part ensuite en production, une seule fois, avec les feuilles et les PDF alignés : rien de US-52 n'est mis en production avant.
