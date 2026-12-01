---
titre: Scratch : lire, compléter et corriger un programme
---

# Feuille 1

## Exercice 1 : Échauffement : que vaut x à la fin ?
- a) **7** : x vaut 3, puis $3 + 4 = 7$.
- b) **4** : `mettre x à 4` efface l'ancienne valeur 3.
- c) **36** : x vaut 6, puis $6 \times 6 = 36$.
- d) **8** : $10 + (-2) = 8$.

## Exercice 2 : Suivre un programme de calcul
Le script multiplie le nombre par 2, puis enlève 5.
- 4 : $4 \times 2 = 8$, puis $8 - 5 =$ **3**
- 10 : $10 \times 2 = 20$, puis $20 - 5 =$ **15**
- $-2$ : $(-2) \times 2 = -4$, puis $-4 - 5 =$ **$-9$**

## Exercice 3 : Compléter un tracé
L'angle à tourner est $360 \div$ (nombre de côtés).
- Triangle équilatéral : répéter **3** fois, tourner de **120** degrés ($360 \div 3$).
- Hexagone régulier : répéter **6** fois, tourner de **60** degrés ($360 \div 6$).
- Octogone régulier : répéter **8** fois, tourner de **45** degrés ($360 \div 8$).

## Exercice 4 : Le programme de Nadia
1. a vaut $5 + 1 = 6$, b vaut $5 - 1 = 4$, résultat vaut $6 \times 4 = 24$. Le lutin dit **24**.\
   Attendu : les valeurs des variables, ligne après ligne : a vaut 6, b vaut 4, puis le produit $6 \times 4$. Les noms des variables peuvent manquer, et une ligne suffit : « (5 + 1) × (5 − 1) », « 6 × 4 » ou « a = 6, b = 4 » est juste. Fausse : calculer b à partir de a au lieu de la réponse ($6 - 1 = 5$, puis $6 \times 5$), additionner a et b, ou oublier les parenthèses ($5 + 1 \times 5 - 1 = 9$).
2. $(x + 1)(x - 1)$, ou $(x + 1) \times (x - 1)$.
3. **$x^2 - 1$** : c'est l'identité $(a + b)(a - b) = a^2 - b^2$ avec $a = x$ et $b = 1$. *Vérification avec 5 :* $5^2 - 1 = 24$.
4. **non** : avec 4, résultat vaut $5 \times 3 = 15$. La condition est fausse, car $15 < 20$ : le lutin fait le bloc sous **sinon** et dit « non ». (Avec 5, résultat vaut 24 : il dirait « oui ».)

::: piege Erreurs fréquentes à surveiller
- Ex. 1b : répondre 7, comme si `mettre` ajoutait.
- Ex. 3 : répondre 60 pour le triangle : c'est l'angle du triangle, pas l'angle dont tourne le lutin.
- Ex. 4 : écrire $x + 1 \times x - 1$ sans parenthèses : avec les priorités, cela vaut $2x - 1$.
- Ex. 4.4 : faire le bloc sous **alors** alors que la condition est fausse : seul l'un des deux blocs est fait.
:::

# Feuille 2

## Exercice 1 : Échauffement : que dit le lutin ?
- a) **16** : n vaut 1, puis 2, 4, 8, 16 (4 tours, n doublé à chaque tour).
- b) **6** : total vaut $0 + 1 = 1$, puis $1 + 2 = 3$, puis $3 + 3 = 6$ (k vaut 1, puis 2, puis 3).

## Exercice 2 : Reconnaître la figure
- a) **triangle** (équilatéral) : 3 côtés de 80 pas, et $3 \times 120 = 360$, donc la figure se ferme.
- b) **hexagone** (régulier) : 6 côtés de 40 pas, et $6 \times 60 = 360$.

## Exercice 3 : Corriger une ligne
- a) **5** : x vaut $2 + 3 = 5$, y vaut $5 \times 4 = 20$, mais la ligne 5 fait dire x.
- b) Ligne **5**.
- c) **dire y** : le résultat attendu, 20, est rangé dans y.

## Exercice 4 : Le triangle d'Emma
1. **Une ligne qui ne se ferme pas** : avec 60°, le lutin trace la moitié d'un hexagone, 3 côtés sur 6.
2. Ligne **5**.
3. **120** : la ligne devient `tourner ↺ de 120 degrés` ; pour un triangle équilatéral, $360 \div 3 = 120$.
4. **3 : répéter 6 fois** (la ligne 3 devient `répéter 6 fois`). La ligne 5 tourne déjà de 60°, l'angle de l'hexagone ($360 \div 6 = 60$).
5. **300 pas** : 6 côtés de 50 pas, $6 \times 50 = 300$.

::: piege Erreurs fréquentes à surveiller
- Ex. 1b : oublier que k augmente à chaque tour, et répondre 3.
- Ex. 3 : corriger la ligne 4 alors que le calcul est juste ; il faut tester avec un nombre pour trouver la ligne qui dérape.
- Ex. 4.4 : changer aussi l'angle. Pour l'hexagone, 60° était déjà le bon angle.
:::
