---
titre: Les réseaux : réseau local, Internet, adresse IP
duree: 20 min
calculatrice: oui
---

## Exercice 1 : QCM

Coche la bonne réponse. *Exemple :* une liaison sans fil → **le Wi-Fi**

1\. Internet est : [choix ex1-a] ○ un seul grand ordinateur ○ un réseau de réseaux ○ un logiciel

2\. Le serveur DNS : [choix ex1-b] ○ relie deux réseaux ○ traduit un nom de domaine en adresse IP

::::colonnes
3\. Les données voyagent : [choix ex1-c] ○ en un bloc ○ en paquets

[colonne]

4\. Une adresse IPv4 : [choix ex1-d] ○ 3 nombres ○ 4 nombres
::::

## Exercice 2 : Le trajet d'une page web

Range les étapes dans l'ordre. *Exemple :* (P) poster la lettre, (Q) écrire la lettre → 1re : [exemple=Q]

- A. Le serveur web envoie la page, en paquets, à l'adresse IP de l'ordinateur.
- B. Le navigateur demande au serveur DNS l'adresse IP de www.example.com.
- C. Le navigateur envoie sa demande à l'adresse IP du serveur web.
- D. Le serveur DNS répond : 203.0.113.10.

1re étape : [texte ex2-a court] 2e : [texte ex2-b court] 3e : [texte ex2-c court] 4e : [texte ex2-d court]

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

a) Paquet pour 10.0.0.8 : [texte ex3-a court] b) Paquet pour 172.16.0.5 : [texte ex3-b court]

## Exercice 4 : Télécharger une vidéo 🎓

**Document 1.** Pour afficher un site, l'ordinateur interroge d'abord un serveur DNS. Ses données passent ensuite par la box, puis par plusieurs routeurs d'Internet, jusqu'au serveur web.

**Document 2.** Une élève télécharge une vidéo de **1,5 Go** sur www.example.com, avec une fibre à **200 Mbit/s**.

1\. Taille de la vidéo : [nombre ex4-a moyen] Mo, soit [nombre ex4-b moyen] Mbit

2\. Durée minimale du téléchargement : [nombre ex4-c court] s

3\. **Explique** le rôle du serveur DNS, puis celui des routeurs, quand l'ordinateur télécharge cette vidéo.

[rédaction ex4-d 3 lignes]
