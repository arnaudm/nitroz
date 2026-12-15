---
titre: Routage, DNS et pair-à-pair
duree: 15 min
calculatrice: non
---

## Exercice 1 : Lire un réseau

[figure reseau-f1 85mm]

Les ordinateurs A et B échangent des paquets. Compte les routeurs traversés, celui d'arrivée compris. *Exemple :* de A à R2, par le moins de routeurs : R1, R2 → **2** routeurs.

a) Le plus petit nombre de routeurs traversés de A à B : [nombre ex1-a court]

b) Les routeurs de ce chemin, dans l'ordre, séparés par « ; » : [liste ex1-b moyen]

c) R3 tombe en panne. Le plus petit nombre de routeurs traversés de A à B devient : [nombre ex1-c court]

## Exercice 2 : Le TTL

Chaque routeur retire 1 au TTL ; à 0, le paquet est détruit. *Exemple :* un TTL de départ de 10, 3 routeurs traversés → TTL à l'arrivée : **7**.

a) Un paquet part avec un TTL de 64 et traverse 12 routeurs. TTL à l'arrivée : [nombre ex2-a court]

b) Un paquet part avec un TTL de 5 et doit traverser 8 routeurs. Arrive-t-il ? [choix ex2-b] ○ oui ○ non

c) On détruit un paquet dont le TTL arrive à 0 : [choix ex2-c]\
○ pour qu'il ne tourne pas sans fin dans le réseau\
○ pour libérer son adresse IP\
○ parce qu'il est devenu trop lourd

## Exercice 3 : Interroger le DNS

Voici une partie de l'annuaire d'un serveur DNS.

| Nom de domaine | Adresse IP |
|---|---|
| `www.example.org` | `192.0.2.10` |
| `mail.example.org` | `192.0.2.25` |
| `www.example.com` | `198.51.100.7` |
| `jeux.example.net` | `203.0.113.40` |

Recopie la réponse du serveur. *Exemple :* `www.example.com` → **198.51.100.7**

a) L'adresse IP de `jeux.example.net` : [texte ex3-a long]

b) Le nom de domaine de l'adresse `192.0.2.25` : [texte ex3-b long]
