---
titre: Transmettre et transformer un mouvement
---

## 1. Transmettre ou transformer

::::colonnes
::: definition Deux mouvements
- **Rotation** : la pièce tourne sur un axe (roue). Vitesse en **tours par minute** (tr/min).
- **Translation** : la pièce avance en ligne droite (tiroir).
:::

::: explication
Une roue de vélo tourne sur place autour de son axe : c'est une rotation. Le vélo, lui, avance tout droit sur la route : c'est une translation. Un tiroir que tu ouvres, un ascenseur qui monte : des translations. Une hélice de ventilateur : une rotation.

[plus simple]

Rotation : ça tourne. Translation : ça avance tout droit.
:::

[colonne]

::: definition Transmettre, transformer
- **Transmettre** : rotation → rotation, avec une autre **vitesse** ou un autre **sens**.
- **Transformer** : rotation → translation.
:::

::: explication
Dans une perceuse, le moteur tourne et le foret tourne aussi, mais moins vite : le mouvement est transmis. Dans un portail coulissant, le moteur tourne et le portail avance en ligne droite : le mouvement est transformé.

[plus simple]

Même type de mouvement : transmettre. Type qui change : transformer.
:::
::::

## 2. Trois mécanismes

[figure mecanismes 122mm]

::: definition Les reconnaître
| Mécanisme | Mouvement | Sens | Exemple |
|---|---|---|---|
| **Engrenage** (roues dentées) | rotation → rotation | **inversé** | perceuse |
| **Poulies et courroie**, **pignons et chaîne** | rotation → rotation, à distance | **le même** | vélo |
| **Pignon et crémaillère** | rotation → translation | | portail |
:::

::: explication
Deux roues dentées qui se touchent se poussent l'une l'autre par leurs dents : si l'une tourne dans le sens des aiguilles d'une montre, l'autre tourne dans l'autre sens. Avec une courroie ou une chaîne, les deux roues sont reliées par une boucle qui fait le tour : elles tournent dans le même sens, comme les deux roues dentées d'un vélo. Une courroie lisse peut glisser si elle force trop ; une chaîne ou une courroie crantée, non. La crémaillère est une barre dentée : quand le pignon tourne, il la pousse dent après dent, et elle avance en ligne droite.

[plus simple]

Engrenage : sens inversé. Courroie ou chaîne : même sens. Crémaillère : ça tourne, et la barre avance.
:::

## 3. Le rapport de transmission

::::colonnes
::: methode Calculer une vitesse de sortie
1. Je repère la roue **menante** (côté moteur) et la roue **menée**.
2. **Rapport** : $r = \dfrac{Z_{\text{menante}}}{Z_{\text{menée}}}$ ($Z$ : nombre de dents ; pour des poulies, les **diamètres**).
3. Vitesse de sortie = vitesse d'entrée $\times\ r$.
:::

::: explication
Une petite roue de 10 dents qui fait un tour pousse 10 dents de la grande roue de 30 dents : la grande roue n'a fait qu'un tiers de tour. Il faut donc 3 tours de la petite pour 1 tour de la grande. Le rapport compte combien de tours fait la roue menée quand la menante fait un tour : ici 10 ÷ 30, un tiers.

[plus simple]

Dents de la menante divisées par dents de la menée, puis je multiplie la vitesse du moteur.
:::

::: piege
- La **menante** va en haut de la fraction.
- La **grande** roue menée tourne **moins vite**.
- Poulies : diamètres dans la **même unité**.
:::

::: explication
Si tu trouves que la grande roue tourne plus vite que le moteur, c'est que la fraction est à l'envers : reprends le nombre de dents de la roue menante, celle du moteur, en haut. Et pour des poulies de 30 mm et de 6 cm, convertis d'abord : 30 mm = 3 cm.

[plus simple]

Menante en haut. Grande roue menée : plus lente.
:::

[colonne]

::: exemple Le robot
Moteur à **1 500 tr/min**, pignon de **10 dents**, roue menée de **30 dents** :\
$r = \dfrac{10}{30} = \dfrac{1}{3}$ et $1\,500 \times \dfrac{1}{3} = 500$ tr/min.\
$r < 1$ : **réducteur**, plus lent mais avec plus de force.
:::

::: explication
C'est comme les vitesses d'un vélo. En montée, tu mets un petit plateau devant : la roue tourne moins vite, mais pédaler demande moins d'effort. Le robot fait pareil : sa roue tourne trois fois moins vite que le moteur, mais avec plus de force pour avancer.

[plus simple]

Rapport plus petit que 1 : plus lent, mais plus fort.
:::

::::

::: retenir
- **Transmettre** : rotation → rotation ; **transformer** (pignon et crémaillère) : rotation → translation
- **Engrenage** : sens inversé ; **courroie** ou **chaîne** : même sens
- $r = Z_{\text{menante}} \div Z_{\text{menée}}$ ; vitesse de sortie = vitesse d'entrée $\times\ r$
- $r < 1$ : **réducteur** (plus lent, plus de force) ; $r > 1$ : **multiplicateur**
:::
