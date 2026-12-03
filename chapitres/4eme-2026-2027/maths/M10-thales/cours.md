---
titre: Le théorème de Thalès et sa réciproque
---

## 1. Des triangles emboîtés

::::colonnes
[figure emboites 44mm]

[colonne]

::: definition
$M$ est sur le côté $[AB]$, $N$ sur le côté $[AC]$, et $(MN) \parallel (BC)$.

Le petit triangle $AMN$ est une **réduction** du grand triangle $ABC$ : leurs côtés sont **proportionnels**.

| Petit triangle | $AM$ | $AN$ | $MN$ |
|---|---|---|---|
| Grand triangle | $AB$ | $AC$ | $BC$ |
:::

::: explication
Pense à une part de pizza triangulaire. Tu coupes la pointe par un trait parallèle à la croûte : la pointe a exactement la même forme que la part entière, en plus petit.

Si la pointe fait la moitié de la longueur de la part sur un bord, elle fait aussi la moitié sur l'autre bord, et sa coupe fait la moitié de la croûte. Tout est réduit dans la même proportion.

[plus simple]

Une parallèle coupe un petit triangle de même forme : ses côtés sont proportionnels à ceux du grand.
:::
::::

## 2. Le théorème : calculer une longueur

::::colonnes
::: definition Le théorème de Thalès
Dans un triangle $ABC$, si $M \in [AB]$, $N \in [AC]$ et $(MN) \parallel (BC)$, alors

$$\frac{AM}{AB} = \frac{AN}{AC} = \frac{MN}{BC}$$

En haut le **petit** triangle, en bas le **grand**.
:::

::: explication
Les trois rapports sont le coefficient de réduction, écrit trois fois : $AM$ va avec $AB$, $AN$ avec $AC$, $MN$ avec $BC$, comme dans le tableau de proportionnalité de la partie 1.

Petit en haut, grand en bas, et chaque côté avec son partenaire : c'est tout le théorème.

[plus simple]

Petit côté sur grand côté, trois fois, et les trois rapports sont égaux.
:::

[colonne]

::: methode Exemple
$(MN) \parallel (BC)$, $AM = 2$ cm, $AB = 5$ cm, $AC = 7{,}5$ cm et $BC = 6$ cm.

1. $M \in [AB]$, $N \in [AC]$ et $(MN) \parallel (BC)$, donc d'après le théorème de Thalès : $\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$
2. Je remplace : $\dfrac{2}{5} = \dfrac{AN}{7{,}5} = \dfrac{MN}{6}$
3. Produit en croix : $AN = \dfrac{2 \times 7{,}5}{5} = 3$ cm et $MN = \dfrac{2 \times 6}{5} = 2{,}4$ cm.
:::

::: explication
Les deux longueurs connues sur un même côté, $AM = 2$ et $AB = 5$, donnent le coefficient : le petit triangle fait les $\frac{2}{5}$ du grand.

Ensuite, c'est un tableau de proportionnalité : 2 va avec 5, comme $AN$ va avec 7,5. Le produit en croix donne $2 \times 7{,}5 \div 5 = 3$.

[plus simple]

Je trouve le rapport connu, puis un produit en croix pour chaque longueur.
:::
::::

## 3. La réciproque : montrer que deux droites sont parallèles

::: methode
1. Je vérifie que $M$ est sur $[AB]$ et $N$ sur $[AC]$.
2. Je calcule **séparément** $\dfrac{AM}{AB}$ et $\dfrac{AN}{AC}$.
3. Égaux : $(MN) \parallel (BC)$, d'après la **réciproque** du théorème de Thalès. Différents : les droites ne sont pas parallèles.

*Exemple :* $AM = 3$, $AB = 12$, $AN = 2$, $AC = 8$. $\dfrac{3}{12} = 0{,}25$ et $\dfrac{2}{8} = 0{,}25$, donc $(MN) \parallel (BC)$.
:::

::: explication
C'est un test, comme pour une photo dont tu vérifies qu'elle n'a pas été déformée : la réduction doit être la même sur les deux côtés.

Tu ne sais pas encore si les droites sont parallèles : tu fais les deux calculs à part, puis tu compares. Le rapport $\frac{MN}{BC}$ n'y sert pas.

[plus simple]

Deux calculs à part. Égaux : parallèles. Différents : pas parallèles.
:::

::::colonnes
::: piege
- Le côté du grand triangle, c'est $AB$, pas $MB$ : on mesure **toujours depuis le sommet $A$**.
- Petit en haut, grand en bas, **dans les trois rapports**.
- Pour la réciproque, on ne part **pas** des rapports égaux : on les calcule **séparément**.
:::

::: explication
Si $AM = 2$ et $MB = 3$, alors $AB = 2 + 3 = 5$. Sur une figure de contrôle, on donne souvent $MB$ : il faut d'abord l'ajouter à $AM$.

Et un seul rapport à l'envers suffit à tout fausser : les trois doivent être écrits dans le même sens.

[plus simple]

Je pars toujours de $A$. Petit en haut, grand en bas.
:::

[colonne]

::: retenir
- Parallèles connues → théorème de Thalès → **calculer** une longueur.
- $\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$ : petit triangle en haut, grand en bas.
- Rapports égaux → réciproque → **montrer** que deux droites sont parallèles.
- Phrase type : « $M \in [AB]$, $N \in [AC]$ et $(MN) \parallel (BC)$, donc d'après le théorème de Thalès : … »
:::
::::
