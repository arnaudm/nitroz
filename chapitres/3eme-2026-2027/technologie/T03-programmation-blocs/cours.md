---
titre: Programmer un objet par blocs
---

## 1. Algorithme et programme

::: definition Algorithme et programme
Un **algorithme** est une suite d'instructions écrites en français pour résoudre un problème. Un **programme**, c'est cet algorithme traduit dans un langage que la carte comprend, par exemple des **blocs** (Scratch, mBlock, MakeCode).
:::

::: explication
Un algorithme, c'est une recette écrite en français : « casse les œufs, ajoute la farine, si la pâte est trop épaisse, ajoute du lait ». La carte ne lit pas le français. Le programme, c'est la même recette traduite dans sa langue, avec des blocs. Les étapes restent les mêmes, seule la langue change.

[plus simple]

Algorithme : les étapes en français. Programme : les mêmes étapes en blocs, pour la carte.
:::

::::colonnes
[figure structure-programme]

[colonne]

::: exemple Ce que fait ce programme
Au démarrage, il **répète sans arrêt** :
1. lire la distance mesurée par le capteur ;
2. **si** l'obstacle est à moins de 20 cm, allumer la LED rouge ;
3. **sinon**, l'éteindre.
:::

::: explication
C'est le radar de recul d'une voiture. Le capteur mesure la distance, la carte la compare à une limite : si l'obstacle est trop près, elle prévient, sinon elle ne fait rien. Et elle recommence sans arrêt, plusieurs fois par seconde, pour suivre l'obstacle qui se rapproche. Ici, la limite est 20 cm et l'alerte est une LED rouge.

[plus simple]

Mesurer, comparer à 20 cm, allumer ou éteindre, et recommencer sans arrêt.
:::
::::

## 2. Les briques d'un programme

| Notion | À quoi ça sert | Exemple |
|---|---|---|
| **Événement** | Déclencher une suite d'instructions | *quand le bouton A est appuyé* |
| **Variable** | Mémoriser une valeur : nombre, mot ou booléen (vrai / faux) | *mettre vitesse à 5* |
| **Condition** | Choisir selon un test | *si température > 30 alors … sinon …* |
| **Boucle** | Répéter des instructions | *répéter 4 fois*, *répéter indéfiniment*, *répéter jusqu'à* |
| **Opérateurs** | Calculer, comparer, combiner des tests | *+ − × ÷* ; *< > =* ; **ET**, **OU**, **NON** |
| **Sous-programme** | Regrouper des instructions sous un nom | *définir « ouvrir la porte »* |

## 3. Compléter un programme

::: methode Compléter un programme à partir d'un tableau (question du brevet)
1. Je repère la **variable testée** et les **valeurs limites** (seuils).
2. Une ligne du tableau = un « **si … alors** » ; les cas suivants vont dans les « **sinon** ».
3. Je recopie **exactement** les noms des variables et je vérifie les signes **<** et **>**.
:::

::: explication
Un tableau dit : « batterie en dessous de 10 % : LED rouge ; sinon : LED verte ». La variable testée est batterie, la limite est 10. La ligne du tableau devient : si batterie < 10 alors allumer la LED rouge, sinon allumer la LED verte. Si tu écris « charge » au lieu de « batterie », ou > au lieu de <, la carte ne fait pas ce qui est demandé.

[plus simple]

Une ligne du tableau = un « si … alors ». Les noms et les signes se recopient tels quels.
:::

::: piege
- **ET** : les deux tests doivent être vrais. **OU** : un seul suffit.
- *Répéter indéfiniment* ne s'arrête jamais ; *répéter 10 fois* s'arrête après 10 tours.
:::

::: explication
Pour sortir, il te faut tes clés ET ton téléphone : s'il en manque un, tu ne sors pas. Pour déverrouiller ton téléphone, ton code OU ton empreinte suffit : un seul des deux marche. Et une musique en boucle sur ta playlist ne s'arrête jamais toute seule, alors que 10 pompes, c'est fini après la dixième.

[plus simple]

ET : il faut les deux. OU : un seul suffit. Indéfiniment : sans fin. 10 fois : puis on s'arrête.
:::

::: retenir
- Événement → instructions → boucle, condition, variables
- **Si … alors … sinon** pour choisir ; **répéter** pour recommencer
- **Entrées** = données lues (capteurs, boutons) ; **sorties** = actions (moteur, LED, écran)
:::
