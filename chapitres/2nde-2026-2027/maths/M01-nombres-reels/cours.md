---
titre: Les nombres réels : ensembles de nombres, encadrement, arrondi
---

## 1. Les ensembles de nombres

::::colonnes
::: definition Cinq ensembles
- $\mathbb{N}$ : les **entiers naturels**, $0$, $1$, $2$, $3$…
- $\mathbb{Z}$ : les **entiers relatifs**, $\ldots$, $-2$, $-1$, $0$, $1$…
- $\mathbb{D}$ : les **décimaux**, avec un nombre fini de chiffres après la virgule : $-0{,}25$.
- $\mathbb{Q}$ : les **rationnels**, quotients d'entiers : $\frac{2}{3}$.
- $\mathbb{R}$ : les **réels**, tous les nombres de la droite.
:::

::: explication
Pense à des poupées russes. Les entiers naturels servent à compter des objets. On ajoute les négatifs : ce sont les relatifs, comme les étages d'un parking sous terre. On ajoute les prix en euros et centimes : ce sont les décimaux. On ajoute les parts de pizza comme $\dfrac{1}{3}$ : ce sont les rationnels. Les réels, c'est tout le reste en plus.

[plus simple]

Chaque ensemble contient le précédent, et ajoute de nouveaux nombres.
:::

[colonne]

::: definition Chacun contient le précédent
$\mathbb{N} \subset \mathbb{Z} \subset \mathbb{D} \subset \mathbb{Q} \subset \mathbb{R}$

- $x \in \mathbb{Z}$ se lit « $x$ **appartient** à $\mathbb{Z}$ » ;
- $x \notin \mathbb{Z}$, « $x$ n'appartient pas à $\mathbb{Z}$ » ;
- $\mathbb{Z} \subset \mathbb{Q}$, « $\mathbb{Z}$ est **inclus** dans $\mathbb{Q}$ ».

Ainsi $-4 \in \mathbb{Z}$, mais $-4 \notin \mathbb{N}$.
:::

::: explication
$\in$ relie un nombre à un ensemble, comme « Léa est dans la classe ». $\subset$ relie deux ensembles, comme « la classe est dans le lycée ».

$\dfrac{12}{4} = 3$ : ce nombre est un entier naturel, même s'il est écrit comme une fraction. On regarde ce que vaut le nombre, pas son écriture.

[plus simple]

Un nombre $\in$ un ensemble. Un ensemble $\subset$ un autre ensemble.
:::
::::

## 2. Des nombres qui ne sont pas décimaux

::::colonnes
::: methode Une fraction est-elle un décimal ?
Je divise le numérateur par le dénominateur.
- La division s'arrête : c'est un décimal. $\dfrac{3}{8} = 0{,}375$.
- Elle ne s'arrête jamais : ce n'est pas un décimal. $\dfrac{1}{3} = 0{,}3333\ldots$
:::

::: explication
Partage 3 € entre 8 amis : chacun reçoit 0,375 €, la division tombe juste. Partage 1 € entre 3 amis : 0,33 € chacun, et il reste toujours un centime en trop. $\dfrac{1}{3}$ est rationnel, mais pas décimal.

[plus simple]

La division s'arrête : décimal. Elle continue sans fin : pas décimal.
:::

[colonne]

::: definition Les irrationnels
Un réel qui n'est pas rationnel est **irrationnel**. Ses chiffres après la virgule ne s'arrêtent jamais et ne se répètent pas.

Exemples : $\sqrt{2} = 1{,}414\,21\ldots$ et $\pi = 3{,}141\,59\ldots$
:::

::: explication
$\sqrt{2}$, c'est la diagonale d'un carré de côté 1. Les Grecs de l'Antiquité ont démontré qu'aucune fraction ne vaut exactement $\sqrt{2}$. La calculatrice n'en affiche qu'une valeur approchée.

[plus simple]

Irrationnel : un réel qu'aucune fraction ne peut écrire exactement.
:::
::::

## 3. Encadrer et arrondir

::::colonnes
::: methode Encadrer un réel
Un **encadrement** à $0{,}01$ près : deux nombres à 2 décimales qui se suivent, l'un sous le nombre, l'autre au-dessus.

$\sqrt{2} = 1{,}414\ldots$, donc $1{,}41 < \sqrt{2} < 1{,}42$.

L'**arrondi** au centième est la plus proche des deux bornes : $1{,}41$.

À 2 **chiffres significatifs** : on garde les 2 premiers chiffres à partir du premier qui n'est pas 0. $0{,}045\,78 \to 0{,}046$.
:::

::: explication
Encadrer, c'est dire entre quels repères le nombre se trouve, comme « la gare est entre le 41 et le 42 de la rue ». Plus les repères sont serrés, plus l'encadrement est précis.

[plus simple]

J'écris le nombre, puis je coupe après le bon chiffre : la borne d'en dessous, et la suivante.
:::

[colonne]

::: piege
- $\dfrac{12}{4}$ est un entier : on regarde la **valeur**, pas l'écriture.
- $\pi$ n'est pas égal à $3{,}14$ : c'est une valeur **approchée**.
- Pour arrondir au centième, on regarde le chiffre des **millièmes** : $2{,}645 \to 2{,}65$, $2{,}643 \to 2{,}64$.
:::

::: explication
$3{,}14$ est un décimal, $\pi$ est irrationnel : ils ne peuvent pas être égaux. On écrit $\pi \approx 3{,}14$.

Pour arrondir, c'est le chiffre juste après qui décide : 5 ou plus, on monte ; moins de 5, on garde.

[plus simple]

Le chiffre suivant décide : 5 ou plus, on arrondit au-dessus.
:::
::::

::: retenir
- $\mathbb{N} \subset \mathbb{Z} \subset \mathbb{D} \subset \mathbb{Q} \subset \mathbb{R}$ : entiers naturels, relatifs, décimaux, rationnels, réels.
- On classe un nombre d'après sa **valeur** : $\dfrac{12}{4} = 3 \in \mathbb{N}$.
- $\dfrac{1}{3}$ est rationnel mais pas décimal ; $\sqrt{2}$ et $\pi$ sont irrationnels.
- $1{,}41 < \sqrt{2} < 1{,}42$ : un encadrement à $0{,}01$ près ; l'arrondi est la borne la plus proche.
:::
