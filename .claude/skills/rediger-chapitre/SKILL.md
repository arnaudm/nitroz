---
name: rediger-chapitre
description: Écrire ou reprendre un chapitre de révision (fiche de cours, feuilles d'exercices, corrigé) dans chapitres/. À utiliser dès qu'on demande de rédiger, créer, compléter, corriger ou relire une fiche ou un chapitre (M05, F02, H01…), même formulé simplement (« fais le chapitre sur Thalès », « ajoute un exercice à la feuille 2 »).
---

# Rédiger un chapitre

Les règles (rôle de chaque fiche, structure, ton, syntaxe) sont dans `chapitres/README.md`. Lis-le en entier avant d'écrire : ce skill ne donne que la marche à suivre.

## Marche à suivre

1. **Situer le chapitre.**
   - Lire `chapitres/<parcours>/<matiere>.md` : son code, son nom, sa priorité, sa place dans l'ordre.
   - Lire `chapitres/<parcours>/brevet-2027.md` : le programme de référence de la matière et le format de l'épreuve.
   - Lire un chapitre déjà écrit de la même matière, pour le style.
2. **Écrire la fiche de cours** (`cours.md`) : 2 à 4 parties, des encadrés courts, au moins un exemple corrigé, un piège, un « À retenir » de 3 à 5 points.
3. **Écrire les deux feuilles** (`exercices-1.md`, `exercices-2.md`) : du facile au type brevet (⭐), des consignes faisables à l'écran, un champ par réponse. **Chaque champ porte sa réponse attendue** (`[...=17]`, `☑`, cellule `[...=mot]`), et la consigne fixe la forme (irréductible, arrondi, unité) pour qu'une seule réponse soit juste ; ce qui ne peut pas s'écrire exactement va en `[lignes N]`, corrigé par l'IA. Chaque `[cadre N]` est suivi d'un champ de résultat. Les QCM (`☐`/`☑`) sont bienvenus.
4. **Écrire le corrigé** (`corrige.md`) : `# Feuille 1`, `# Feuille 2`, les mêmes numéros d'exercices et de questions, une réponse expliquée par champ, et un encadré « Erreurs fréquentes » à la fin de chaque feuille.
5. **Générer et vérifier** : `pnpm pdf <CODE>`, puis le test des fiches (`cd api && npx mocha test/features/tracks/ContentTest.ts`), qui doit passer pour le chapitre. Regarder le PDF des feuilles : une ligne trop longue coupe une fraction ou un champ. Si un ⚠️ apparaît, raccourcir la fiche (moins de texte, des colonnes) plutôt que réduire les marges ou la police.
6. **Relire** avec la liste « Avant de dire qu'un chapitre est fini » du README, puis `pnpm maquette`.
7. **Ne pas cocher** le chapitre : dire à l'éditeur du site qu'il est prêt à relire. Il le coche après sa relecture (étape 5 du README).

## Points d'attention

- Ne jamais renuméroter un chapitre, un exercice ou une question d'une feuille déjà en service : les réponses des élèves y sont rattachées. Ajouter à la fin plutôt qu'insérer au milieu.
- Une consigne qui demande d'entourer, souligner, relier ou dessiner ne marche pas à l'écran : la reformuler.
- Pas de case dessinée à remplir (`\boxed{}`, `▢` dans une formule) : à l'écran, on ne peut rien y écrire. Chaque trou est un vrai champ.
- En cas de doute sur le programme (une notion est-elle encore au programme de cette année ?), le signaler plutôt que deviner.
