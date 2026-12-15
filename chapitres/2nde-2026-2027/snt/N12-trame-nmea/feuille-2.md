---
titre: Décoder une trame NMEA 0183
duree: 20 min
calculatrice: oui
---

Le récepteur d'un voilier envoie cette trame :

```
$GPGGA,152030,2154.600,S,04312.300,W,1,09,0.8,12.5,M,-5.2,M,,*66
```

## Exercice 1 : Où est le voilier ?

Écris la valeur demandée. *Exemple :* `4807.038`, `S`, au millième → **−48,117**

a) Heure UTC : [nombre ex1-a court] h [nombre ex1-b court] min [nombre ex1-c court] s

b) Nombre de satellites suivis : [nombre ex1-d court]

c) La latitude en degrés décimaux, avec un signe moins pour le sud : [nombre ex1-e moyen]

d) La longitude en degrés décimaux, avec un signe moins pour l'ouest : [nombre ex1-f moyen]

## Exercice 2 : Une trame abîmée ?

Coche la bonne réponse. *Exemple :* la trame commence par → `$`

a) La somme de contrôle sert à : [choix ex2-a] ○ détecter une erreur de transmission ○ chiffrer la position ○ compter les satellites

b) Un ordinateur reçoit la trame ci-dessous. Il recalcule la somme de contrôle à partir des caractères entre `$` et `*` et trouve `5D`.

```
$GPGGA,071405,4313.600,N,00122.800,W,1,05,1.4,8.0,M,49.5,M,,*5C
```

Ce qu'il fait de cette trame : [choix ex2-b] ○ il l'utilise ○ il l'ignore ○ il remplace `5C` par `5D` et l'utilise

c) Une trame a `0` dans son champ 6. Le récepteur a-t-il trouvé une position ? [choix ex2-c] ○ oui ○ non

## Exercice 3 : Programmer

```python
trame = "$GPGGA,152030,2154.600,S,04312.300,W,1,09,0.8,12.5,M,-5.2,M,,*66"
champs = trame.split(",")
altitude = float(champs[9])
if champs[3] == "S":
    print("sud")
else:
    print("nord")
print(altitude + 10)
```

Lis le programme. *Exemple :* `print(champs[5])` afficherait **W**.

1\. Ce qu'affiche le programme en premier : [texte ex3-a court]

2\. Ce qu'il affiche ensuite : [nombre ex3-b court]

3\. Écris deux lignes qui découpent `trame` en champs, puis affichent le nombre de satellites.

[rédaction ex3-c 3 lignes]
