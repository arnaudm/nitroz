---
titre: Python : variables, conditions, boucles, fonctions
duree: 20 min
---

## Exercice 1 : Que va-t-il afficher ?

Écris le nombre que le programme affiche. *Exemple :* `n = 1`, puis `while n < 5:` et `n = n + 2` dans la boucle, puis `print(n)` : n vaut 1, 3, puis 5 → **5**

::::colonnes
```python
n = 1
while n < 20:
    n = n * 2
print(n)
```

a) Affichage : [nombre ex1-a court]

```python
s = 0
for i in range(1, 5):
    s = s + i
print(s)
```

b) Affichage : [nombre ex1-b court]

[colonne]

```python
def tarif(age):
    if age < 26:
        return 4
    else:
        return 8

print(tarif(25) + tarif(30))
```

c) Affichage : [nombre ex1-c court]
::::

## Exercice 2 : La ligne qui manque

Choisis la ligne qui manque, ou écris le test qui manque. *Exemple :* pour afficher 10, il manque `x = x * 2` après `x = 5`.

::::colonnes
Ce programme doit afficher la somme $1 + 2 + \dots + 10$.

```python
somme = 0
for i in range(1, 11):
    # ligne manquante
print(somme)
```

a) La ligne manquante : [choix ex2-a]\
○ `somme = i`\
○ `somme = somme + i`\
○ `i = somme + i`

[colonne]

Ce programme doit afficher 3, puis 2, puis 1.

```python
n = 3
while n > 0:
    print(n)
    # ligne manquante
```

b) La ligne manquante : [choix ex2-b]\
○ `n = n + 1`\
○ `n = n - 1`\
○ `n = 0`
::::

c) Ce programme doit afficher `majeur` à partir de 18 ans : `if ... :`, puis `print("majeur")` dans le bloc. Écris le test qui remplace les points, avec la variable `age`.

Le test : [texte ex2-c moyen]

## Exercice 3 : Écrire une fonction

Écris une fonction `aire` qui prend la longueur et la largeur d'un rectangle et **renvoie** son aire.

::::colonnes
*Exemple :* la fonction `perimetre` d'un carré.

```python
def perimetre(cote):
    return 4 * cote
```

2\. Ce que renvoie `aire(6, 4)` : [nombre ex3-b court]

[colonne]

1\. Ta fonction `aire`, en deux lignes :

[rédaction ex3-a 3 lignes]
::::
