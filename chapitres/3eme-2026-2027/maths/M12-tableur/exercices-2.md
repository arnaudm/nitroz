---
titre: Tableur : lire et écrire une formule
duree: 20 min
---

Calculatrice autorisée.

## Exercice 1 : Choisir la bonne formule

::::colonnes
Une classe va au cinéma. Coche la bonne formule. *Exemple :* le prix de 2 places au tarif plein : `=B2*2`.

[colonne]

|   | A | B | C | D |
|---|---|---|---|---|
| **1** | Tarif | Prix (€) | Places | Total (€) |
| **2** | Plein | 9,5 | 3 | ? |
| **3** | Réduit | 7 | 4 | ? |
::::

a) En D2, une formule qu'on pourra étirer vers le bas : ☐ `=9,5*3` &emsp; ☑ `=B2*C2` &emsp; ☐ `B2*C2`

b) En D4, le total à payer : ☑ `=SOMME(D2:D3)` &emsp; ☐ `=D2*D3` &emsp; ☐ `=MOYENNE(D2:D3)`

c) En B4, la moyenne des deux prix : ☐ `=B2+B3/2` &emsp; ☑ `=(B2+B3)/2`

## Exercice 2 : Deviner la formule recopiée

Écris la formule obtenue. *Exemple :* `=A2*5` en B2, étirée vers le bas : en B3, on obtient `=A3*5`.

::::colonnes
a) `=A2+B2` en C2, étirée vers le bas.\
En C5 : [...==A5+B5]

[colonne]

b) `=SOMME(B2:B6)` en B7, étirée vers la droite.\
En C7 : [...==SOMME(C2:C6)]
::::

## Exercice 3 : Deux fonctions dans un tableur

::::colonnes
En B2, on a saisi `=A2^2-3` ; en C2, `=5*A2+1`. Puis on a étiré B2 et C2 vers le bas. Complète les nombres affichés.

*Exemple :* avec 1 en A2, B2 afficherait $1^2 - 3 = -2$.

[colonne]

|   | A | B | C |
|---|---|---|---|
| **1** | $x$ | $f(x)$ | $g(x)$ |
| **2** | $-2$ | [...=1] | [...=-9] |
| **3** | $3$ | [...=6] | [...=16] |
::::

## Exercice 4 : Un programme de calcul ⭐

**Programme :** choisir un nombre, ajouter 3, multiplier par 2, soustraire 6. Léna l'écrit en B2 et l'étire à droite.

|   | A | B | C | D |
|---|---|---|---|---|
| **1** | Nombre choisi | 1 | 4 | 5 |
| **2** | Résultat | 2 | 8 | 10 |

::::colonnes
1. Formule saisie en B2 : [...==(B1+3)*2-6|=2*(B1+3)-6|=(3+B1)*2-6|=2*(3+B1)-6]

[colonne]

2. Résultat pour 7 : [...=14]
::::

3. Léna pense que le résultat est toujours le double du nombre choisi. Prouve-le avec $x$.

::::colonnes
[cadre 2]

[colonne]

Résultat réduit, avec $x$ : [...=$2x$]
::::
