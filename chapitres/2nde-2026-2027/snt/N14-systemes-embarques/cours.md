---
titre: Systèmes embarqués : capteurs, actionneurs, IHM
---

## 1. Un ordinateur dans un objet

::::colonnes
::: definition
Un **système embarqué** est un petit ordinateur caché dans un objet : voiture, lave-linge, montre, métro. Son processeur est plus petit, moins cher et moins rapide que celui d'un ordinateur, et consomme peu. Un **objet connecté** communique en plus par un réseau.
:::

[colonne]

| Année | Repère |
|---|---|
| 1971 | premier processeur d'Intel |
| 1998 | Météor, métro sans conducteur à Paris |
| 1999 | l'expression « internet des objets » |
| 2025 | 21 milliards d'objets connectés, hors téléphones et ordinateurs |
::::

## 2. Capteurs, programme, actionneurs

::::colonnes
::: definition
- Un **capteur** mesure : température, lumière, distance, vitesse.
- Un **actionneur** agit : moteur, lampe, résistance chauffante.
- L'**IHM** (interface homme-machine) : boutons, écran, application.

Le **programme** lit les capteurs et l'IHM, décide, puis commande les actionneurs.
:::

[colonne]

::: exemple Le vélo à assistance électrique
- Capteurs : de pédalage, de vitesse.
- IHM : les boutons du guidon, l'écran.
- Actionneur : le moteur.
- La loi : le moteur n'aide **que si le cycliste pédale**, et se coupe **au-dessus de 25 km/h**.
:::
::::

## 3. Contrôler, en sûreté et en sécurité

::::colonnes
```python
while True:
    v = lire_vitesse()
    if pedale() and v <= 25:
        moteur_aide()
    else:
        moteur_arret()
```

::: definition
Répondre **à temps** (en **temps réel**) et sans erreur, c'est la **sûreté** (avion, métro). Résister aux attaques, c'est la **sécurité** : des objets au mot de passe d'usine sont piratés pour attaquer des sites Internet.
:::

[colonne]

::: methode Lire un algorithme de contrôle
1. `while True` : la boucle tourne **sans fin**.
2. À chaque tour, elle **lit** les capteurs.
3. Elle **compare** à un seuil, puis **commande** l'actionneur.

À 18 km/h en pédalant : $18 \leqslant 25$, le moteur aide. À 27 km/h, il s'arrête.
:::

::: piege
- Un capteur **mesure** (le thermomètre), un actionneur **agit** (le radiateur).
- Sûreté : pas d'erreur ; sécurité : pas d'attaque.
:::
::::

::: retenir
- Système embarqué : un ordinateur dans un objet ; objet connecté : il communique en plus par un réseau.
- Capteurs (mesurer), programme (décider), actionneurs (agir), IHM (dialoguer avec l'utilisateur).
- Un algorithme de contrôle tourne sans fin : lire, comparer, commander.
- Sûreté : fonctionner sans erreur et à temps ; sécurité : résister aux attaques.
:::
