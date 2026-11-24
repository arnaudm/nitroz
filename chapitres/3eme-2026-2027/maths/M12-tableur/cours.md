---
titre: Tableur : lire et écrire une formule
---

## 1. La feuille de calcul

::::colonnes
|   | A | B | C | D |
|---|---|---|---|---|
| **1** | Article | Prix (€) | Quantité | Total (€) |
| **2** | Cahier | 2,5 | 4 | 10 |
| **3** | Stylo | 1,2 | 5 | 6 |
| **4** | Classeur | 3 | 2 | 6 |

[colonne]

::: definition Cellule
Une **cellule** est repérée par sa **colonne** (une lettre) puis sa **ligne** (un numéro).
Ici, la cellule **B3** contient 1,2.
:::
::::

## 2. Écrire une formule

::: methode
1. Je me place dans la cellule où je veux le résultat.
2. Je tape **=** puis le calcul, avec les **noms des cellules** plutôt que leurs valeurs.
3. Les signes : `*` pour $\times$, `/` pour $\div$, `^` pour une puissance.

*Exemple :* en D2, le total du cahier : `=B2*C2`. Le tableur affiche 10.
:::

::::colonnes
::: definition Deux formules toutes prêtes
- `=SOMME(D2:D4)` : la somme de D2 à D4.
- `=MOYENNE(B2:B4)` : la moyenne de B2 à B4.

Les deux-points « : » se lisent « jusqu'à ».
:::

[colonne]

::: astuce Une fonction dans un tableur
Pour $f(x) = 3x - 5$ : $x$ en A2, et en B2 la formule `=3*A2-5`.
:::
::::

## 3. Recopier une formule

::: definition Étirer vers le bas ou vers la droite
- **Vers le bas**, le **numéro de ligne** augmente : `=B2*C2` en D2 devient `=B3*C3` en D3.
- **Vers la droite**, la **lettre de colonne** avance : `=B1+1` en B2 devient `=C1+1` en C2.

On écrit donc une seule formule, puis on l'étire : le tableur fait le travail.
:::

::: piege
- Oublier le **=** : le tableur affiche le texte, il ne calcule pas.
- Écrire `=3A2` ou `=3xA2` : le tableur veut `=3*A2`.
- La priorité de `*` et `/` compte aussi ici : `=A2+B2/2` n'est pas la moyenne de A2 et B2. On écrit `=(A2+B2)/2`.
:::

::: retenir
- Une cellule : une lettre (colonne) puis un numéro (ligne), comme **B3**.
- Une formule commence par **=** et utilise les noms des cellules.
- `*` multiplie, `/` divise ; `SOMME` et `MOYENNE` avec « : » pour une plage.
- En étirant vers le bas, les numéros changent ; vers la droite, les lettres changent.
:::
