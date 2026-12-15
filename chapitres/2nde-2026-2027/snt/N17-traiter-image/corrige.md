# Feuille 1

## Exercice 1

::: correction
ex1-a = 75 ; 165 ; 225 {dans l'ordre}
ex1-b = 255 ; 255 ; 255 {dans l'ordre}
ex1-c = 100
ex1-d = 80
:::

- a) $255 - 180 = 75$, $255 - 90 = 165$, $255 - 30 = 225$.
- b) Le négatif du noir est le blanc.
- c) $(180 + 90 + 30) \div 3 = 300 \div 3 = 100$. d) $(90 + 120 + 30) \div 3 = 240 \div 3 = 80$.

## Exercice 2

::: correction
ex2-a = 160
ex2-b = 255
ex2-c = ne jamais dépasser 255
:::

- a) $100 + 60 = 160$, plus petit que 255.
- b) $230 + 60 = 290$ : `min(255, 290)` garde 255.

## Exercice 3

::: correction
ex3-a = Stabilisation
ex3-b = Panorama
ex3-c = HDR
ex3-d = Mise au point
:::

- b) Le panorama assemble plusieurs photos prises côte à côte.
- c) Le HDR fusionne une photo réglée pour les zones claires et une pour les zones sombres.
- d) La mise au point règle la netteté sur le visage.

::: erreurs-frequentes
- Calculer le négatif en écrivant $-c$ au lieu de $255 - c$.
- Additionner les trois composantes sans diviser par 3.
- Laisser une composante dépasser 255.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = 60
ex1-b = 20
ex1-c = return 255 - r, 255 - v, 255 - b
:::

- a) $(100 + 50 + 30) // 3 = 180 // 3 = 60$.
- b) $10 + 20 + 31 = 61$, et $61 // 3 = 20$ : la division entière ne garde pas la virgule.
- c) `-r` donnerait des composantes négatives ; `r - 255` aussi.

## Exercice 2

::: correction
ex2-a = 130
ex2-b = 2
ex2-c = 1 ; 2 ; 3 {dans l'ordre}
:::

- b) Les écarts entre voisins sont 10, 130, 10 et 5 ; seul 130, entre les pixels 1 et 2, dépasse 50. Le programme affiche le numéro du second, 2.
- c) Avec un seuil de 8, les écarts 10, 130 et 10 le dépassent : pixels 1, 2 et 3.

## Exercice 3

::: correction
ex3-a = D ; B ; C ; A {dans l'ordre, casse}
ex3-b
  Attendu : le téléphone prend **plusieurs photos** d'affilée et ses algorithmes les **fusionnent** (les combinent en une seule), ce qui **réduit le bruit** ou rend l'image plus claire et plus nette.
  Accepté : « il superpose plusieurs images » ; une mention du HDR ou de la stabilisation, si la fusion de plusieurs photos est dite.
  À revoir : « le capteur devient plus grand la nuit » ; « le flash suffit » ; une réponse sans algorithme.
:::

1. On règle d'abord la prise de vue (D), le capteur mesure (B), on développe l'image (C), puis on la compresse (A).

2. Réponse modèle : *Le téléphone prend plusieurs photos d'affilée. Ses algorithmes les fusionnent en une seule : le bruit diminue et l'image devient plus claire et plus nette.*

::: pour-le-parent
En classe, votre enfant programme ces transformations sur de vraies images. Un téléphone combine plusieurs photos pour compenser son capteur et son objectif minuscules : c'est ce que vise la question 2 de la feuille 2.
:::

::: erreurs-frequentes
- Oublier que `//` ne garde que la partie entière.
- Afficher les deux pixels d'un contour au lieu du numéro du second.
- Croire que la compression vient avant le développement de l'image.
:::
