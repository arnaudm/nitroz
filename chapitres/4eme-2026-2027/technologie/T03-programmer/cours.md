---
titre: Programmer : variables, conditions, boucles
---

::::colonnes
[figure veilleuse 70mm]

[colonne]

::: exemple La veilleuse du couloir
Le programme **répète sans arrêt** :
1. ranger la lumière mesurée dans *lumière* ;
2. ranger « quelqu'un est là » dans *présence* ;
3. **si** sombre **ET** présence, allumer la LED ;
4. **sinon**, l'éteindre.
:::

::: explication
C'est la lumière du couloir de l'immeuble, la nuit. Le programme regarde deux choses : est-ce qu'il fait noir ? est-ce que quelqu'un passe ? Il faut les deux pour allumer : en plein jour, inutile d'éclairer. Et il recommence sans arrêt, plusieurs fois par seconde.

[plus simple]

Je mesure, je teste les deux conditions, j'allume ou j'éteins, et je recommence.
:::
::::

## 1. Les briques d'un programme

| Brique | À quoi elle sert | Exemple |
|---|---|---|
| **Événement** | Déclencher une suite d'instructions | *quand le bouton A est appuyé* |
| **Variable** | Garder un **nombre**, **mot** ou **booléen** (vrai/faux) | *mettre score à 0* |
| **Condition** | Choisir selon un test | *si … alors … sinon …* |
| **Boucle** | Répéter des instructions | *répéter 4 fois*, *jusqu'à …* |
| **Entrée**/**sortie** | Lire un capteur ; agir sur une LED | *valeur du capteur* ; *allumer la LED* |

## 2. Les opérateurs

::::colonnes
::: definition Calculer, comparer
- calculer : $+$, $-$, $\times$, $\div$
- comparer : $<$, $>$, $=$ → **vrai** ou **faux**

*mettre score à score + 2* : l'**ancienne** valeur + 2.
:::

::: explication
Une variable, c'est une boîte avec une étiquette. *Mettre score à score + 2*, c'est : j'ouvre la boîte, je lis 5, je calcule 5 + 2, et je range 7 dans la même boîte. Le 5 disparaît.

[plus simple]

Je lis l'ancienne valeur, je calcule, je range le nouveau nombre à la place.
:::

[colonne]

::: definition ET, OU, NON
- **A ET B** est vrai si **les deux** sont vrais.
- **A OU B** est vrai si **au moins un** est vrai.
- **NON A** est vrai si A est **faux**.
:::

::: explication
Pour aller au cinéma, il te faut un billet ET l'accord de tes parents : s'il en manque un, tu restes. Pour ouvrir ton téléphone, ton code OU ton empreinte suffit. Et « NON il pleut », c'est vrai quand il ne pleut pas.

[plus simple]

ET : les deux. OU : un seul suffit. NON : le contraire.
:::
::::

## 3. Compléter et tester un programme

::: methode À partir d'un tableau de fonctionnement
1. Je repère la **variable testée** et ses **valeurs limites**.
2. Une ligne du tableau devient un **si … alors** ; les autres cas vont dans le **sinon**.
3. Je **teste** une valeur par ligne et la valeur limite ; je compare à ce qui est demandé.

*Exemple :* « En dessous de 10 %, la LED est rouge ; sinon, elle est verte. » → *si batterie* $< 10$ *alors LED rouge sinon LED verte*. Test : 4 % → rouge ✓ ; 60 % → verte ✓ ; 10 % → verte ✓ ($10 < 10$ est faux).
:::

::::colonnes
::: piege
- À la limite : $19 < 19$ est **faux**. Je teste toujours la valeur limite.
- Je recopie **exactement** le nom des variables : *temp* n'est pas *température*.
- *Répéter indéfiniment* ne s'arrête jamais ; *répéter 10 fois* s'arrête après le 10e tour.
:::

::: explication
Le gardien d'une salle de concert laisse entrer « les plus de 12 ans ». Une fille de 12 ans pile se présente : $12 > 12$ est faux, elle ne rentre pas. C'est pour ça qu'on teste toujours la limite : c'est là que le programme se trompe le plus souvent.

[plus simple]

Je teste la valeur limite. Je recopie les noms tels quels.
:::

[colonne]

::: retenir
- **Événement** : déclenche ; **variable** : nombre, mot, booléen
- **Si … alors … sinon** : choisir ; **répéter** : boucle
- **ET** : les deux ; **OU** : au moins un ; **NON** : contraire
- **Tester** chaque cas et la valeur limite
:::
::::
