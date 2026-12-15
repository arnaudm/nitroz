---
titre: Graphes et « petit monde »
duree: 20 min
---

## Exercice 1 : Vrai ou faux ?

Coche Vrai ou Faux. *Exemple :* « Dans un réseau d'amis, les personnes sont les sommets. » → Vrai

| Phrase | Vrai | Faux |
|---|---|---|
| a) Le diamètre est la plus petite excentricité du graphe. | [choix ex1-a] ○ | ○ |
| b) Un graphe peut avoir plusieurs sommets au centre. | [choix ex1-b] ○ | ○ |
| c) Selon l'expérience de Milgram, deux personnes sont reliées par une chaîne d'environ six liens. | [choix ex1-c] ○ | ○ |
| d) Ce que te montre un réseau social ne dépend pas de tes amis. | [choix ex1-d] ○ | ○ |

## Exercice 2 : Un autre groupe d'amis

[figure amis-f2 85mm]

Écris le nombre ou le prénom demandé. *Exemple :* la distance entre Paul et Lina → **2**

a) La distance entre Nora et Rose : [nombre ex2-a court]

b) L'excentricité de Tom : [nombre ex2-b court]

c) Le diamètre du graphe : [nombre ex2-c court]

d) Le rayon du graphe : [nombre ex2-d court]

e) Le centre du graphe : [texte ex2-e moyen]

## Exercice 3 : Un programme et une bulle

::::colonnes
```python
distances = [1, 1, 2, 3, 4, 4]
ecc = 0
for d in distances:
    if d > ecc:
        ecc = d
print(ecc)
```

[colonne]

La liste contient les distances de Nora aux six autres personnes. *Exemple :* après le 1er tour de boucle, `ecc` vaut **1**.

1\. Ce que vaut `ecc` après le 3e tour : [nombre ex3-a court]

2\. Ce qu'affiche le programme : [nombre ex3-b court]
::::

3\. Tom ne suit que des comptes qui aiment le même club de foot que lui. Explique pourquoi son fil d'actualité lui montre peu d'avis différents du sien.

[rédaction ex3-c 3 lignes]
