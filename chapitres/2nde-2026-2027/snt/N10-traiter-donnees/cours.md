---
titre: Traiter des données : rechercher, filtrer, trier, croiser
---

## 1. Les opérations sur une table

::::colonnes
::: definition
- **Rechercher** : trouver une valeur précise (la distance du Lac Vert).
- **Filtrer** : garder les lignes qui vérifient un test (les sorties de plus de 10 km).
- **Trier** : ranger les lignes selon un descripteur, dans l'ordre croissant ou décroissant.
- **Calculer** : une somme, une moyenne, sur une colonne.
:::

[colonne]

::: exemple Les sorties du club de randonnée
| Sortie | Distance (km) | Mois |
|---|---|---|
| Lac Vert | 12 | mai |
| Bois Joli | 8 | avril |
| Col Bleu | 15 | juin |

Plus de 10 km : Lac Vert, Col Bleu. Par distance croissante : Bois Joli, Lac Vert, Col Bleu. Moyenne : $35 \div 3 \approx 11{,}7$ km.
:::
::::

## 2. Croiser deux tables

::: definition
Deux tables qui ont un **descripteur commun** peuvent se **croiser** : on suit la valeur commune d'une table à l'autre. La table des élèves dit « Léa → club C2 », celle des clubs « C2 → Chorale, jeudi » : Léa chante le jeudi. Séparer les tables évite de **répéter** les mêmes informations à chaque ligne.
:::

## 3. Filtrer en Python

::::colonnes
```python
distances = [12, 8, 15, 6]
total = 0
for d in distances:
    if d >= 10:
        total = total + d
print(total)
```

[colonne]

::: methode Lire le programme
1. `for d in distances` prend 12, 8, 15, puis 6.
2. Le `if` filtre : seules 12 et 15 vérifient `d >= 10`.
3. `total` les additionne : 27 s'affiche.
:::
::::

## 4. Les données dans le nuage

::::colonnes
::: definition
Stocker ses fichiers **dans le nuage** (*cloud*), c'est les garder dans des **centres de données** distants : on y accède de partout, et ses appareils se **synchronisent**. Faire tourner et **refroidir** ces serveurs a consommé environ 415 TWh en 2024, près de 1,5 % de l'électricité mondiale (AIE).
:::

[colonne]

::: piege
- Filtrer garde certaines lignes ; trier les garde toutes, dans un autre ordre.
- « Plus de 10 » : `d > 10` ; « 10 ou plus » : `d >= 10`.
- Synchroniser n'est pas sauvegarder : un fichier effacé sur un appareil l'est partout.
:::
::::

::: retenir
- Rechercher, filtrer, trier, calculer : les quatre opérations sur une table.
- Deux tables se croisent grâce à un descripteur commun.
- En Python, une boucle `for` sur une liste et un `if` filtrent des valeurs.
- Le nuage, ce sont des centres de données, gros consommateurs d'électricité.
:::
