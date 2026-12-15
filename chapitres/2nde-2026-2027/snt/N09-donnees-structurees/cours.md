---
titre: Données structurées : tables, CSV, métadonnées
---

## 1. Données, descripteurs, tables

::::colonnes
::: definition
Une **donnée** est une valeur qui décrit un objet (une personne, un livre). Le **descripteur** dit ce qu'elle décrit (prénom, âge). Une **table** présente une **collection** d'objets qui ont les mêmes descripteurs : un objet par **ligne**, un descripteur par **colonne**. Les données sont alors **structurées**.
:::

[colonne]

::: exemple Le club de théâtre
| prenom | classe | age |
|---|---|---|
| Léa | 2nde A | 15 |
| Karim | 2nde B | 16 |

3 descripteurs (`prenom`, `classe`, `age`), 2 objets. « 16 » est la valeur du descripteur `age` pour Karim.
:::
::::

## 2. Le format CSV

::::colonnes
::: definition
Un fichier **CSV** (*Comma Separated Values*) enregistre une table en texte simple : une ligne par objet, les valeurs séparées par une **virgule** (ou un point-virgule). La première ligne donne les descripteurs.
:::

[colonne]

```
prenom,classe,age
Léa,2nde A,15
Karim,2nde B,16
```

La même table qu'au-dessus, en CSV. Un carnet de contacts a son format à lui, **vCard** (fichiers `.vcf`).
::::

## 3. Les métadonnées

::: definition
Les **métadonnées** sont des données sur un fichier. Une photo garde la date, le modèle de l'appareil et parfois la **position GPS** (format EXIF) ; un document garde son auteur et son titre. Certaines sont enregistrées par l'**appareil**, d'autres tapées par une **personne**.
:::

## 4. Données personnelles et données ouvertes

::::colonnes
::: definition
Une **donnée personnelle** est « toute information se rapportant à une personne physique identifiée ou identifiable » (CNIL) : son nom, mais aussi son numéro de téléphone, sa photo, ou plusieurs informations croisées. Le **RGPD** les protège.
:::

[colonne]

::: definition Données ouvertes
Les **données ouvertes** sont publiées pour que chacun puisse les télécharger et les réutiliser, comme sur `data.gouv.fr`.
:::

::: piege
Des données sans nom peuvent quand même identifier quelqu'un, une fois croisées.
:::
::::

::: retenir
- Une table : un objet par ligne, un descripteur par colonne, une valeur à chaque croisement.
- Un fichier CSV : une ligne par objet, des valeurs séparées par des virgules.
- Les métadonnées décrivent un fichier (date, appareil, position).
- Une donnée personnelle identifie une personne, directement ou par croisement.
:::
