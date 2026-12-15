---
titre: Graphes et « petit monde »
---

## 1. Un réseau d'amis est un graphe

::::colonnes
::: definition
Un **graphe** est fait de **sommets** (les personnes) reliés par des **arêtes** (les liens d'amitié). La **distance** entre deux sommets est le plus petit nombre d'arêtes pour aller de l'un à l'autre.
:::

::: exemple
De Inès à Yara : Inès, Hugo, Maël, Yara. Il faut 3 arêtes au moins : la distance est **3**.
:::

[colonne]

[figure amis-cours 75mm]
::::

## 2. Excentricité, diamètre, rayon, centre

::::colonnes
::: definition
- L'**excentricité** d'un sommet : sa plus grande distance aux autres sommets.
- Le **diamètre** du graphe : la plus grande excentricité.
- Le **rayon** : la plus petite excentricité.
- Le **centre** : le ou les sommets dont l'excentricité est égale au rayon.
:::

::: explication
L'excentricité, c'est la question « combien d'étapes au pire pour que mon message touche tout le monde ? ». Le centre, ce sont les personnes qui touchent tout le monde le plus vite. Le diamètre, c'est la plus longue chaîne qu'il faut dans le pire des cas.

[plus simple]

Excentricité : ma plus grande distance. Diamètre : la plus grande de toutes. Rayon : la plus petite. Centre : qui a le rayon.
:::

[colonne]

::: methode Dans le graphe ci-dessus
1. Excentricités : Inès 3, Hugo 2, Maël 2, Sacha 3, Yara 3.
2. Diamètre : 3. Rayon : 2.
3. Centre : **Hugo et Maël**, d'excentricité 2.
:::

::: exemple En Python
```python
distances = [1, 2, 3, 2]
ecc = 0
for d in distances:
    if d > ecc:
        ecc = d
print(ecc)
```
Le programme garde la plus grande distance d'Inès aux autres : il affiche 3.
:::
::::

## 3. Un petit monde

::::colonnes
::: definition
En 1967, l'expérience de **Milgram** suggère que deux personnes sont reliées par une chaîne d'environ **six** liens : c'est un **petit monde**.
:::

[colonne]

::: piege
- La distance compte des **arêtes**, pas des sommets.
- Un réseau social te montre surtout ce qu'aiment tes amis : leur choix **conditionne** ce que tu vois.
:::
::::

::: retenir
- Distance : le plus petit nombre d'arêtes entre deux sommets.
- Excentricité : la plus grande distance d'un sommet ; diamètre : la plus grande ; rayon : la plus petite ; centre : excentricité égale au rayon.
- Petit monde : quelques liens suffisent à relier deux personnes ; ce que tu vois dépend de tes amis.
:::
