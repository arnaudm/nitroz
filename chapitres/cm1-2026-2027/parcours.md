---
nom: CM1, 2026-2027
programme: CM1
cycle: primaire
date-fin: 2027-07-03
ouvert: oui
---

# CM1, 2026-2027

Premier parcours de primaire (voir [US-57](../../docs/03-specs/us/US-57.md)). Il n'y a pas d'examen en fin de CM1 : le parcours suit l'année scolaire, jusqu'aux vacances d'été.

**Ouvert à l'inscription le 09/12/2026** (`ouvert: oui`), avec les sept chapitres de maths de la progression, par [US-66](../../docs/03-specs/us/US-66.md).

Ce parcours est né d'un besoin précis : une élève qui a du mal en numération et en calcul mental. Ce n'est pas une liste de lacunes mais un seul manque — sans la valeur des positions, $47 + 8$ ne se calcule pas de tête, une addition posée s'applique sans se comprendre, et la virgule des décimaux restera un mystère. La progression commence donc par la numération, et le reste du programme de CM1 (fractions, décimaux, multiples et diviseurs, problèmes) viendra ensuite.

Les maths d'abord, puis le français ([US-68](../../docs/03-specs/us/US-68.md)), limité aux deux domaines qui se corrigent par une règle. Les autres matières viendront ensuite.

## Programme de référence

| Matière | Programme de CM1 |
|---|---|
| Français | Programme de français du cycle 3 (arrêté du 10 avril 2025, BO n° 16 du 17 avril 2025, NOR MENE2504620A), même arrêté que les maths. |
| Maths | Programme de mathématiques du cycle 3 (arrêté du 10 avril 2025, BO n° 16 du 17 avril 2025, NOR MENE2504620A), en vigueur au CM1 depuis la rentrée 2025. Le texte donne ses objectifs d'apprentissage par année : CM1, CM2 et 6ème séparément. |

Le cycle 3 est CM1, CM2 et 6ème. Une notion reprise d'une année sur l'autre l'est avec une autre exigence : les nombres entiers vont jusqu'à 999 999 en CM1, jusqu'au milliard en CM2. Les fiches d'une année ne se partagent donc pas avec une autre.

## Ce que le programme borne

- **Au plus six chiffres** en fin de CM1 (« les connaissances et les savoir-faire attendus en fin de CM1 concernent les nombres s'écrivant avec au plus six chiffres »).
- **Au plus quatre chiffres pendant les deux premières périodes** : « Les nombres écrits avec cinq ou six chiffres ne sont abordés qu'à partir de la période 3 ou du début de la période 4. » L'ordre des chapitres suit cette borne.
- **Les tables sont attendues dès le cycle 2** : au CM1, leur mémorisation « se poursuit avec une fluence qui se renforce ». Elles ne s'enseignent pas de zéro.
- **Le calcul mental s'adosse à la numération** : « utiliser les connaissances sur la numération pour effectuer rapidement des calculs, en s'appuyant notamment sur la position des chiffres dans les nombres ».

## Contenu du dossier

- `parcours.md` : ce fichier. L'en-tête est lu par le site ; `cycle: primaire` lui dit de ne pas parler du brevet à cette classe (US-66). Sans examen, c'est `date-fin` qui borne la trajectoire que voient les parents : le samedi 3 juillet 2027, début des vacances d'été (arrêté du 22 octobre 2025 fixant le calendrier scolaire 2026-2027).
- `<matiere>.md` : la liste des chapitres prévus dans la matière (code, nom, priorité, état). L'ordre des lignes est celui des dépendances : chaque chapitre s'appuie sur le précédent.
- `<matiere>/bilan.md` : le bilan d'entrée ([US-59](../../docs/03-specs/us/US-59.md)), qui dira par quel chapitre commencer.
- `<matiere>/<CODE>-<nom>/` : un dossier par chapitre, avec ses fiches (`cours.md`, `feuille-1.md`, `feuille-2.md`, `corrige.md`), ses figures et ses PDF.
