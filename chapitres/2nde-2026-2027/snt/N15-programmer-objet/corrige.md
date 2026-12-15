# Feuille 1

## Exercice 1

::: correction
ex1-a = 22,6
ex1-b = 2
:::

- a) $18 + 21 + 25 + 27 + 22 = 113$, puis $113 \div 5 = 22{,}6$ : la moyenne des mesures. Python écrit `22.6`.
- b) Seules 25 et 27 dépassent 24.

## Exercice 2

::: correction
ex2-a = 100
ex2-b = 60
ex2-c = 0
:::

- a) $30 > 26$ : premier bloc.
- b) $26 > 26$ est **faux**, $26 > 22$ est vrai.
- c) $15 > 18$ est faux aussi : c'est le bloc du `else`.

## Exercice 3

::: correction
ex3-a = A80 {casse}
ex3-b = arrête le moteur droit
ex3-c = A {casse}
ex3-d = 45
:::

- a) A pour le moteur gauche, 80 pour la vitesse.
- b) B, le moteur droit, à 0 % : il est arrêté.
- c) `commande[0]` est le premier caractère. d) `commande[1:]` vaut `"35"`, `int` en fait 35, puis $35 + 10 = 45$.

::: erreurs-frequentes
- Lire `t > 26` comme « 26 ou plus » : pour 26, le test est faux.
- Oublier qu'un `elif` n'est testé que si les conditions d'avant sont fausses.
- Croire que `commande[1]` donne tout ce qui suit la lettre : `commande[1:]`, avec les deux-points.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = 40
ex1-b = 12
:::

- a) `maxi` vaut 12, puis 40 ; 35 et 8 sont plus petits que 40.
- b) Le capteur n'est lu qu'une fois, avant la boucle : `l` vaut 12 à chaque tour.

## Exercice 2

::: correction
ex2-a = A50 {casse}
ex2-b = B0 {casse}
ex2-c = 85
ex2-d = c[1:] est un texte, on ne peut pas lui ajouter 10
:::

- a) et b) La fonction colle la lettre et le nombre changé en texte.
- c) `c[1:]` vaut `"75"`, `int` en fait 75, puis $75 + 10 = 85$.

## Exercice 3

::: correction
ex3-a
  Attendu : une boucle **sans fin** (`while True:`) ; dans la boucle, la **lecture** du capteur (`t = lire_temperature()`) ; un test **si** la température dépasse 30 (`if t > 30:`) qui appelle `ouvrir_fenetre()`, et **sinon** (`else:`) `fermer_fenetre()`.
  Accepté : `t >= 30` ; un autre nom de variable ; les deux-points ou le décalage des blocs oubliés, si la structure reste claire ; une pause entre deux mesures.
  À revoir : la lecture du capteur avant la boucle ; pas de boucle ; les fonctions ouvrir et fermer inversées ; pas de `else`.
ex3-b = une acquisition et une commande
:::

1. Réponse modèle :

```python
while True:
    t = lire_temperature()
    if t > 30:
        ouvrir_fenetre()
    else:
        fermer_fenetre()
```

2. Il lit le capteur (acquisition) et fait bouger la fenêtre (commande).

::: pour-le-parent
Les fonctions comme `lire_temperature()` changent d'une carte programmable à l'autre ; en classe, votre enfant utilise celles de la carte de son lycée. Ce qui compte ici, c'est la structure : mesurer dans une boucle, comparer, commander.
:::

::: erreurs-frequentes
- Lire le capteur une seule fois, avant la boucle : la mesure ne change plus.
- Ajouter un nombre à un texte sans `int()`.
- Écrire `if t > 30` sans `else` : la fenêtre ne se referme jamais.
:::
