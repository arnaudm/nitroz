---
titre: Programmer : variables, conditions, boucles
duree: 20 min
calculatrice: non
---

## Exercice 1 : QCM

Coche la bonne réponse. *Exemple :* le bloc *si … alors* → une condition.

1\. Une variable qui vaut seulement vrai ou faux est de type : [choix ex1-a] ○ nombre ○ mot ○ booléen

2\. Un programme qui démarre quand on appuie sur un bouton commence par : [choix ex1-b] ○ un événement ○ une boucle ○ une variable

3\. *Répéter indéfiniment* : [choix ex1-c] ○ s'arrête après un tour ○ s'arrête après 10 tours ○ ne s'arrête jamais

4\. *porte fermée* vaut vrai et *bouton appuyé* vaut faux. Le test *porte fermée* ET *bouton appuyé* est : [choix ex1-d] ○ vrai ○ faux

## Exercice 2 : Suivre une boucle

Écris seulement le nombre. *Exemple :* mettre x à 2, puis répéter 3 fois « mettre x à x × 2 » → x = [exemple=16]

::::colonnes
```
mettre vitesse à 0
répéter jusqu'à vitesse = 12
    mettre vitesse à vitesse + 3
```

a) Nombre de tours de la boucle : [nombre ex2-a court]

[colonne]

```
mettre niveau à 100
répéter 4 fois
    mettre niveau à niveau − 15
```

b) niveau = [nombre ex2-b court]
::::

## Exercice 3 : Le robot aspirateur 🎓

> **Document 1 — fonctionnement souhaité** *(document écrit pour l'exercice)*

| Valeur de la variable distance (cm) | Action | Valeur à affecter à la variable vitesse |
|---|---|---|
| inférieure à 10 | tourner à droite | 0 |
| entre 10 et 30 | avancer | 2 |
| 30 ou plus | avancer | 4 |

1\. À l'aide du document 1, **complète** les lignes (a) à (d) du programme, avec les mots du programme.

::::colonnes
```
quand le robot démarre
répéter indéfiniment
    mettre distance à (capteur à ultrasons)
    si distance < 10 alors
        mettre vitesse à 0
        tourner à droite
    sinon
        si  (a)  alors
            mettre vitesse à  (b)
            avancer
        sinon
            mettre vitesse à  (c)
            (d)
```

[colonne]

a) [texte ex3-a long]

b) [nombre ex3-b court]

c) [nombre ex3-c court]

d) [texte ex3-d moyen]
::::

2\. **Teste** ton programme. Valeur de *vitesse* quand la distance vaut 30 : [nombre ex3-e court]

3\. Valeur de *vitesse* quand la distance vaut 10 : [nombre ex3-f court]

4\. L'**entrée** du programme (la variable qui vient du capteur) : [texte ex3-g moyen]
