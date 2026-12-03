---
titre: Les données : décrire, coder, analyser une table
duree: 20 min
calculatrice: oui
---

## Exercice 1 : QCM

Coche la bonne réponse. *Exemple :* un booléen prend → 2 valeurs.

1\. Un bit vaut : [choix ex1-a] ○ 0 ou 1 ○ de 0 à 9 ○ de 0 à 255

2\. Un octet, c'est : [choix ex1-b] ○ 2 bits ○ 8 bits ○ 1 000 bits

3\. Dans une table de données, une colonne correspond à : [choix ex1-c] ○ un objet ○ un descripteur

4\. Le descripteur « température » vaut 21,5. Son type : [choix ex1-d] ○ nombre ○ mot ○ booléen

## Exercice 2 : Coder en binaire

Écris seulement le nombre. *Aide :* les poids des bits doublent de droite à gauche : 1, 2, 4, 8… *Exemple :* $0000\,0110$ → [exemple=6]

::::colonnes
a) $0000\,1010$ → [nombre ex2-a court]

b) $1000\,0001$ → [nombre ex2-b court]

[colonne]

c) Octets occupés par le message « BONJOUR » : [nombre ex2-c court]

d) Bits occupés par ce message : [nombre ex2-d court]
::::

## Exercice 3 : Le réfrigérateur connecté 🎓

> **Document 1 — le fichier frigo.csv ouvert dans un tableur** *(document écrit pour l'exercice)*\
> Le réfrigérateur enregistre une ligne **toutes les 10 minutes** : l'heure, la température intérieure (°C) et l'état de la porte. Chaque ligne occupe **20 octets**.

| Ligne | A | B | C |
|---|---|---|---|
| **1** | heure | temperature | porte_ouverte |
| **2** | 18:00 | 4 | FAUX |
| **3** | 18:10 | 4 | FAUX |
| **4** | 18:20 | 9 | VRAI |
| **5** | 18:30 | 7 | FAUX |
| **6** | 18:40 | 5 | FAUX |

1\. Nombre de mesures décrites dans cette table : [nombre ex3-a court]

2\. Type du descripteur « porte_ouverte » : [texte ex3-b moyen]

3\. Formule de tableur (elle commence par =) qui calcule la température moyenne de ces mesures : [texte ex3-c long]\
Nombre affiché par cette formule : [nombre ex3-d court]

4\. **Explique** avec les données ce que fait la température quand la porte est ouverte, puis refermée.

[rédaction ex3-e 2 lignes]

5\. Nombre de lignes enregistrées en un jour : [nombre ex3-f court]\
Taille de ces lignes : [nombre ex3-g moyen] octets
