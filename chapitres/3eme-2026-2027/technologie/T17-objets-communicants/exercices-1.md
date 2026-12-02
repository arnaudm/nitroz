---
titre: Les objets communicants
duree: 15 min
---

## Exercice 1 : Quelle liaison sans fil ?

Coche la liaison la plus adaptée. *Exemple :* des écouteurs sans fil reliés au téléphone → **Bluetooth**.

| Situation | NFC | Bluetooth | Wi-Fi | Infrarouge |
|---|---|---|---|---|
| a) Payer en posant sa carte sur le terminal | [choix ex1-a] ○ | ○ | ○ | ○ |
| b) Une montre sur pile envoie ses pas au téléphone, à 1 m | [choix ex1-b] ○ | ○ | ○ | ○ |
| c) Une caméra envoie sa vidéo sur Internet, par la box | [choix ex1-c] ○ | ○ | ○ | ○ |
| d) Une télécommande qu'il faut pointer vers l'écran | [choix ex1-d] ○ | ○ | ○ | ○ |

## Exercice 2 : Lire un programme récepteur

La carte A, réglée sur le **groupe 12**, envoie par radio le nombre **1** quand on appuie sur son bouton A, et le nombre **2** quand on appuie sur son bouton B.

::::colonnes
```
Carte B (récepteur)
quand le programme démarre
    radio : choisir le groupe 12
quand la radio reçoit un nombre (n)
    si n = 1 alors
        afficher « OUI »
    sinon
        afficher « NON »
```

[colonne]

Écris ce qu'affiche la carte B. *Exemple :* si la carte A envoie 5, la carte B reçoit n = 5.

a) Appui sur le bouton B de A : [texte ex2-a court]

b) Appui sur le bouton A de A : [texte ex2-b court]

c) B est réglée sur le groupe 5. Appui sur le bouton A de A : [choix ex2-c] ○ OUI ○ NON ○ rien
::::

## Exercice 3 : L'arrosage automatique — comme au brevet ⭐

**Document 1** *(document écrit pour l'exercice)*. Au jardin, la carte A mesure l'**humidité du sol** (en %) et l'envoie par radio, en nombre, sur le **groupe 4**, toutes les 10 minutes. Près du robinet, la carte B allume la **pompe** si l'humidité est **inférieure à 30 %**, et l'éteint sinon.

::::colonnes
```
Carte B
quand le programme démarre
    radio : choisir le groupe  (a)
quand la radio reçoit un nombre (n)
    si n <  (b)  alors
        (c)
    sinon
        éteindre la pompe
```

[colonne]

1\. Complète la carte B.

(a) [nombre ex3-a court] (b) [nombre ex3-b court]

(c) : [choix ex3-c] ○ allumer la pompe ○ radio : envoyer le nombre (n) ○ attendre 10 minutes
::::

2\. La carte A mesure **25 %**. Que fait la pompe ? [choix ex3-d] ○ elle s'allume ○ elle s'éteint

**Justifie** en suivant le message, de la carte A à la pompe.

[rédaction ex3-e 2 lignes]
