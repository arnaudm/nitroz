---
titre: Traiter des données : rechercher, filtrer, trier, croiser
duree: 20 min
calculatrice: oui
---

## Exercice 1 : Croiser deux tables

::::colonnes
| Élève | Club |
|---|---|
| Léa | C2 |
| Karim | C1 |
| Jade | C3 |
| Tom | C2 |

[colonne]

| Club | Nom | Jour |
|---|---|---|
| C1 | Échecs | mardi |
| C2 | Chorale | jeudi |
| C3 | Théâtre | vendredi |
::::

Croise les deux tables. *Exemple :* Karim est au club C1, qui se réunit le **mardi**.

a) Le jour du club de Jade : [texte ex1-a moyen]

b) Les élèves qui vont à la chorale, séparés par « ; » : [liste ex1-b long]

c) On a fait deux tables plutôt qu'une : [choix ex1-c]\
○ pour ne pas répéter le nom et le jour du club à chaque élève\
○ pour que le fichier soit plus lourd\
○ parce qu'une table ne peut pas avoir plus de deux colonnes

## Exercice 2 : Des températures en Python

::::colonnes
```python
temperatures = [14, 9, 17, 11, 8]
total = 0
for t in temperatures:
    total = total + t
print(total / 5)
```

[colonne]

Lis le programme. *Exemple :* avec la liste `[10, 20, 30, 40, 50]`, il afficherait **30.0**.

a) Ce qu'affiche le programme : [nombre ex2-a court]

b) Ce que calcule ce programme : [choix ex2-b] ○ la moyenne ○ le maximum ○ le nombre de valeurs
::::

## Exercice 3 : Les centres de données

En 2024, les centres de données ont consommé environ $415$ TWh d'électricité, près de $1{,}5$ % de l'électricité mondiale (AIE). *Exemple :* $1$ % de $1\,000$ TWh, c'est $10$ TWh.

1\. D'après ces chiffres, l'électricité consommée dans le monde en 2024, arrondie au millier de TWh : [nombre ex3-a moyen] TWh

2\. Coche **les deux** principales causes de la consommation d'un centre de données : [choix-multiple ex3-b] ☐ faire fonctionner les serveurs ☐ refroidir les machines ☐ éclairer le parking ☐ chauffer les bureaux

3\. Donne un avantage et un risque de garder tes photos seulement dans le nuage.

[rédaction ex3-c 3 lignes]
