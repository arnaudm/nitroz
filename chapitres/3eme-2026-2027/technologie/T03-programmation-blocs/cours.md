---
titre: Programmer un objet par blocs
---

::: definition Algorithme et programme
Un **algorithme** est une suite d'instructions écrites en français pour résoudre un problème. Un **programme**, c'est cet algorithme traduit dans un langage que la carte comprend, par exemple des **blocs** (Scratch, mBlock, MakeCode).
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
::::

## 1. Les briques d'un programme

| Notion | À quoi ça sert | Exemple |
|---|---|---|
| **Événement** | Déclencher une suite d'instructions | *quand le bouton A est appuyé* |
| **Variable** | Mémoriser une valeur : nombre, mot ou booléen (vrai / faux) | *mettre vitesse à 5* |
| **Condition** | Choisir selon un test | *si température > 30 alors … sinon …* |
| **Boucle** | Répéter des instructions | *répéter 4 fois*, *répéter indéfiniment*, *répéter jusqu'à* |
| **Opérateurs** | Calculer, comparer, combiner des tests | *+ − × ÷* ; *< > =* ; **ET**, **OU**, **NON** |
| **Sous-programme** | Regrouper des instructions sous un nom | *définir « ouvrir la porte »* |

::: methode Compléter un programme à partir d'un tableau (question du brevet)
1. Je repère la **variable testée** et les **valeurs limites** (seuils).
2. Une ligne du tableau = un « **si … alors** » ; les cas suivants vont dans les « **sinon** ».
3. Je recopie **exactement** les noms des variables et je vérifie les signes **<** et **>**.
:::

::: piege
- **ET** : les deux tests doivent être vrais. **OU** : un seul suffit.
- *Répéter indéfiniment* ne s'arrête jamais ; *répéter 10 fois* s'arrête après 10 tours.
:::

::: retenir
- Événement → instructions → boucle, condition, variables
- **Si … alors … sinon** pour choisir ; **répéter** pour recommencer
- **Entrées** = données lues (capteurs, boutons) ; **sorties** = actions (moteur, LED, écran)
:::
