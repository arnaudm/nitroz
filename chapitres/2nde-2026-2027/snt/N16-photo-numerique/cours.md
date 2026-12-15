---
titre: Photo numérique : photosites, pixels, résolution, EXIF
---

## 1. Du capteur à l'image

::::colonnes
::: definition
- Le **capteur** est une grille de **photosites**, qui mesurent chacun **une seule** couleur, par carrés de quatre : **deux verts, un rouge, un bleu**. Sa résolution : des **millions de photosites**.
- L'**image** est une grille de **pixels**. Sa résolution se compte en **mégapixels** (Mpx) ; selon le réglage, elle peut être plus petite que celle du capteur.
:::

[colonne]

[figure bayer 27mm]

| Année | Repère |
|---|---|
| 1826 | naissance de la photographie |
| 1975 | premiers appareils numériques |
| 2007 | le smartphone |
::::

## 2. Un pixel, trois nombres

::: definition
La couleur d'un pixel est donnée en **RVB** : rouge, vert, bleu. Chaque composante est codée sur **8 bits** : elle va de **0** (éteinte) à **255** (à fond), soit 256 valeurs. Un pixel occupe donc 3 octets, et il y a $256 \times 256 \times 256 = 16\,777\,216$ couleurs possibles. Noir : (0, 0, 0) · blanc : (255, 255, 255) · rouge : (255, 0, 0) · jaune : (255, 255, 0) · gris : (128, 128, 128).
:::

## 3. Résolution et poids

::::colonnes
::: methode Le poids d'une image non compressée
1. Pixels = largeur × hauteur : 4 000 × 3 000 = 12 000 000 pixels, soit **12 Mpx**.
2. Poids = pixels × 3 octets : 36 000 000 octets, soit **36 Mo** (1 Mo = 1 000 000 octets).
:::

[colonne]

::: piege
- Un photosite mesure **une** couleur ; un pixel a **trois** composantes.
- Une composante va jusqu'à **255** : on compte à partir de 0.
- 12 Mpx (pixels) font 36 Mo (octets).
:::
::::

## 4. Formats et métadonnées

::::colonnes
::: definition Les formats
**RAW** garde les mesures brutes du capteur ; **BMP** et **TIFF**, l'image sans perte ; **JPEG** la compresse **avec perte** : bien plus léger, mais des détails disparaissent.
:::

[colonne]

::: definition Les métadonnées EXIF
Le fichier contient aussi le modèle de l'appareil, la date et l'heure, les réglages, l'auteur, et parfois la **position GPS** : publier une photo peut révéler où et quand elle a été prise.
:::
::::

::: retenir
- Capteur : des photosites d'une seule couleur, deux verts pour un rouge et un bleu ; image : des pixels.
- Un pixel : trois nombres R, V, B de 0 à 255 (8 bits chacun), soit 3 octets.
- Pixels = largeur × hauteur ; poids sans compression = pixels × 3 octets.
- JPEG compresse avec perte ; RAW, BMP, TIFF gardent tout.
- Les métadonnées EXIF peuvent contenir la date et la position GPS de la photo.
:::
