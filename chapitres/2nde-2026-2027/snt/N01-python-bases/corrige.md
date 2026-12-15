# Feuille 1

## Exercice 1

::: correction
ex1-a = 7
ex1-b = 9
ex1-c = 36
:::

- a) **7** : `b` reçoit $4 + 3$ au moment où la ligne s'exécute. Changer `a` ensuite ne change pas `b`.
- b) $5 \times 2 = 10$, puis $10 - 1 = 9$.
- c) $20 - 8 = 12$, puis $12 \times 3 = 36$.

## Exercice 2

::: correction
ex2-a = 5
ex2-b = 7
ex2-c = 9
ex2-d = 9
:::

- a) $8 < 12$ est vrai : on s'arrête au premier bloc.
- b) $12 < 12$ est **faux** (12 n'est pas strictement plus petit que 12), puis $12 < 18$ est vrai.
- c) $18 < 12$ et $18 < 18$ sont faux : c'est le bloc du `else`.

## Exercice 3

::: correction
ex3-a = 0 ; 1 ; 2 ; 3 {dans l'ordre}
ex3-b = 10
ex3-c = 14
ex3-d = 10
:::

- a) `range(4)` donne 0, 1, 2, 3 : quatre tours, et 4 n'est pas atteint.
- b) Cinq tours, et 2 de plus à chaque tour : $0 + 2 \times 5 = 10$.
- d) `carre(3)` renvoie $3 \times 3 = 9$, puis $9 + 1 = 10$.

::: erreurs-frequentes
- Croire qu'une variable se met à jour toute seule : `b = a + 3` est calculé une fois, avec la valeur de `a` à ce moment-là.
- Lire `age < 12` comme « 12 ou moins » : pour 12, le test est faux.
- Faire commencer `range(4)` à 1 ou le faire finir à 4.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = 32
ex1-b = 10
ex1-c = 12
:::

- a) `n` vaut 1, 2, 4, 8, 16, puis 32 : $32 < 20$ est faux, la boucle s'arrête.
- b) `range(1, 5)` donne 1, 2, 3, 4 : $1 + 2 + 3 + 4 = 10$.
- c) `tarif(25)` renvoie 4 car $25 < 26$, `tarif(30)` renvoie 8 : $4 + 8 = 12$.

## Exercice 2

::: correction
ex2-a = somme = somme + i
ex2-b = n = n - 1
ex2-c = age >= 18 | age > 17 | 18 <= age | 17 < age {casse}
:::

- a) À chaque tour, on ajoute `i` à ce que contient déjà `somme`. Avec `somme = i`, on garderait seulement le dernier nombre, 10.
- b) Il faut diminuer `n` à chaque tour : sinon, `n` reste à 3 et la boucle ne s'arrête jamais.
- c) `age >= 18` : 18 compris. `age > 18` oublierait les élèves qui ont tout juste 18 ans.

## Exercice 3

::: correction
ex3-a
  Attendu : une première ligne `def aire(…, …):` avec **deux paramètres** et les deux-points ; une deuxième ligne, décalée, qui **renvoie** avec `return` le **produit** des deux paramètres.
  Accepté : d'autres noms de paramètres (`a`, `b`, `L`, `l`) ; `return(longueur * largeur)` ; une variable intermédiaire avant le `return`.
  À revoir : `print` à la place de `return` ; un seul paramètre ; une somme au lieu d'un produit ; une fonction qui ne s'appelle pas `aire`.
ex3-b = 24
:::

1. Réponse modèle :

```python
def aire(longueur, largeur):
    return longueur * largeur
```

2. $6 \times 4 = 24$.

::: pour-le-parent
Votre enfant n'exécute pas les programmes ici : il les lit, comme on suit une recette. S'il bloque, demandez-lui de noter sur un brouillon la valeur de chaque variable après chaque ligne.
:::

::: erreurs-frequentes
- Arrêter une boucle `while` un tour trop tôt : on refait le test après chaque tour, et on s'arrête dès qu'il est faux.
- Oublier de modifier la variable testée dans un `while` : la boucle tourne sans fin.
- Écrire `print` au lieu de `return` dans une fonction : `print` affiche, mais la fonction ne renvoie rien qu'on puisse réutiliser.
:::
