---
titre: Scratch : lire, compléter et corriger un programme
---

## 1. Les blocs à reconnaître

| Bloc | Ce qu'il fait |
|---|---|
| `demander « … » et attendre` | pose une question ; le nombre tapé est rangé dans **réponse** |
| `mettre x à 5` | x **vaut maintenant** 5 : l'ancienne valeur est effacée |
| `ajouter 2 à x` | x **augmente** de 2 |
| `dire x` | le lutin affiche la valeur de x |
| `(x * 3)`, `(x / 2)` | un calcul : `*` veut dire $\times$ et `/` veut dire $\div$ |
| `si x > 10 alors … sinon …` | condition vraie : les blocs sous **alors** ; fausse : ceux sous **sinon** |
| `répéter jusqu'à x = 0` | refait les blocs **jusqu'à** ce que la condition soit vraie |

## 2. Suivre un programme de calcul

::::colonnes
```
quand le drapeau vert est cliqué
demander « Nombre ? » et attendre
mettre x à réponse
mettre x à (x + 2)
mettre x à (x * 3)
dire x
```

[colonne]

::: methode Trouver le nombre affiché
1. Je suis le script **ligne par ligne**.
2. J'écris la valeur de x **après chaque ligne**.

*Exemple :* je choisis 4. x vaut 4, puis 6, puis 18. Le lutin dit **18**.
:::

::: explication
Pense au score dans un jeu : chaque ligne du script le change, et à la fin le lutin annonce le score final. Si tu sautes une ligne, tu perds le fil. Avec 4 : x vaut 4, on ajoute 2, x vaut 6, on multiplie par 3, x vaut 18.

[plus simple]

Une ligne, une valeur de x notée. La dernière est la réponse.
:::
::::

## 3. Tracer une figure avec le stylo

::::colonnes
```
stylo en position d'écriture
répéter 3 fois
    avancer de 100 pas
    tourner ↺ de 120 degrés
```

::: methode Polygone régulier à n côtés
**Répéter n fois** : avancer, tourner de **360° ÷ n**.\
*Carré :* $360 \div 4 = 90$ ; *triangle :* $360 \div 3 = 120$.
:::

::: explication
Fais le tour d'un pâté de maisons carré : à chaque coin, tu tournes d'un quart de tour, 90°. Après 4 coins, tu as fait un tour complet, 360°, et tu regardes de nouveau dans ta direction de départ. Pour n'importe quel polygone régulier, c'est pareil : le tour complet de 360° se partage entre les n coins.

[plus simple]

Un tour complet = 360°, partagé entre les n coins.
:::

[colonne]

[figure angle-tourner 52mm]
::::

## 4. Corriger un script

::::colonnes
::: methode
1. Je lis ce que le script **doit** faire.
2. Je le teste avec un nombre simple.
3. La **première ligne** qui dérape est à corriger.
:::

::: explication
C'est comme retrouver où tu t'es trompé de chemin : tu sais où tu voulais arriver, tu refais le trajet depuis le début, et le premier virage raté est celui à corriger. Les virages d'après semblent faux seulement parce que tu étais déjà perdu. Un nombre simple, comme 1 ou 2, rend les calculs faciles à vérifier.

[plus simple]

Teste avec un petit nombre et cherche la première ligne fausse.
:::

[colonne]

::: piege
- Triangle : tourner de **120°**, pas de 60°.
- `mettre` remplace x, `ajouter` l'augmente.
- Un bloc **sous** la boucle : fait une seule fois.
:::

::: explication
Le lutin tourne de l'angle extérieur, pas de l'angle du triangle : avec 60°, il ne tournerait pas assez et ne refermerait pas la figure. « Mettre x à 3 », c'est remettre ton score à 3 ; « ajouter 3 à x », c'est gagner 3 points de plus. Et un bloc placé sous la boucle, pas dedans, n'est fait qu'une fois, après toutes les répétitions.

[plus simple]

120° pour le triangle. Mettre remplace, ajouter augmente. Sous la boucle : une seule fois.
:::
::::

::: retenir
- Suivre un script : ligne par ligne, en notant la valeur de chaque variable
- `réponse` = le nombre tapé ; `*` = $\times$ ; `/` = $\div$
- Polygone régulier à n côtés : répéter n fois, tourner de 360 ÷ n degrés
- Corriger : tester avec un nombre simple, trouver la ligne qui dérape
:::
