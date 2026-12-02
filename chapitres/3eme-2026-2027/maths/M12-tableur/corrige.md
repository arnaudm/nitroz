# Feuille 1

## Exercice 1

::: correction
ex1-a = 14
ex1-b = A3
ex1-c = D2
ex1-d = 17
:::

- a) $14$ : colonne C, ligne 3 (le contrôle 2 de Malik).
- b) **A3** : colonne A, ligne 3.
- c) **D2** : le 9 est dans la colonne D (contrôle 3), à la ligne d'Inès (ligne 2).
- d) $17$ : colonne D, ligne 3.

## Exercice 2

::: correction
ex2-a = =MOYENNE(B2:D2)
ex2-b = 12
ex2-c = =MOYENNE(B3:D3)
ex2-d = 13
:::

- a) `=MOYENNE(B2:D2)` : la consigne demande la fonction MOYENNE. (`=(B2+C2+D2)/3` donnerait le même nombre.)
- b) $12$ : $(12 + 15 + 9) \div 3 = 36 \div 3 = 12$.
- c) `=MOYENNE(B3:D3)` : en étirant vers le bas, le numéro de ligne passe de 2 à 3.
- d) $13$ : $(8 + 14 + 17) \div 3 = 39 \div 3 = 13$.

## Exercice 3

::: correction
ex3-a = =3*D1-4
ex3-b = -10
ex3-c = -4
ex3-d = 0,5
ex3-e = 8
:::

- a) `=3*D1-4` : vers la droite, la lettre change (B devient D), le numéro reste 1.
- b) La ligne 2 :

| Ligne | A | B | C | D | E |
|---|---|---|---|---|---|
| **1** | $x$ | $-2$ | $0$ | $1{,}5$ | $4$ |
| **2** | Résultat | $-10$ | $-4$ | $0{,}5$ | $8$ |

$3 \times (-2) - 4 = -10$ ; $\;3 \times 0 - 4 = -4$ ; $\;3 \times 1{,}5 - 4 = 0{,}5$ ; $\;3 \times 4 - 4 = 8$.

## Exercice 4

::: correction
ex4-a = =6*A2-15 | =A2*6-15 | =-15+6*A2 | =-15+A2*6
ex4-b
  Attendu : montrer que 20 bracelets suffisent et que 19 ne suffisent pas : des essais ($6 \times 19 - 15 = 99$ et $6 \times 20 - 15 = 105$), ou $(100 + 15) \div 6 \approx 19{,}2$ suivi de l'entier au-dessus.
  Accepté : le tableau prolongé jusqu'à 19 et 20 bracelets.
  À revoir : oublier les 15 € du stand ($100 \div 6 \approx 16{,}7$) ; arrondir 19,2 à 19.
ex4-c = 20
:::

1. `=6*A2-15` (ou `=A2*6-15`) : le nombre de bracelets est en A2, chacun rapporte 6 €, et on enlève les 15 € du stand. *Vérification :* $6 \times 5 - 15 = 15$, comme en B3.
2. **20 bracelets**. Pour avoir 100 € de bénéfice, il faut gagner $100 + 15 = 115$ €, soit $115 \div 6 \approx 19{,}2$ bracelets : 19 ne suffisent pas, il en faut 20. Vérification : avec 19 bracelets, $6 \times 19 - 15 = 99$ €, pas assez ; avec 20, $6 \times 20 - 15 = 105$ €.

::: erreurs-frequentes
- Oublier le **=** au début de la formule.
- Ex. 2a : écrire `=B2+C2+D2/3`. Sans parenthèses, seul D2 est divisé par 3.
- Ex. 3a : changer le numéro de ligne au lieu de la lettre. Vers la droite, ce sont les **lettres** qui avancent.
- Ex. 4.2 : arrondir 19,2 à 19. Il faut un nombre entier de bracelets **au moins** égal à 19,2, donc 20.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = =B2*C2
ex1-b = =SOMME(D2:D3)
ex1-c = =(B2+B3)/2
:::

- a) `=B2*C2` : elle utilise les noms des cellules, donc elle marche encore en D3 après l'étirement. `=9,5*3` donne le bon nombre mais ne s'adapte pas, et `B2*C2` sans le = ne calcule rien.
- b) `=SOMME(D2:D3)` : le total, c'est l'addition des totaux de chaque tarif.
- c) `=(B2+B3)/2` : on additionne d'abord, puis on divise. `=B2+B3/2` ne divise que B3.

## Exercice 2

::: correction
ex2-a = =A5+B5
ex2-b = =SOMME(C2:C6)
:::

- a) `=A5+B5` : de C2 à C5, on descend de 3 lignes, donc chaque numéro augmente de 3.
- b) `=SOMME(C2:C6)` : vers la droite, la lettre passe de B à C, les numéros ne bougent pas.

## Exercice 3

::: correction
ex3-a = 1
ex3-b = -9
ex3-c = 6
ex3-d = 16
:::

| Ligne | A | B | C |
|---|---|---|---|
| **1** | $x$ | $f(x)$ | $g(x)$ |
| **2** | $-2$ | $1$ | $-9$ |
| **3** | $3$ | $6$ | $16$ |

- B2 : $(-2)^2 - 3 = 4 - 3 = 1$ ; $\;$ C2 : $5 \times (-2) + 1 = -9$.
- B3 : $3^2 - 3 = 9 - 3 = 6$ ; $\;$ C3 : $5 \times 3 + 1 = 16$.

## Exercice 4

::: correction
ex4-a = =(B1+3)*2-6 | =2*(B1+3)-6 | =(3+B1)*2-6 | =2*(3+B1)-6
ex4-b = 14
ex4-c
  Attendu : le programme écrit avec $x$ et des parenthèses, $(x + 3) \times 2 - 6$, puis développé et réduit : $2x + 6 - 6$.
  Accepté : des étapes regroupées ; une phrase finale avec d'autres mots.
  À revoir : oublier les parenthèses ($x + 3 \times 2 - 6 = x$) ; une preuve par des exemples seulement.
ex4-d = $2x$
:::

1. `=(B1+3)*2-6`. On accepte aussi `=2*(B1+3)-6`. Les parenthèses sont indispensables : on ajoute 3 **avant** de multiplier. (`=2*B1` donne les mêmes nombres, mais ne suit pas les étapes du programme.)
2. $14$ : $7 + 3 = 10$, puis $10 \times 2 = 20$, puis $20 - 6 = 14$.
3. Avec $x$ : $(x + 3) \times 2 - 6 = 2x + 6 - 6 = 2x$. Le résultat est $2x$, le double du nombre choisi, quel que soit $x$.

::: erreurs-frequentes
- Ex. 1c et 4.1 : oublier les parenthèses. Le tableur respecte les priorités : `*` et `/` passent avant `+` et `-`.
- Ex. 2a : écrire `=A3+B3`. On descend de C2 à C5, donc de 3 lignes, pas d'une seule.
- Ex. 3 : calculer $-2^2 = -4$. Le carré de $-2$ est $(-2)^2 = 4$.
- Ex. 4.3 : vérifier sur des exemples ne prouve rien. Il faut un calcul avec $x$, valable pour tous les nombres.
:::
