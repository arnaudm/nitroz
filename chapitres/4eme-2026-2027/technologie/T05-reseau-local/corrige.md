# Feuille 1

## Exercice 1

::: correction
ex1-a = Commutateur
ex1-b = Routeur
ex1-c = Serveur
ex1-d = Terminal
:::

- a) **Commutateur** : il relie les terminaux d'un même réseau local.
- b) **Routeur** : il relie le réseau de la maison à un autre réseau, Internet. À la maison, c'est la box.
- c) **Serveur** : il rend un service aux autres ordinateurs.
- d) **Terminal** : la tablette reçoit des données, elle est au bout du réseau.

## Exercice 2

::: correction
ex2-a = 192.168.1
ex2-b = 25
ex2-c = 192.168.0
ex2-d = 140
ex2-e = 172.16.3
ex2-f = 7
:::

Avec le masque 255.255.255.0, les trois premiers nombres forment la partie réseau, le dernier est le numéro du terminal.

- a) **192.168.1** et **25**.
- b) **192.168.0** et **140**.
- c) **172.16.3** et **7** : la règle est la même, quels que soient les nombres.

## Exercice 3

::: correction
ex3-a = Ne convient pas
ex3-b = Convient
ex3-c = Ne convient pas
ex3-d = Ne convient pas
:::

- a) **Ne convient pas** : 192.168.1.11 est déjà l'adresse d'un ordinateur.
- b) **Convient** : même partie réseau (192.168.1), et le numéro 50 est libre.
- c) **Ne convient pas** : la partie réseau est 192.168.2, ce n'est pas le réseau de la salle.
- d) **Ne convient pas** : 256 dépasse 255.

## Exercice 4

::: correction
ex4-a = le routeur
ex4-b = 192.168.10.100
ex4-c = 255.255.255.0
ex4-d = 192.168.10.254
ex4-e
  Attendu : le serveur doit **toujours retrouver la station à la même adresse** ; une adresse donnée **automatiquement peut changer**, et le serveur ne la trouverait plus.
  Accepté : « le serveur va chercher les mesures toutes les 10 minutes, il doit savoir où elle est » ; « une adresse automatique change parfois ».
  À revoir : « pour aller sur Internet » ; « parce qu'elle est dehors » ; « pour qu'elle soit plus rapide ».
ex4-f
  Attendu : un **test de communication** (**ping**) envoyé depuis le **serveur** (ou un ordinateur du réseau) vers l'**adresse de la station** ; si la station **répond**, ils communiquent.
  Accepté : « afficher les mesures de la station sur le serveur » ; un ping depuis un des ordinateurs de la salle ; l'adresse écrite en entier (192.168.10.100).
  À revoir : « regarder si la station est allumée » seul, sans test de communication ; un test vers Internet seulement.
:::

1. **Le routeur** : il relie le réseau de la salle à un autre réseau, Internet. Le commutateur relie les terminaux de la salle entre eux.
2. Adresse **192.168.10.100** : la partie réseau est celle des autres terminaux (192.168.10), le numéro est le premier réservé (100). Masque **255.255.255.0**. Passerelle **192.168.10.254**, l'adresse du routeur.
3. Réponse modèle : *Le serveur va chercher les mesures de la station toutes les 10 minutes : il doit toujours la trouver à la même adresse. Une adresse donnée automatiquement peut changer, et le serveur ne la retrouverait plus.*
4. Réponse modèle : *Depuis le serveur, j'envoie un ping à 192.168.10.100. Si la station répond, le serveur et la station communiquent.*

::: erreurs-frequentes
- Lire le dernier nombre comme la partie réseau : c'est le numéro du terminal.
- Choisir une adresse déjà prise par un autre terminal.
- Écrire pour la passerelle l'adresse du serveur ou de la station : c'est l'adresse du routeur.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = relier un terminal au réseau
ex1-b = sans fil
ex1-c = 4 nombres de 0 à 255
ex1-d = des réseaux différents
:::

1. **Relier un terminal au réseau** : c'est par elle que passent les données.
2. **Sans fil** : le Wi-Fi passe par des ondes, sans câble.
3. **4 nombres de 0 à 255**, séparés par des points.
4. **Des réseaux différents** : c'est le commutateur qui relie les terminaux d'une même salle.

## Exercice 2

::: correction
ex2-a = même réseau
ex2-b = autre réseau
ex2-c = autre réseau
ex2-d = 192.168.0.42
:::

- a) **Même réseau** : les trois premiers nombres sont 192.168.0, comme pour la console.
- b) **Autre réseau** : le 3e nombre est 1, et non 0.
- c) **Autre réseau** : le 2e nombre est 169, et non 168. Il faut comparer les trois premiers nombres, pas seulement le 3e.
- d) **192.168.0.42** : la partie réseau de la console, puis le numéro 42.

## Exercice 3

::: correction
ex3-a = Adresse en double
ex3-b = Autre réseau
ex3-c = Nombre impossible
ex3-d = 192.168.5.11
:::

- a) **Adresse en double** : le PC 1 a déjà 192.168.5.10.
- b) **Autre réseau** : 192.168.6 n'est pas la partie réseau 192.168.5.
- c) **Nombre impossible** : 312 dépasse 255.
- d) **192.168.5.11** : on garde le numéro 11 et on remet la bonne partie réseau.

## Exercice 4

::: correction
ex4-a = 192.168.1.150
ex4-b = 255.255.255.0
ex4-c = 192.168.1.254
ex4-d
  Attendu : 192.168.1.50 est **dans la plage** que la box donne **automatiquement** (de 10 à 100) ; la box pourrait la **donner à un autre appareil**, et deux appareils auraient **la même adresse**.
  Accepté : « 50 est entre 10 et 100 » avec l'idée qu'un autre appareil pourrait la recevoir ; « il y aurait un conflit d'adresses ».
  À revoir : « elle n'est pas dans le même réseau » ; « elle est déjà prise » ; seulement « elle est entre 10 et 100 », sans dire ce qui risque d'arriver.
ex4-e = l'ordinateur et l'imprimante communiquent
ex4-f
  Attendu : **deux vérifications** qui peuvent expliquer la panne : l'imprimante est **allumée**, son **câble** ou son **Wi-Fi** est bien connecté, son **adresse IP** est toujours **192.168.1.150**, son **masque** est toujours 255.255.255.0.
  Accepté : n'importe quelles deux de ces vérifications, dans n'importe quel ordre ; « refaire le ping après chaque vérification ».
  À revoir : une seule vérification ; « acheter une autre imprimante » ; « changer l'adresse de l'ordinateur ».
:::

1. **192.168.1.150** : même partie réseau que la box (192.168.1), libre, et en dehors de la plage 10 à 100. 192.168.1.12 est prise par la console, 192.168.1.50 est dans la plage automatique, 192.168.2.150 est dans un autre réseau.
2. Masque **255.255.255.0** ; passerelle **192.168.1.254**, l'adresse de la box.
3. Réponse modèle : *L'adresse 192.168.1.50 est dans la plage que la box donne automatiquement. Demain, la box pourrait la donner à un nouvel appareil : il aurait la même adresse que l'imprimante, et l'un des deux ne fonctionnerait plus.*
4. **L'ordinateur et l'imprimante communiquent** : le ping a traversé le réseau local et l'imprimante a répondu. Il ne dit rien sur Internet.
5. Réponse modèle : *D'abord, je vérifie que l'imprimante est allumée et que son câble est branché. Ensuite, je vérifie dans ses réglages que son adresse est toujours 192.168.1.150.*

::: pour-le-parent
Le programme de technologie de 4ème (BO n° 9 du 29 février 2024) demande de « paramétrer une adresse IP fixe pour ajouter un objet connecté à un réseau local » et de résoudre des problèmes de communication entre terminaux, souvent dans un logiciel de simulation. La « plage automatique » de la box s'appelle DHCP ; le mot n'est pas exigé en 4ème. Les adresses utilisées sont des adresses privées (RFC 1918), celles des réseaux domestiques.
:::

::: erreurs-frequentes
- Comparer seulement le 3e nombre : les trois premiers doivent être identiques.
- Choisir une adresse fixe dans la plage que la box donne automatiquement.
- Croire qu'un ping réussi entre deux appareils de la maison prouve l'accès à Internet.
:::
