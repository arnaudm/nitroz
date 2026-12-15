---
titre: Géolocalisation : GPS, Galileo, cartes numériques
duree: 15 min
calculatrice: oui
---

## Exercice 1 : Latitude et longitude

Coche Vrai ou Faux. *Exemple :* « La latitude se mesure à partir de l'équateur. » → Vrai

| Phrase | Vrai | Faux |
|---|---|---|
| a) Un point à 48° N est au nord de l'équateur. | [choix ex1-a] ○ | ○ |
| b) La longitude d'un point de l'équateur vaut toujours 0°. | [choix ex1-b] ○ | ○ |
| c) La latitude va de 0° à 180°. | [choix ex1-c] ○ | ○ |
| d) Sur une carte numérique, 22,9° S s'écrit −22,9. | [choix ex1-d] ○ | ○ |

## Exercice 2 : Convertir des coordonnées

Écris la valeur demandée. *Exemple :* 45° 30′ en degrés décimaux → **45,5**

a) 48° 15′ en degrés décimaux : [nombre ex2-a court]

b) 2° 21′ en degrés décimaux : [nombre ex2-b court]

c) 1,75° = 1° et combien de minutes ? [nombre ex2-c court]

d) Ce programme fait la conversion. Ce qu'il affiche : [nombre ex2-d court]

```python
def en_decimal(degres, minutes):
    return degres + minutes / 60

print(en_decimal(10, 45))
```

## Exercice 3 : La distance au satellite

Le signal d'un satellite va à $300\,000$ km/s. *Exemple :* le signal met $0{,}07$ s → **21 000** km.

a) Le signal d'un satellite GPS met $0{,}068$ s : [nombre ex3-a moyen] km

b) Le signal d'un satellite Galileo met $0{,}078$ s : [nombre ex3-b moyen] km

c) Pour calculer sa position, le récepteur a besoin d'au moins : [choix ex3-c] ○ un satellite ○ deux satellites ○ quatre satellites

## Exercice 4 : Les cartes numériques

Coche la bonne réponse. *Exemple :* pour voir le relief sur une carte numérique → on affiche la couche du relief

a) Pour voir à la fois les routes et les photos aériennes : [choix ex4-a] ○ on superpose les deux couches ○ on ouvre deux cartes papier ○ on change de satellite

b) Sur OpenStreetMap, une information ajoutée par un utilisateur : [choix ex4-b] ○ devient visible par tous ○ reste visible par lui seul ○ est effacée le lendemain

c) Coche **les deux** sources des données d'une carte numérique : [choix-multiple ex4-c] ☐ des photos prises par des satellites et des avions ☐ des informations ajoutées par les utilisateurs ☐ les messages privés des utilisateurs ☐ les appels téléphoniques
