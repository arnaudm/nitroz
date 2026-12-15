---
titre: Systèmes embarqués : capteurs, actionneurs, IHM
duree: 15 min
---

## Exercice 1 : Capteur, actionneur ou IHM ?

Coche le rôle de chaque élément. *Exemple :* la sonde de température d'un four → Capteur

| Élément | Capteur | Actionneur | IHM |
|---|---|---|---|
| a) le moteur d'un volet roulant | [choix ex1-a] ○ | ○ | ○ |
| b) la cellule qui mesure la lumière autour d'un lampadaire | [choix ex1-b] ○ | ○ | ○ |
| c) l'écran tactile d'une machine à café | [choix ex1-c] ○ | ○ | ○ |
| d) la lampe d'un lampadaire | [choix ex1-d] ○ | ○ | ○ |
| e) le thermomètre d'un aquarium | [choix ex1-e] ○ | ○ | ○ |
| f) les boutons d'une télécommande | [choix ex1-f] ○ | ○ | ○ |

## Exercice 2 : Le chauffage d'un aquarium

::::colonnes
```python
while True:
    t = lire_temperature()
    if t < 24:
        chauffage_marche()
    else:
        chauffage_arret()
```

[colonne]

Coche ce que fait le chauffage pour chaque température mesurée, en °C. *Exemple :* 20 °C → Marche

| Température | Marche | Arrêt |
|---|---|---|
| a) 22 °C | [choix ex2-a] ○ | ○ |
| b) 24 °C | [choix ex2-b] ○ | ○ |
| c) 25,5 °C | [choix ex2-c] ○ | ○ |
::::

d) Le seuil de ce programme : [nombre ex2-d court] °C

e) La boucle `while True` s'arrête : [choix ex2-e] ○ quand l'eau atteint 24 °C ○ après un tour ○ jamais, tant que l'aquarium est allumé

## Exercice 3 : Sûreté, sécurité et repères

Coche la bonne réponse. *Exemple :* le smartphone arrive en → 2007

a) Le métro sans conducteur Météor (ligne 14 à Paris) est mis en service en : [choix ex3-a] ○ 1971 ○ 1998 ○ 2007

b) Les commandes d'un avion doivent fonctionner sans erreur et à temps. C'est : [choix ex3-b] ○ la sûreté ○ la sécurité

c) Un pirate prend le contrôle d'une caméra connectée. C'est un problème de : [choix ex3-c] ○ sûreté ○ sécurité

d) Comparé à celui d'un ordinateur, le processeur d'un objet est souvent : [choix ex3-d] ○ plus petit et moins rapide ○ plus gros et plus rapide ○ exactement le même
