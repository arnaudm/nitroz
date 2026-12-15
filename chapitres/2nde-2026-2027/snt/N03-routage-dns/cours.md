---
titre: Routage, DNS et pair-à-pair
---

## 1. Le routage

::::colonnes
::: definition
Un **routeur** reçoit un paquet et l'envoie à l'un de ses **voisins**, plus proche de la destination. Aucun routeur ne connaît la carte complète d'Internet : chacun échange avec ses voisins et s'ajuste quand un routeur **tombe en panne** ou s'ajoute.
:::

::: explication
C'est comme demander ton chemin dans une ville inconnue. Personne n'a le plan complet, mais chaque passant sait t'envoyer vers la bonne rue suivante. Si une rue est barrée, il t'indique un détour.

[plus simple]

Chaque routeur passe le paquet à un voisin, un peu plus près du but.
:::

[colonne]

[figure reseau-cours 70mm]

::: exemple
De A à B, le paquet traverse au moins 3 routeurs : R1, R2, R4 ou R1, R3, R4. Si R2 tombe en panne, il passe par R3.
:::
::::

## 2. La durée de vie d'un paquet

::: definition Le TTL
Chaque paquet porte un compteur, le **TTL** (*Time To Live*) : le nombre de routeurs qu'il peut encore traverser. Chaque routeur retire 1 ; à **0**, le paquet est **détruit**. Un paquet perdu ne tourne donc pas sans fin dans le réseau, et TCP le redemande.
:::

## 3. Le DNS

::::colonnes
::: definition
Un **nom de domaine** comme `www.example.org` se retient mieux qu'une adresse IP. Le **DNS** (*Domain Name System*) traduit le nom en adresse IP, et inversement. Ce travail est réparti entre de nombreux **serveurs DNS**.
:::

[colonne]

::: methode Ce qui se passe quand tu tapes une adresse
1. Le navigateur demande au serveur DNS l'adresse IP du nom.
2. Le serveur DNS répond : `www.example.org` → `192.0.2.10`.
3. Le navigateur envoie ses paquets à `192.0.2.10`.
:::
::::

## 4. Le pair-à-pair

::::colonnes
::: definition
Dans un réseau **pair-à-pair**, chaque ordinateur est à la fois **émetteur et récepteur** : il reçoit des morceaux d'un fichier et en envoie aux autres. Plus il y a d'ordinateurs, plus il y a de sources : aucun serveur central n'est saturé.
:::

[colonne]

::: piege
- Le TTL compte des **routeurs**, pas des secondes.
- Partager un logiciel libre en pair-à-pair est **légal** ; un film **sans l'autorisation** de ses auteurs, **illégal**.
:::
::::

::: retenir
- Les routeurs se passent les paquets de voisin en voisin et contournent les pannes.
- Le TTL limite le nombre de routeurs traversés : à 0, le paquet est détruit.
- Le DNS traduit un nom de domaine en adresse IP.
- En pair-à-pair, chaque ordinateur reçoit et envoie ; c'est ce qu'on partage qui est légal ou non.
:::
