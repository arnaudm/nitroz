---
titre: Traiter des données : rechercher, filtrer, trier, croiser
duree: 15 min
calculatrice: non
---

Les sorties du club de randonnée :

| Sortie | Distance (km) | Dénivelé (m) | Mois |
|---|---|---|---|
| Lac Vert | 12 | 450 | mai |
| Pic Blanc | 18 | 1 200 | juin |
| Bois Joli | 6 | 150 | avril |
| Col Bleu | 15 | 800 | juin |
| Vallon | 9 | 300 | mai |

## Exercice 1 : Rechercher et filtrer

Écris la réponse ; s'il y a plusieurs sorties, sépare-les par « ; ». *Exemple :* le dénivelé de Lac Vert → **450**

a) La distance du Col Bleu : [nombre ex1-a court] km

b) Les sorties de juin : [liste ex1-b long]

c) Les sorties de plus de 10 km : [liste ex1-c long]

## Exercice 2 : Trier et calculer

Écris la réponse. *Exemple :* triées par distance croissante, la première sortie est **Bois Joli**.

a) Triées par dénivelé décroissant, la première sortie : [texte ex2-a moyen]

b) Triées par distance croissante, la troisième sortie : [texte ex2-b moyen]

c) La distance totale des cinq sorties : [nombre ex2-c court] km

d) La distance moyenne d'une sortie : [nombre ex2-d court] km

## Exercice 3 : Filtrer en Python

```python
distances = [12, 18, 6, 15, 9]
nb = 0
for d in distances:
    if d > 10:
        nb = nb + 1
print(nb)
```

Lis le programme. *Exemple :* avec la liste `[20, 5]`, il afficherait **1**.

a) Ce qu'affiche le programme : [nombre ex3-a court]

b) Pour afficher le total des distances de plus de 10 km, la ligne qui remplace `nb = nb + 1` : [choix ex3-b] ○ `nb = nb + d` &emsp; ○ `nb = d` &emsp; ○ `nb = nb + 10`

c) Ce qu'afficherait alors le programme : [nombre ex3-c court]
