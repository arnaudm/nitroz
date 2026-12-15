# Feuille 1

## Exercice 1

::: correction
ex1-a = 3
ex1-b = R1 ; R3 ; R6 {dans l'ordre}
ex1-c = 4
:::

- a) et b) A → R1 → R3 → R6 → B : 3 routeurs. Les autres chemins en traversent au moins 4.
- c) Sans R3, il faut passer par R2 : R1, R2, R4, R6 ou R1, R2, R5, R6.

## Exercice 2

::: correction
ex2-a = 52
ex2-b = non
ex2-c = pour qu'il ne tourne pas sans fin dans le réseau
:::

- a) $64 - 12 = 52$.
- b) **Non** : le TTL tombe à 0 au 5e routeur, qui détruit le paquet. TCP le redemandera.

## Exercice 3

::: correction
ex3-a = 203.0.113.40
ex3-b = mail.example.org
:::

On lit la ligne du nom pour trouver l'adresse, et la ligne de l'adresse pour trouver le nom : le DNS sait faire les deux.

::: erreurs-frequentes
- Compter les ordinateurs A et B parmi les routeurs.
- Croire qu'un paquet avec un petit TTL arrive quand même, en retard : il est détruit.
- Recopier une adresse IP ou un nom avec une faute : un seul caractère faux, et c'est une autre machine.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = Faux
ex1-b = Vrai
ex1-c = Faux
ex1-d = Vrai
:::

- a) **Faux** : chaque routeur ne connaît que ses voisins et ce qu'ils voient du réseau.
- c) **Faux** : le TTL compte les routeurs qu'il peut encore traverser.

## Exercice 2

::: correction
ex2-a = 4
ex2-b = oui
ex2-c = 4
ex2-d = non
:::

- a) Par exemple R1, R2, R4, R6 ou R1, R3, R5, R6 : il n'existe pas de chemin à 3 routeurs.
- b) et c) Par R1, R3, R5, R6 ou R1, R3, R7, R6.
- d) **Non** : sans R3 ni R4, R1 ne mène plus qu'à R2, et R2 ne mène plus nulle part.

## Exercice 3

::: correction
ex3-a = Licite
ex3-b = Illicite
ex3-c = Licite
ex3-d
  Attendu : chaque ordinateur qui reçoit des morceaux de la vidéo en **envoie aussi** aux autres ; le travail est **partagé** entre tous, au lieu de **saturer** un seul serveur.
  Accepté : « plus il y a de gens, plus il y a de sources » ; « on télécharge depuis plusieurs ordinateurs à la fois ».
  À revoir : « le pair-à-pair est plus rapide » sans dire pourquoi ; une réponse sur la légalité seulement.
:::

1. b) **Illicite** : le film est protégé par le droit d'auteur. a) et c) sont permis par la licence ou par l'éditeur.

2. Réponse modèle : *Avec un seul serveur, des milliers de personnes demandent la vidéo au même endroit : il sature. En pair-à-pair, chaque ordinateur qui a reçu des morceaux les envoie aux autres. Plus il y a de spectateurs, plus il y a de sources.*

::: erreurs-frequentes
- Croire qu'un routeur a la carte de tout Internet.
- Oublier qu'un routeur en panne peut couper toutes les routes, si c'était le seul passage.
- Penser que le pair-à-pair est illégal en soi : c'est ce qu'on partage qui compte.
:::
