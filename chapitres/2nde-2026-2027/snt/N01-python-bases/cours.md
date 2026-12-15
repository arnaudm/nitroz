---
titre: Python : variables, conditions, boucles, fonctions
---

## 1. Variables et affectation

::::colonnes
::: definition
Une **variable** est une case de la mémoire qui porte un nom. `x = 5` **affecte** la valeur 5 à `x` : `=` veut dire « prend la valeur ». Les instructions s'exécutent **l'une après l'autre** : c'est une **séquence**.
:::

::: explication
Une variable, c'est une boîte avec une étiquette. `score = 0` met 0 dans la boîte « score ». `score = score + 10` ouvre la boîte, lit 0, ajoute 10 et remet 10 dans la boîte. L'ancienne valeur est effacée.

[plus simple]

`x = …` : on range une valeur dans la boîte `x`, à la place de l'ancienne.
:::

[colonne]

::: exemple Suivre les valeurs
```python
x = 3
y = x + 4
x = x * 2
print(x, y)
```
`x` vaut 3, `y` vaut 7, puis `x` vaut 6. Affichage : `6 7`. Changer `x` ne change pas `y`.
:::
::::

## 2. L'instruction conditionnelle

::::colonnes
```python
if temperature > 30:
    print("canicule")
elif temperature > 20:
    print("chaud")
else:
    print("frais")
```

::: piege
- `=` affecte, `==` compare : `if x == 3:`, jamais `if x = 3:`.
- Oublier les `:` ou le décalage du bloc : Python refuse le programme.
:::

[colonne]

::: methode Lire un `if`
1. Je teste la première condition : si elle est vraie, je fais son bloc et **j'ignore la suite**.
2. Sinon, je passe au `elif` (« sinon si »), puis au `else` (« sinon »).
3. Le bloc d'une condition est **décalé** (indenté) sous la ligne qui finit par `:`.

Avec `temperature = 25` : $25 > 30$ est faux, $25 > 20$ est vrai, le programme affiche `chaud`.
:::

Les comparaisons : `==` (égal), `!=` (différent), `<`, `<=`, `>`, `>=`.
::::

## 3. Les boucles

::::colonnes
::: definition Boucle bornée : `for`
`for i in range(3):` répète son bloc **3 fois** : `i` vaut 0, 1, puis 2. `range(1, 4)` donne 1, 2, 3 : le dernier nombre n'est **jamais** atteint.
:::

[colonne]

::: definition Boucle non bornée : `while`
`while n < 10:` répète son bloc **tant que** la condition est vraie. On ne sait pas d'avance combien de tours il fera.
:::
::::

## 4. Les fonctions

::::colonnes
```python
def triple(n):
    return 3 * n
print(triple(5))
```

[colonne]

::: definition
`def` **définit** une fonction et ses paramètres ; `return` **renvoie** le résultat. `triple(5)` **appelle** la fonction avec `n = 5` : elle renvoie 15.
:::
::::

::: retenir
- `x = x + 1` : on calcule à droite avec l'ancienne valeur, puis on range le résultat dans `x`.
- `if` … `elif` … `else` : seul le premier bloc dont la condition est vraie s'exécute.
- `for i in range(n)` : n tours ; `while condition` : tant que la condition est vraie.
- `def nom(paramètres):` puis `return` : la fonction renvoie un résultat.
:::
