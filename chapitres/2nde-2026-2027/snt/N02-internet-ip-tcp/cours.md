---
titre: Internet : adresses IP, paquets, TCP et IP
---

## 1. Un réseau de réseaux

::::colonnes
::: definition Internet
**Internet** relie entre eux des millions de réseaux. Ses règles de communication, les **protocoles**, sont des logiciels installés dans chaque machine connectée : Internet marche sur n'importe quel **réseau physique**.

Repères : ArpaNet aux États-Unis (1970), Cyclades en France (1971), puis Internet (1983).
:::

::: explication
La Poste achemine tes lettres à pied, en camion, en train ou en avion : la lettre et son adresse restent les mêmes. Internet fait pareil avec tes données, qu'elles passent par une fibre, par le Wi-Fi ou par une antenne 4G.

[plus simple]

Internet, ce sont des règles communes, valables sur tous les câbles et toutes les ondes.
:::

[colonne]

| Réseau | Support | À savoir |
|---|---|---|
| Fibre optique | filaire | très haut débit |
| ADSL | filaire (cuivre) | plus lent ; fermé d'ici 2030 en France |
| Ethernet | filaire | réseau local |
| Wi-Fi | sans fil | réseau local |
| 4G, 5G | sans fil | téléphonie mobile |
| Bluetooth | sans fil | quelques mètres |
::::

## 2. L'adresse IP

::::colonnes
::: definition
Chaque machine connectée a une **adresse IP**. En IPv4, ce sont **4 nombres de 0 à 255** séparés par des points : `192.0.2.17`. Elle tient sur 32 bits, soit environ 4,3 milliards d'adresses : trop peu, d'où **IPv6**, sur 128 bits.
:::

[colonne]

::: piege
- `192.0.2.300` n'est pas une adresse IPv4 : 300 dépasse 255.
- **Internet n'est pas le Web** : le Web est un service d'Internet, comme la messagerie.
:::
::::

## 3. Les paquets : IP et TCP

::::colonnes
::: methode Envoyer un fichier
1. Le fichier est découpé en petits **paquets**.
2. Chaque paquet porte l'adresse IP de l'**émetteur**, celle du **destinataire** et un **numéro**.
3. Les paquets voyagent chacun de leur côté, puis sont **remis dans l'ordre**.
:::

[colonne]

::: definition IP et TCP
- **IP** **adresse** les paquets et les achemine.
- **TCP** **fiabilise** : il redemande les paquets perdus et remet dans l'ordre.
- Aucun ne garantit de **délai** : un appel vidéo peut se figer.
:::

::: explication
IP, c'est l'adresse sur l'enveloppe. TCP, c'est le destinataire qui vérifie qu'il a bien reçu les pages 1 à 10 d'une lettre envoyée en dix enveloppes, et qui réclame la page 7 si elle manque. La page 7 finit par arriver, mais personne ne sait quand.

[plus simple]

IP : où aller. TCP : tout arrive, dans l'ordre. Mais sans heure d'arrivée garantie.
:::
::::

## 4. Le trafic

::: exemple Un ordre de grandeur
En 2025 : environ $7{,}3$ Zo sur les réseaux fixes et $1{,}5$ Zo sur les mobiles (UIT), soit près de $9 \times 10^{21}$ octets (1 Zo $= 10^{21}$ octets). Le mobile croît d'environ 19 % par an.
:::

::: retenir
- Internet relie des réseaux physiques très différents grâce à des protocoles communs.
- Une adresse IPv4 : 4 nombres de 0 à 255. IPv6 en offre beaucoup plus.
- Les données voyagent en paquets : **IP** les adresse, **TCP** les rend fiables, sans délai garanti.
- Le trafic mondial se compte en zettaoctets ($10^{21}$ octets) et augmente chaque année.
:::
