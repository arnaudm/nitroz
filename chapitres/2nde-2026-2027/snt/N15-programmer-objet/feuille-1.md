---
titre: Programmer un objet : acquérir une donnée, commander un actionneur
duree: 15 min
calculatrice: non
---

## Exercice 1 : Des mesures de température

Écris ce qu'affiche chaque programme. *Exemple :* avec `mesures = [10, 20, 30, 40, 50]`, le programme a) afficherait **30.0**.

::::colonnes
```python
mesures = [18, 21, 25, 27, 22]
total = 0
for m in mesures:
    total = total + m
print(total / 5)
```

a) Affichage : [nombre ex1-a court]

[colonne]

```python
mesures = [18, 21, 25, 27, 22]
nb = 0
for m in mesures:
    if m > 24:
        nb = nb + 1
print(nb)
```

b) Affichage : [nombre ex1-b court]
::::

## Exercice 2 : Commander un ventilateur

::::colonnes
```python
t = lire_temperature()
if t > 26:
    ventilateur(100)
elif t > 22:
    ventilateur(60)
elif t > 18:
    ventilateur(30)
else:
    ventilateur(0)
```

[colonne]

Écris la vitesse du ventilateur, en %, pour chaque mesure. *Exemple :* `t` vaut 20 → **30**

| Mesure | Vitesse (%) |
|---|---|
| a) `t` vaut 30 | [nombre ex2-a] |
| b) `t` vaut 26 | [nombre ex2-b] |
| c) `t` vaut 15 | [nombre ex2-c] |
::::

## Exercice 3 : Piloter un robot

Le robot suit cette table de correspondance :

| Lettre | Actionneur | Nombre |
|---|---|---|
| A | moteur gauche | vitesse en %, de 0 à 100 |
| B | moteur droit | vitesse en %, de 0 à 100 |

*Exemple :* le moteur droit à 20 % → **B20**

a) La commande qui fait tourner le moteur gauche à 80 % : [texte ex3-a court]

b) La commande `"B0"` : [choix ex3-b] ○ arrête le moteur droit ○ fait tourner le moteur droit à fond ○ arrête le moteur gauche

::::colonnes
```python
commande = "A35"
print(commande[0])
print(int(commande[1:]) + 10)
```

[colonne]

c) Ce qu'affiche la ligne 2 : [texte ex3-c court]

d) Ce qu'affiche la ligne 3 : [nombre ex3-d court]
::::
