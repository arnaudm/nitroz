---
titre: Tableur : lire et écrire une formule
---

## 1. La feuille de calcul

::::colonnes
| Ligne | A | B | C | D |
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

::: explication
C'est comme à la bataille navale : « B3 », c'est la colonne B, puis la ligne 3. Tu descends la colonne B jusqu'à la ligne 3 et tu tombes sur 1,2, le prix du stylo.

[plus simple]

D'abord la lettre, ensuite le numéro : B3.
:::
::::

## 2. Écrire une formule

::: methode
1. Je me place dans la cellule où je veux le résultat.
2. Je tape **=** puis le calcul, avec les **noms des cellules** plutôt que leurs valeurs.
3. Les signes : `*` pour $\times$, `/` pour $\div$, `^` pour une puissance.

*Exemple :* en D2, le total du cahier : `=B2*C2`. Le tableur affiche 10.
:::

::: explication
Une formule, c'est une consigne pour le tableur : « multiplie ce qu'il y a en B2 par ce qu'il y a en C2 ». Le = du début lui dit « calcule ».

Avec les noms des cellules, si le cahier passe de 2,5 € à 3 €, le total se met à jour tout seul : 3 × 4 = 12. Si tu avais tapé les nombres eux-mêmes, il resterait bloqué sur 10.

[plus simple]

Un = au début, puis le calcul avec les noms des cases.
:::

::::colonnes
::: definition Deux formules toutes prêtes
- `=SOMME(D2:D4)` : la somme de D2 à D4.
- `=MOYENNE(B2:B4)` : la moyenne de B2 à B4.

Les deux-points « : » se lisent « jusqu'à ».
:::

::: explication
`SOMME`, c'est la caisse du supermarché : elle additionne tout ce qui passe, de D2 jusqu'à D4. Ici, 10 + 6 + 6 = 22.

`MOYENNE` fait la somme, puis divise par le nombre de cases : (2,5 + 1,2 + 3) ÷ 3 = 6,7 ÷ 3 ≈ 2,23.

[plus simple]

« D2:D4 » veut dire « de D2 jusqu'à D4 ».
:::

[colonne]

::: astuce Une fonction dans un tableur
Pour $f(x) = 3x - 5$ : $x$ en A2, et en B2 la formule `=3*A2-5`.
:::

::: explication
C'est la machine à nombres des fonctions, rangée dans le tableur : la colonne A, c'est ce qui entre, la colonne B, ce qui sort.

Si A2 contient 4, B2 affiche 3 × 4 − 5 = 7.

[plus simple]

$x$ dans la colonne A, $f(x)$ dans la colonne B : à la place de $x$, j'écris A2.
:::
::::

## 3. Recopier une formule

::: definition Étirer vers le bas ou vers la droite
- **Vers le bas**, le **numéro de ligne** augmente : `=B2*C2` en D2 devient `=B3*C3` en D3.
- **Vers la droite**, la **lettre de colonne** avance : `=B1+1` en B2 devient `=C1+1` en C2.

On écrit donc une seule formule, puis on l'étire : le tableur fait le travail.
:::

::: explication
C'est une même consigne donnée à chaque article : « prix × quantité ». Quand tu étires vers le bas, chaque ligne l'applique à ses propres cases : la ligne 3 prend B3 et C3, la ligne 4 prend B4 et C4.

Vers la droite, c'est pareil avec les colonnes : B devient C, puis D.

[plus simple]

Vers le bas, les numéros avancent. Vers la droite, les lettres avancent.
:::

::: piege
- Oublier le **=** : le tableur affiche le texte, il ne calcule pas.
- Écrire `=3A2` ou `=3xA2` : le tableur veut `=3*A2`.
- La priorité de `*` et `/` compte aussi ici : `=A2+B2/2` n'est pas la moyenne de A2 et B2. On écrit `=(A2+B2)/2`.
:::

::: explication
Sans le =, le tableur croit que tu écris une étiquette, comme le mot « Cahier » : il l'affiche, il ne calcule pas. Il ne devine rien non plus : `3A2` ne veut rien dire pour lui, il lui faut le signe `*`.

Pour la moyenne de deux notes, 12 en A2 et 16 en B2 : `=A2+B2/2` fait 12 + 8 = 20, une moyenne impossible. Avec les parenthèses, `=(A2+B2)/2` fait 28 ÷ 2 = 14.

[plus simple]

Un = au début, un `*` pour multiplier, des parenthèses pour une moyenne.
:::

::: retenir
- Une cellule : une lettre (colonne) puis un numéro (ligne), comme **B3**.
- Une formule commence par **=** et utilise les noms des cellules.
- `*` multiplie, `/` divise ; `SOMME` et `MOYENNE` avec « : » pour une plage.
- En étirant vers le bas, les numéros changent ; vers la droite, les lettres changent.
:::
