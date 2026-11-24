---
titre: Programmer un objet par blocs
---

# Feuille 1

## Exercice 1 : Le vocabulaire
Événement : **c** · Variable : **d** · Condition : **a** · Boucle : **b**

## Exercice 2 : Que vaut la variable ?
a) score = **12** (0 + 3 + 3 + 3 + 3) · b) x = **11** (5, puis 10, puis 11)

## Exercice 3 : Le chauffage
17 °C : **s'allume** (17 < 19 est vrai) · 22 °C : **s'éteint** · 19 °C : **s'éteint**, car 19 < 19 est **faux** (piège classique : « strictement plus petit »).

## Exercice 4 : ET ou OU ?
oui/oui → **démarre** · oui/non → ne démarre pas · non/oui → **ne démarre pas**

Avec **ET**, il faut que la porte soit fermée **et** que l'on appuie : c'est une **sécurité**. Avec **OU**, le four pourrait démarrer porte ouverte, ce qui serait dangereux.

# Feuille 2

## Exercice 1 : L'algorithme
```
répéter indéfiniment
    si une présence est détectée alors
        allumer l'éclairage
        attendre 30 secondes
        éteindre l'éclairage
```

Toute réponse claire et dans le bon ordre est juste. Vérifier que le test est **dans** la boucle, sinon le détecteur n'est regardé qu'une fois.

## Exercice 2 : Le ventilateur automatique
1. a) **température > 25** (on est déjà dans le « sinon » du premier test) · b) **50** · c) **éteindre le voyant rouge** · d) **0** · e) **éteindre le voyant rouge**
2. Entrée : la **température** (mesurée par le capteur). Sorties : la **vitesse** du ventilateur et le **voyant rouge**.

::: piege Erreurs fréquentes à surveiller
- Écrire *température > 30* une deuxième fois, ou se tromper de sens (*température < 25*) : on est déjà dans le « sinon » du premier test, donc on sait que la température vaut 30 ou moins.
- Changer le nom de la variable (*temp* au lieu de *température*) : au brevet, la correction vérifie que l'on utilise les **noms exacts** du document.
:::

::: astuce Pour le parent
Même structure que la question 4 du sujet de référence 2027 (un drone qui ralentit près d'un obstacle). La fiche de maths M20 (Scratch) utilise les mêmes notions.
:::
