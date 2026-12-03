---
titre: Programmer : variables, conditions, boucles
duree: 15 min
calculatrice: non
---

## Exercice 1 : Le vocabulaire

Écris la lettre de l'exemple qui correspond à chaque mot.

**A.** *répéter 5 fois* · **B.** *allumer la LED* · **C.** *mettre vitesse à 3* · **D.** *quand le bouton rouge est appuyé* · **E.** *si distance* $< 20$ *alors*

*Exemple :* sortie (action) → [exemple=B]

::::colonnes
a) Événement : [texte ex1-a court]

b) Variable : [texte ex1-b court]

[colonne]

c) Condition : [texte ex1-c court]

d) Boucle : [texte ex1-d court]
::::

## Exercice 2 : Que vaut la variable à la fin ?

Écris seulement le nombre. *Exemple :* mettre x à 1, puis répéter 2 fois « mettre x à x + 5 » → x = [exemple=11]

::::colonnes
```
mettre points à 10
répéter 3 fois
    mettre points à points − 2
```

a) points = [nombre ex2-a court]

[colonne]

```
mettre n à 3
mettre n à n × 4
mettre n à n + 1
```

b) n = [nombre ex2-b court]
::::

## Exercice 3 : ET, OU, NON

La variable *température* vaut 25 et la variable *fenêtre ouverte* vaut **vrai**. Coche le résultat de chaque test. *Exemple :* *température* $< 30$ → Vrai.

| Test | Vrai | Faux |
|---|---|---|
| a) *température* $> 20$ ET *fenêtre ouverte* | [choix ex3-a] ○ | ○ |
| b) *température* $< 20$ ET *fenêtre ouverte* | [choix ex3-b] ○ | ○ |
| c) *température* $> 30$ OU *fenêtre ouverte* | [choix ex3-c] ○ | ○ |
| d) NON *fenêtre ouverte* | [choix ex3-d] ○ | ○ |

## Exercice 4 : Tester un programme d'arrosage 🎓

Ce qui est demandé : **arroser quand la terre est sèche (humidité inférieure à 30) et qu'il ne pleut pas**. Une élève a écrit ce programme :

```
répéter indéfiniment
    mettre humidité à (capteur d'humidité)
    mettre pluie à (capteur de pluie)
    si humidité < 30 OU NON pluie alors
        allumer la pompe
    sinon
        éteindre la pompe
```

1\. Coche ce que fait **son programme** dans chaque cas.

| Cas | Pompe allumée | Pompe éteinte |
|---|---|---|
| a) humidité = 20, pluie = faux | [choix ex4-a] ○ | ○ |
| b) humidité = 20, pluie = vrai | [choix ex4-b] ○ | ○ |
| c) humidité = 50, pluie = faux | [choix ex4-c] ○ | ○ |

2\. Le programme fait-il ce qui est demandé dans tous les cas ? [choix ex4-d] ○ oui ○ non

3\. L'opérateur à écrire à la place de **OU** : [texte ex4-e court]
