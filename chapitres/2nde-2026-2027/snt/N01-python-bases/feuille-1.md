---
titre: Python : variables, conditions, boucles, fonctions
duree: 15 min
---

## Exercice 1 : Suivre une variable

Écris le nombre que le programme affiche. *Exemple :* `a = 2`, puis `a = a + 5`, puis `print(a)` → **7**

::::colonnes
```python
a = 4
b = a + 3
a = 10
print(b)
```

a) Affichage : [nombre ex1-a court]

[colonne]

```python
x = 5
x = x * 2
x = x - 1
print(x)
```

b) Affichage : [nombre ex1-b court]
::::

```python
pieces = 20
pieces = pieces - 8
pieces = pieces * 3
print(pieces)
```

c) Affichage : [nombre ex1-c court]

## Exercice 2 : Le prix d'une place de cinéma

Écris ce que le programme affiche pour chaque âge. *Exemple :* `age = 16` : $16 < 12$ est faux, $16 < 18$ est vrai → **7**

::::colonnes
```python
if age < 12:
    prix = 5
elif age < 18:
    prix = 7
else:
    prix = 9
print(prix)
```

[colonne]

| Âge | Affichage |
|---|---|
| a) `age = 8` | [nombre ex2-a] |
| b) `age = 12` | [nombre ex2-b] |
| c) `age = 18` | [nombre ex2-c] |
| d) `age = 30` | [nombre ex2-d] |
::::

## Exercice 3 : Boucles et fonctions

Écris ce que le programme affiche. Quand il affiche plusieurs nombres, sépare-les par « ; ». *Exemple :* `for i in range(2):` puis `print(i)` → **0 ; 1**

::::colonnes
```python
for i in range(4):
    print(i)
```

a) Affichage : [liste ex3-a moyen]

```python
total = 0
for i in range(5):
    total = total + 2
print(total)
```

b) Affichage : [nombre ex3-b court]

[colonne]

```python
def double(n):
    return 2 * n

print(double(7))
```

c) Affichage : [nombre ex3-c court]

```python
def carre(n):
    return n * n

print(carre(3) + 1)
```

d) Affichage : [nombre ex3-d court]
::::
