# Feuille 1

## Exercice 1

::: correction
ex1-a = 9 {unité h}
ex1-b = 45 {unité min}
ex1-c = 12 {unité s}
ex1-d = 7
ex1-e = 1 035,2 {unité m}
ex1-f = oui
:::

- a) Champ 1, `094512` : 09 h 45 min 12 s.
- b) Champ 7, `07`. c) Champ 9, `1035.2`, suivi de `M` pour mètres.
- d) Le champ 6 vaut `1` : une position a été trouvée.

## Exercice 2

::: correction
ex2-a = 45
ex2-b = 50,412
ex2-c = 45,840
ex2-d = 6,873
ex2-e = au nord de l'équateur, à l'est de Greenwich
:::

- a) `4550.412` : deux chiffres de degrés, 45, puis 50,412 minutes.
- b) 45 + 50,412 ÷ 60 ≈ 45,8402, soit **45,840**.
- c) `00652.380` : trois chiffres de degrés, 006, donc 6° et 52,38′ ; 6 + 52,38 ÷ 60 = **6,873**.
- d) `N` et `E`.

## Exercice 3

::: correction
ex3-a = N {casse}
ex3-b = 1 035,2
ex3-c = 7
:::

- a) Les champs sont numérotés à partir de 0 : le champ 3 est `N`.
- b) Le champ 9 est l'altitude, `1035.2`.
- c) Le nombre de satellites, `07`, est le champ 7.

::: erreurs-frequentes
- Lire `4550.412` comme 45,50412° au lieu de 45° et 50,412 minutes.
- Prendre deux chiffres de degrés pour la longitude : elle en a trois.
- Compter les champs à partir de 1 au lieu de 0.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = 15 {unité h}
ex1-b = 20 {unité min}
ex1-c = 30 {unité s}
ex1-d = 9
ex1-e = -21,91
ex1-f = -43,205
:::

- c) `2154.600`, `S` : 21 + 54,6 ÷ 60 = 21,91, et le sud donne **−21,91**.
- d) `04312.300`, `W` : 43 + 12,3 ÷ 60 = 43,205, et l'ouest donne **−43,205**.

## Exercice 2

::: correction
ex2-a = détecter une erreur de transmission
ex2-b = il l'ignore
ex2-c = non
:::

- b) La somme recalculée, `5D`, n'est pas celle de la trame, `5C` : un caractère a été abîmé en route. Rien ne dit lequel, donc la trame ne sert à rien.
- c) `0` dans le champ 6 : aucune position trouvée.

## Exercice 3

::: correction
ex3-a = sud
ex3-b = 22,5
ex3-c
  Attendu : une ligne qui découpe la trame avec **split(",")** dans une liste, puis une ligne qui affiche l'élément n° **7** de cette liste avec `print`.
  Accepté : un autre nom de liste que `champs` ; `print(int(champs[7]))` ; les deux en une ligne, `print(trame.split(",")[7])`.
  À revoir : l'élément n° 8 (compté à partir de 1) ; `split(" ")` ou `split()` sans la virgule ; pas de `print`.
:::

1. Le champ 3 vaut `S`. 2. `float("12.5")` donne 12,5 ; $12{,}5 + 10 = 22{,}5$.

3. Réponse modèle :

```python
champs = trame.split(",")
print(champs[7])
```

::: pour-le-parent
En classe, votre enfant branche parfois un vrai récepteur GPS sur un ordinateur pour lire ces trames. Ici, il les décode sur le papier : c'est ce que fait le programme d'une application de carte.
:::

::: erreurs-frequentes
- Oublier le signe moins pour le sud ou l'ouest.
- Croire qu'on peut corriger une trame dont la somme de contrôle ne correspond pas.
- Couper la trame aux espaces au lieu des virgules.
:::
