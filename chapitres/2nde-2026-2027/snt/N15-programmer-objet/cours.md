---
titre: Programmer un objet : acquérir une donnée, commander un actionneur
---

## 1. Acquérir des données

::::colonnes
::: definition
**Acquérir**, c'est lire la valeur d'un capteur : `t = lire_temperature()` range la mesure dans `t` (chaque carte a ses fonctions ; on suppose qu'elles existent). On mesure souvent plusieurs fois, à intervalles réguliers, et on garde les mesures dans une **liste** pour calculer une moyenne, un maximum, ou compter les mesures au-dessus d'un seuil.
:::

[colonne]

::: exemple Compter les mesures trop chaudes
```python
mesures = [21, 27, 24, 29]
nb = 0
for m in mesures:
    if m > 25:
        nb = nb + 1
print(nb)
```
27 et 29 dépassent 25 : il affiche `2`.
:::
::::

## 2. Commander un actionneur

::::colonnes
```python
t = lire_temperature()
if t > 26:
    ventilateur(100)
elif t > 22:
    ventilateur(50)
else:
    ventilateur(0)
```

[colonne]

::: methode Lire une commande à seuils
1. Je lis la mesure : par exemple, `t` vaut 24.
2. Je teste les seuils dans l'ordre : $24 > 26$ est faux, $24 > 22$ est vrai.
3. J'exécute le bloc trouvé : `ventilateur(50)` le fait tourner à 50 % de sa vitesse maximale.
:::
::::

## 3. Une table de correspondance

::::colonnes
::: definition
Un robot reçoit des **commandes** en texte. Une **table de correspondance** dit ce que chacune déclenche : la lettre choisit l'actionneur, le nombre la vitesse en %. `"A50"` : moteur A à 50 % ; `"B0"` : moteur B arrêté.
:::

::: piege
- `commande[1:]` est un **texte** : `int()` le change en nombre avant de calculer.
- On lit le capteur **dans** la boucle, sinon la mesure ne change pas.
- `ventilateur(50)` : 50 % de la vitesse maximale, pas 50 tours.
:::

[colonne]

```python
commande = "A75"
moteur = commande[0]
vitesse = int(commande[1:])
print(moteur, vitesse)
```

::: definition Décoder une commande
`commande[0]` est le premier caractère, `"A"` ; `commande[1:]`, tout ce qui suit, `"75"`. `int` en fait le nombre 75 : le programme affiche `A 75`.
:::
::::

::: retenir
- Acquérir : lire un capteur, souvent dans une boucle, et garder les mesures dans une liste.
- Commander : appeler la fonction d'un actionneur, selon des seuils testés dans l'ordre.
- Une table de correspondance traduit un texte reçu (`"A50"`) en action physique.
- `texte[0]` : le premier caractère ; `texte[1:]` : la suite ; `int()` : du texte au nombre.
:::
