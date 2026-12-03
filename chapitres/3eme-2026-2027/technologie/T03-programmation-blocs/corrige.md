# Feuille 1

## Exercice 1

::: correction
ex1-a = c
ex1-b = d
ex1-c = a
ex1-d = b
:::

Événement : **c** · Variable : **d** · Condition : **a** · Boucle : **b**

## Exercice 2

::: correction
ex2-a = 12
ex2-b = 11
:::

a) score = **12** (0 + 3 + 3 + 3 + 3) · b) x = **11** (5, puis 10, puis 11)

## Exercice 3

::: correction
ex3-a = allumé {presque}
ex3-b = éteint {presque}
ex3-c = éteint {presque}
:::

17 °C : **allumé** ($17 < 19$ est vrai) · 22 °C : **éteint** · 19 °C : **éteint**, car $19 < 19$ est **faux** (piège classique : « strictement plus petit »).

## Exercice 4

::: correction
ex4-e = Il démarre
ex4-f = Il ne démarre pas
ex4-g = Il ne démarre pas
ex4-d
  Attendu : avec ET, il faut les **deux conditions** (la porte fermée et le bouton appuyé) ; c'est une question de **sécurité** : avec OU, le four démarrerait **porte ouverte**.
  Accepté : « pour ne pas se brûler » ou « pour éviter un accident » pour la sécurité.
  À revoir : « avec ET, une seule condition suffit » ; une réponse sans la porte ouverte ni la sécurité.
:::

a) **Il démarre** : les deux conditions sont vraies · b) **Il ne démarre pas** · c) **Il ne démarre pas** : une seule condition vraie ne suffit pas avec ET.

Question sur ET et OU, réponse modèle : *Avec ET, il faut que la porte soit fermée et que l'on appuie : c'est une sécurité. Avec OU, le four pourrait démarrer porte ouverte, ce qui serait dangereux.*

::: erreurs-frequentes
- Confondre **condition** et **boucle** : *si … alors* teste une fois, *répéter* recommence.
- Lire *mettre x à x × 2* comme « x vaut 2 » : on prend l'ancienne valeur de x (5) et on la double.
- Écrire *allumé* pour 19 °C : $19 < 19$ est **faux**, le programme va dans le « sinon ».
- Croire qu'avec **ET** une seule condition suffit : il faut **les deux**.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a
  Attendu : une boucle **répéter indéfiniment** ; **dans** la boucle, un test **si une présence est détectée alors** ; dans le test, **allumer**, **attendre 30 secondes**, puis **éteindre**, dans cet ordre.
  Accepté : d'autres mots clairs (« si quelqu'un passe », « allumer la lumière ») ; « attendre 30 s ».
  À revoir : le test placé avant la boucle ; « attendre » ou « éteindre » oublié ; les instructions dans le désordre.
:::

Réponse modèle :

```
répéter indéfiniment
    si une présence est détectée alors
        allumer l'éclairage
        attendre 30 secondes
        éteindre l'éclairage
```

Toute réponse claire et dans le bon ordre est juste. Le test doit être **dans** la boucle, sinon le détecteur n'est regardé qu'une fois.

## Exercice 2

::: correction
ex2-a = température > 25 | 25 < température
ex2-b = 50
ex2-c = éteindre le voyant rouge {presque}
ex2-d = 0
ex2-e = éteindre le voyant rouge {presque}
ex2-f = température | capteur de température {article, presque}
ex2-g = vitesse | moteur | ventilateur | vitesse du ventilateur {article, presque}
ex2-h = voyant rouge | voyant {article, presque}
:::

1. a) **température** $> 25$ (on est déjà dans le « sinon » du premier test) · b) **50** · c) **éteindre le voyant rouge** · d) **0** · e) **éteindre le voyant rouge**
2. Entrée : **température** (mesurée par le capteur de température). Sorties, dans l'ordre du programme : **vitesse** (du moteur du ventilateur) puis **voyant rouge**. Nommer le constituant (le capteur, le moteur, le voyant) est juste aussi.

::: erreurs-frequentes
- Mettre le test **avant** la boucle : le détecteur n'est alors regardé qu'une fois, au démarrage.
- Oublier *attendre 30 secondes* ou *éteindre l'éclairage* : la lumière s'éteindrait aussitôt, ou resterait allumée.
- Écrire *température* $> 30$ une deuxième fois, ou se tromper de sens (*température* $< 25$) : on est déjà dans le « sinon » du premier test, donc on sait que la température vaut 30 ou moins.
- Changer le nom de la variable (*temp* au lieu de *température*) : au brevet, la correction vérifie que l'on utilise les **noms exacts** du document.
:::

::: pour-le-parent
Même structure que la question 4 du sujet de référence 2027 (un drone qui ralentit près d'un obstacle). La fiche de maths M20 (Scratch) utilise les mêmes notions.
:::
