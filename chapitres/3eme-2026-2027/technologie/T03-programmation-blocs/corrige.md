---
titre: Programmer un objet par blocs
---

# Feuille 1

## Exercice 1 : Le vocabulaire
Événement : **c** · Variable : **d** · Condition : **a** · Boucle : **b**

## Exercice 2 : Que vaut la variable ?
a) score = **12** (0 + 3 + 3 + 3 + 3) · b) x = **11** (5, puis 10, puis 11)

## Exercice 3 : Le chauffage
17 °C : **allumé** (17 < 19 est vrai) · 22 °C : **éteint** · 19 °C : **éteint**, car 19 < 19 est **faux** (piège classique : « strictement plus petit »).

## Exercice 4 : ET ou OU ?
oui/oui → **oui**, il démarre · oui/non → **non** · non/oui → **non**, il ne démarre pas

Avec **ET**, il faut que la porte soit fermée **et** que l'on appuie : c'est une **sécurité**. Avec **OU**, le four pourrait démarrer porte ouverte, ce qui serait dangereux.

La réponse doit contenir : avec ET, il faut les **deux conditions** (porte fermée) ; c'est une question de **sécurité** (avec OU, il démarrerait porte ouverte).

::: piege Erreurs fréquentes à surveiller
- Confondre **condition** et **boucle** : *si … alors* teste une fois, *répéter* recommence.
- Lire *mettre x à x × 2* comme « x vaut 2 » : on prend l'ancienne valeur de x (5) et on la double.
- Écrire *allumé* pour 19 °C : 19 < 19 est **faux**, le programme va dans le « sinon ».
- Croire qu'avec **ET** une seule condition suffit : il faut **les deux**.
:::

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

La réponse doit contenir : une boucle **répéter indéfiniment** ; **dedans**, un test **si une présence est détectée alors** ; dans le test, **allumer**, **attendre 30 secondes**, puis **éteindre**, dans cet ordre.

## Exercice 2 : Le ventilateur automatique
1. a) **température > 25** (on est déjà dans le « sinon » du premier test) · b) **50** · c) **éteindre le voyant rouge** · d) **0** · e) **éteindre le voyant rouge**
2. Entrée : **température** (mesurée par le capteur). Sorties, dans l'ordre du programme : **vitesse** (du ventilateur) puis **voyant rouge**.

::: piege Erreurs fréquentes à surveiller
- Mettre le test **avant** la boucle : le détecteur n'est alors regardé qu'une fois, au démarrage.
- Oublier *attendre 30 secondes* ou *éteindre l'éclairage* : la lumière s'éteindrait aussitôt, ou resterait allumée.
- Écrire *température > 30* une deuxième fois, ou se tromper de sens (*température < 25*) : on est déjà dans le « sinon » du premier test, donc on sait que la température vaut 30 ou moins.
- Changer le nom de la variable (*temp* au lieu de *température*) : au brevet, la correction vérifie que l'on utilise les **noms exacts** du document.
:::

::: astuce Pour le parent
Même structure que la question 4 du sujet de référence 2027 (un drone qui ralentit près d'un obstacle). La fiche de maths M20 (Scratch) utilise les mêmes notions.
:::
