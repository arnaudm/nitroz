---
titre: Tableur : lire et écrire une formule
duree: 20 min
calculatrice: oui
---

## Exercice 1 : Choisir la bonne formule

::::colonnes
Une classe va au cinéma. Coche la bonne formule. *Exemple :* le prix de 2 places au tarif plein : `=B2*2`.

[colonne]

| Ligne | A | B | C | D |
|---|---|---|---|---|
| **1** | Tarif | Prix (€) | Places | Total (€) |
| **2** | Plein | 9,5 | 3 | ? |
| **3** | Réduit | 7 | 4 | ? |
::::

a) En D2, une formule qu'on pourra étirer vers le bas : [choix ex1-a] ○ `=9,5*3` &emsp; ○ `=B2*C2` &emsp; ○ `B2*C2`

b) En D4, le total à payer : [choix ex1-b] ○ `=SOMME(D2:D3)` &emsp; ○ `=D2*D3` &emsp; ○ `=MOYENNE(D2:D3)`

c) En B4, la moyenne des deux prix : [choix ex1-c] ○ `=B2+B3/2` &emsp; ○ `=(B2+B3)/2`

## Exercice 2 : Deviner la formule recopiée

Écris la formule obtenue. *Exemple :* `=A2*5` en B2, étirée vers le bas : en B3, on obtient `=A3*5`.

::::colonnes
a) `=A2+B2` en C2, étirée vers le bas.\
En C5 : [texte ex2-a moyen]

[colonne]

b) `=SOMME(B2:B6)` en B7, étirée vers la droite.\
En C7 : [texte ex2-b long]
::::

## Exercice 3 : Deux fonctions dans un tableur

::::colonnes
En B2, on a saisi `=A2^2-3` ; en C2, `=5*A2+1`. Puis on a étiré B2 et C2 vers le bas. Complète les nombres affichés.

*Exemple :* avec 1 en A2, B2 afficherait $1^2 - 3 = -2$.

[colonne]

| Ligne | A | B | C |
|---|---|---|---|
| **1** | $x$ | $f(x)$ | $g(x)$ |
| **2** | $-2$ | [nombre ex3-a] | [nombre ex3-b] |
| **3** | $3$ | [nombre ex3-c] | [nombre ex3-d] |
::::

## Exercice 4 : Un programme de calcul 🎓

**Programme :** choisir un nombre, ajouter 3, multiplier par 2, soustraire 6. Léna l'écrit en B2 et l'étire à droite.

| Ligne | A | B | C | D |
|---|---|---|---|---|
| **1** | Nombre choisi | 1 | 4 | 5 |
| **2** | Résultat | 2 | 8 | 10 |

::::colonnes
1. Formule saisie en B2 : [texte ex4-a moyen]

[colonne]

2. Résultat pour 7 : [nombre ex4-b court]
::::

3. Léna pense que le résultat est toujours le double du nombre choisi. Prouve-le avec $x$.

[calcul ex4-c 2 lignes]

Résultat réduit, avec $x$ : [expression ex4-d moyen]
