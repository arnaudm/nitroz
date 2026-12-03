---
titre: Programmer un objet par blocs
duree: 15 min
calculatrice: non
---

## Exercice 1 : Le vocabulaire

Écris la lettre de l'exemple qui correspond à chaque mot.
**a)** *si lumière* $< 30$ *alors* **b)** *répéter 5 fois* **c)** *quand le drapeau est cliqué* **d)** *score* **e)** *allumer la LED*

| *Exemple :* Action | Événement | Variable | Condition | Boucle |
|---|---|---|---|---|
| **e** | [texte ex1-a] | [texte ex1-b] | [texte ex1-c] | [texte ex1-d] |

## Exercice 2 : Que vaut la variable à la fin ?

Écris la valeur de la variable à la fin. *Exemple :* mettre n à 2, puis répéter 3 fois « ajouter 1 à n » → n = **5**.

::::colonnes
```
mettre score à 0
répéter 4 fois
    ajouter 3 à score
```

score = [nombre ex2-a court]

[colonne]

```
mettre x à 5
mettre x à x × 2
ajouter 1 à x
```

x = [nombre ex2-b court]
::::

## Exercice 3 : Le chauffage

```
quand le programme démarre
répéter indéfiniment
    mettre température à (valeur du capteur)
    si température < 19 alors
        allumer le chauffage
    sinon
        éteindre le chauffage
```

Que fait le chauffage pour chaque température ? Écris *allumé* ou *éteint*. *Exemple :* 12 °C → **allumé** ($12 < 19$).

| 17 °C | 22 °C | 19 °C |
|---|---|---|
| [texte ex3-a] | [texte ex3-b] | [texte ex3-c] |

## Exercice 4 : ET ou OU ? ⭐

Un four démarre avec le test : *si (porte fermée) **ET** (bouton appuyé) alors démarrer*. Coche ce que fait le four dans chaque cas.

| Cas | Porte fermée ? | Bouton appuyé ? | Il démarre | Il ne démarre pas |
|---|---|---|---|---|
| a) | oui | oui | [choix ex4-e] ○ | ○ |
| b) | oui | non | [choix ex4-f] ○ | ○ |
| c) | non | oui | [choix ex4-g] ○ | ○ |

Pourquoi le fabricant a-t-il choisi **ET** et pas **OU** ?

[rédaction ex4-d 1 ligne]
