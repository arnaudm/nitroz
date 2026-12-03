---
titre: Scratch : lire, compléter et corriger un programme
duree: 20 min
calculatrice: non
---

## Exercice 1 : Échauffement : que dit le lutin ?

Écris le nombre que dit le lutin. *Exemple :* `mettre n à 0`, `répéter 3 fois` : `ajouter 5 à n`, `dire n` : il dit 15.

::::colonnes
```
mettre n à 1
répéter 4 fois
    mettre n à (n * 2)
dire n
```

a) Le lutin dit : [nombre ex1-a court]

[colonne]

```
mettre total à 0
mettre k à 1
répéter 3 fois
    ajouter k à total
    ajouter 1 à k
dire total
```

b) Le lutin dit : [nombre ex1-b court]
::::

## Exercice 2 : Reconnaître la figure

Coche la figure tracée. *Exemple :* `répéter 4 fois` : `avancer de 50 pas`, `tourner ↻ de 90 degrés` trace un carré.

::::colonnes
```
répéter 3 fois
    avancer de 80 pas
    tourner ↻ de 120 degrés
```

a) [choix ex2-a] ○ carré ○ triangle ○ rectangle ○ hexagone

[colonne]

```
répéter 6 fois
    avancer de 40 pas
    tourner ↻ de 60 degrés
```

b) [choix ex2-b] ○ carré ○ triangle ○ rectangle ○ hexagone
::::

## Exercice 3 : Corriger une ligne

Tom veut ajouter 3 au nombre choisi, puis multiplier par 4. Les deux calculs du script sont justes, mais le lutin n'annonce pas le bon résultat. *Exemple :* s'il choisit 1, il doit obtenir 16.

::::colonnes
```
1  quand le drapeau vert est cliqué
2  demander « Nombre ? » et attendre
3  mettre x à (réponse + 3)
4  mettre y à (x * 4)
5  dire x
```

[colonne]

a) Avec 2, le lutin dit : [nombre ex3-a court]

b) Ligne à corriger n° [nombre ex3-b court]

c) Ligne corrigée, sans ajouter de calcul : [texte ex3-c moyen]
::::

## Exercice 4 : Le triangle d'Emma 🎓

Emma veut tracer un triangle équilatéral de côté 50 pas. Voici son script.

::::colonnes
```
1  quand le drapeau vert est cliqué
2  stylo en position d'écriture
3  répéter 3 fois
4      avancer de 50 pas
5      tourner ↺ de 60 degrés
```

[colonne]

1\. Ce script trace : [choix ex4-a] ○ un triangle équilatéral ○ une ligne qui ne se ferme pas ○ un hexagone

2\. Ligne à corriger n° [nombre ex4-b court]

3\. Angle corrigé : [nombre ex4-c court] degrés
::::

4\. Pour un hexagone régulier, une seule ligne du script **de départ** change. Écris-la comme « 4 : avancer de 50 pas » : [texte ex4-d long]

5\. Quelle longueur totale, en pas, le stylo trace-t-il pour cet hexagone ? [nombre ex4-e court]
