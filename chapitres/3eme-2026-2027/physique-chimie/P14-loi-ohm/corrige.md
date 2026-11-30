---
titre: La loi d'Ohm
---

# Feuille 1

## Exercice 1 : Convertir
a) $250 \div 1\,000 =$ **0,25 A** · b) $1{,}5 \times 1\,000 =$ **1 500 Ω** · c) $0{,}04 \times 1\,000 =$ **40 mA** : pour passer des A aux mA, on multiplie par $1\,000$.

## Exercice 2 : Calculer une tension
La formule : $U = R \times I$.

- a) $U = 100 \times 0{,}05 =$ **5 V**.
- b) $I = 30$ mA $= 0{,}03$ A, puis $U = 220 \times 0{,}03 =$ **6,6 V**.

Attendu : des calculs exacts de $U = R \times I$ avec $I$ en ampères : $100 \times 0{,}05$, puis $220 \times 0{,}03$ après la conversion de $30$ mA en $0{,}03$ A. La formule est déjà dans son champ, et la conversion peut être faite de tête : « $220 \times 0{,}03$ » est juste ; « $220 \times 30 = 6\,600$ mV » suivi de la conversion en V l'est aussi. La zone est fausse si les mA ne sont pas convertis (« $220 \times 30 = 6\,600$ » pris pour des volts), ou si une division remplace la multiplication.

## Exercice 3 : Calculer une intensité ou une résistance
- a) La formule : $I = \dfrac{U}{R}$ (elle vient de $U = R \times I$). $I = \dfrac{12}{48} =$ **0,25 A**.
- b) La formule : $R = \dfrac{U}{I}$. $R = \dfrac{9}{0{,}03} =$ **300 Ω**.

Attendu : les deux divisions avec la **tension au numérateur** : $12 \div 48$ pour $I$, $9 \div 0{,}03$ pour $R$. Le calcul seul suffit, les formules étant dans leurs champs : « $\frac{12}{48}$ » est juste. La zone est fausse si une division est faite à l'envers ($48 \div 12$, $0{,}03 \div 9$), ou si une multiplication la remplace.

## Exercice 4 : Une résistance inconnue
1\. Réponse modèle : « Oui. Quand l'intensité est multipliée par 2, 3 ou 4, la tension l'est aussi : $U$ et $I$ sont proportionnelles. Le quotient $\dfrac{U}{I}$ vaut toujours $45$ ($0{,}9 \div 0{,}02 = 45$, $3{,}6 \div 0{,}08 = 45$). Le dipôle suit donc la loi d'Ohm : c'est un conducteur ohmique. »

Attendu : **oui** ; $U$ et $I$ sont **proportionnelles** (même quotient $\dfrac{U}{I}$, ou les deux grandeurs multipliées par le même nombre) ; au moins un calcul ou un exemple tiré du **tableau**.

2. $R = \dfrac{U}{I} = \dfrac{1{,}8}{0{,}04} =$ **45 Ω** (n'importe quelle colonne, sauf la première, donne le même résultat). Puis $U = R \times I = 45 \times 0{,}1 =$ **4,5 V**.

Attendu : $R$ calculée par $\frac{U}{I}$ avec une colonne du tableau autre que la première ($1{,}8 \div 0{,}04$, ou $3{,}6 \div 0{,}08$…), puis $U = R \times I$ avec $I = 0{,}1$ A. Les étapes peuvent être écrites sans les formules, ou suivre la proportionnalité : « $0{,}9 \times 5$ » (la colonne $0{,}02$ A, multipliée par $5$) est juste pour $U$. La zone est fausse si la division est faite à l'envers ($\frac{I}{U}$), ou si $R$ est calculée avec la colonne $0$.

::: piege Erreurs fréquentes à surveiller
- Oublier de convertir les mA en A : $220 \times 30 = 6\,600$ V, un résultat beaucoup trop grand.
- Diviser à l'envers : $\dfrac{48}{12} = 4$ au lieu de $\dfrac{12}{48} = 0{,}25$.
- Utiliser la première colonne du tableau ($0 \div 0$) pour calculer $R$ : elle ne donne rien.
:::

# Feuille 2

## Exercice 1 : Vrai ou faux ?
- a) **Vrai** : l'unité de résistance est l'ohm (Ω).
- b) **Faux** : la résistance d'une lampe change quand son filament chauffe ; $U$ et $I$ ne sont pas proportionnelles, la loi d'Ohm ne s'applique pas.
- c) **Vrai** : c'est la loi d'Ohm, qui vaut pour un conducteur ohmique ; $U$ et $I$ sont proportionnelles, et sa caractéristique est une droite qui passe par l'origine.
- d) **Vrai** : $R$ ne change pas, donc $U = R \times I$ double quand $I$ double.

## Exercice 2 : Lire une caractéristique
- a) Je pars de $0{,}02$ A sur l'axe horizontal, je monte jusqu'à la droite, puis je lis l'axe vertical : **4 V**.
- b) Je pars de $6$ V sur l'axe vertical, je vais jusqu'à la droite, puis je descends : **0,03 A**.
- c) $R = \dfrac{U}{I} = \dfrac{4}{0{,}02} =$ **200 Ω**. Avec l'exemple : $\dfrac{8}{0{,}04} = 200$ Ω aussi.

## Exercice 3 : Protéger une DEL
- a) $20$ mA $= 0{,}02$ A ; $R = \dfrac{U}{I} = \dfrac{3}{0{,}02} =$ **150 Ω**.
- b) $1$ kΩ $= 1\,000$ Ω ; $I = \dfrac{U}{R} = \dfrac{4{,}5}{1\,000} = 0{,}0045$ A, soit $0{,}0045 \times 1\,000 =$ **4,5 mA**.

## Exercice 4 : Le dégivrage de la lunette arrière
1. $I = \dfrac{U}{R} = \dfrac{12}{1{,}2} =$ **10 A**.

Attendu : la division de la tension par la résistance, $12 \div 1{,}2$, tirée de la loi d'Ohm $U = R \times I$. Le calcul seul suffit, avec ou sans la formule : « $\frac{12}{1{,}2}$ » est juste. La zone est fausse si la division est faite à l'envers ($1{,}2 \div 12$), ou si une multiplication la remplace ($12 \times 1{,}2$).

2\. **Non**. Réponse modèle : « Le fusible fond si l'intensité dépasse $15$ A. Or l'intensité vaut $10$ A, ce qui est inférieur à $15$ A. Donc le fusible ne fond pas : le dégivrage fonctionne. »

Attendu : **non** ; comparaison **10 A < 15 A** ; conclusion : le fusible **ne fond pas**.

3\. $I = \dfrac{12}{0{,}6} =$ **20 A** ; **oui**, le fusible fond, car $20$ A $> 15$ A. Il coupe le courant avant que les fils ne chauffent trop : c'est son rôle de sécurité.

::: piege Erreurs fréquentes à surveiller
- Calculer $\dfrac{R}{U} = \dfrac{1{,}2}{12} = 0{,}1$ A : la tension se divise par la résistance, pas l'inverse.
- Oublier de convertir les mA ou les kΩ avant le calcul.
- Répondre « non » sans comparer les deux intensités, $10$ A et $15$ A.
:::

::: astuce Pour le parent
La loi d'Ohm explique le rôle des fusibles et des disjoncteurs de votre tableau électrique : quand la résistance d'un circuit devient très petite (un court-circuit), l'intensité devient très grande, et la protection coupe le courant avant que les fils ne chauffent.
:::
