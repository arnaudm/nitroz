---
titre: Programmer un objet : acquérir une donnée, commander un actionneur
duree: 20 min
calculatrice: non
---

## Exercice 1 : Garder la plus forte lumière

::::colonnes
```python
maxi = 0
for i in range(4):
    l = lire_lumiere()
    if l > maxi:
        maxi = l
print(maxi)
```

[colonne]

Le capteur renvoie, l'une après l'autre, les mesures 12, 40, 35 et 8. *Exemple :* avec les mesures 5, 9, 3 et 1, le programme afficherait **9**.

a) Ce qu'affiche le programme : [nombre ex1-a court]

b) On déplace la ligne `l = lire_lumiere()` avant la boucle `for`. Le programme afficherait : [nombre ex1-b court]
::::

## Exercice 2 : Fabriquer et décoder une commande

*Aide :* `str(50)` change le nombre 50 en texte `"50"`, et `"A" + "50"` colle les deux textes : `"A50"`.

::::colonnes
```python
def commande(moteur, vitesse):
    return moteur + str(vitesse)

print(commande("A", 50))
print(commande("B", 0))
```

[colonne]

Écris ce qui s'affiche. *Exemple :* `commande("B", 20)` renvoie **B20**.

a) Première ligne affichée : [texte ex2-a court]

b) Deuxième ligne affichée : [texte ex2-b court]
::::

c) Le robot reçoit `c = "B75"`. Ce qu'affiche `print(int(c[1:]) + 10)` : [nombre ex2-c court]

d) Pourquoi faut-il `int()` dans cette instruction ? [choix ex2-d] ○ `c[1:]` est un texte, on ne peut pas lui ajouter 10 ○ pour arrondir le nombre ○ pour retirer la lettre B

## Exercice 3 : Programmer une serre

Une serre a un capteur de température et une fenêtre motorisée. On dispose de `lire_temperature()`, `ouvrir_fenetre()` et `fermer_fenetre()`. *Exemple :* `if t < 5:` teste si la mesure est sous 5 °C.

1\. Écris un programme qui, sans fin, mesure la température et ouvre la fenêtre au-dessus de 30 °C, ou la ferme sinon.

[rédaction ex3-a 6 lignes]

2\. Ce programme fait : [choix ex3-b] ○ seulement une acquisition ○ seulement une commande ○ une acquisition et une commande
