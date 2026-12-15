---
titre: Calculer un itinéraire : un problème sur un graphe
duree: 15 min
calculatrice: non
---

Les routes entre six villages, A à F, et leur longueur en km :

[figure route-f1 80mm]

## Exercice 1 : La longueur d'un chemin

Calcule la longueur du chemin. *Exemple :* A, C, B → $3 + 2 =$ **5** km

a) A, B, D, F : [nombre ex1-a court] km

b) A, C, E, F : [nombre ex1-b court] km

c) A, C, D, F : [nombre ex1-c court] km

## Exercice 2 : Le plus court chemin

Écris les villages dans l'ordre, séparés par « ; ». *Exemple :* le plus court chemin de A à B → **A ; C ; B** (5 km)

a) Le plus court chemin de A à F : [liste ex2-a long]

b) Sa longueur : [nombre ex2-b court] km

c) Des travaux ferment la route entre B et D. Le nouveau plus court chemin de A à F : [liste ex2-c long]

d) Sa longueur : [nombre ex2-d court] km

## Exercice 3 : Additionner en Python

::::colonnes
```python
trajet = [6, 5, 2, 7]
total = 0
for d in trajet:
    total = total + d
print(total)
```

[colonne]

Lis le programme : la liste donne les poids du chemin A, B, D, E, F. *Exemple :* avec `trajet = [3, 2]`, il afficherait **5**.

a) Ce qu'affiche le programme : [nombre ex3-a court]
::::

b) Pour compter le nombre de routes du chemin, la ligne qui remplace `total = total + d` : [choix ex3-b] ○ `total = total + 1` ○ `total = d` ○ `total = total + d + 1`

c) Ce qu'afficherait alors le programme : [nombre ex3-c court]
