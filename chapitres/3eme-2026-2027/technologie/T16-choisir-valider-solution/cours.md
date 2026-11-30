---
titre: Choisir des constituants et valider
---

## 1. Lire les documents techniques

::::colonnes
::: definition Exigence
Le **cahier des charges** liste les **exigences**. Une exigence = un **critère** + un **niveau** : « masse : **1,5 kg au plus** ».
- **au plus** ($\leq$) : ne pas dépasser ;
- **au moins** ($\geq$) : atteindre ou dépasser.
:::

::: explication
Pour un manège, la pancarte dit : « taille : 1,40 m au moins ». Le critère, c'est la taille ; le niveau, c'est 1,40 m. Si tu mesures 1,40 m pile, tu montes : « au moins » accepte la valeur exacte. Dans un ascenseur, « 8 personnes au plus » : 8, c'est bon ; 9, c'est trop.

[plus simple]

Au plus : pas plus que la limite. Au moins : pas moins que la limite. La limite elle-même est acceptée.
:::

[colonne]

::: definition Fiche technique
Elle donne les **caractéristiques** chiffrées d'un constituant : tension (V), vitesse de rotation (tr/min), masse, autonomie, prix… sous forme de **tableau** ou de **graphique**.
:::

::: explication
C'est comme la fiche d'un joueur dans un jeu de foot : vitesse 85, tir 70, endurance 60. Tu ne le choisis pas à sa photo, mais à ses chiffres. Pour un moteur, les chiffres sont sa vitesse de rotation, sa masse ou son prix.

[plus simple]

La fiche technique, ce sont les chiffres d'une pièce. On choisit avec eux.
:::
::::

## 2. Choisir un constituant

::::colonnes
::: methode Choisir un constituant
1. Je relève chaque **exigence** et sa limite.
2. Pour chacun : respectée, **oui** ou **non** ?
3. J'**élimine** ceux qui ont un « non ».
4. Je **départage** : « le plus … possible ».
5. Je **justifie** avec les valeurs.
:::

::: explication
Tu cherches un sac de sport : il doit contenir au moins 30 litres, et tu veux le plus léger. D'abord, tu enlèves tous les sacs trop petits. Ensuite seulement, parmi ceux qui restent, tu prends le plus léger. Si tu prenais d'abord le plus léger, il pourrait être trop petit.

[plus simple]

D'abord j'élimine ce qui ne respecte pas une exigence, ensuite je départage.
:::

::: astuce Lire un graphique
Je pars de la valeur exigée sur l'axe vertical, je vais à l'horizontale jusqu'à la courbe, puis je descends lire l'axe horizontal.
:::

::: explication
C'est comme lire un plan de métro : tu pars de ta station, tu suis la ligne jusqu'au croisement, puis tu lis le nom de la correspondance. Sur un graphique, tu pars de la vitesse demandée, tu glisses à l'horizontale jusqu'à la courbe de ta roue, puis tu descends tout droit lire la vitesse de rotation du moteur qu'il faut.

[plus simple]

Je pars de ce qu'on demande, je touche la courbe, je descends lire la réponse.
:::

[colonne]

::: exemple Choisir un moteur
Exigences : vitesse de rotation **au moins 150 tr/min** ; le moteur le **plus léger** possible.

| Moteur | A | B | C |
|---|---|---|---|
| Vitesse (tr/min) | 120 | 180 | 240 |
| Masse (g) | 30 | 45 | 70 |

A : $120 < 150$, éliminé. B et C conviennent ; B est plus léger ($45 < 70$) : **moteur B**.
:::

::: explication
Le moteur A est le plus léger, mais il ne tourne pas assez vite : 120 tours par minute, alors qu'il en faut au moins 150. Il est éliminé d'abord. Il reste B et C, qui tournent tous les deux assez vite. On prend alors le plus léger des deux : B, avec 45 g.

[plus simple]

A trop lent, éliminé. Entre B et C, le plus léger : B.
:::
::::

## 3. Valider une solution

[figure demarche-validation 165mm]

::::colonnes
::: definition Tester ou simuler
**Valider** : vérifier que la solution respecte le cahier des charges.
- **Test** : un essai réel sur un **prototype**, avec un protocole et un instrument de mesure.
- **Simulation** : un calcul sur ordinateur avec un **modèle numérique** (flexion d'une pièce en CAO, robot virtuel). Rapide, sans rien fabriquer.
:::

::: explication
Avant de construire un pont, les ingénieurs le testent sur ordinateur : le logiciel calcule de combien il plie sous le poids des camions. C'est la simulation. Une fois construit, on fait rouler de vrais camions dessus et on mesure : c'est le test. La simulation évite de fabriquer pour rien ; le test vérifie en vrai.

[plus simple]

Simuler : essayer sur ordinateur. Tester : essayer en vrai sur un prototype.
:::

[colonne]

::: piege
- Viser le meilleur : il suffit de **respecter** l'exigence.
- Comparer dans des **unités différentes** : 0,6 kg = 600 g.
- Confondre au plus et au moins.
:::

::: explication
Pour aller au collège à vélo, pas besoin d'un vélo de course à 3 000 € : il te faut juste un vélo qui roule bien. Et si une fiche dit 0,6 kg et une autre 550 g, il faut d'abord tout mettre en grammes : 600 g contre 550 g. Sinon, on croit que 0,6 est plus petit que 550.

[plus simple]

Suffisant, pas le meilleur. Les mêmes unités avant de comparer.
:::

::: retenir
- Exigence = **critère + niveau**
- Choisir : **éliminer**, puis **départager**
- Valider : **test** réel ou **simulation**
:::
::::
