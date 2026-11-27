---
titre: Le théorème de Thalès
---

## 1. Les deux configurations

::::colonnes
[figure emboites 40mm]

<p style="text-align:center"><strong>Triangles emboîtés</strong></p>

[colonne]

[figure papillon 40mm]

<p style="text-align:center"><strong>Papillon</strong></p>
::::

## 2. Le théorème : calculer une longueur

::: definition Le théorème de Thalès
Si $A$, $M$, $B$ sont alignés, si $A$, $N$, $C$ sont alignés et si $(MN) \parallel (BC)$, alors :
$$\frac{AM}{AB} = \frac{AN}{AC} = \frac{MN}{BC}$$
:::

::: explication
Avec deux droites parallèles, le triangle $AMN$ est une copie de $ABC$ à une autre échelle, comme une photo et son agrandissement. Toutes les longueurs changent dans la même proportion : les trois rapports sont égaux.

C'est ainsi qu'on mesure un arbre sans y grimper. Au soleil, un bâton de 1 m fait une ombre de 2 m. Si l'ombre de l'arbre mesure 16 m, 8 fois plus, l'arbre est 8 fois plus haut que le bâton : 8 m.

[plus simple]

Deux parallèles : les deux triangles ont la même forme, et les rapports de leurs côtés sont égaux.
:::

::: astuce Pour écrire les rapports sans se tromper
En haut le **petit** triangle $AMN$, en bas le **grand** $ABC$, dans le même ordre. Le petit triangle est une **réduction** du grand.
:::

::: explication
Pense à une figurine et au personnage dont elle est la copie : le bras de la figurine va avec le bras du personnage, la jambe avec la jambe. Ici, $AM$ va avec $AB$, $AN$ avec $AC$, $MN$ avec $BC$.

Toujours la figurine en haut et le personnage en bas : si tu mélanges, les rapports ne sont plus égaux.

[plus simple]

Petit triangle en haut, grand en bas, et les côtés qui se correspondent ensemble.
:::

::: methode Exemple
$(MN) \parallel (BC)$, $AM = 3$, $AB = 5$, $AC = 10$, $BC = 7$ (en cm). D'après le théorème de Thalès :
$$\frac{3}{5} = \frac{AN}{10} = \frac{MN}{7} \qquad \text{donc} \qquad AN = \frac{3 \times 10}{5} = 6 \text{ cm} \quad \text{et} \quad MN = \frac{3 \times 7}{5} = 4{,}2 \text{ cm}$$
:::

::: explication
Le rapport $\dfrac{3}{5}$ dit que le petit triangle fait les 3/5 du grand, comme une photo imprimée à 60 %, puisque 3 ÷ 5 = 0,6.

Tous ses côtés suivent : $AN = 10 \times 0{,}6 = 6$ cm et $MN = 7 \times 0{,}6 = 4{,}2$ cm. Le produit en croix fait exactement ce calcul.

[plus simple]

Je trouve le rapport avec les deux longueurs connues, puis je l'applique aux autres côtés.
:::

## 3. La réciproque : prouver que deux droites sont parallèles

::: methode
1. Je vérifie que les points sont **alignés dans le même ordre** ($A, M, B$ et $A, N, C$).
2. Je calcule **séparément** $\dfrac{AM}{AB}$ et $\dfrac{AN}{AC}$.
3. S'ils sont égaux, $(MN) \parallel (BC)$ (réciproque). Sinon, les droites ne sont pas parallèles.
:::

::: explication
C'est le chemin inverse : tu ne sais pas si les droites sont parallèles, alors tu fais le test. Comme pour une photo dont tu vérifies qu'elle n'a pas été étirée : la réduction doit être la même dans les deux directions.

Par exemple $\dfrac{AM}{AB} = \dfrac{2}{5} = 0{,}4$ et $\dfrac{AN}{AC} = \dfrac{3}{7{,}5} = 0{,}4$ : c'est le même rapport, et les points sont dans le même ordre, donc $(MN) \parallel (BC)$.

[plus simple]

Deux rapports égaux, points dans le même ordre : les droites sont parallèles.
:::

::: piege
- Le rapport $\dfrac{MN}{BC}$ ne s'utilise que pour les **côtés parallèles**.
:::

::: explication
Pense à un escabeau ouvert, vu de face : les deux montants se rejoignent en haut, en $A$, et les barreaux sont parallèles. $MN$ et $BC$ sont deux barreaux : le rapport $\dfrac{MN}{BC}$ compare un barreau à l'autre.

Un morceau de montant comme $MB$, entre les deux barreaux, n'est un côté d'aucun des deux triangles : il n'a pas sa place dans les rapports.

[plus simple]

$MN$ va seulement avec $BC$, les deux côtés parallèles.
:::

::: retenir
- Deux droites sécantes + deux **parallèles** → théorème de Thalès → **calculer** une longueur
- $\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$ : petit triangle en haut, grand en bas
- Égalité des rapports + même ordre → réciproque → **prouver** que deux droites sont parallèles
:::
