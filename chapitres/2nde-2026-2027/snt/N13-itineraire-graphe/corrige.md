# Feuille 1

## Exercice 1

::: correction
ex1-a = 15 {unité km}
ex1-b = 17 {unité km}
ex1-c = 17 {unité km}
:::

a) $6 + 5 + 4 = 15$ · b) $3 + 7 + 7 = 17$ · c) $3 + 10 + 4 = 17$

## Exercice 2

::: correction
ex2-a = A ; C ; B ; D ; F {dans l'ordre, casse}
ex2-b = 14 {unité km}
ex2-c = A ; C ; E ; D ; F {dans l'ordre, casse}
ex2-d = 16 {unité km}
:::

- a) et b) $3 + 2 + 5 + 4 = 14$ km : aller de A à B par C (5 km) est plus court que la route directe (6 km).
- c) et d) Sans la route B–D, on rejoint D par E : $3 + 7 + 2 + 4 = 16$ km. A, C, D, F et A, C, E, F font 17 km.

## Exercice 3

::: correction
ex3-a = 20
ex3-b = total = total + 1
ex3-c = 4
:::

- a) $6 + 5 + 2 + 7 = 20$.
- b) et c) `total + 1` ajoute 1 pour chaque route, quel que soit son poids : 4 routes.

::: erreurs-frequentes
- Choisir le chemin qui a le moins de routes au lieu du plus petit total.
- Oublier une arête en faisant la somme.
- Garder une route fermée dans le calcul.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = M ; A ; B ; C ; D ; L {dans l'ordre, casse}
ex1-b = 20 {unité min}
ex1-c = 24 {unité min}
ex1-d = non
:::

- a) et b) $5 + 2 + 6 + 3 + 4 = 20$ min.
- c) $8 + 12 + 4 = 24$ min.
- d) Cinq routes courtes valent mieux que trois routes lentes : 20 min contre 24.

## Exercice 2

::: correction
ex2-a = 13 {unité min}
ex2-b = 19 {unité min}
ex2-c = C
ex2-d = 16 {unité min}
:::

- a) Par A : $5 + 10 = 15$ ; par B : $7 + 6 = 13$. On garde **13**.
- b) Par B : $7 + 12 = 19$.
- c) C (13 min) est plus proche de M que D (19 min) ; L n'a pas encore de distance.
- d) Par C : $13 + 3 = 16$, plus court que 19.

## Exercice 3

::: correction
ex3-a = par la nationale
ex3-b = par l'autoroute
ex3-c = 22 {unité min}
ex3-d
  Attendu : le logiciel prend la **durée** comme poids des routes, et cette durée **change avec la circulation** (embouteillages à 8 h, routes libres à 22 h) : les poids changent, donc le chemin le plus rapide aussi.
  Accepté : « il y a des bouchons le matin » si le lien avec la durée des routes est fait ; « le trafic en temps réel ».
  À revoir : « la distance des routes change » ; une réponse sans lien avec la circulation ou les durées.
:::

1. 164 km contre 182. 2. 1 h 50 contre 2 h 25.

3. Sans C–D : M, A, B, C, L dure $5 + 2 + 6 + 9 = 22$ min ; M, A, B, D, L, 23 min.

4. Réponse modèle : *Le poids de chaque route est sa durée, et elle dépend de la circulation. À 8 h, il y a des bouchons : certaines routes deviennent lentes. Les poids changent, donc le chemin le plus rapide change aussi.*

::: pour-le-parent
En classe, l'élève compare des itinéraires sur un vrai logiciel de cartographie. Vous pouvez lui demander, lors d'un trajet, pourquoi l'application change d'itinéraire en route.
:::

::: erreurs-frequentes
- Confondre le plus court (km) et le plus rapide (minutes).
- Dans la méthode de Dijkstra, garder la première distance trouvée au lieu de la plus petite.
- Fixer le voisin du dernier sommet fixé au lieu du sommet le plus proche du départ.
:::
