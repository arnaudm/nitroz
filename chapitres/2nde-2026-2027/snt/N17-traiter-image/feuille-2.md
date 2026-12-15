---
titre: Traiter une image par programme ; les algorithmes de l'appareil photo
duree: 20 min
calculatrice: non
---

## Exercice 1 : Des fonctions sur les pixels

::::colonnes
```python
def gris(r, v, b):
    return (r + v + b) // 3

print(gris(100, 50, 30))
print(gris(10, 20, 31))
```

[colonne]

Lis le programme. *Exemple :* `gris(20, 20, 20)` renvoie **20**.

a) Première ligne affichée : [nombre ex1-a court]

b) Deuxième ligne affichée : [nombre ex1-b court]
::::

c) La fonction `negatif` doit renvoyer le négatif du pixel. Sa ligne `return` : [choix ex1-c]\
○ `return 255 - r, 255 - v, 255 - b`\
○ `return -r, -v, -b`\
○ `return r - 255, v - 255, b - 255`

## Exercice 2 : Trouver les contours

::::colonnes
```python
ligne = [200, 190, 60, 50, 55]
seuil = 50
for i in range(4):
    if abs(ligne[i + 1] - ligne[i]) > seuil:
        print(i + 1)
```

[colonne]

La liste donne la luminosité de cinq pixels voisins, numérotés de 0 à 4. Le programme affiche le numéro des pixels qui marquent un contour. *Exemple :* `abs(40 - 100)` vaut **60**.

a) `abs(60 - 190)` vaut : [nombre ex2-a court]

b) Ce qu'affiche le programme : [nombre ex2-b court]
::::

c) Avec `seuil = 8`, ce qu'il afficherait, séparé par « ; » : [liste ex2-c moyen]

## Exercice 3 : Comment naît la photo

Écris les lettres des étapes dans l'ordre, séparées par « ; ». *Exemple :* pour un gâteau, « A. cuire · B. mélanger » → **B ; A**

**A.** la compression en JPEG · **B.** la mesure de la lumière par les photosites · **C.** le calcul des couleurs de chaque pixel, de la balance des blancs et de la netteté · **D.** le calcul de l'exposition et la mise au point

1\. Les étapes, de la première à la dernière : [liste ex3-a moyen]

2\. Un téléphone a un capteur minuscule, et pourtant il fait de bonnes photos de nuit. Explique comment ses algorithmes y arrivent.

[rédaction ex3-b 3 lignes]
