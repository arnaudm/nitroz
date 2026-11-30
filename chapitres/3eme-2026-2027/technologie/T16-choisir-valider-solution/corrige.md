---
titre: Choisir des constituants et valider
---

# Feuille 1

## Exercice 1 : L'exigence est-elle respectée ?
a) **Non** : 1 h 45 min, c'est moins que 2 h. · b) **Oui** : 1 200 g = 1,2 kg, moins que 1,5 kg. · c) **Oui** : « au plus 40 € » accepte 40 € tout juste.

## Exercice 2 : Test ou simulation ?
a) **Test** : on mesure en vrai, sur le prototype. · b) **Simulation** : le logiciel calcule, rien n'est encore fabriqué. · c) **Test** : on charge la vraie étagère et on mesure.

## Exercice 3 : La roue et le moteur du robot
1. Sur le graphique, on part de 0,5 m/s sur l'axe vertical, on va jusqu'à chaque droite, puis on descend : roue 1 : **300 tr/min** · roue 2 : **200 tr/min** · roue 3 : **150 tr/min**.
2. **Roue 3** et **moteur A**. Réponse modèle : « Avec la roue 1, il faut 300 tr/min : seul le moteur C (350 tr/min) convient, il pèse 95 g. Avec la roue 2, il faut 200 tr/min : les moteurs B (60 g) et C conviennent. Avec la roue 3, il faut 150 tr/min : les trois moteurs conviennent, et le moteur A est le plus léger (45 g). Je choisis donc la roue 3 avec le moteur A. »\
   Attendu : les vitesses minimales lues (**300, 200, 150 tr/min**) comparées aux vitesses maximales des moteurs (180, 250, 350 tr/min) ; le moteur **A** (180 tr/min ≥ 150 tr/min) ne convient qu'avec la **roue 3** ; c'est le **plus léger** (45 g) ; le choix **roue 3 + moteur A**.

::: piege Erreurs fréquentes à surveiller
- Lire le graphique à l'envers : on part de la **vitesse du robot** (axe vertical), pas de la vitesse de rotation.
- Choisir le moteur C parce qu'il est le plus rapide : l'exigence 2 demande le **plus léger**, une fois l'exigence 1 respectée.
- Oublier que « au plus 40 € » accepte 40 € : la limite elle-même est permise.
:::

# Feuille 2

## Exercice 1 : Critère et niveau
a) **masse**, **au plus** (« pas plus de 300 g »). · b) **vitesse**, **au moins** (« minimum »). · c) **prix**, **au plus** (« pas plus de 60 € »).

## Exercice 2 : Valider par simulation
a) **5 mm** : les épaisseurs 3 mm (6,0 mm) et 4 mm (2,5 mm) plient trop. Il reste 5 mm (1,3 mm) et 6 mm (0,8 mm) : 5 mm est la plus légère (100 g).

b) **Ne pas imprimer pour rien** : la simulation permet de choisir avant de fabriquer. Elle n'est pas toujours exacte, et on fait ensuite un test sur la vraie pièce.

## Exercice 3 : La batterie du drone
1. **Batterie B**. Réponse modèle : « La batterie A est éliminée car son autonomie est de 18 min (moins de 20 min), et la C car elle pèse 390 g (plus de 300 g). Il reste B (280 g) et D (295 g) : je choisis B, la plus légère. »\
   Attendu : l'élimination de **A** (18 min < 20 min) et de **C** (390 g > 300 g) ; la comparaison des masses de **B (280 g)** et **D (295 g)** ; le choix de **B**.
2. **22 min** : $(21{,}5 + 22{,}0 + 22{,}5) \div 3 = 66 \div 3 = 22$. **2 min** : $24 - 22 = 2$.
3. Réponse modèle : « Oui. La durée moyenne mesurée est de 22 min, plus que les 20 min demandées. Elle est un peu inférieure aux 24 min annoncées, mais l'exigence 1 reste respectée. »\
   Attendu : **oui** ; la moyenne de **22 min** est **supérieure ou égale à 20 min** ; on compare la mesure à l'**exigence**, pas à la valeur annoncée.

::: piege Erreurs fréquentes à surveiller
- Choisir la batterie A parce qu'elle est la plus légère : elle ne respecte pas l'exigence 1 (18 min).
- Conclure « non validé » parce que le drone vole moins que les 24 min annoncées : c'est l'**exigence** (20 min) qui compte.
- Prendre l'épaisseur 6 mm « pour être sûr » : elle respecte l'exigence, mais elle n'est pas la plus légère.
:::
