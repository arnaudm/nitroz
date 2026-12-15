---
titre: Calculer un itinéraire : un problème sur un graphe
---

## 1. Une carte routière devient un graphe

::::colonnes
::: definition
Pour calculer un itinéraire, un logiciel transforme la carte en **graphe** : les carrefours ou les villes sont les **sommets**, les routes sont les **arêtes**. Chaque arête porte un **poids** : sa longueur en km, ou sa durée en minutes. La **longueur d'un chemin** est la somme des poids de ses arêtes.
:::

[colonne]

[figure route-cours 58mm]

::: exemple
De S à T par A : $4 + 5 = 9$ km. Par B puis A : $2 + 1 + 5 = 8$ km. Le détour par B est **plus court**, même s'il passe par plus de routes.
:::
::::

## 2. Trouver le plus court chemin

::::colonnes
::: methode La méthode de Dijkstra
On part de S. Chaque sommet reçoit la plus petite distance connue depuis S.
1. Je choisis le sommet le plus proche que je n'ai pas encore **fixé**, et je le fixe.
2. Pour chacun de ses voisins : si passer par lui raccourcit la distance, je la remplace.
3. Je recommence jusqu'à fixer l'arrivée.

S fixé : A 4, B 2. B fixé : A passe à $2 + 1 = 3$, C à 10. A fixé : T passe à $3 + 5 = 8$. T, plus proche que C, est fixé : **8 km**.
:::

::: explication
C'est comme une tache d'encre qui s'étale depuis le départ : elle atteint d'abord les lieux les plus proches, puis les suivants. Le premier moment où elle touche l'arrivée donne le plus court chemin.

[plus simple]

On avance toujours vers le lieu le plus proche du départ, jusqu'à l'arrivée.
:::

[colonne]

::: definition
Publiée par Edsger Dijkstra en 1959, cette méthode évite d'**essayer tous les chemins** : sur une vraie carte, il y en a beaucoup trop.
:::

::: piege
- La longueur d'un chemin, c'est la somme des **poids**, pas le nombre de routes.
- Le plus **court** en km n'est pas toujours le plus **rapide** en minutes.
- Fixer un sommet trop tôt : on fixe toujours le plus proche **du départ**, pas le plus proche du dernier sommet fixé.
:::
::::

## 3. Les choix du logiciel

::::colonnes
::: definition
Un logiciel d'itinéraire choisit le poids selon ce que tu demandes : le plus **court** (km), le plus **rapide** (minutes, avec la circulation en temps réel), sans **péage**, à pied ou à vélo. Une route fermée, c'est une arête qu'on retire du graphe.
:::

[colonne]

```python
trajet = [2, 1, 5]
total = 0
for d in trajet:
    total = total + d
print(total)
```
Le programme additionne les poids du chemin S, B, A, T : il affiche 8.
::::

::: retenir
- Sommets : les lieux ; arêtes : les routes ; poids : la longueur ou la durée.
- Longueur d'un chemin : la somme des poids de ses arêtes.
- La méthode de Dijkstra fixe, l'un après l'autre, le sommet le plus proche du départ.
- Le plus court n'est pas toujours le plus rapide ; une route fermée est une arête retirée.
:::
