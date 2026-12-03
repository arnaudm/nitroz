---
titre: Les données : décrire, coder, analyser une table
duree: 15 min
calculatrice: non
---

## Exercice 1 : Quel type de donnée ?

Coche le type de chaque descripteur d'un joueur de foot. *Exemple :* la couleur de son maillot → Mot.

| Descripteur | Nombre | Mot | Booléen |
|---|---|---|---|
| a) son nom | [choix ex1-a] ○ | ○ | ○ |
| b) son nombre de buts | [choix ex1-b] ○ | ○ | ○ |
| c) « est capitaine » (oui ou non) | [choix ex1-c] ○ | ○ | ○ |
| d) sa taille, en cm | [choix ex1-d] ○ | ○ | ○ |
| e) le code postal de son club | [choix ex1-e] ○ | ○ | ○ |

## Exercice 2 : Lire une table

Cette table décrit des trottinettes électriques *(données écrites pour l'exercice)*. Réponds à partir de la table. *Exemple :* le descripteur de la colonne B → Masse (kg).

| Ligne | A | B | C | D |
|---|---|---|---|---|
| **1** | Modèle | Masse (kg) | Autonomie (km) | Pliable |
| **2** | Alpha | 14 | 25 | VRAI |
| **3** | Bolt | 22 | 40 | FAUX |
| **4** | Cosmo | 12 | 18 | VRAI |
| **5** | Delta | 17 | 30 | VRAI |

a) Nombre d'objets décrits : [nombre ex2-a court]

b) Nombre de descripteurs : [nombre ex2-b court]

c) Type du descripteur « Pliable » : [texte ex2-c moyen]

d) Modèle en tête après un tri par autonomie croissante : [texte ex2-d moyen]

e) Nombre de lignes affichées avec le filtre Pliable = VRAI : [nombre ex2-e court]

## Exercice 3 : Bits et octets

Écris seulement le nombre. *Aide :* les poids des 8 bits sont 128, 64, 32, 16, 8, 4, 2, 1. *Exemple :* $0000\,0011$ → [exemple=3]

::::colonnes
a) $0000\,0101$ → [nombre ex3-a court]

b) $0001\,0100$ → [nombre ex3-b court]

[colonne]

c) Octets occupés par le mot « ROBOT » : [nombre ex3-c court]

d) Bits dans 2 octets : [nombre ex3-d court]
::::

## Exercice 4 : Le carnet de bord de la serre 🎓

> **Document 1 — début du fichier serre.csv** *(document écrit pour l'exercice)*\
> Toutes les 2 heures, la carte de la serre enregistre une ligne. La pompe arrose quand l'humidité de la terre est inférieure à 30 %.

```
heure;temperature;humidite;arrosage
08:00;14;35;FAUX
10:00;19;28;VRAI
12:00;24;55;FAUX
14:00;27;41;FAUX
```

1\. Une ligne de mesures décrit : [choix ex4-a] ○ un capteur ○ l'état de la serre à une heure donnée ○ une journée entière

2\. Type du descripteur « arrosage » : [texte ex4-b moyen]

3\. La température la plus haute : [nombre ex4-c court] °C

4\. L'heure de la ligne qui reste avec le filtre arrosage = VRAI : [texte ex4-d moyen]

5\. **Explique** avec les données pourquoi l'humidité passe de 28 % à 55 % entre 10:00 et 12:00.

[rédaction ex4-e 2 lignes]
