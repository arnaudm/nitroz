# Feuille 1

## Exercice 1

::: correction
ex1-a = D
ex1-b = C
ex1-c = E
ex1-d = A
:::

a) Événement : **D** (*quand le bouton rouge est appuyé*) · b) Variable : **C** (*mettre vitesse à 3*) · c) Condition : **E** (*si distance* $< 20$ *alors*) · d) Boucle : **A** (*répéter 5 fois*). La lettre B servait d'exemple.

## Exercice 2

::: correction
ex2-a = 4
ex2-b = 13
:::

a) points = **4** : 10, puis 8, puis 6, puis 4 (trois tours, 2 de moins à chaque tour).
b) n = **13** : 3, puis $3 \times 4 = 12$, puis $12 + 1 = 13$. On repart chaque fois de l'ancienne valeur de n.

## Exercice 3

::: correction
ex3-a = Vrai
ex3-b = Faux
ex3-c = Vrai
ex3-d = Faux
:::

a) **Vrai** : $25 > 20$ est vrai et la fenêtre est ouverte, les deux sont vrais.
b) **Faux** : $25 < 20$ est faux ; avec ET, un seul faux suffit à tout rendre faux.
c) **Vrai** : $25 > 30$ est faux, mais la fenêtre est ouverte ; avec OU, un seul vrai suffit.
d) **Faux** : la fenêtre est ouverte, donc « NON fenêtre ouverte » est faux.

## Exercice 4

::: correction
ex4-a = Pompe allumée
ex4-b = Pompe allumée
ex4-c = Pompe allumée
ex4-d = non
ex4-e = ET
:::

1. a) **Pompe allumée** : $20 < 30$ est vrai · b) **Pompe allumée** : $20 < 30$ est vrai, et avec OU cela suffit, même s'il pleut · c) **Pompe allumée** : $50 < 30$ est faux, mais « NON pluie » est vrai, et avec OU cela suffit.
2. **Non** : dans les cas b) et c), la pompe arrose alors qu'il pleut ou que la terre est humide. Seul le cas a) devait arroser.
3. **ET** : *si humidité* $< 30$ ET NON *pluie alors* : il faut les deux, terre sèche et pas de pluie.

::: erreurs-frequentes
- Lire *mettre n à n × 4* comme « n vaut 4 » : on prend l'ancienne valeur de n et on la multiplie par 4.
- Croire qu'avec **ET** une seule condition vraie suffit : il faut **les deux**. C'est **OU** qui se contente d'une seule.
- Oublier le **NON** : « NON pluie » est vrai quand il ne pleut **pas**.
- Cocher ce que le programme **devrait** faire au lieu de ce qu'il fait **vraiment** : on suit les lignes telles qu'elles sont écrites.
:::

::: pour-le-parent
L'exercice 4 est le cœur du programme de 4ème : tester un programme, voir qu'il ne fait pas ce qui est demandé, et le corriger. Si votre enfant bloque, faites-lui lire le test à voix haute avec les valeurs du cas, mot par mot.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = booléen
ex1-b = un événement
ex1-c = ne s'arrête jamais
ex1-d = faux
:::

1. **booléen** : deux valeurs seulement, vrai ou faux.
2. **un événement** : *quand le bouton est appuyé* déclenche la suite.
3. **ne s'arrête jamais** : c'est *répéter 10 fois* qui s'arrête après le 10e tour.
4. **faux** : avec ET, il faut les deux ; ici le bouton n'est pas appuyé.

## Exercice 2

::: correction
ex2-a = 4
ex2-b = 40
:::

a) **4** tours : vitesse vaut 3, puis 6, puis 9, puis 12 ; à 12, la boucle s'arrête.
b) niveau = **40** : $100 - 15 - 15 - 15 - 15 = 40$.

## Exercice 3

::: correction
ex3-a = distance < 30 | 30 > distance
ex3-b = 2
ex3-c = 4
ex3-d = avancer
ex3-e = 4
ex3-f = 2
ex3-g = distance {article}
:::

1. a) *distance* $< 30$ : on est déjà dans le « sinon » du premier test, donc la distance vaut 10 ou plus · b) **2** · c) **4** · d) **avancer**.
2. **4** : $30 < 10$ est faux, $30 < 30$ est faux aussi, on va dans le dernier « sinon ». C'est bien la ligne « 30 ou plus » du tableau.
3. **2** : $10 < 10$ est faux, $10 < 30$ est vrai. C'est la ligne « entre 10 et 30 ».
4. **distance** : elle vient du capteur à ultrasons. La sortie, c'est le mouvement du robot (*vitesse*, *avancer*, *tourner à droite*).

::: erreurs-frequentes
- Écrire *distance* $> 10$ en (a) : le robot roulerait à 2 même très loin d'un obstacle, et la valeur 4 ne servirait jamais.
- Changer le nom de la variable (*dist*, *d*) : le programme ne connaît que **distance**, le nom du document.
- Compter un tour de trop dans *répéter jusqu'à* : la boucle s'arrête dès que le test devient vrai.
- Oublier de tester la valeur limite (10, 30) : c'est là qu'un signe $<$ ou $>$ mal choisi se voit.
:::

::: pour-le-parent
L'exercice 3 a la forme de la question 4 du sujet de référence du brevet 2027 : compléter un programme par blocs à partir d'un tableau, en gardant les noms exacts des variables.
:::
