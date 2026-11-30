---
titre: Les objets communicants
---

## 1. Émetteur, récepteur, message, protocole

::::colonnes
::: definition Communiquer entre deux objets
L'**émetteur** envoie un **message** au **récepteur**, par une **liaison** filaire (câble) ou sans fil (ondes). Envoyer, c'est **communiquer** ; recevoir, c'est **acquérir**.
:::

::: explication
Quand tu envoies un message à un ami, ton téléphone est l'émetteur, celui de ton ami le récepteur, et ton texte est le message. Quand ton ami répond, les rôles s'inversent. Pour les objets, c'est pareil : le capteur du jardin envoie la température, l'écran de la maison la reçoit. Pour l'écran, ce message est une information qui arrive, comme la mesure d'un capteur : il l'acquiert.

[plus simple]

Celui qui envoie : l'émetteur. Celui qui reçoit : le récepteur. Ce qui voyage : le message.
:::

::: piege
- Deux **groupes** (ou canaux) **différents** : le message n'arrive jamais.
- Le récepteur attend un **nombre** et reçoit un **texte** : il ne réagit pas.
:::

::: explication
Si ton ami a changé de numéro, ton message part, mais il ne le reçoit pas : c'est le même problème que deux groupes radio différents. Et si une boîte aux lettres n'accepte que les colis, une lettre ne déclenche rien : un récepteur qui attend un nombre ignore un texte.

[plus simple]

Même groupe des deux côtés, et la forme de message que le récepteur attend.
:::

[colonne]

::: definition Protocole
Les **règles communes** que les deux objets respectent pour se comprendre : le même **canal** (ou groupe radio), la même **forme** de message (un nombre, un texte), le même **ordre** des échanges (message, puis accusé de réception).
:::

::: explication
Pense à deux talkies-walkies. Ils doivent être réglés sur le même canal, sinon ils ne s'entendent pas. On dit « à toi » quand on a fini et « reçu » pour montrer qu'on a compris : c'est le protocole. Limite de l'image : un objet ne devine rien. Si le message n'a pas exactement la forme prévue, il ne le comprend pas du tout.

[plus simple]

Le protocole, c'est la règle du jeu de la conversation, la même pour les deux objets.
:::

[figure echange-messages]
::::

## 2. Les liaisons sans fil

| Liaison | Portée (ordre de grandeur) | Exemple d'usage |
|---|---|---|
| **NFC** (13,56 MHz) | quelques **centimètres** | paiement sans contact |
| **Bluetooth** (2,4 GHz) | une **dizaine de mètres** | écouteurs, montre ; consomme **peu** d'énergie |
| **Wi-Fi** (2,4 et 5 GHz) | quelques **dizaines de mètres** | box et **Internet** ; gros **débit** (vidéo) |
| **Infrarouge** | quelques mètres, **sans obstacle** | télécommande de télévision |

::: methode Choisir une liaison
Je regarde : la **distance** ; la **quantité** de données (une vidéo demande du Wi-Fi) ; l'**énergie** (un objet sur pile choisit plutôt le Bluetooth) ; le besoin d'**Internet** (Wi-Fi, par la box).
:::

::: explication
C'est comme choisir comment parler à quelqu'un. Tu chuchotes à l'oreille de ton voisin (NFC, tout près). Tu parles normalement dans une pièce (Bluetooth). Tu appelles dans toute la maison (Wi-Fi), et tu peux même passer par la box pour joindre quelqu'un très loin (Internet). La télécommande, elle, fait des signes : il faut qu'on la voie (infrarouge).

[plus simple]

Je regarde la distance, la quantité de données, la pile, et si j'ai besoin d'Internet.
:::

## 3. Programmer l'échange

[figure programmes-radio 118mm]

::::colonnes
::: exemple Ce que font ces deux programmes
Toutes les 60 s, l'émetteur **envoie** la température. Quand un nombre **arrive**, le récepteur l'affiche, et allume la LED bleue sous 0 °C. Les deux cartes sont sur le **groupe 7**.
:::

::: explication
L'émetteur est un facteur qui passe toutes les minutes avec une lettre : la température. Le récepteur est une boîte aux lettres qui réagit quand une lettre tombe dedans : il ne fait rien tant que rien n'arrive. Le groupe 7, c'est l'adresse : une lettre envoyée au groupe 5 n'arrive jamais dans la boîte du groupe 7.

[plus simple]

L'un envoie toutes les minutes, l'autre réagit à chaque message reçu.
:::

[colonne]

::: retenir
- **Émetteur** → **message** → **récepteur**, par une **liaison** filaire ou sans fil
- **Protocole** : les règles communes (canal, forme du message, ordre)
- **NFC** (cm), **Bluetooth** (~10 m), **Wi-Fi** (Internet), **infrarouge** (à vue)
- En blocs : le **même groupe** des deux côtés
:::
::::
