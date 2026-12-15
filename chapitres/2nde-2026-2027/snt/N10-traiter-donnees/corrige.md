# Feuille 1

## Exercice 1

::: correction
ex1-a = 15 {unité km}
ex1-b = Pic Blanc ; Col Bleu {sans ordre}
ex1-c = Lac Vert ; Pic Blanc ; Col Bleu {sans ordre}
:::

- b) On filtre sur le mois : deux lignes ont « juin ».
- c) 12, 18 et 15 sont plus grands que 10 ; 6 et 9 ne le sont pas.

## Exercice 2

::: correction
ex2-a = Pic Blanc
ex2-b = Lac Vert
ex2-c = 60 {unité km}
ex2-d = 12 {unité km}
:::

- a) Le plus grand dénivelé est 1 200 m.
- b) Ordre croissant : 6, 9, 12, 15, 18 ; la troisième est Lac Vert, 12 km.
- c) $12 + 18 + 6 + 15 + 9 = 60$ km. d) $60 \div 5 = 12$ km.

## Exercice 3

::: correction
ex3-a = 3
ex3-b = nb = nb + d
ex3-c = 45
:::

- a) Trois distances dépassent 10 : 12, 18 et 15. `nb` compte 1 de plus pour chacune.
- b) et c) `nb = nb + d` ajoute la distance elle-même : $12 + 18 + 15 = 45$.

::: erreurs-frequentes
- Compter 10 dans « plus de 10 » : 10 n'est pas plus grand que 10.
- Confondre ordre croissant (du plus petit au plus grand) et décroissant.
- Lire `nb = nb + 1` comme une somme des distances : il ajoute 1, il compte.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = vendredi
ex1-b = Léa ; Tom {sans ordre}
ex1-c = pour ne pas répéter le nom et le jour du club à chaque élève
:::

- a) Jade est au club C3, et C3 se réunit le vendredi.
- b) La chorale, c'est le club C2 : Léa et Tom.
- c) Avec une seule table, « Chorale, jeudi » serait recopié pour chaque élève du club, avec le risque d'une erreur sur l'une des lignes.

## Exercice 2

::: correction
ex2-a = 11,8
ex2-b = la moyenne
:::

$14 + 9 + 17 + 11 + 8 = 59$, puis $59 \div 5 = 11{,}8$ : la boucle additionne, la division par 5 donne la moyenne. Python l'écrit `11.8`, avec un point.

## Exercice 3

::: correction
ex3-a = 28 000 {unité TWh}
ex3-b = faire fonctionner les serveurs ; refroidir les machines
ex3-c
  Attendu : un **avantage** exact (photos accessibles de partout, synchronisées entre appareils, pas perdues si le téléphone casse) et un **risque** exact (plus d'accès sans Internet ou si le service ferme, compte piraté, photos personnelles confiées à une entreprise, effacement synchronisé partout).
  Accepté : « ça prend moins de place sur le téléphone » comme avantage ; « ça consomme de l'électricité dans les centres de données » comme risque.
  À revoir : seulement un avantage ou seulement un risque ; « le nuage est un vrai nuage dans le ciel ».
:::

1. $1{,}5$ % de la consommation mondiale vaut 415 TWh, donc la consommation mondiale vaut $415 \div 0{,}015 \approx 27\,667$ TWh, soit **28 000** TWh au millier.

3. Réponse modèle : *Avantage : je retrouve mes photos sur tous mes appareils, même si mon téléphone casse. Risque : si mon compte est piraté ou si le service ferme, je peux tout perdre.*

::: pour-le-parent
Les chiffres de consommation viennent de l'Agence internationale de l'énergie (rapport *Energy and AI*, 2025), qui prévoit environ 945 TWh pour les centres de données en 2030. Si vos photos de famille ne sont que dans le nuage, c'est l'occasion d'en faire une copie sur un disque.
:::

::: erreurs-frequentes
- Oublier le dernier élément d'une liste, ou en ajouter un qui ne vérifie pas le test.
- Diviser par 1,5 au lieu de 0,015 : 1,5 % s'écrit 0,015.
- Croire qu'un fichier dans le nuage est sauvegardé pour toujours.
:::
