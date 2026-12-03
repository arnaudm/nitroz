# Feuille 1

## Exercice 1

::: correction
ex1-a = C
ex1-b = E
ex1-c = D
ex1-d = A
ex1-e = B
:::

a) **C** : la chaleur de l'air · b) **E** : une personne qui passe · c) **D** : la distance d'un obstacle (l'écho des ultrasons) · d) **A** : une pièce arrivée au bout de sa course · e) **B** : l'eau dans la terre. La lettre F servait d'exemple.

## Exercice 2

::: correction
ex2-a = Acquérir
ex2-b = Traiter
ex2-c = Communiquer
ex2-d = Acquérir
ex2-e = Communiquer
ex2-f = Acquérir
:::

a) **Acquérir** : on tape le code · b) **Traiter** : il décide avec le programme · c) **Communiquer** : il affiche un message · d) **Acquérir** · e) **Communiquer** : il prévient par un son · f) **Acquérir** : il reçoit l'ordre envoyé par la télécommande.

## Exercice 3

::: correction
ex3-a = Oui ou non
ex3-b = Une valeur
ex3-c = Oui ou non
ex3-d = Une valeur
:::

a) **Oui ou non** : quelqu'un est là, ou personne · b) **Une valeur** : par exemple 21,5 °C · c) **Oui ou non** : la pièce est au bout, ou pas · d) **Une valeur** : une distance, par exemple 37 cm.

## Exercice 4

::: correction
ex4-a = microcontrôleur {article, presque}
ex4-b = les boutons ; le capteur de niveau
ex4-c = l'écran ; le buzzer
ex4-d = moteur électrique | moteur {article, presque}
ex4-e = la chaîne d'énergie
:::

1. Le **microcontrôleur** : il suit le programme et décide quand servir le repas.
2. **Les boutons** (l'utilisateur règle l'heure) et **le capteur de niveau** (il repère la réserve vide). L'écran communique ; le transistor distribue l'énergie.
3. **L'écran** (il affiche l'heure réglée) et **le buzzer** (il sonne quand la réserve est vide).
4. Le **moteur électrique** : c'est lui qui agit sur les croquettes.
5. **La chaîne d'énergie** : le moteur reçoit un ordre, mais il convertit l'énergie électrique en mouvement.

::: erreurs-frequentes
- Mettre l'**écran** dans « acquérir » : sauf s'il est tactile, il ne fait qu'afficher, il **communique**.
- Mettre le **moteur** dans la chaîne d'information parce qu'il obéit à un ordre : c'est un **actionneur**, il est dans la chaîne d'énergie.
- Confondre le **capteur à ultrasons** (une distance, une valeur) et le **détecteur de présence** (quelqu'un ou personne, oui ou non).
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = détecteur de présence
ex1-b = capteur de fin de course
ex1-c = capteur à ultrasons
ex1-d = capteur de température
:::

1. **Détecteur de présence** : il repère une personne qui passe.
2. **Capteur de fin de course** : il repère la porte arrivée au bout.
3. **Capteur à ultrasons** : il mesure la distance du mur.
4. **Capteur de température** : il mesure la chaleur de l'eau.

## Exercice 2

::: correction
ex2-a = information {presque}
ex2-b = acquérir {presque}
ex2-c = information {presque}
ex2-d = traiter {presque}
ex2-e = énergie {presque}
ex2-f = distribuer {presque}
ex2-g = énergie {presque}
ex2-h = convertir {presque}
ex2-i = information {presque}
ex2-j = communiquer {presque}
:::

| Constituant | Chaîne | Fonction |
|---|---|---|
| a) détecteur de présence | information | acquérir |
| b) microcontrôleur | information | traiter |
| c) relais | énergie | distribuer |
| d) moteur du ventilateur | énergie | convertir |
| e) voyant « en marche » | information | communiquer |

Le voyant ne sert pas à éclairer : il prévient l'utilisateur, il **communique**.

## Exercice 3

::: correction
ex3-a
  Attendu : les trois fonctions dans l'ordre **acquérir, traiter, communiquer**, avec les capteurs (humidité, température) sous acquérir, la **carte micro:bit** sous traiter, et l'écran ou le module Wi-Fi sous communiquer.
  Accepté : une seule ligne avec des flèches, sans cadres ; l'ordre envoyé au relais écrit sous communiquer ; un seul des deux capteurs, si l'autre n'est pas mis ailleurs.
  À revoir : un constituant de la chaîne d'énergie (panneau solaire, batterie, relais, pompe) sous une fonction ; les fonctions dans le désordre ; la carte sous acquérir.
ex3-b = une valeur
ex3-c
  Attendu : le capteur **mesure** l'humidité **en %** : c'est un nombre qui varie, pas seulement oui ou non.
  Accepté : un exemple de valeur (« 35 % »).
  À revoir : « il détecte s'il y a de l'eau » sans parler de mesure ni de pourcentage.
ex3-d
  Attendu : la pompe ne recueille ni ne traite d'information : elle **reçoit l'énergie** par le relais et **agit** (elle arrose) ; c'est un **actionneur** de la **chaîne d'énergie**.
  Accepté : « elle convertit l'électricité en mouvement de l'eau » ; « c'est elle qui fait le travail, la carte donne seulement l'ordre ».
  À revoir : « elle ne sert à rien » ; « elle est dans la chaîne d'information parce qu'elle reçoit un ordre ».
:::

1. Réponse modèle : **Acquérir** (capteur d'humidité, capteur de température) → **Traiter** (carte micro:bit) → **Communiquer** (écran, module Wi-Fi, ordre vers le relais).
2. **Une valeur**. Réponse modèle : *Le capteur mesure l'humidité du sol en %, c'est un nombre comme 35 %.*
3. Réponse modèle : *La pompe reçoit un ordre, mais c'est un actionneur : le relais lui envoie l'énergie et elle arrose les plantes. Elle appartient à la chaîne d'énergie.*

::: erreurs-frequentes
- Mettre le **relais** ou la **pompe** dans la chaîne d'information parce qu'ils reçoivent un ordre : le relais **distribue** l'énergie, la pompe **agit**.
- Mettre un **voyant** dans « convertir » alors qu'il prévient l'utilisateur : il **communique**.
- Oublier les flèches ou l'ordre acquérir → traiter → communiquer dans le schéma-bloc.
:::

::: pour-le-parent
La question 1 de l'exercice 3 est le pendant, pour l'information, de la question du brevet sur la chaîne d'énergie. Un bon réflexe à faire verbaliser : « qu'est-ce qui sent ? qu'est-ce qui décide ? qu'est-ce qui prévient ou donne l'ordre ? »
:::
