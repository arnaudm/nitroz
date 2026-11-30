---
titre: Les données : bit, octet, types, fichiers
duree: 20 min
---

## Exercice 1 : QCM

Coche la bonne réponse. *Exemple :* l'extension d'une chanson → **.mp3**

::::colonnes
1\. Un octet : ☐ 2 bits ☑ 8 bits ☐ 1 000 bits

2\. Un booléen prend : ☑ 2 valeurs ☐ 256 valeurs

[colonne]

3\. Fichier de tableur : ☐ a.jpg ☑ b.csv ☐ c.mp4

4\. Le plus gros, en général : ☐ texte ☐ photo ☑ film
::::

## Exercice 2 : Du plus petit au plus grand

Range ces tailles dans l'ordre croissant, une lettre par case. *Exemple :* (P) 2 Mo, (Q) 900 ko → **Q, P**

**A.** 3 Go · **B.** 800 Mo · **C.** 2 500 000 ko · **D.** 0,5 Go

1er : [...=D] 2e : [...=B] 3e : [...=C] 4e : [...=A]

## Exercice 3 : La table des vélos

::::colonnes
| | A | B | C | D |
|---|---|---|---|---|
| **1** | Modèle | Masse (kg) | Électrique | Prix (€) |
| **2** | Ville | 18 | VRAI | 1200 |
| **3** | Route | 9 | FAUX | 900 |
| **4** | Cargo | 35 | VRAI | 2400 |
| **5** | Enfant | 7 | FAUX | 150 |

[colonne]

*Exemple :* masse totale → `=SOMME(B2:B5)`

a) Nombre d'objets décrits : [...=4]

b) Type de « Électrique » : [...=booléen]

c) 1er du tri par masse croissante : [...=Enfant]

d) Filtre Électrique = VRAI : [...=2] lignes
::::

e) Formule pour la moyenne des prix : [...==MOYENNE(D2:D5)] · Nombre affiché : [...=1162,5]

## Exercice 4 : La station météo du collège ⭐

::::colonnes
**Document 1 — début du fichier mesures.csv**

```
date;heure;temperature;pluie
12/03/2027;08:00;9,5;FAUX
12/03/2027;08:10;9,7;FAUX
12/03/2027;08:20;9,6;VRAI
```

[colonne]

**Document 2.** La station enregistre une ligne de mesures **toutes les 10 minutes**, jour et nuit. Chaque ligne occupe **30 octets**. Sa carte mémoire a une capacité de **1 Go**.
::::

1\. Type du descripteur « temperature » : [...=nombre] · « pluie » : [...=booléen]

2\. Lignes enregistrées en un jour : [...=144]\
Taille de ces lignes : [...=4320] octets, soit [...=4,32] ko

3\. La carte mémoire suffit-elle pour **10 ans** de mesures ? **Justifie** par un calcul.

[lignes 3]
