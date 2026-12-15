# Feuille 1

## Exercice 1

::: correction
ex1-a = Rouge
ex1-b = Noir
ex1-c = Bleu
ex1-d = Blanc
ex1-e = jaune
ex1-f = 255
:::

- b) Toutes les composantes éteintes : noir. d) Toutes à fond : blanc.
- e) Rouge et vert à fond donnent du jaune.
- f) 8 bits donnent 256 valeurs, de 0 à **255**.

## Exercice 2

::: correction
ex2-a = 6 000 000
ex2-b = 6 {unité Mpx}
ex2-c = 18 {unité Mo}
ex2-d = 6
:::

- a) $3\,000 \times 2\,000 = 6\,000\,000$. b) 6 millions de pixels, soit 6 Mpx.
- c) $6\,000\,000 \times 3 = 18\,000\,000$ octets, soit 18 Mo.
- d) Deux photosites sur quatre sont verts : la moitié de 12 millions.

## Exercice 3

::: correction
ex3-a = juillet {presque}
ex3-b = 12 {unité Mpx}
ex3-c = Position GPS ; Date et heure
:::

- a) 14/07/2026 : le 7e mois. b) $4\,000 \times 3\,000 = 12\,000\,000$ pixels.

::: erreurs-frequentes
- Croire qu'une composante va jusqu'à 256 : elle va de 0 à 255.
- Oublier de multiplier par 3 pour le poids : un pixel, c'est trois octets.
- Penser que chaque photosite voit les trois couleurs.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = Faux
ex1-b = Vrai
ex1-c = Vrai
ex1-d = Faux
:::

- a) Chaque photosite ne mesure qu'**une** couleur ; l'appareil calcule les autres.
- b) On peut régler l'appareil sur des images plus petites que le capteur.
- c) Un rouge et un bleu par carré de quatre. d) Le maximum est 255.

## Exercice 2

::: correction
ex2-a = 3 {unité Mpx}
ex2-b = 9 {unité Mo}
ex2-c = 6
ex2-d = 8
:::

- a) $2\,000 \times 1\,500 = 3\,000\,000$ pixels : la résolution du capteur ne compte pas.
- b) $3\,000\,000 \times 3 = 9\,000\,000$ octets. c) $9 \div 1{,}5 = 6$.
- d) $2 \times 2 \times 2 = 8$ couleurs : 2 valeurs par composante, et trois composantes.

## Exercice 3

::: correction
ex3-a = RAW
ex3-b = JPEG
ex3-c
  Attendu : le **risque** (n'importe qui peut lire la position GPS dans les métadonnées et savoir **où elle habite**) et une **solution** (supprimer la position des métadonnées avant de publier, désactiver la géolocalisation de l'appareil photo, ou ne pas publier la photo).
  Accepté : « effacer les métadonnées EXIF » ; « faire une capture d'écran de la photo » comme moyen de les retirer ; « on peut savoir où elle vit ».
  À revoir : un risque sans solution ; « changer le format en JPEG » comme seule solution ; une réponse qui ne parle pas de la position.
:::

3. Réponse modèle : *La position GPS de la photo montre où se trouve sa chambre, donc où elle habite, à toute personne qui récupère le fichier. Avant de publier, elle peut supprimer la position des métadonnées, ou couper la localisation de l'appareil photo.*

::: pour-le-parent
En classe, votre enfant retrouve les métadonnées d'une vraie photo avec un logiciel. Vous pouvez regarder ensemble si l'appareil photo de son téléphone enregistre la position, et la couper s'il n'en a pas besoin.
:::

::: erreurs-frequentes
- Prendre la résolution du capteur pour celle de l'image.
- Confondre Mpx (des pixels) et Mo (des octets).
- Croire que JPEG garde l'image sans perte.
:::
