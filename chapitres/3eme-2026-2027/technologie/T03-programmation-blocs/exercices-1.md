---
titre: Programmer un objet par blocs
duree: 15 min
---

## Exercice 1 : Le vocabulaire

Écris la lettre de l'exemple qui correspond à chaque mot.
**a)** *si lumière < 30 alors* **b)** *répéter 5 fois* **c)** *quand le drapeau est cliqué* **d)** *score*

| Événement | Variable | Condition | Boucle |
|---|---|---|---|
| [...=c] | [...=d] | [...=a] | [...=b] |

## Exercice 2 : Que vaut la variable à la fin ?

::::colonnes
```
mettre score à 0
répéter 4 fois
    ajouter 3 à score
```

score = [...=12]

[colonne]

```
mettre x à 5
mettre x à x × 2
ajouter 1 à x
```

x = [...=11]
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

Que fait le chauffage pour chaque température ? Écris *allumé* ou *éteint*.

| 17 °C | 22 °C | 19 °C |
|---|---|---|
| [...=allumé] | [...=éteint] | [...=éteint] |

## Exercice 4 : ET ou OU ? ⭐

Un four démarre avec le test : *si (porte fermée) **ET** (bouton appuyé) alors démarrer*. Complète par *oui* ou *non*.

| Porte fermée ? | Bouton appuyé ? | Le four démarre ? |
|---|---|---|
| oui | oui | [...=oui] |
| oui | non | [...=non] |
| non | oui | [...=non] |

Pourquoi le fabricant a-t-il choisi **ET** et pas **OU** ?

[lignes 1]
