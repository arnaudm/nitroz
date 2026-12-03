# Feuille 1

## Exercice 1

::: correction
ex1-a = commutateur | switch {article, presque}
ex1-b = routeur | box {article, presque}
ex1-c = serveur DNS | DNS {article, presque}
ex1-d = terminal {article, presque}
:::

- a) **commutateur** : il relie les appareils d'un même réseau local.
- b) **routeur** : il relie deux réseaux différents, ici le réseau du collège et Internet.
- c) **serveur DNS** : il joue le rôle d'un annuaire.
- d) **terminal** : c'est un appareil au bout du réseau, qui envoie ou reçoit des données.

## Exercice 2

::: correction
ex2-a = Valide
ex2-b = Pas valide
ex2-c = Valide
ex2-d = Pas valide
:::

- a) **Valide** : 4 nombres, tous entre 0 et 255.
- b) **Pas valide** : 300 dépasse 255.
- c) **Valide** : 4 nombres entre 0 et 255.
- d) **Pas valide** : il n'y a que 3 nombres.

## Exercice 3

::: correction
ex3-a = même réseau
ex3-b = autre réseau
ex3-c = 192.168.1 | 192.168.1.0 | 192.168.1.x
ex3-d = 42
:::

- a) **Même réseau** : les 3 premiers nombres sont les mêmes (192.168.1).
- b) **Autre réseau** : le 3e nombre change (2 au lieu de 1).
- c) Partie réseau : **192.168.1**, les trois premiers nombres (on écrit aussi 192.168.1.0 pour désigner le réseau).
- d) Partie appareil : **42**, le dernier nombre.

## Exercice 4

::: correction
ex4-a
  Attendu : il **relie les terminaux** d'un **même réseau local** et **transmet chaque message au bon appareil**.
  Accepté : « il relie les ordinateurs, la tablette et l'imprimante » ; sans le rôle de tri des messages, si la liaison du réseau local est là.
  À revoir : « il relie le réseau à Internet » (c'est le routeur) ; « il donne les adresses IP ».
ex4-b = C
ex4-c
  Attendu : le **3e nombre** de l'adresse de C est **différent** (2 au lieu de 1), donc **pas le même réseau** ; une **adresse proposée** de la forme **192.168.1.x**, avec x entre 2 et 254, et différent de 21, 22 et 30.
  Accepté : « la partie réseau n'est pas la même » pour le 3e nombre différent.
  À revoir : une adresse déjà prise (192.168.1.1, .21, .22, .30) ; une adresse dans un autre réseau ; un nombre supérieur à 255.
:::

1. Réponse modèle : *Le commutateur relie entre eux les terminaux du CDI (les ordinateurs, la tablette, l'imprimante) et le routeur. Il envoie chaque message au bon destinataire dans ce réseau local.*
2. **C** : son adresse commence par 192.168.2, alors que l'imprimante est dans le réseau 192.168.1.
3. Réponse modèle : *La tablette C a l'adresse 192.168.2.23 : son troisième nombre (2) n'est pas celui du réseau du CDI (192.168.1). Elle n'est donc pas dans le même réseau local que l'imprimante, et ne peut pas lui parler directement. Il faut lui donner une adresse qui commence par 192.168.1, avec un dernier nombre libre, par exemple 192.168.1.23.*

::: erreurs-frequentes
- Accepter 300 dans une adresse : chaque nombre va de 0 à 255.
- Comparer le dernier nombre au lieu des trois premiers pour savoir si deux appareils sont dans le même réseau.
- Proposer pour la tablette une adresse déjà utilisée (192.168.1.21, .22, .30 ou .1) : deux appareils ne peuvent pas avoir la même adresse.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = un réseau de réseaux
ex1-b = traduit un nom de domaine en adresse IP
ex1-c = en paquets
ex1-d = 4 nombres
:::

1. **Un réseau de réseaux** : des millions de réseaux reliés par des routeurs.
2. **Traduit un nom de domaine en adresse IP** : c'est le routeur qui relie deux réseaux.
3. **En paquets** : chaque paquet porte l'adresse de l'expéditeur et du destinataire.
4. **4 nombres**, de 0 à 255.

## Exercice 2

::: correction
ex2-a = B
ex2-b = D
ex2-c = C
ex2-d = A
:::

**B, D, C, A** : le navigateur demande d'abord l'adresse IP au serveur DNS (B), qui répond (D) ; il peut alors envoyer sa demande au serveur web (C), qui renvoie la page en paquets (A).

## Exercice 3

::: correction
ex3-a = R2
ex3-b = R3
:::

- a) **R2** : la ligne 10.0.0.x de la table indique R2.
- b) **R3** : la ligne 172.16.0.x indique R3.

## Exercice 4

::: correction
ex4-a = 1 500 {unité Mo}
ex4-b = 12 000 {unité Mbit}
ex4-c = 60 {unité s}
ex4-d
  Attendu : le **DNS** traduit le **nom de domaine** en **adresse IP** ; les **routeurs** lisent l'**adresse IP de destination** des paquets et choisissent le chemin vers le serveur.
  Accepté : la table de routage ; la box citée comme routeur ; les paquets ; « comme un annuaire » pour le DNS.
  À revoir : « le DNS envoie la vidéo » ; routeur et commutateur confondus ; un seul des deux rôles.
:::

1. 1,5 Go = $1{,}5 \times 1\,000$ = **1 500** Mo ; 1 octet = 8 bits, donc $1\,500 \times 8$ = **12 000** Mbit.
2. **60** s : $12\,000 \div 200 = 60$ s, soit une minute au mieux (le débit réel est souvent un peu plus faible).
3. Réponse modèle : *L'ordinateur connaît seulement le nom www.example.com. Il demande d'abord au serveur DNS l'adresse IP qui correspond à ce nom, comme dans un annuaire. Ensuite, la demande puis la vidéo voyagent en paquets entre l'ordinateur et le serveur web. Chaque routeur (la box, puis ceux d'Internet) lit l'adresse IP de destination du paquet et l'envoie vers le bon réseau grâce à sa table de routage.*

::: erreurs-frequentes
- Diviser 1 500 Mo par 200 Mbit/s sans convertir en bits : on trouve 7,5 s, huit fois trop peu.
- Écrire que le serveur DNS envoie la vidéo : il donne seulement l'adresse IP du serveur web.
- Confondre routeur et commutateur : le routeur relie des réseaux différents.
:::

::: pour-le-parent
Le programme de technologie (BO n° 9 du 29 février 2024) cite le réseau local et Internet, le rôle du terminal, du commutateur, du routeur et du serveur, la structure d'une adresse IP, les tables de routage et le débit. Le serveur DNS n'y est pas écrit en toutes lettres, mais il fait partie de la circulation d'une information sur Internet. Les adresses utilisées sont des adresses privées (192.168…) ou réservées aux exemples (203.0.113.10, www.example.com).
:::
