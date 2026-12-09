---
nom: 3ème, 2026-2027
programme: 3ème
cycle: college
examen: Brevet 2027
date-examen: 2027-06-24
ouvert: oui
---

# 3ème, 2026-2027

Premier parcours. Il prépare le brevet 2027 : épreuves, dates et programmes de référence dans [brevet-2027.md](brevet-2027.md).

Un parcours, c'est un programme et une année. Le programme de 3ème change d'une année à l'autre (les nouveaux programmes de français et de maths arrivent en 3ème en 2028). Chaque saison a donc son dossier complet : le parcours suivant démarrera comme une copie de celui-ci, modifiée là où le programme change. Le dossier d'une saison terminée ne bouge plus, pour que l'historique des élèves garde son sens.

## Contenu du dossier

- `parcours.md` : ce fichier. L'en-tête est lu par le site ; `cycle: college` est la valeur par défaut (US-66) et `date-examen` borne la trajectoire que voient les parents, sans jamais être affichée. C'est une estimation (la première épreuve d'après `brevet-2027.md`, sources secondaires) : la corriger dès que le calendrier officiel paraît.
- `<matiere>.md` : la liste des chapitres prévus dans la matière (code, nom, thème du programme, priorité). C'est elle qui donne l'ordre conseillé.
- `<matiere>/<CODE>-<nom>/` : un dossier par chapitre, avec ses fiches (`cours.md`, `feuille-1.md`, `feuille-2.md`, `corrige.md`), ses figures et ses PDF.
