---
nom: 4ème, 2026-2027
programme: 4ème
date-fin: 2027-07-03
ouvert: non
---

# 4ème, 2026-2027

Deuxième parcours, à côté de celui de 3ème (voir US-42). Il n'y a pas d'examen en fin de 4ème : le parcours suit l'année scolaire, jusqu'aux vacances d'été. Ce que l'élève revoit cette année prépare la 3ème et le brevet 2028, qui porte sur le programme du cycle 4 (5ème, 4ème et 3ème).

Il reste fermé (`ouvert: non`) tant qu'il n'a pas de quoi tenir les premières semaines : la liste complète des chapitres, plus 8 chapitres écrits en maths et 4 en français, les premiers de leur liste (seuil tranché le 30/11/2026). C'est l'utilisateur qui l'ouvre. S'il n'est pas prêt pour le 3e trimestre, on attend la rentrée 2027.

Un parcours, c'est un programme et une année. Les codes des chapitres sont propres au parcours : le M01 de 4ème n'est pas celui de 3ème, et les réponses des élèves ne se mélangent pas. Le dossier d'une saison terminée ne bouge plus, pour que l'historique des élèves garde son sens.

## Programmes de référence

| Matière | Programme de 4ème |
|---|---|
| Français, maths | Cycle 4 (arrêté du 9 novembre 2015 modifié, version en vigueur depuis la rentrée 2020 : BOEN n° 31 du 30 juillet 2020), avec les repères annuels de progression de 4ème (BO n° 22 du 29 mai 2019). Les nouveaux programmes (BO n° 10 du 5 mars 2026) n'arrivent en 4ème qu'à la rentrée 2027 et en 3ème à la rentrée 2028 : le brevet 2028 portera encore sur ceux-ci. |
| Histoire, géographie | Cycle 4, classe de 4ème (BOEN n° 31 du 30 juillet 2020). |
| EMC | Nouveau programme (arrêté du 29 mai 2024, BO n° 24 du 13 juin 2024), en 4ème depuis la rentrée 2025 : « Défendre les droits et les libertés ». |
| Physique-chimie, SVT | Cycle 4 (BOEN n° 31 du 30 juillet 2020). Le programme est écrit pour les trois années, avec des repères de progressivité mais sans partage par année : la part de 4ème vient de ces repères et des manuels de 4ème. |
| Technologie | Nouveau programme du cycle 4 (BO n° 9 du 29 février 2024), en 4ème depuis la rentrée 2025, avec ses repères de progressivité de 4ème. |

Chaque liste de matière cite ses sources.

## Contenu du dossier

- `parcours.md` : ce fichier. L'en-tête est lu par le site. Sans examen, c'est `date-fin` qui borne la trajectoire que voient les parents (« Trajectoire jusqu'à la fin de l'année ») : le samedi 3 juillet 2027, début des vacances d'été en métropole, en Guadeloupe, en Martinique, en Guyane et à La Réunion (arrêté du 22 octobre 2025 fixant le calendrier scolaire 2026-2027, d'après service-public.gouv.fr ; à Mayotte, le 10 juillet).
- `<matiere>.md` : la liste des chapitres prévus dans la matière (code, nom, priorité, état). L'ordre des lignes est celui où une classe de 4ème voit les chapitres depuis la rentrée ; c'est aussi l'ordre où on les écrit. Il n'y a pas de brevet en fin de 4ème : la priorité dit l'importance pour la suite (3ème, brevet 2028) et la fréquence en classe.
- `<matiere>/<CODE>-<nom>/` : un dossier par chapitre, avec ses fiches (`cours.md`, `exercices-1.md`, `exercices-2.md`, `corrige.md`), ses figures et ses PDF.
