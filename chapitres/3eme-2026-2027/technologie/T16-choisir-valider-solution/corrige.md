# Feuille 1

## Exercice 1

::: correction
ex1-a = Non
ex1-b = Oui
ex1-c = Oui
:::

a) **Non** : 1 h 45 min, c'est moins que 2 h. · b) **Oui** : 1 200 g = 1,2 kg, moins que 1,5 kg. · c) **Oui** : « au plus 40 € » accepte 40 € tout juste.

## Exercice 2

::: correction
ex2-a = Test
ex2-b = Simulation
ex2-c = Test
:::

a) **Test** : on mesure en vrai, sur le prototype. · b) **Simulation** : le logiciel calcule, rien n'est encore fabriqué. · c) **Test** : on charge la vraie étagère et on mesure.

## Exercice 3

::: correction
ex3-a = 300 {±10}
ex3-b = 200 {±10}
ex3-c = 150 {±10}
ex3-d = 3
ex3-e = A | moteur A
ex3-f
  Attendu : les vitesses minimales lues (**300, 200, 150 tr/min**) comparées aux vitesses maximales des moteurs (180, 250, 350 tr/min) ; le moteur **A** (180 tr/min, plus que 150 tr/min) ne convient qu'avec la **roue 3** ; c'est le **plus léger** (45 g).
  Accepté : seulement la roue 3 et les trois moteurs comparés, si le moteur A est justifié par sa masse et sa vitesse.
  À revoir : le moteur C choisi parce qu'il est le plus rapide ; un choix sans valeur ; la vitesse du robot lue à la place de la rotation.
:::

1. Sur le graphique, on part de 0,5 m/s sur l'axe vertical, on va jusqu'à chaque droite, puis on descend : roue 1 : **300 tr/min** · roue 2 : **200 tr/min** · roue 3 : **150 tr/min**.
2. Roue **3** et moteur **A**. Réponse modèle : « Avec la roue 1, il faut 300 tr/min : seul le moteur C (350 tr/min) convient, il pèse 95 g. Avec la roue 2, il faut 200 tr/min : les moteurs B (60 g) et C conviennent. Avec la roue 3, il faut 150 tr/min : les trois moteurs conviennent, et le moteur A est le plus léger (45 g). Je choisis donc la roue 3 avec le moteur A. »

::: erreurs-frequentes
- Lire le graphique à l'envers : on part de la **vitesse du robot** (axe vertical), pas de la vitesse de rotation.
- Choisir le moteur C parce qu'il est le plus rapide : l'exigence 2 demande le **plus léger**, une fois l'exigence 1 respectée.
- Oublier que « au plus 40 € » accepte 40 € : la limite elle-même est permise.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = masse {article, presque}
ex1-b = Au plus
ex1-c = vitesse {article, presque}
ex1-d = Au moins
ex1-e = prix {article, presque}
ex1-f = Au plus
:::

a) **masse**, **au plus** (« pas plus de 300 g »). · b) **vitesse**, **au moins** (« minimum »). · c) **prix**, **au plus** (« pas plus de 60 € »).

## Exercice 2

::: correction
ex2-a = 5 {unité mm}
ex2-b = ne pas imprimer pour rien
:::

a) **5 mm** : les épaisseurs 3 mm (6,0 mm) et 4 mm (2,5 mm) plient trop. Il reste 5 mm (1,3 mm) et 6 mm (0,8 mm) : 5 mm est la plus légère (100 g).

b) **Ne pas imprimer pour rien** : la simulation permet de choisir avant de fabriquer. Elle n'est pas toujours exacte, et on fait ensuite un test sur la vraie pièce.

## Exercice 3

::: correction
ex3-a = B | batterie B
ex3-b
  Attendu : l'élimination de **A** (18 min, moins que 20 min) et de **C** (390 g, plus que 300 g) ; la comparaison des masses de **B (280 g)** et **D (295 g)**.
  Accepté : les éliminations rappelées en une phrase, si les masses de B et D sont comparées.
  À revoir : A choisi parce qu'elle est la plus légère ; C choisi pour son autonomie ; un choix sans valeur.
ex3-c = 22 {unité min}
ex3-d = 2 {unité min}
ex3-f = oui
ex3-e
  Attendu : la moyenne de **22 min** est **supérieure ou égale à 20 min** ; on compare la mesure à l'**exigence**, pas à la valeur annoncée.
  Accepté : chaque vol (21,5 ; 22,0 ; 22,5 min) comparé à 20 min.
  À revoir : « non, car le drone vole moins que les 24 min annoncées » ; une réponse sans valeur.
:::

1. **Batterie B**. Réponse modèle : « La batterie A est éliminée car son autonomie est de 18 min (moins de 20 min), et la C car elle pèse 390 g (plus de 300 g). Il reste B (280 g) et D (295 g) : je choisis B, la plus légère. »
2. **22 min** : $(21{,}5 + 22{,}0 + 22{,}5) \div 3 = 66 \div 3 = 22$. **2 min** : $24 - 22 = 2$.
3. **Oui**. Réponse modèle : « La durée moyenne mesurée est de 22 min, plus que les 20 min demandées. Elle est un peu inférieure aux 24 min annoncées, mais l'exigence 1 reste respectée. »

::: erreurs-frequentes
- Choisir la batterie A parce qu'elle est la plus légère : elle ne respecte pas l'exigence 1 (18 min).
- Conclure « non validé » parce que le drone vole moins que les 24 min annoncées : c'est l'**exigence** (20 min) qui compte.
- Prendre l'épaisseur 6 mm « pour être sûr » : elle respecte l'exigence, mais elle n'est pas la plus légère.
:::
