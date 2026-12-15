---
titre: Géolocalisation : GPS, Galileo, cartes numériques
duree: 20 min
calculatrice: oui
---

## Exercice 1 : Le GPS et Galileo

Coche la bonne réponse. *Exemple :* le système GPS a été conçu par → l'armée américaine

a) Galileo est le système de : [choix ex1-a] ○ les États-Unis ○ l'Union européenne ○ la Chine

b) Ce que contient le message d'un satellite : [choix ex1-b] ○ l'heure d'envoi ○ la position de ton téléphone ○ la carte de ta ville

c) En ville, entre les immeubles, le téléphone complète le GPS avec : [choix ex1-c] ○ les bornes Wi-Fi proches ○ son appareil photo ○ son haut-parleur

d) L'heure très précise du GPS sert aussi à : [choix ex1-d] ○ synchroniser les horloges des ordinateurs ○ régler la luminosité de l'écran ○ compter tes pas

## Exercice 2 : Calculer et programmer

Écris la valeur demandée. *Exemple :* 45° 30′ en degrés décimaux → **45,5**

a) 5° 48′ en degrés décimaux : [nombre ex2-a court]

b) 6,4° = 6° et combien de minutes ? [nombre ex2-b court]

c) Un satellite Galileo passe juste au-dessus de toi, à 23 222 km. Le signal va à $300\,000$ km/s. Durée du trajet, arrondie au millième : [nombre ex2-c court] s

::::colonnes
```python
def en_decimal(degres, minutes):
    return degres + minutes / 60

lat = en_decimal(48, 6)
lon = en_decimal(2, 21)
print(lat, lon)
```

[colonne]

d) Ce qu'affiche le programme, les deux nombres séparés par « ; » : [liste ex2-d moyen]

e) La ligne qui manque dans `distance`, qui renvoie la distance en km pour une durée en secondes : [choix ex2-e] ○ `return 300000 * duree` ○ `return 300000 / duree` ○ `return duree / 300000`

```python
def distance(duree):
    # ligne manquante
```
::::

## Exercice 3 : Ta position, une donnée personnelle

Choisis le réglage le plus prudent qui laisse l'application fonctionner. *Exemple :* une application de météo, qui peut aussi te demander ta ville → **Jamais**

1\. Une application de navigation, pour te guider en vélo : [choix ex3-a] ○ Toujours ○ Uniquement lorsque l'application est utilisée ○ Jamais

2\. Une application de lampe de poche : [choix ex3-b] ○ Toujours ○ Uniquement lorsque l'application est utilisée ○ Jamais

3\. Coche **les deux** risques d'une application qui connaît ta position en permanence : [choix-multiple ex3-c] ☐ suivre tes trajets ☐ t'envoyer des publicités selon les lieux où tu vas ☐ effacer tes photos ☐ modifier ta position réelle

4\. Ton amie partage sa position en permanence avec tout un groupe de discussion. Donne-lui un conseil et explique pourquoi.

[rédaction ex3-d 3 lignes]
