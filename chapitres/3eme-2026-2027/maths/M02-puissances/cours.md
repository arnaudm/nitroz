---
titre: Puissances et notation scientifique
---

## 1. Qu'est-ce qu'une puissance ?

::: definition
$a^n = \underbrace{a \times a \times \dots \times a}_{n \text{ facteurs}}$ : on lit « $a$ puissance $n$ ». Le nombre $n$ s'appelle l'**exposant**.

- $a^1 = a$ et $a^0 = 1$
- Exposant négatif : $a^{-n} = \dfrac{1}{a^n}$

*Exemples :* $2^3 = 2 \times 2 \times 2 = 8$ ; $(-3)^2 = (-3) \times (-3) = 9$ ; $5^0 = 1$ ; $2^{-3} = \dfrac{1}{2^3} = \dfrac{1}{8}$
:::

::: explication
Une puissance, c'est un raccourci pour une multiplication répétée. Pense à une rumeur : tu la racontes à 2 amis, chacun la raconte à 2 autres, et ainsi de suite. Au 3e tour, $2 \times 2 \times 2 = 2^3 = 8$ personnes l'apprennent.

L'exposant compte les multiplications. Zéro tour : il n'y a que toi, d'où $2^0 = 1$. Un exposant négatif fait l'inverse : on divise au lieu de multiplier, $2^{-3} = 1 \div 2 \div 2 \div 2 = \dfrac{1}{8}$.

[plus simple]

Le petit nombre en haut compte les multiplications : $2^3 = 2 \times 2 \times 2$.
:::

::: piege
$(-3)^2 = 9$ mais $-3^2 = -9$ : sans parenthèses, la puissance ne s'applique qu'au 3. Et $2^3 \neq 2 \times 3$ !
:::

::: explication
La puissance ne prend que ce qu'elle touche. Dans $-3^2$, elle touche seulement le 3 : on calcule $3^2 = 9$, puis on met le « − » devant, $-9$. Dans $(-3)^2$, le « − » est dans la parenthèse avec le 3 : $(-3) \times (-3) = 9$.

$2 \times 3$, c'est gagner 2 € trois fois : 6 €. $2^3$, c'est doubler trois fois en partant de 1 € : 2, puis 4, puis 8 €.

[plus simple]

Sans parenthèses, la puissance laisse le « − » de côté. Et $2^3 = 8$, pas 6.
:::

## 2. Les puissances de 10

::::colonnes
::: definition Écrire
- $10^n = 1\underbrace{0\dots0}_{n \text{ zéros}}$ : $10^4 = 10\,000$
- $10^{-n} = 0{,}0\dots01$ : le 1 est au $n$-ième rang après la virgule.\
  $10^{-3} = 0{,}001$
:::

::: explication
$10^4$, c'est 1 suivi de 4 zéros : $10\,000$. L'exposant dit combien de zéros écrire.

Un exposant négatif va dans l'autre sens : on coupe en 10, encore et encore. Un mètre coupé en 10 donne un décimètre, encore en 10 un centimètre, encore en 10 un millimètre. Trois coupes : $10^{-3}$ m $= 0{,}001$ m, soit 1 mm.

[plus simple]

Exposant positif : autant de zéros après le 1. Exposant négatif : le 1 arrive à ce rang après la virgule.
:::

[colonne]

::: methode Calculer : on joue avec les exposants
- $10^a \times 10^b = 10^{a+b}$
- $\dfrac{10^a}{10^b} = 10^{a-b}$
- $(10^a)^b = 10^{a \times b}$
:::

::: explication
Avec les puissances de 10, tout se joue en comptant les zéros. Multiplier, c'est mettre les zéros bout à bout : $10^2 \times 10^3 = 100 \times 1\,000 = 100\,000$, soit $2 + 3 = 5$ zéros, $10^5$.

Diviser, c'est en retirer : $10^5 \div 10^2 = 1\,000 = 10^3$. Et $(10^2)^3 = 10^2 \times 10^2 \times 10^2$ : trois paquets de 2 zéros, $10^6$.

[plus simple]

× : j'ajoute les exposants. ÷ : je les soustrais. Puissance d'une puissance : je les multiplie.
:::
::::

## 3. La notation scientifique

::: definition
Un nombre est en notation scientifique s'il s'écrit $a \times 10^n$, avec $1 \leqslant a < 10$ : **un seul chiffre, différent de 0, avant la virgule**.
:::

::: explication
C'est la façon d'écrire les nombres très grands ou très petits sans aligner une file de zéros. La distance de la Terre au Soleil, environ $150\,000\,000$ km, s'écrit $1{,}5 \times 10^8$ km.

Devant le $\times 10^n$, un seul chiffre avant la virgule, et pas 0. $15 \times 10^7$ et $0{,}15 \times 10^9$ valent aussi 150 millions, mais ne sont pas en notation scientifique.

[plus simple]

Un nombre entre 1 et 10 (10 exclu), multiplié par une puissance de 10.
:::

::: methode Comment faire ?
1. Je place la virgule juste après le **premier chiffre non nul**.
2. Je compte de combien de rangs la virgule s'est déplacée : c'est l'exposant.
3. Nombre **plus grand que 10** → exposant **positif**. Nombre **plus petit que 1** → exposant **négatif**.

*Exemples :* $345\,000 = 3{,}45 \times 10^5$ ; $0{,}0072 = 7{,}2 \times 10^{-3}$
:::

::: explication
Vois la virgule comme un pion que tu déplaces. $345\,000$ : je la pose après le 3, ça donne $3{,}45$. Elle a sauté 5 rangs vers la gauche, donc $\times 10^5$ : le nombre était grand, l'exposant est positif.

$0{,}0072$ : je la pose après le 7, ça donne $7{,}2$. Elle a sauté 3 rangs vers la droite : le nombre était plus petit que 1, l'exposant est négatif, $7{,}2 \times 10^{-3}$.

[plus simple]

Je compte les sauts de la virgule. Grand nombre : exposant positif. Nombre plus petit que 1 : exposant négatif.
:::

::: astuce À la calculatrice
La touche **×10ˣ** (ou **EE**) sert à taper $3{,}45 \times 10^5$. Les préfixes en sciences : kilo $= 10^3$, méga $= 10^6$, giga $= 10^9$, milli $= 10^{-3}$, micro $= 10^{-6}$, nano $= 10^{-9}$.
:::

::: explication
La touche ×10ˣ évite de taper une file de zéros, et donc de s'y tromper.

Les préfixes, tu les croises tous les jours. Un kilomètre, c'est $10^3$ m, soit 1 000 m. Un téléphone de 128 gigaoctets contient $128 \times 10^9$ octets. Un millimètre, c'est $10^{-3}$ m.

[plus simple]

Kilo, méga, giga : mille, million, milliard. Milli, micro, nano : millième, millionième, milliardième.
:::

::: retenir
- $a^n$ = $a$ multiplié $n$ fois par lui-même ; $a^0 = 1$ ; $a^{-n} = \dfrac{1}{a^n}$
- Les puissances se calculent **avant** × et ÷
- $10^a \times 10^b = 10^{a+b}$ et $\dfrac{10^a}{10^b} = 10^{a-b}$
- Notation scientifique : $a \times 10^n$ avec **un seul chiffre non nul avant la virgule**
:::
