---
titre: Modéliser et fabriquer
---

## 1. Du croquis au modèle numérique

::::colonnes
::: definition Croquis et schéma
Le **croquis** : un dessin **à main levée**, rapide, pour chercher et montrer une idée. Le **schéma** : un dessin **simplifié**, avec des symboles (circuit électrique).
:::

::: explication
Le croquis, c'est ton brouillon : tu dessines vite au crayon la forme d'un support de téléphone pour montrer ton idée à ton équipe, sans règle. Le schéma, c'est un plan de métro : il ne montre pas les vraies rues, seulement ce qui sert à comprendre (les lignes et les stations).

[plus simple]

Croquis : un dessin rapide d'une idée. Schéma : un dessin simplifié avec des symboles.
:::

[colonne]

::: definition CAO
La **conception assistée par ordinateur** crée le **modèle 3D** de la pièce, coté en **mm** : une **esquisse** 2D, puis une **extrusion** (elle prend une épaisseur), puis des **enlèvements** de matière (trous).
:::

::: explication
C'est comme faire un biscuit à l'emporte-pièce. Tu dessines d'abord la forme à plat, avec ses mesures : c'est l'esquisse. Tu lui donnes une épaisseur, comme une pâte étalée sur 5 mm : c'est l'extrusion. Puis tu fais un trou avec une paille : c'est un enlèvement de matière. Limite de l'image : en CAO, rien n'est encore fabriqué, tout reste dans l'ordinateur.

[plus simple]

Je dessine à plat, je donne une épaisseur, je creuse les trous.
:::
::::

[figure cao-etapes 125mm]

## 2. Deux machines pour fabriquer

| Critère | **Imprimante 3D** | **Découpe laser** |
|---|---|---|
| Principe | **ajout** : du plastique fondu, **couche par couche** | **enlèvement** : le laser brûle un tracé |
| Matériaux | fil de plastique, souvent du **PLA** | plaques : **contreplaqué**, **MDF**, carton, **PMMA** |
| Formes | des **volumes**, même creux | des pièces **plates** ; de la **gravure** |
| Fichier | 3D (**STL**), découpé en couches par un **trancheur** | dessin 2D (**SVG**, **DXF**) |
| Durée | **lente** : souvent des heures | **rapide** : quelques minutes |

::::colonnes
::: exemple Deux calculs
- 30 mm de haut, couches de 0,2 mm : $30 \div 0{,}2 = 150$ couches.
- 2 m de contour dans du MDF de 3 mm, à environ 30 s par mètre : $2 \times 30 = 60$ s.
:::

::: explication
L'imprimante 3D construit comme un mur de briques, une rangée après l'autre : plus la pièce est haute, plus il y a de rangées, et plus c'est long. Le laser, lui, suit le dessin comme un stylo qui trace un contour : seule la longueur du trait compte. C'est pour ça qu'il est bien plus rapide.

[plus simple]

Imprimante 3D : hauteur ÷ épaisseur d'une couche. Laser : longueur du trait × temps par mètre.
:::

[colonne]

::: methode Choisir le procédé
1. Une pièce **plate**, en bois ou en PMMA, ou beaucoup de pièces vite → **découpe laser**.
2. Un **volume**, une forme **creuse** ou arrondie en plastique → **imprimante 3D**.
:::

::: explication
Pour fabriquer les 30 étiquettes en bois d'un jardin, le laser les découpe et les grave en quelques minutes. Il découpe aussi le PMMA, un plastique transparent vendu en plaques (le verre acrylique). Pour un embout arrondi qui se glisse au bout d'un tube, il faut un volume : l'imprimante 3D le construit couche après couche.

[plus simple]

Plat : laser. Volume : imprimante 3D.
:::
::::

## 3. Fabriquer en sécurité

::::colonnes
::: piege
- **Jamais de PVC** au laser : il dégage un gaz chloré, **toxique** et corrosif.
- Ne jamais laisser la découpe laser **sans surveillance** : la plaque peut prendre feu. Les fumées sont **aspirées**.
- La buse de l'imprimante 3D chauffe vers **200 °C** : on ne la touche pas pendant l'impression.
:::

::: explication
Le laser brûle la matière sur une ligne très fine. Le bois ou le carton peuvent s'enflammer, comme une feuille sous une loupe au soleil : quelqu'un reste donc toujours devant la machine. Le PVC, en brûlant, libère un gaz qui attaque les poumons et la machine. Et la buse de l'imprimante est plus chaude qu'un four : on attend la fin pour prendre la pièce.

[plus simple]

Laser : pas de PVC, et quelqu'un surveille. Imprimante 3D : on ne touche pas la buse.
:::

[colonne]

::: retenir
- **Croquis** (idée), **schéma** (symboles), **CAO** (modèle 3D coté en mm)
- CAO : **esquisse**, **extrusion**, **enlèvement** de matière
- Imprimante 3D : **ajout**, couche par couche, lente ; laser : **enlèvement**, pièces plates, rapide
- Sécurité : pas de **PVC** au laser, machine **surveillée**
:::
::::
