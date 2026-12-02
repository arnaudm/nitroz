# Feuille 1

## Exercice 1

::: correction
ex1-a = mètre ruban
ex1-b = balance
ex1-c = multimètre
ex1-d = thermomètre
:::

a) **mètre ruban** : une longueur, en cm ou en m. · b) **balance** : une masse, en g ou en kg. · c) **multimètre** : une tension électrique, en volts (V). · d) **thermomètre** : une température, en °C.

## Exercice 2

::: correction
ex2-a = 3
ex2-b = 1
ex2-c = 4
ex2-d = 2
:::

Dans l'ordre du tableau : **3, 1, 4, 2**.
1. Charger complètement la batterie (pour partir toujours des mêmes conditions).
2. Allumer la lampe et lancer le chronomètre en même temps.
3. Arrêter le chronomètre quand la lampe s'éteint, noter la durée.
4. Recommencer 2 fois, puis calculer la moyenne.

## Exercice 3

::: correction
ex3-a = 12,3 {unité min}
ex3-b = 0,7 {unité min}
ex3-c = oui
:::

a) **12,3 min** : $(12{,}4 + 11{,}9 + 12{,}6) \div 3 = 36{,}9 \div 3 = 12{,}3$.

b) **0,7 min** : $13 - 12{,}3 = 0{,}7$. Le drone vole un peu moins longtemps qu'annoncé.

c) **Oui** : $12{,}3 \geq 12$. Un des essais (11,9 min) est en dessous, mais c'est la **moyenne** qui compte.

## Exercice 4

::: correction
ex4-a = 1
ex4-b = 1
ex4-c = 4
ex4-d = 100 {unité cm}
ex4-f = oui
ex4-e
  Attendu : à **30 cm**, le capteur affiche **31 cm**, soit un écart de **1 cm**, moins que les **2 cm** annoncés.
  Accepté : la remarque que l'écart de 4 cm à 100 cm ne gêne pas cet usage, en plus.
  À revoir : « non, car à 100 cm l'écart est de 4 cm » (le robot s'arrête à 30 cm) ; une réponse sans valeur.
:::

1. **1 cm** ($21 - 20$) · **1 cm** ($50 - 49$) · **4 cm** ($104 - 100$).
2. **100 cm** : l'écart de 4 cm dépasse les 2 cm annoncés.
3. **Oui**. Réponse modèle : « À 30 cm, le capteur affiche 31 cm : l'écart est de 1 cm, moins que les 2 cm annoncés. Il est conforme à la distance où le robot doit s'arrêter. Il ne l'est pas à 100 cm, mais le robot n'a pas besoin de cette distance pour s'arrêter. »

::: erreurs-frequentes
- Conclure « le capteur ne marche pas » à cause d'une seule mesure : on regarde **où** il est précis, et si c'est là qu'on en a besoin.
- Inverser deux étapes du protocole : on lance le chronomètre **en même temps** qu'on allume la lampe, sinon la mesure est fausse.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = vitesse
ex1-b = masse
ex1-c = température
ex1-d = distance
:::

a) **vitesse** (25 km/h) · b) **masse** (10 kg) · c) **température** (45 °C) · d) **distance** (500 m). L'unité de l'exigence donne la grandeur.

## Exercice 2

::: correction
ex2-a = distance non mesurée ; une seule mesure ; résultat sans unité
ex2-b
  Attendu : **quand** arrêter le chronomètre (le robot franchit la **ligne d'arrivée**) et la **distance** parcourue, mesurée.
  Accepté : n'importe quelle distance précise (« à 2 m du départ », « au bout de 5 m ») ; « l'avant du robot » ou « le robot ».
  À revoir : « arrêter le chronomètre à la fin » sans dire quand ni où ; une distance sans repère d'arrivée.
:::

a) Les trois défauts : la **distance** n'est pas mesurée (sans elle, pas de vitesse), la mesure n'est faite **qu'une fois**, et « 6 » n'a **pas d'unité**. Le chronomètre, lui, est le bon instrument pour mesurer la durée.

b) Réponse modèle : « Arrêter le chronomètre quand l'avant du robot franchit la ligne d'arrivée, placée à 2 m du départ. »

## Exercice 3

::: correction
ex3-a
  Attendu : des étapes numérotées : le **capteur** et le **thermomètre de référence** dans la **même eau** ; la **comparaison** des deux valeurs (écart) ; la mesure à **plusieurs températures** (glaçons, ambiante, bouilloire) ; chaque écart comparé à **0,5 °C**.
  Accepté : « attendre que les valeurs se stabilisent » en plus ; deux températures au lieu de trois.
  À revoir : une seule mesure à une seule température ; le thermomètre de référence oublié ; des étapes dans le désordre.
ex3-b = 35,8 {unité °C}
ex3-c = 0,8 {unité °C}
ex3-e = non
ex3-d
  Attendu : l'écart de **0,8 °C à 35 °C** dépasse **0,5 °C**.
  Accepté : les écarts à 5 °C (0,3 °C) et à 20 °C (0,4 °C) cités en plus.
  À revoir : « conforme car deux écarts sur trois le sont » ; une réponse sans valeur.
:::

1. Réponse modèle :
   1. Mettre de l'eau et des glaçons dans le récipient.
   2. Plonger le capteur et le thermomètre de référence côte à côte dans l'eau, attendre que les valeurs ne bougent plus.
   3. Noter la température du thermomètre de référence et celle du capteur, puis calculer l'écart.
   4. Recommencer avec de l'eau à température ambiante, puis avec de l'eau chauffée à la bouilloire.
   5. Conclure : le capteur est conforme si chaque écart est inférieur ou égal à 0,5 °C.
2. **35,8 °C** : $(35{,}7 + 35{,}9 + 35{,}8) \div 3 = 107{,}4 \div 3 = 35{,}8$. **0,8 °C** : $35{,}8 - 35{,}0 = 0{,}8$.
3. **Non**. Réponse modèle : « À 5 °C et à 20 °C, les écarts sont de 0,3 °C et 0,4 °C, moins que 0,5 °C. Mais à 35 °C, l'écart est de 0,8 °C, plus que 0,5 °C : le capteur n'est pas assez précis quand il fait chaud, justement quand la serre doit ouvrir son toit. »

::: erreurs-frequentes
- Faire une seule mesure, à une seule température : on ne vérifie alors la précision qu'en un point.
- Oublier le **thermomètre de référence** : sans valeur connue, on ne peut pas calculer d'écart.
- Conclure « conforme » parce que deux écarts sur trois le sont : il suffit d'un écart trop grand.
:::
