---
titre: Calculer un itinéraire : un problème sur un graphe
duree: 20 min
calculatrice: non
---

Le trajet de Maëlys, de sa maison M au lycée L, et la durée de chaque route en minutes :

[figure route-f2 78mm]

## Exercice 1 : Le trajet le plus rapide

Écris la réponse ; pour un chemin, les sommets dans l'ordre, séparés par « ; ». *Exemple :* le chemin M, A, C dure $5 + 10 =$ **15** min.

a) Le trajet le plus rapide de M à L : [liste ex1-a long]

b) Sa durée : [nombre ex1-b court] min

c) Le chemin M, B, D, L dure : [nombre ex1-c court] min

d) Le trajet le plus rapide passe par plus de routes que M, B, D, L. Est-il pour autant plus long en temps ? [choix ex1-d] ○ oui ○ non

## Exercice 2 : La méthode de Dijkstra

On applique la méthode depuis M. *Exemple :* une fois M fixé, A est à **5** min et B à **8** min.

a) Une fois M, A et B fixés (B est alors à 7 min), la distance provisoire de C : [nombre ex2-a court] min

b) Et celle de D : [nombre ex2-b court] min

c) Le sommet que l'on fixe ensuite : [choix ex2-c] ○ C ○ D ○ L

d) Une fois ce sommet fixé, la nouvelle distance provisoire de D : [nombre ex2-d court] min

## Exercice 3 : Les choix du logiciel

Pour un voyage, un logiciel propose deux itinéraires. *Exemple :* 40 km en 35 min est plus rapide que 35 km en 45 min, même si c'est plus long.

| Itinéraire | Distance | Durée | Péage |
|---|---|---|---|
| Par l'autoroute | 182 km | 1 h 50 | oui |
| Par la nationale | 164 km | 2 h 25 | non |

1\. Le plus court : [choix ex3-a] ○ par l'autoroute ○ par la nationale

2\. Le plus rapide : [choix ex3-b] ○ par l'autoroute ○ par la nationale

3\. Retour au trajet de Maëlys : la route entre C et D est fermée. La durée du trajet le plus rapide de M à L devient : [nombre ex3-c court] min

4\. Le même jour, le logiciel ne propose pas le même trajet le plus rapide à 8 h et à 22 h. Explique pourquoi, avec le mot « poids ».

[rédaction ex3-d 3 lignes]
