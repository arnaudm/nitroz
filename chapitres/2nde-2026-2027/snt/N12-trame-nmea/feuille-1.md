---
titre: Décoder une trame NMEA 0183
duree: 15 min
calculatrice: oui
---

Le récepteur GPS d'une randonneuse envoie cette trame :

```
$GPGGA,094512,4550.412,N,00652.380,E,1,07,1.1,1035.2,M,48.1,M,,*7F
```

## Exercice 1 : Lire les champs

Écris la valeur lue dans la trame. *Exemple :* le numéro du champ qui contient `N` → **3**

a) Heure UTC : [nombre ex1-a court] h [nombre ex1-b court] min [nombre ex1-c court] s

b) Nombre de satellites suivis : [nombre ex1-d court]

c) Altitude : [nombre ex1-e moyen] m

d) Le récepteur a-t-il trouvé une position ? [choix ex1-f] ○ oui ○ non

## Exercice 2 : Décoder la position

Écris la valeur demandée. *Exemple :* `4807.038` → 48° 07,038′ → **48,117** au millième

a) La latitude : [nombre ex2-a court] degrés et [nombre ex2-b court] minutes

b) La latitude en degrés décimaux, arrondie au millième : [nombre ex2-c court]

c) La longitude en degrés décimaux, arrondie au millième : [nombre ex2-d court]

d) La randonneuse est : [choix ex2-e]\
○ au nord de l'équateur, à l'est de Greenwich\
○ au sud de l'équateur, à l'est de Greenwich\
○ au nord de l'équateur, à l'ouest de Greenwich

## Exercice 3 : Lire la trame en Python

```python
trame = "$GPGGA,094512,4550.412,N,00652.380,E,1,07,1.1,1035.2,M,48.1,M,,*7F"
champs = trame.split(",")
print(champs[3])
print(champs[9])
```

Lis le programme. *Exemple :* `print(champs[1])` afficherait **094512**.

a) Ce qu'affiche la ligne 3 : [texte ex3-a court]

b) Ce qu'affiche la ligne 4 : [nombre ex3-b moyen]

c) Pour afficher le nombre de satellites, on écrit `print(champs[…])`. Le numéro qui remplace les points : [nombre ex3-c court]
