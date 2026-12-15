---
titre: Vecteurs : égalité, somme, produit par un réel
---

## 1. Un vecteur, c'est un déplacement

::::colonnes
::: definition Vecteur
La translation qui envoie $A$ sur $B$ fait glisser chaque point de la même façon. Ce déplacement est le **vecteur** $\overrightarrow{AB}$. Il a :
- une **direction** : celle de la droite $(AB)$ ;
- un **sens** : de $A$ vers $B$ ;
- une **longueur** : la longueur $AB$, appelée **norme**.

On note aussi un vecteur avec une seule lettre : $\vec{u}$.
:::

::: explication
Dans un jeu vidéo, une instruction du genre « 3 cases à droite, 2 cases vers le haut » déplace ton personnage, où qu'il soit. Ce déplacement, c'est un vecteur.

$\overrightarrow{AB}$, c'est le déplacement qui part de $A$ et qui arrive en $B$.

[plus simple]

Un vecteur, c'est une flèche : une direction, un sens, une longueur.
:::

[colonne]

::: definition Vecteurs égaux
$\overrightarrow{AB} = \overrightarrow{CD}$ quand les deux vecteurs ont **même direction, même sens et même longueur** : c'est le même déplacement.

$\overrightarrow{AB} = \overrightarrow{DC}$ veut dire que $ABCD$ est un **parallélogramme** (éventuellement aplati).
:::

::: explication
Deux flèches égales, c'est la même instruction donnée à deux personnages différents : chacun fait 3 cases à droite et 2 vers le haut. Elles ne partent pas du même endroit, mais elles décrivent le même déplacement.

Sur un quadrillage, deux vecteurs sont égaux quand on compte les mêmes carreaux, dans le même ordre et le même sens.

[plus simple]

Égaux = même flèche, posée ailleurs.
:::

::: definition Vecteur nul, vecteur opposé
$\overrightarrow{AA} = \vec{0}$ : le **vecteur nul**, on ne bouge pas.\
$\overrightarrow{BA} = -\overrightarrow{AB}$ : l'**opposé**, le déplacement en sens inverse.
:::
::::

## 2. La somme de deux vecteurs

::::colonnes
::: methode Relation de Chasles
Pour tous les points $A$, $B$, $C$ :
$$\overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}$$
Pour additionner, je mets les flèches **bout à bout** : la deuxième part de là où arrive la première.

Avec la même origine : $\overrightarrow{AB} + \overrightarrow{AC} = \overrightarrow{AD}$, où $ABDC$ est un parallélogramme.
:::

::: explication
Tu vas de chez toi ($A$) à la boulangerie ($B$), puis de la boulangerie au lycée ($C$). Au bout du compte, tu es parti de chez toi et tu es arrivé au lycée : c'est le même résultat que le trajet direct $\overrightarrow{AC}$.

La lettre du milieu se répète : $\overrightarrow{A\mathbf{B}} + \overrightarrow{\mathbf{B}C}$. Elle disparaît, il reste $\overrightarrow{AC}$.

[plus simple]

Bout à bout : $A$ vers $B$, puis $B$ vers $C$, c'est $A$ vers $C$.
:::

[colonne]

[figure chasles 46mm]

::: exemple
$\overrightarrow{CD} + \overrightarrow{AC} = \overrightarrow{AC} + \overrightarrow{CD} = \overrightarrow{AD}$

$\overrightarrow{AB} - \overrightarrow{CB} = \overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}$
:::

::: explication
Dans une somme de vecteurs, on peut changer l'ordre, comme dans $2 + 5 = 5 + 2$. On range les vecteurs pour que la lettre d'arrivée de l'un soit la lettre de départ du suivant.

Soustraire un vecteur, c'est ajouter son opposé : $-\overrightarrow{CB} = \overrightarrow{BC}$, on retourne la flèche.

[plus simple]

Je range les flèches pour qu'elles se suivent, puis j'applique Chasles.
:::
::::

## 3. Le produit par un nombre réel

::::colonnes
::: definition
Pour un nombre réel $k$ non nul, $k\,\vec{u}$ a la même direction que $\vec{u}$ :
- même sens si $k > 0$, sens contraire si $k < 0$ ;
- une longueur multipliée par $k$ (sans son signe).

$\vec{u}$ et $\vec{v}$ sont **colinéaires** quand $\vec{v} = k\,\vec{u}$ pour un réel $k$.
:::

::: explication
$2\,\vec{u}$, c'est faire deux fois le déplacement $\vec{u}$ : même direction, même sens, deux fois plus loin. $-\vec{u}$, c'est le même déplacement à l'envers.

Colinéaires veut dire « sur des droites parallèles » : les deux flèches vont dans la même direction, que ce soit dans le même sens ou non.

[plus simple]

$k\,\vec{u}$ : la même direction, $k$ fois plus long, retourné si $k$ est négatif.
:::

[colonne]

[figure produit 54mm]

::: piege
- $\overrightarrow{AB}$ et $\overrightarrow{BA}$ ne sont **pas** égaux : ils sont opposés.
- $\overrightarrow{AB} + \overrightarrow{CD}$ ne se simplifie pas avec Chasles : aucune lettre ne se suit.
- $\overrightarrow{AB} = \overrightarrow{DC}$ donne le parallélogramme $ABCD$, pas $ABDC$.
:::
::::

::: retenir
- $\overrightarrow{AB}$ : direction de $(AB)$, sens de $A$ vers $B$, longueur $AB$
- $\overrightarrow{AB} = \overrightarrow{DC}$ : $ABCD$ est un parallélogramme
- Chasles : $\overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}$ ; $\overrightarrow{BA} = -\overrightarrow{AB}$
- $k\,\vec{u}$ : même direction, longueur × $k$, sens inversé si $k < 0$ ; colinéaires si $\vec{v} = k\,\vec{u}$
:::
