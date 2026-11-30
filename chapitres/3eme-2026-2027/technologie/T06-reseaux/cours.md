---
titre: Les réseaux : réseau local, Internet, adresse IP
---

[figure reseau 134mm]

## 1. Le réseau local

::::colonnes
::: definition Les éléments d'un réseau
- **Terminal** : un appareil qui envoie ou reçoit des données (ordinateur, imprimante), grâce à sa **carte réseau**.
- **Liaison** : un câble (Ethernet, fibre) ou une liaison sans fil (**Wi-Fi**).
- **Serveur** : il rend un service (site web).
:::

::: explication
Pense à la poste. Chaque maison (un terminal) a une boîte aux lettres (la carte réseau). Les routes sont les liaisons : en dur, comme un câble, ou par les airs, comme le Wi-Fi. Le serveur, c'est un service qui répond à tout le monde, comme une bibliothèque qui envoie les livres qu'on lui demande.

[plus simple]

Terminal : l'appareil. Liaison : le câble ou le Wi-Fi. Serveur : celui qui rend un service.
:::

[colonne]

::: definition Commutateur et routeur
- **Commutateur** (*switch*) : il relie les terminaux d'un **même réseau local** et envoie chaque message au bon destinataire.
- **Routeur** : il relie des **réseaux différents**. La box relie le réseau de la maison à **Internet**, le réseau des réseaux.
:::

::: explication
Le commutateur, c'est le facteur du quartier : il distribue le courrier entre les maisons d'une même rue, sans sortir du quartier. Le routeur, c'est le centre de tri : il envoie le courrier vers les autres villes. Ta box contient les deux : un commutateur pour tes appareils, et un routeur vers Internet.

[plus simple]

Commutateur : dans le réseau. Routeur : entre les réseaux.
:::
::::

## 2. L'adresse IP

::::colonnes
::: definition Adresse IP (IPv4)
Elle identifie un appareil dans un réseau : **4 nombres de 0 à 255** séparés par des points (4 octets), par exemple **192.168.1.12**. Deux appareils d'un réseau n'ont jamais la même.
:::

::: explication
L'adresse IP, c'est l'adresse postale de l'appareil : sans elle, les données ne sauraient pas où aller. Chaque nombre tient dans un octet, c'est pour cela qu'il ne dépasse pas 255. Il existe aussi des adresses plus longues, en IPv6, car les adresses IPv4 ne suffisent plus pour tous les appareils du monde.

[plus simple]

4 nombres de 0 à 255 : l'adresse de l'appareil.
:::

[colonne]

::: methode Même réseau local ?
Masque **255.255.255.0** (maison, collège) :
1. **3 premiers nombres** (réseau) : les mêmes.
2. **Dernier** (l'appareil, de 1 à 254) : différent.

*Exemple :* 192.168.1.12 et 192.168.1.40.
:::

::: explication
C'est comme une adresse : « 12 rue des Lilas ». La rue, ce sont les trois premiers nombres ; le numéro de la maison, c'est le dernier. Deux maisons de la même rue se parlent directement ; pour une autre rue, il faut passer par le routeur. Le 0 et le 255 sont réservés : ils ne sont donnés à aucun appareil.

[plus simple]

Même début (192.168.1), fin différente : même réseau.
:::
::::

## 3. Internet et le routage

::::colonnes
::: definition Paquets et routage
Les données voyagent en **paquets**, avec l'adresse IP de l'expéditeur et du destinataire. Chaque **routeur** lit l'adresse de destination et choisit la route grâce à sa **table de routage**.
:::

::: explication
C'est comme envoyer un gros livre en plusieurs colis. Chaque colis porte l'adresse d'arrivée et celle de retour. À chaque centre de tri, on regarde l'adresse et une liste dit par quelle route l'envoyer. Les colis peuvent prendre des routes différentes : à l'arrivée, on les remet dans l'ordre.

[plus simple]

Des paquets avec une adresse ; chaque routeur choisit la route.
:::

[colonne]

::: definition Serveur DNS
Il traduit un **nom de domaine** (www.example.com) en **adresse IP**.
:::

::: explication
Retenir des adresses IP serait aussi difficile que retenir tous les numéros de téléphone de tes contacts. Le serveur DNS joue le rôle de ton répertoire : tu choisis un nom, il trouve le numéro.

[plus simple]

DNS : nom du site → adresse IP.
:::

::: piege
- Commutateur **dans** un réseau, routeur **entre** réseaux.
- **Débit** en bits par seconde : 8 Mbit = 1 Mo.
:::

::: explication
Si tu dois relier les ordinateurs d'une même salle, il faut un commutateur ; pour sortir sur Internet, un routeur. Et une fibre « à 800 Mbit/s » télécharge au mieux 100 Mo par seconde, car il faut 8 bits pour faire un octet.

[plus simple]

Dans le réseau : commutateur. Vers Internet : routeur. Débit en bits, taille en octets.
:::
::::

::: retenir
- **Commutateur** : dans un même réseau ; **routeur** : entre des réseaux différents
- **Adresse IP** : 4 nombres de 0 à 255 ; même réseau = mêmes 3 premiers nombres
- Les données voyagent en **paquets** ; les routeurs suivent leur **table de routage**
- Le **serveur DNS** traduit un nom de domaine en adresse IP
:::
