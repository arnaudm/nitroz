---
titre: Les réseaux : réseau local et adresse IP
---

[figure reseau-local 112mm]
<p class="legende">Le réseau local d'une salle, où l'on ajoute une caméra.</p>

## 1. Le réseau local

::::colonnes
::: definition Les éléments du réseau
- **Terminal** : un appareil qui envoie ou reçoit des données, grâce à sa **carte réseau**.
- **Liaison** : **filaire** (câble Ethernet) ou **sans fil** (Wi-Fi).
- **Serveur** : il rend un service aux autres (fichiers de la classe).
:::

::: explication
Pense à un immeuble. Chaque appartement est un terminal, avec sa boîte aux lettres : la carte réseau. Les couloirs sont les liaisons : un câble, ou les ondes du Wi-Fi. Le serveur, c'est le gardien qui garde les colis de tout le monde et les donne à qui les demande.

[plus simple]

Terminal : l'appareil. Liaison : le câble ou le Wi-Fi. Serveur : celui qui rend un service.
:::

[colonne]

::: definition Commutateur et routeur
- **Commutateur** (*switch*) : il relie les terminaux d'un **même réseau local**.
- **Routeur** : il relie le réseau local à **d'autres réseaux**, comme Internet. À la maison, c'est la **box**.
:::

::: explication
Le commutateur, c'est le couloir de l'immeuble : il mène d'un appartement à l'autre, sans sortir. Le routeur, c'est la porte d'entrée : il fait sortir le courrier vers les autres rues, et rentrer celui qui arrive. Ta box fait les deux à la fois.

[plus simple]

Commutateur : dans le réseau. Routeur : vers les autres réseaux.
:::
::::

## 2. L'adresse IP

::::colonnes
::: definition Adresse IP (IPv4)
**4 nombres de 0 à 255** séparés par des points : **192.168.1.20**. Deux terminaux du réseau n'ont **jamais la même**.
:::

::: explication
L'adresse IP, c'est l'adresse postale du terminal. Sans elle, les données ne sauraient pas chez qui aller. Et si deux appartements avaient la même adresse, le facteur ne saurait pas où déposer la lettre : c'est pour cela que chaque adresse est unique dans le réseau.

[plus simple]

4 nombres de 0 à 255 : une adresse différente pour chaque terminal.
:::

[colonne]

::: methode Lire une adresse IP
Masque **255.255.255.0** (maison, collège) :
1. **3 premiers nombres** : la **partie réseau**, la même pour tout le réseau.
2. **Dernier** : le **numéro du terminal**, de 1 à 254.

*Exemple :* 192.168.1.20 → réseau 192.168.1, terminal 20.
:::

::: explication
C'est comme « 20 rue des Lilas ». La rue, ce sont les trois premiers nombres : tous les terminaux du réseau habitent la même rue. Le numéro de la maison, c'est le dernier nombre. Le 0 et le 255 ne sont donnés à aucun terminal : ils sont réservés au réseau lui-même.

[plus simple]

Début : le réseau. Dernier nombre : le terminal.
:::
::::

## 3. Ajouter un objet avec une adresse IP fixe

::::colonnes
::: definition Adresse automatique ou fixe
La box donne souvent une adresse **automatique**, qui peut changer. Un objet que les autres doivent retrouver (imprimante, caméra) reçoit une adresse **fixe**, écrite dans ses réglages.
:::

::: explication
Un ami qui déménage souvent, tu dois lui redemander son adresse à chaque fois. Une imprimante qui changerait d'adresse, les ordinateurs ne la retrouveraient plus. Avec une adresse fixe, elle reste toujours au même endroit.

[plus simple]

Adresse fixe : elle ne change jamais, on la retrouve toujours.
:::

::: piege
- Une adresse **déjà prise**.
- Une **autre partie réseau** (192.168.**2**.30) : l'objet ne parle plus aux autres.
- **256** ou plus ; **0** ou **255** à la fin.
:::

::: explication
Les trois erreurs donnent le même résultat : l'objet est branché, mais personne ne lui répond. Avant de valider, relis l'adresse nombre par nombre.

[plus simple]

Même début que les autres, un dernier nombre libre entre 1 et 254.
:::

[colonne]

::: methode Paramétrer une adresse IP fixe
La caméra du schéma :
1. **Partie réseau** d'un autre terminal : 192.168.1.
2. Un **numéro libre** (1 à 254) : 30.
3. **Adresse** 192.168.1.30, **masque** 255.255.255.0, **passerelle** (le routeur) 192.168.1.1.
4. **Test** depuis un ordinateur : `ping 192.168.1.30`. La caméra répond.
:::

::: explication
Le ping, c'est comme frapper à une porte : si quelqu'un répond « oui ? », on sait que la maison existe et que le chemin est bon. La passerelle, c'est la porte de sortie du réseau : l'objet s'en sert pour envoyer ses données vers Internet.

[plus simple]

Même début, numéro libre, masque, passerelle, puis un ping pour vérifier.
:::

::: retenir
- **Commutateur** : dans le réseau local ; **routeur** : vers les autres réseaux
- **Adresse IP** : 4 nombres de 0 à 255, unique dans le réseau
- Masque 255.255.255.0 : même réseau = **mêmes 3 premiers nombres**
- **Adresse fixe** : partie réseau + numéro libre, masque, passerelle, puis un **ping**
:::
::::
