---
titre: Systèmes embarqués : capteurs, actionneurs, IHM
duree: 20 min
---

## Exercice 1 : Le robot aspirateur

Le robot a un capteur de choc à l'avant, un capteur de vide qui repère les marches d'escalier, deux moteurs de roues, un moteur d'aspiration, un bouton « Départ », et une application sur le téléphone qui le pilote par Wi-Fi.

Coche les bonnes réponses. *Exemple :* les deux moteurs de roues sont → des actionneurs

1\. Coche **les deux** capteurs : [choix-multiple ex1-a] ☐ le capteur de choc ☐ le capteur de vide ☐ le moteur d'aspiration ☐ le bouton « Départ »

2\. Coche **les deux** éléments de l'IHM : [choix-multiple ex1-b] ☐ le bouton « Départ » ☐ l'application ☐ le moteur d'aspiration ☐ le capteur de choc

3\. Ce robot est-il un objet connecté ? [choix ex1-c] ○ oui ○ non

## Exercice 2 : Un lampadaire économe

::::colonnes
```python
while True:
    lumiere = lire_lumiere()
    presence = detecter_presence()
    if lumiere < 30 and presence:
        allumer()
    else:
        eteindre()
```

[colonne]

Coche l'état de la lampe. *Exemple :* lumière 5, présence oui → Allumée

| Mesures | Allumée | Éteinte |
|---|---|---|
| a) lumière 10, présence oui | [choix ex2-a] ○ | ○ |
| b) lumière 10, présence non | [choix ex2-b] ○ | ○ |
| c) lumière 50, présence oui | [choix ex2-c] ○ | ○ |
::::

d) Un vélo à assistance électrique : le moteur aide seulement si le cycliste pédale et roule à 25 km/h au plus. La ligne qui manque : [choix ex2-d]\
○ `if pedale() and v <= 25:`\
○ `if pedale() or v <= 25:`\
○ `if v > 25:`

## Exercice 3 : La porte automatique

Une porte de magasin s'ouvre quand quelqu'un s'approche, puis se referme. *Exemple :* pour un lampadaire, le capteur est la cellule qui mesure la lumière et l'actionneur, la lampe.

1\. Nomme un capteur et un actionneur de cette porte.

[rédaction ex3-a 2 lignes]

2\. Décris l'algorithme de contrôle de la porte : ce qui se répète, ce qui est mesuré, ce qui est décidé.

[rédaction ex3-b 3 lignes]

3\. La porte est connectée, et son mot de passe est encore celui d'usine. Ce qu'il faut faire : [choix ex3-c] ○ le changer dès la première utilisation ○ l'écrire sur la porte ○ rien, un mot de passe d'usine est sûr
