---
titre: Programmer un objet par blocs
duree: 20 min
---

## Exercice 1 : Écrire un algorithme

L'éclairage d'un couloir s'allume 30 secondes quand le détecteur de présence repère quelqu'un, puis s'éteint. Écris l'algorithme, une instruction par ligne, avec *répéter indéfiniment*, *si … alors*, *attendre*.

::::colonnes
*Exemple :* une sonnette.

```
répéter indéfiniment
    si le bouton est appuyé alors
        jouer la mélodie
```

[colonne]

Ton algorithme :

[rédaction ex1-a 4 lignes]
::::

## Exercice 2 : Le ventilateur automatique — comme au brevet ⭐

> **Document 1 — fonctionnement souhaité** *(document écrit pour l'exercice)*

| Variable température (°C) | Action | Valeur de vitesse |
|---|---|---|
| supérieure à 30 | allumer le voyant rouge | 100 |
| entre 25 et 30 | éteindre le voyant rouge | 50 |
| 25 ou moins | éteindre le voyant rouge | 0 |

1\. À l'aide du document 1, **écris** ce qui manque aux lignes (a) à (e), avec les mots du programme.

::::colonnes
```
quand le programme démarre
répéter indéfiniment
    mettre température à (valeur du capteur)
    si température > 30 alors
        mettre vitesse à 100
        allumer le voyant rouge
    sinon
        si  (a)  alors
            mettre vitesse à  (b)
            (c)
        sinon
            mettre vitesse à  (d)
            (e)
```

[colonne]

a) [texte ex2-a long]

b) [nombre ex2-b court]

c) [texte ex2-c long]

d) [nombre ex2-d court]

e) [texte ex2-e long]
::::

2\. Cite l'**entrée** et les deux **sorties**, dans l'ordre du programme.

Entrée : [texte ex2-f moyen] Sorties : [texte ex2-g moyen] puis [texte ex2-h moyen]
