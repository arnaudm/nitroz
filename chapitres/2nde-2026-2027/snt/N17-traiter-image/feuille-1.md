---
titre: Traiter une image par programme ; les algorithmes de l'appareil photo
duree: 15 min
calculatrice: oui
---

## Exercice 1 : Négatif et niveaux de gris

Calcule. Pour un pixel, écris ses trois composantes dans l'ordre R, V, B, séparées par « ; ». *Exemple :* le négatif de (255, 100, 0) → **0 ; 155 ; 255**

a) Le négatif de (180, 90, 30) : [liste ex1-a long]

b) Le négatif de (0, 0, 0) : [liste ex1-b long]

c) Le niveau de gris de (180, 90, 30), c'est-à-dire la moyenne de ses composantes : [nombre ex1-c court]

d) Le niveau de gris de (90, 120, 30) : [nombre ex1-d court]

## Exercice 2 : Éclaircir en Python

::::colonnes
```python
def eclaircir(c):
    return min(255, c + 60)

print(eclaircir(100))
print(eclaircir(230))
```

[colonne]

Lis le programme. *Exemple :* `eclaircir(150)` renvoie **210**.

a) Première ligne affichée : [nombre ex2-a court]

b) Deuxième ligne affichée : [nombre ex2-b court]
::::

c) Dans ce programme, `min(255, …)` sert à : [choix ex2-c] ○ ne jamais dépasser 255 ○ arrondir le résultat ○ assombrir l'image

## Exercice 3 : Le bon algorithme

Coche l'algorithme de l'appareil qui règle le problème. *Exemple :* la photo est trop lourde pour être envoyée → la compression JPEG

| Situation | Stabilisation | HDR | Panorama | Mise au point |
|---|---|---|---|---|
| a) Ta main tremble au moment de la photo. | [choix ex3-a] ○ | ○ | ○ | ○ |
| b) Le paysage est trop large pour une seule photo. | [choix ex3-b] ○ | ○ | ○ | ○ |
| c) Une fenêtre très lumineuse et une pièce sombre sont sur la même photo. | [choix ex3-c] ○ | ○ | ○ | ○ |
| d) Le visage de ton ami est flou, le fond est net. | [choix ex3-d] ○ | ○ | ○ | ○ |
