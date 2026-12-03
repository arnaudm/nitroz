---
titre: Programmer : variables, conditions, boucles
---

::::colonnes
[figure veilleuse]

[colonne]

::: exemple La veilleuse du couloir
Au démarrage, le programme **répète sans arrêt** :
1. ranger la lumière mesurée dans la variable *lumière* ;
2. ranger « quelqu'un est là » (vrai ou faux) dans *présence* ;
3. **si** il fait sombre **ET** quelqu'un passe, allumer la LED ;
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
| **Variable** | Garder une valeur : **nombre**, **mot** ou **booléen** (vrai ou faux) | *mettre score à 0* |
| **Condition** | Choisir selon un test | *si … alors … sinon …* |
| **Boucle** | Répéter des instructions | *répéter 4 fois*, *répéter indéfiniment*, *répéter jusqu'à …* |
| **Entrée**, **sortie** | Lire un capteur, un bouton ; agir sur une LED, un moteur | *valeur du capteur* ; *allumer la LED* |

## 2. Les opérateurs

::::colonnes
::: definition Calculer, comparer
- calculer : $+$, $-$, $\times$, $\div$
- comparer : $<$, $>$, $=$ ; le résultat est **vrai** ou **faux**

*mettre score à score + 2* : on prend l'**ancienne** valeur, on ajoute 2, on range le résultat dans *score*.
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
3. Je **teste** : une valeur par ligne du tableau, plus la valeur limite. Je compare ce que fait le programme à ce qui est demandé.

*Exemple :* « En dessous de 10 %, la LED est rouge ; sinon, elle est verte. » → *si batterie* $< 10$ *alors LED rouge sinon LED verte*. Test : 4 % → rouge ✓ ; 60 % → verte ✓ ; 10 % → verte ✓ ($10 < 10$ est faux).
:::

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

::: retenir
- **Événement** → instructions ; **variable** : nombre, mot ou booléen
- **Si … alors … sinon** pour choisir ; **répéter** pour recommencer
- **ET** : les deux ; **OU** : au moins un ; **NON** : le contraire
- Compléter, puis **tester** chaque cas du tableau et la valeur limite
:::
