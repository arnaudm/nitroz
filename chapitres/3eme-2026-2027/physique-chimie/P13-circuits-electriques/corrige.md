---
titre: Circuits électriques : série et dérivation
---

# Feuille 1

## Exercice 1 : Série ou dérivation ?
- a) Circuit A : **série**. La pile, la lampe et le moteur forment une seule boucle.
- b) Circuit B : **dérivation**. Le circuit se sépare en deux branches aux deux nœuds (les points noirs) : une pour la lampe, une pour le moteur.
- c) Circuit C : **dérivation**. Il est dessiné autrement, mais il y a deux boucles : on peut faire le tour en passant par la lampe du haut, ou par celle du milieu.

## Exercice 2 : Lire un schéma
① **pile** (le générateur : la longue barre est la borne +) · ② **interrupteur** (ici ouvert) · ③ **lampe** (le cercle avec une croix) · ④ **ampèremètre** (le cercle avec un A) · ⑤ **voltmètre** (le cercle avec un V).

L'ampèremètre ④ est branché **en série** : il est dans la boucle, le courant le traverse. Le voltmètre ⑤, lui, est branché en dérivation, sur les deux bornes de la lampe.

## Exercice 3 : Appliquer les lois
- a) **0,3 A** : en série, l'intensité est la même en tout point. Le courant ne s'use pas dans les lampes.
- b) $6 - 3{,}5 =$ **2,5 V** : en série, les tensions s'additionnent, $U_\text{pile} = U_\text{lampe} + U_\text{moteur}$.
- c) $0{,}8 - 0{,}35 =$ **0,45 A** : en dérivation, l'intensité de la branche principale est la somme des intensités des branches.
- d) **4,5 V** : en dérivation, chaque branche a la même tension que la pile.
- e) $U = U_1 + U_2$ : en série, la tension de la pile est la somme des tensions de la lampe et du moteur ($6 = 3{,}5 + 2{,}5$). L'ordre ne compte pas : $U_1 + U_2 = U$ est juste aussi.

## Exercice 4 : Les feux arrière d'une voiture
1. **12 V** : les lampes sont en dérivation sur la batterie, donc chacune a la même tension que la batterie (loi d'unicité des tensions).
2. Les intensités des branches s'additionnent dans la branche principale : $I = 0{,}4 + 0{,}4 + 0{,}2 =$ **1 A**.

Attendu : l'addition des intensités des trois lampes, $0{,}4 + 0{,}4 + 0{,}2$, car en dérivation l'intensité de la branche principale est la somme des intensités des branches. Le calcul seul suffit, sans la loi écrite, et il peut être regroupé : « $2 \times 0{,}4 + 0{,}2$ » est juste. La zone est fausse si elle applique la loi des circuits en série (une même intensité partout, $0{,}4$ A), ou si l'addition oublie une lampe (un seul feu de position).

3\. Réponse modèle : « Oui. Les lampes sont branchées en dérivation : chacune est sur sa propre boucle avec la batterie. Si un feu grille, sa branche est coupée, mais les autres boucles restent fermées, donc les deux autres lampes restent allumées. »

Attendu : **oui** ; les lampes sont **en dérivation** ; chaque lampe a **sa propre boucle** (sa branche), qui reste fermée quand une autre est coupée.

::: piege Erreurs fréquentes à surveiller
- Croire que l'intensité diminue après chaque lampe : en série, elle est la même partout.
- Additionner les intensités dans un circuit en série, ou les tensions dans un circuit en dérivation.
- Ne pas reconnaître une dérivation dessinée autrement (circuit C) : on compte les boucles.
:::

# Feuille 2

## Exercice 1 : Vrai ou faux ?
- a) **Faux** : le courant ne s'use pas. L'intensité est la même à l'entrée et à la sortie d'une lampe ; c'est l'énergie électrique qui est convertie en lumière et en chaleur.
- b) **Vrai** : le voltmètre se branche sur les deux bornes du dipôle, en dérivation.
- c) **Faux** : les prises d'une maison sont en dérivation. Chaque appareil fonctionne seul et reçoit la même tension, $230$ V.
- d) **Faux** : l'intensité se mesure en **ampères** (A). Les volts mesurent la tension.

## Exercice 2 : La loi des tensions
- a) En série, la tension de la pile est la somme des tensions des dipôles : $9 = 3{,}5 + U_\text{moteur} + 2$, donc $U_\text{moteur} = 9 - 3{,}5 - 2 =$ **3,5 V**.
- b) **0,12 A** : en série, l'intensité est la même en tout point du circuit.
- c) **Additivité des tensions** : c'est la loi des circuits en série (une seule boucle).

## Exercice 3 : Lire un circuit en dérivation
- a) $0{,}6 - 0{,}2 =$ **0,4 A** : l'intensité de la branche principale ($0{,}6$ A) est la somme des intensités des deux branches.
- b) **4,5 V** : le moteur est en dérivation sur la pile (sa branche est reliée aux mêmes nœuds), il a donc la même tension qu'elle.
- c) **2** nœuds : les deux points noirs, où le courant se sépare puis se rejoint.
- d) $I = I_1 + I_2$ : en dérivation, l'intensité de la branche principale est la somme des intensités des branches ($0{,}6 = 0{,}2 + 0{,}4$). L'ordre ne compte pas : $I = I_2 + I_1$ est juste aussi.

## Exercice 4 : La guirlande
1. En série, les tensions s'additionnent : les $8$ lampes se partagent les $24$ V. Comme elles sont identiques, $U = 24 \div 8 =$ **3 V**.

Attendu : la division $24 \div 8$, car en série les tensions des lampes s'additionnent pour donner les $24$ V de l'adaptateur, et les $8$ lampes identiques ont la même tension. Le calcul seul suffit, sans la loi écrite ; « $8 \times U = 24$ » est juste aussi. La zone est fausse si elle applique la loi des circuits en dérivation (chaque lampe à $24$ V), ou si c'est l'intensité qui est divisée par $8$ ($0{,}15 \div 8$).

2. **0,15 A** : en série, l'intensité est la même partout, de la première à la dernière lampe.

3\. Réponse modèle : « Les lampes sont en série : il n'y a qu'une seule boucle. Quand une lampe grille, la boucle est coupée et le courant ne passe plus dans aucune lampe. Pour que les autres restent allumées, il faut brancher les lampes en dérivation : chacune a alors sa propre boucle. Mais chaque lampe recevrait $24$ V : il faudrait des lampes prévues pour $24$ V. »

Attendu : **une seule boucle** (série), **coupée** quand une lampe grille, donc **plus de courant** ; montage **en dérivation**, où chaque lampe a **sa propre branche**. Bonus : en dérivation, chaque lampe reçoit les $24$ V de l'adaptateur.

::: piege Erreurs fréquentes à surveiller
- Diviser l'intensité par $8$ : c'est la tension qui se partage en série, pas l'intensité.
- Dire que le courant « s'arrête à la lampe grillée » et continue avant : quand la boucle est ouverte, il n'y a plus de courant nulle part.
- Oublier une tension dans l'addition (ici, celle de la résistance).
:::

::: astuce Pour le parent
Le tableau électrique de votre logement est un bon exemple : les prises et les lampes y sont branchées en dérivation, et les intensités de tous les appareils allumés s'additionnent dans le câble principal. C'est pour cela qu'un disjoncteur coupe le courant quand trop d'appareils fonctionnent en même temps.
:::
