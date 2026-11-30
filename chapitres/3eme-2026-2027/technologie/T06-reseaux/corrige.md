---
titre: Les réseaux : réseau local, Internet, adresse IP
---

# Feuille 1

## Exercice 1 : Quel élément du réseau ?
- a) **commutateur** : il relie les appareils d'un même réseau local.
- b) **routeur** : il relie deux réseaux différents, ici le réseau du collège et Internet.
- c) **serveur DNS** : il joue le rôle d'un annuaire.
- d) **terminal** : c'est un appareil au bout du réseau, qui envoie ou reçoit des données.

## Exercice 2 : Adresse IPv4 valide ?
- a) **Valide** : 4 nombres, tous entre 0 et 255.
- b) **Pas valide** : 300 dépasse 255.
- c) **Valide** : 4 nombres entre 0 et 255.
- d) **Pas valide** : il n'y a que 3 nombres.

## Exercice 3 : Le même réseau local ?
- a) **Même réseau** : les 3 premiers nombres sont les mêmes (192.168.1).
- b) **Autre réseau** : le 3e nombre change (2 au lieu de 1).
- c) Partie réseau : **192.168.1**, les trois premiers nombres.
- d) Partie appareil : **42**, le dernier nombre.

## Exercice 4 : L'imprimante du CDI
1. Exemple : *Le commutateur relie entre eux les terminaux du CDI (les ordinateurs, la tablette, l'imprimante) et le routeur. Il envoie chaque message au bon destinataire dans ce réseau local.*
   Attendu : il **relie les terminaux** d'un **même réseau local** ; il **transmet chaque message au bon appareil**.
2. **C** : son adresse commence par 192.168.2, alors que l'imprimante est dans le réseau 192.168.1.
3. Exemple : *La tablette C a l'adresse 192.168.2.23 : son troisième nombre (2) n'est pas celui du réseau du CDI (192.168.1). Elle n'est donc pas dans le même réseau local que l'imprimante, et ne peut pas lui parler directement. Il faut lui donner une adresse qui commence par 192.168.1, avec un dernier nombre libre, par exemple 192.168.1.23.*
   Attendu : le **3e nombre** de l'adresse de C est **différent** (2 au lieu de 1), donc **pas le même réseau** ; une **adresse proposée** de la forme **192.168.1.x**, avec x entre 2 et 254, et différent de 21, 22 et 30 (déjà pris ; 1 est le routeur).

::: piege Erreurs fréquentes à surveiller
- Accepter 300 dans une adresse : chaque nombre va de 0 à 255.
- Comparer le dernier nombre au lieu des trois premiers pour savoir si deux appareils sont dans le même réseau.
- Proposer pour la tablette une adresse déjà utilisée (192.168.1.21, .22, .30 ou .1) : deux appareils ne peuvent pas avoir la même adresse.
:::

# Feuille 2

## Exercice 1 : QCM
1. **Un réseau de réseaux** : des millions de réseaux reliés par des routeurs.
2. **Traduit un nom de domaine en adresse IP** : c'est le routeur qui relie deux réseaux.
3. **En paquets** : chaque paquet porte l'adresse de l'expéditeur et du destinataire.
4. **4 nombres**, de 0 à 255.

## Exercice 2 : Le trajet d'une page web
**B, D, C, A** : le navigateur demande d'abord l'adresse IP au serveur DNS (B), qui répond (D) ; il peut alors envoyer sa demande au serveur web (C), qui renvoie la page en paquets (A).

## Exercice 3 : Lire une table de routage
- a) **R2** : la ligne 10.0.0.x de la table indique R2.
- b) **R3** : la ligne 172.16.0.x indique R3.

## Exercice 4 : Télécharger une vidéo
1. 1,5 Go = $1{,}5 \times 1\,000$ = **1 500** Mo ; 1 octet = 8 bits, donc $1\,500 \times 8$ = **12 000** Mbit.
2. **60** s : $12\,000 \div 200 = 60$ s, soit une minute au mieux (le débit réel est souvent un peu plus faible).
3. Exemple : *L'ordinateur connaît seulement le nom www.example.com. Il demande d'abord au serveur DNS l'adresse IP qui correspond à ce nom, comme dans un annuaire. Ensuite, la demande puis la vidéo voyagent en paquets entre l'ordinateur et le serveur web. Chaque routeur (la box, puis ceux d'Internet) lit l'adresse IP de destination du paquet et l'envoie vers le bon réseau grâce à sa table de routage.*
   Attendu : le **DNS** traduit le **nom de domaine** en **adresse IP** ; les données voyagent en **paquets** ; les **routeurs** lisent l'**adresse IP de destination** et choisissent le chemin (**table de routage**) ; la box est un routeur.

::: piege Erreurs fréquentes à surveiller
- Diviser 1 500 Mo par 200 Mbit/s sans convertir en bits : on trouve 7,5 s, huit fois trop peu.
- Écrire que le serveur DNS envoie la vidéo : il donne seulement l'adresse IP du serveur web.
- Confondre routeur et commutateur : le routeur relie des réseaux différents.
:::

::: astuce Pour le parent
Le programme de technologie (BO n° 9 du 29 février 2024) cite le réseau local et Internet, le rôle du terminal, du commutateur, du routeur et du serveur, la structure d'une adresse IP, les tables de routage et le débit. Le serveur DNS n'y est pas écrit en toutes lettres, mais il fait partie de la circulation d'une information sur Internet. Les adresses utilisées sont des adresses privées (192.168…) ou réservées aux exemples (203.0.113.10, www.example.com).
:::
