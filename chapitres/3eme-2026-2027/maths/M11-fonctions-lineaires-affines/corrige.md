---
titre: Fonctions linéaires et affines
---

# Feuille 1

## Exercice 1 : Échauffement : trouver a et b

| | a) $f(x) = 2x + 7$ | b) $g(x) = -x + 5$ | c) $h(x) = 3 - 6x$ | d) $k(x) = 0{,}5x$ |
|---|---|---|---|---|
| $a$ | $2$ | $-1$ | $-6$ | $0{,}5$ |
| $b$ | $7$ | $5$ | $3$ | $0$ |

- b) $-x$ veut dire $-1 \times x$, donc $a = -1$.
- c) $a$ est le nombre devant $x$, même s'il est écrit en second : $a = -6$ et $b = 3$.
- e) $k$ : c'est la seule où $b = 0$, donc $k(x) = 0{,}5x$ est linéaire.

## Exercice 2 : Calculer avec une fonction affine
- a) $f(2) = -3 \times 2 + 4 = -6 + 4 = -2$
- b) $f(0) = -3 \times 0 + 4 = 4$
- c) $f(-1) = -3 \times (-1) + 4 = 3 + 4 = 7$
- d) $4$ : $-3x + 4 = -8$, donc $-3x = -12$, donc $x = 4$. *Vérification :* $-3 \times 4 + 4 = -8$.

## Exercice 3 : Lire une droite
- a) $x \longmapsto 2x - 1$ : $(d_1)$ coupe l'axe vertical en $-1$, et monte de 2 quand on avance de 1.
- b) $x \longmapsto -x + 3$ : $(d_2)$ coupe l'axe vertical en 3, et descend de 1 quand on avance de 1, donc $a = -1$.
- c) $x \longmapsto 0{,}5x$ : $(d_3)$ passe par l'origine et par le point $(2 \,;\, 1)$, donc $a = 1 \div 2 = 0{,}5$.
- d) $(d_3)$ : c'est la seule droite qui passe par l'origine.

## Exercice 4 : La bougie
1. $12{,}5$ cm : $20 - 2{,}5 \times 3 = 20 - 7{,}5 = 12{,}5$.
2. $h(x) = 20 - 2{,}5x$ (ou $-2{,}5x + 20$).
3. **Non**. $h(x) = -2{,}5x + 20$ a un $b = 20$, différent de 0. Au départ ($x = 0$), la hauteur vaut 20 cm et non 0 : la hauteur n'est pas proportionnelle au temps.

   Ce que la réponse doit contenir : $b = 20$ n'est pas nul (ou : à $x = 0$, la hauteur vaut 20 et non 0).
4. **8 heures**. La bougie est consumée quand $h(x) = 0$ : $20 - 2{,}5x = 0$, donc $2{,}5x = 20$, donc $x = 20 \div 2{,}5 = 8$.

   Attendu (4) : l'équation $h(x) = 0$, soit $20 - 2{,}5x = 0$, résolue par $x = 20 \div 2{,}5$. Le raisonnement direct, « 20 cm à perdre, 2,5 cm par heure, donc $20 \div 2{,}5$ », est juste aussi. Faux : $20 \times 2{,}5$, ou $20 - 2{,}5$.

::: piege Erreurs fréquentes à surveiller
- Ex. 1c : prendre $a = 3$ parce qu'il est écrit en premier. $a$ est toujours le nombre **devant $x$**.
- Ex. 3 : confondre le point où la droite coupe l'axe vertical ($b$) avec celui où elle coupe l'axe horizontal.
- Ex. 4.2 : écrire $h(x) = 2{,}5x + 20$. La bougie **perd** de la hauteur, donc $a$ est négatif.
:::

# Feuille 2

## Exercice 1 : Linéaire, affine ou aucune des deux ?
- a) **affine, mais pas linéaire** : $a = 4$ et $b = -9$.
- b) **linéaire** : c'est $ax$ avec $a = -2{,}5$.
- c) **ni l'une ni l'autre** : il y a un $x^2$, ce n'est pas de la forme $ax + b$.
- d) **affine, mais pas linéaire** : $6 + x = 1x + 6$, donc $a = 1$ et $b = 6$.

## Exercice 2 : Fonctions linéaires et pourcentages
- a) $a = 2{,}5$ : $a = 10 \div 4 = 2{,}5$, donc $f(x) = 2{,}5x$.
- b) $f(-2) = 2{,}5 \times (-2) = -5$
- c) $1{,}15$ : on garde 100 % et on ajoute 15 %, soit 115 % $= 1{,}15$.
- d) $0{,}7$ : on enlève 30 % à 100 %, il reste 70 % $= 0{,}7$.

## Exercice 3 : Retrouver une fonction affine
$a = \dfrac{16 - 7}{5 - 2} = \dfrac{9}{3} = 3$, puis $g(2) = 3 \times 2 + b = 7$, donc $6 + b = 7$ et $b = 1$.

Réponses : $a = 3$ et $b = 1$, donc $g(x) = 3x + 1$. *Vérification :* $g(5) = 3 \times 5 + 1 = 16$.

Attendu : l'écart des images divisé par l'écart des nombres, $a = \frac{16 - 7}{5 - 2} = \frac{9}{3}$, puis $b$ tiré de $g(2) = 7$ ($6 + b = 7$) ou de $g(5) = 16$ ($15 + b = 16$). Les étapes peuvent être regroupées. La vérification n'est pas obligatoire. Faux : la division inversée ($\frac{3}{9}$), ou des soustractions dans des ordres différents ($\frac{16 - 7}{2 - 5} = -3$).

## Exercice 4 : Louer un vélo
1. $(d_1)$ : le prix chez A est proportionnel à la durée ($4x$), donc sa droite passe par l'origine.
2. $16$ € : au-dessus de 5 h, la droite $(d_2)$ est à la hauteur de 16. *Calcul :* $6 + 2 \times 5 = 16$.
3. $3$ heures : les deux droites se coupent au point $(3 \,;\, 12)$, les deux loueurs demandent alors 12 €.
4. **Le loueur B**. Chez A : $4 \times 10 = 40$ €. Chez B : $6 + 2 \times 10 = 26$ €. Et $26 < 40$.

   Attendu (4) : le prix chez chaque loueur pour 10 h, $4 \times 10 = 40$ et $6 + 2 \times 10 = 26$, puis leur comparaison. Les calculs peuvent être regroupés. Faux : $(6 + 2) \times 10 = 80$ (priorité), ou un seul des deux prix calculé.

::: piege Erreurs fréquentes à surveiller
- Ex. 1d : penser que $6 + x$ n'est pas affine parce que $x$ est écrit en second.
- Ex. 2c : répondre $0{,}15$ au lieu de $1{,}15$. On garde le prix de départ, puis on ajoute 15 %.
- Ex. 3 : inverser le calcul de $a$ ($\dfrac{5 - 2}{16 - 7}$). Écart des **images** en haut.
- Ex. 4.3 : répondre 12 (le prix) au lieu de 3 h (la durée).
:::
