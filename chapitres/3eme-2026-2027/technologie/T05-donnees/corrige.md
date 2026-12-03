# Feuille 1

## Exercice 1

::: correction
ex1-a = 32 {unité bits}
ex1-b = 9 {unité octets}
ex1-c = 1 500 {unité ko}
ex1-d = 2,5 {unité Go}
:::

- a) **32** bits : $4 \times 8 = 32$.
- b) **9** octets : $72 \div 8 = 9$.
- c) **1 500** ko : on passe à une unité plus petite, $1{,}5 \times 1\,000 = 1\,500$.
- d) **2,5** Go : on passe à une unité plus grande, $2\,500 \div 1\,000 = 2{,}5$.

## Exercice 2

::: correction
ex2-a = mot | chaîne de caractères {presque}
ex2-b = nombre {presque}
ex2-c = booléen {presque}
ex2-d = mot | chaîne de caractères {presque}
:::

- a) **mot** : un prénom est un texte.
- b) **nombre** : on peut calculer avec (une moyenne des tailles, par exemple).
- c) **booléen** : deux réponses seulement, vrai ou faux.
- d) **mot** : une couleur s'écrit en lettres.

## Exercice 3

::: correction
ex3-a = 16
ex3-b = 256
ex3-c = 10
ex3-d = 15
:::

- a) **16** valeurs : $2^4 = 2 \times 2 \times 2 \times 2 = 16$.
- b) **256** valeurs : 1 octet = 8 bits, et $2^8 = 256$ (de 0 à 255).
- c) **10** : les poids de 1010 sont 8, 4, 2, 1 ; on garde 8 et 2, $8 + 2 = 10$.
- d) **15** : $8 + 4 + 2 + 1 = 15$.

## Exercice 4

::: correction
ex4-a = .mp4 | mp4
ex4-b = 32 000 {unité Mo}
ex4-c = 8 000
ex4-d = oui
ex4-e
  Attendu : la taille des **photos** (2 400 Mo) et de la **vidéo** (3 000 Mo) ; le **total** (5 400 Mo ou 5,4 Go) ; la **comparaison** avec 32 Go (ou 32 000 Mo).
  Accepté : le compte rendu ajouté au total ; les calculs en Go (2,4 + 3 = 5,4 Go).
  À revoir : des Mo comparés à des Go sans conversion ; la vidéo comptée pour 100 Mo seulement (une minute) ; une conclusion sans calcul.
:::

1. **.mp4** : c'est l'extension des vidéos. Capacité : 32 Go = $32 \times 1\,000$ = **32 000** Mo.
2. **8 000** photos : $32\,000 \div 4 = 8\,000$.
3. **Oui**. Réponse modèle : *Les photos occupent $600 \times 4 = 2\,400$ Mo. La vidéo occupe $30 \times 100 = 3\,000$ Mo. En tout, $2\,400 + 3\,000 = 5\,400$ Mo, soit 5,4 Go, et même un peu plus avec le compte rendu (20 ko). C'est moins que 32 Go : tout tient sur la clé.*

::: erreurs-frequentes
- Confondre bits et octets : on multiplie par 8 pour passer des octets aux bits.
- Multiplier au lieu de diviser : vers une unité plus grande (Mo → Go), le nombre devient plus petit.
- Comparer des Mo et des Go sans convertir : 5 400 Mo n'est pas plus que 32 Go.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = 8 bits
ex1-b = 2 valeurs
ex1-c = b.csv
ex1-d = film
:::

1. **8 bits**.
2. **2 valeurs** : vrai ou faux, un seul bit suffit.
3. **b.csv** : un fichier CSV contient un tableau de données.
4. **Un film** : il contient des milliers d'images et du son, souvent plusieurs Go.

## Exercice 2

::: correction
ex2-a = D
ex2-b = B
ex2-c = C
ex2-d = A
:::

**D, B, C, A**. En Mo : D = 0,5 Go = 500 Mo ; B = 800 Mo ; C = 2 500 000 ko = 2 500 Mo ; A = 3 Go = 3 000 Mo.

## Exercice 3

::: correction
ex3-a = 4
ex3-b = booléen {presque}
ex3-c = Enfant {presque}
ex3-d = 2
ex3-e = =MOYENNE(D2:D5) | =SOMME(D2:D5)/4 | =(D2+D3+D4+D5)/4
ex3-f = 1 162,5
:::

- a) **4** objets : les lignes 2 à 5, un vélo par ligne (la ligne 1 donne les noms des descripteurs).
- b) **booléen** : il ne prend que deux valeurs, VRAI ou FAUX.
- c) **Enfant** : c'est le plus léger (7 kg).
- d) **2** : les vélos Ville et Cargo.
- e) `=MOYENNE(D2:D5)` (ou `=SOMME(D2:D5)/4`, ou `=(D2+D3+D4+D5)/4`) ; le tableur affiche **1 162,5** : $(1\,200 + 900 + 2\,400 + 150) \div 4 = 4\,650 \div 4 = 1\,162{,}5$.

## Exercice 4

::: correction
ex4-a = nombre {presque}
ex4-b = booléen {presque}
ex4-c = 144
ex4-d = 4 320 {unité octets}
ex4-e = 4,32 {unité ko}
ex4-g = oui
ex4-f
  Attendu : la taille pour **10 ans** (environ 16 Mo), calculée à partir d'un jour ou d'un an ; la **comparaison** avec 1 Go = 1 000 Mo.
  Accepté : un calcul en ko ou en octets (environ 15 768 ko, ou 15 768 000 octets) ; 3 650 jours pour 10 ans ; un arrondi (16 Mo).
  À revoir : des ko comparés à des Go sans conversion ; une conclusion sans calcul ; un calcul pour un an seulement.
:::

1. **nombre** pour la température (9,5 ; 9,7 : on peut calculer une moyenne) ; **booléen** pour la pluie (VRAI ou FAUX).
2. **144** lignes : une heure compte 6 fois 10 minutes, et une journée 24 heures, $6 \times 24 = 144$. Taille : $144 \times 30 = $ **4 320** octets, soit **4,32** ko.
3. **Oui**. Réponse modèle : *En un an, la station enregistre $4{,}32 \times 365 = 1\,576{,}8$ ko, soit environ 1,6 Mo. En 10 ans, environ $1{,}6 \times 10 = 16$ Mo. La carte fait 1 Go, soit 1 000 Mo : elle suffit largement.*

::: erreurs-frequentes
- Oublier la nuit : la station mesure 24 heures sur 24, donc 144 lignes par jour, pas 72.
- Classer la température comme « mot » : c'est un nombre, même écrit avec une virgule.
- Écrire la formule sans le signe = du début : le tableur affiche alors le texte sans calculer.
:::

::: pour-le-parent
Ce chapitre suit le programme de technologie (BO n° 9 du 29 février 2024) : le bit, l'octet et ses multiples, les types de données (nombre, mot, booléen), la représentation des nombres et des caractères (code ASCII), les fichiers et le tableur (calcul, tri, filtre). Les multiples sont comptés par 1 000 (ko, Mo, Go), comme on l'enseigne en 3ème ; les formules suivent celles du chapitre de maths sur le tableur.
:::
