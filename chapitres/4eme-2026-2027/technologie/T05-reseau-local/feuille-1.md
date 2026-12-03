---
titre: Les réseaux : réseau local et adresse IP
duree: 15 min
---

## Exercice 1 : Reconnaître les éléments du réseau

Coche l'élément qui correspond. *Exemple :* une imprimante qui reçoit des documents → **Terminal**

| Ce qu'il est, ce qu'il fait | Terminal | Commutateur | Routeur | Serveur |
|---|---|---|---|---|
| a) Il relie les ordinateurs d'une même salle entre eux. | [choix ex1-a] ○ | ○ | ○ | ○ |
| b) Il relie le réseau de la maison à Internet. | [choix ex1-b] ○ | ○ | ○ | ○ |
| c) Il garde les fichiers de la classe et les donne aux autres. | [choix ex1-c] ○ | ○ | ○ | ○ |
| d) Une tablette qui affiche une vidéo. | [choix ex1-d] ○ | ○ | ○ | ○ |

## Exercice 2 : Lire une adresse IP

Le masque est 255.255.255.0. Écris la partie réseau, puis le numéro du terminal.

*Exemple :* 10.0.5.8 → partie réseau **10.0.5**, numéro **8**

| Adresse | Partie réseau | Numéro du terminal |
|---|---|---|
| a) 192.168.1.25 | [texte ex2-a] | [nombre ex2-b] |
| b) 192.168.0.140 | [texte ex2-c] | [nombre ex2-d] |
| c) 172.16.3.7 | [texte ex2-e] | [nombre ex2-f] |

## Exercice 3 : Choisir une adresse fixe

Salle 12, masque 255.255.255.0 : routeur **192.168.1.1**, ordinateurs **192.168.1.10** à **192.168.1.12**, imprimante **192.168.1.20**. On ajoute une caméra.

Coche si l'adresse convient à la caméra. *Exemple :* 192.168.1.40 → **Convient** (même réseau, numéro libre)

::: indice
Vérifie trois choses : les trois premiers nombres, un dernier nombre entre 1 et 254, une adresse que personne n'a encore.
:::

| Adresse proposée | Convient | Ne convient pas |
|---|---|---|
| a) 192.168.1.11 | [choix ex3-a] ○ | ○ |
| b) 192.168.1.50 | [choix ex3-b] ○ | ○ |
| c) 192.168.2.50 | [choix ex3-c] ○ | ○ |
| d) 192.168.1.256 | [choix ex3-d] ○ | ○ |

## Exercice 4 : La station météo du collège 🎓

**Document 1.** Toutes les 10 minutes, le serveur de la salle de technologie va chercher les mesures de la nouvelle station météo. Les numéros **100 à 120** sont réservés aux objets connectés ; la station, premier objet connecté, reçoit le premier.

**Document 2.** Le réseau de la salle de technologie (masque 255.255.255.0).

[figure station-meteo 100mm]

1\. L'élément qui relie ce réseau à Internet : [choix ex4-a] ○ le commutateur ○ le routeur ○ le serveur

2\. Complète les réglages de la station météo.

| Réglage | Valeur à écrire |
|---|---|
| Adresse IP | [texte ex4-b] |
| Masque | [texte ex4-c] |
| Passerelle (adresse du routeur) | [texte ex4-d] |

3\. **Explique** pourquoi la station a besoin d'une adresse fixe, et pas d'une adresse donnée automatiquement.

[rédaction ex4-e 2 lignes]

4\. **Propose** un test pour vérifier que le serveur communique avec la station.

[rédaction ex4-f 2 lignes]
