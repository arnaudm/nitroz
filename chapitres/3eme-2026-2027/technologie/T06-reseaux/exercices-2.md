---
titre: Les réseaux : réseau local, Internet, adresse IP
duree: 20 min
---

## Exercice 1 : QCM

Coche la bonne réponse. *Exemple :* une liaison sans fil → **le Wi-Fi**

1\. Internet est : ☐ un seul grand ordinateur ☑ un réseau de réseaux ☐ un logiciel

2\. Le serveur DNS : ☐ relie deux réseaux ☑ traduit un nom de domaine en adresse IP

::::colonnes
3\. Les données voyagent : ☐ en un bloc ☑ en paquets

[colonne]

4\. Une adresse IPv4 : ☐ 3 nombres ☑ 4 nombres
::::

## Exercice 2 : Le trajet d'une page web

Range les étapes dans l'ordre, une lettre par case. *Exemple :* (P) poster la lettre, (Q) écrire la lettre → **Q, P**

- A. Le serveur web envoie la page, en paquets, à l'adresse IP de l'ordinateur.
- B. Le navigateur demande au serveur DNS l'adresse IP de www.example.com.
- C. Le navigateur envoie sa demande à l'adresse IP du serveur web.
- D. Le serveur DNS répond : 203.0.113.10.

1re étape : [...=B] 2e : [...=D] 3e : [...=C] 4e : [...=A]

## Exercice 3 : Lire une table de routage

::::colonnes
[figure routage 88mm]

[colonne]

**Table de routage de R1**

| Réseau de destination | Envoyer vers |
|---|---|
| 192.168.1.x | réseau A (direct) |
| 10.0.0.x | R2 |
| 172.16.0.x | R3 |
::::

Écris le routeur vers lequel R1 envoie le paquet. *Exemple :* paquet pour 192.168.1.7 → **réseau A, directement**

a) Paquet pour 10.0.0.8 : [...=R2] b) Paquet pour 172.16.0.5 : [...=R3]

## Exercice 4 : Télécharger une vidéo ⭐

**Document 1.** Pour afficher un site, l'ordinateur interroge d'abord un serveur DNS. Ses données passent ensuite par la box, puis par plusieurs routeurs d'Internet, jusqu'au serveur web.

**Document 2.** Une élève télécharge une vidéo de **1,5 Go** sur www.example.com, avec une fibre à **200 Mbit/s**.

1\. Taille de la vidéo : [...=1500] Mo, soit [...=12000] Mbit

2\. Durée minimale du téléchargement : [...=60] s

3\. **Explique** le rôle du serveur DNS, puis celui des routeurs, quand l'ordinateur télécharge cette vidéo.

[lignes 3]
