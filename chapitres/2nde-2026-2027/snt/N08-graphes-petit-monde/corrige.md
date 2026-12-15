# Feuille 1

## Exercice 1

::: correction
ex1-a = 2
ex1-b = 3
ex1-c = 3
ex1-d = 2
:::

- a) Alix, Bao, Chloé. b) Alix, Bao, Chloé, Diego.
- c) Elsa, Bao, Chloé, Diego, ou Elsa, Farid, Chloé, Diego : 3 arêtes dans les deux cas.
- d) Farid, Elsa, Bao, ou Farid, Chloé, Bao.

## Exercice 2

::: correction
ex2-a = 2
ex2-b = 3
ex2-c = 3
:::

- a) Bao est à 1 de Alix, Chloé et Elsa, à 2 de Diego et Farid : sa plus grande distance est 2.
- b) Diego est à 3 de Alix, Bao et Elsa.
- c) Elsa est à 3 de Diego.

## Exercice 3

::: correction
ex3-a = 3
ex3-b = 2
ex3-c = Bao ; Chloé {sans ordre}
:::

Excentricités : Alix 3, Bao 2, Chloé 2, Diego 3, Elsa 3, Farid 3. Le diamètre est la plus grande, 3 ; le rayon la plus petite, 2 ; le centre réunit les deux sommets d'excentricité 2, Bao et Chloé.

::: erreurs-frequentes
- Compter les sommets d'un chemin au lieu de ses arêtes : de Alix à Chloé, 3 prénoms mais 2 arêtes.
- Prendre un chemin qui n'est pas le plus court : la distance est toujours le plus petit nombre d'arêtes.
- Confondre diamètre (la plus grande excentricité) et rayon (la plus petite).
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = Faux
ex1-b = Vrai
ex1-c = Vrai
ex1-d = Faux
:::

- a) **Faux** : le diamètre est la plus **grande** excentricité ; la plus petite est le rayon.
- d) **Faux** : le réseau te montre surtout ce que publient et aiment tes amis.

## Exercice 2

::: correction
ex2-a = 4
ex2-b = 3
ex2-c = 4
ex2-d = 2
ex2-e = Omar
:::

- a) Nora, Paul (ou Lina), Omar, Tom, Rose : 4 arêtes.
- b) Tom est à 3 de Nora : c'est sa plus grande distance.
- c) à e) Excentricités : Nora 4, Paul 3, Lina 3, Omar 2, Tom 3, Zoé 4, Rose 4. Omar est seul à avoir la plus petite.

## Exercice 3

::: correction
ex3-a = 2
ex3-b = 4
ex3-c
  Attendu : le fil d'actualité montre surtout ce que publient et aiment les **comptes suivis** ; comme Tom ne suit que des fans du même club, les **recommandations** lui proposent encore des contenus semblables, et il voit **peu d'avis différents** (une bulle).
  Accepté : « l'algorithme lui propose ce qui ressemble à ce qu'il aime déjà » ; le mot « bulle de filtres » sans plus d'explication, s'il parle des comptes suivis.
  À revoir : « parce qu'il n'y a pas d'autres avis sur le réseau » ; une réponse sans lien avec les comptes suivis ou les recommandations.
:::

1. et 2. `ecc` vaut 1, puis 1, puis 2 après le 3e tour, puis 3, 4 et 4 : le programme affiche **4**, l'excentricité de Nora.

3. Réponse modèle : *Le réseau montre à Tom ce que publient les comptes qu'il suit, tous fans du même club. Les recommandations lui proposent ensuite des contenus semblables : il reste dans une bulle, avec peu d'avis différents.*

::: pour-le-parent
Le programme de 2nde demande de calculer rayon, diamètre et centre sur des graphes simples, et de réfléchir à la façon dont le choix des amis conditionne l'information reçue. Vous pouvez demander à votre enfant qui, dans la famille, serait au « centre » du graphe des contacts.
:::

::: erreurs-frequentes
- Oublier un sommet en cherchant l'excentricité : il faut regarder la distance à **tous** les autres.
- Croire que le centre est le sommet dessiné au milieu de la figure : il se calcule.
- Lire `if d > ecc` comme « si d est égal à ecc » : `ecc` ne change que pour une distance plus grande.
:::
