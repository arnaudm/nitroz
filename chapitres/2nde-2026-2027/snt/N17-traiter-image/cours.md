---
titre: Traiter une image par programme ; les algorithmes de l'appareil photo
---

## 1. Transformer chaque pixel

::::colonnes
::: definition
Un programme change les composantes R, V, B de chaque pixel :
- **négatif** : $c$ devient $255 - c$ ;
- **gris** : la **moyenne** des trois ;
- **éclaircir** : ajouter, **sans dépasser 255**.
:::

[colonne]

::: exemple Le pixel (200, 100, 30)
- Négatif : (55, 155, 225), car 255 − 200 = 55…
- Gris : (110, 110, 110), car 330 ÷ 3 = 110.
- Éclairci de 60 : (255, 160, 90) ; 260 devient 255.
:::
::::

## 2. En Python, et les contours

::::colonnes
```python
def negatif(r, v, b):
    return 255 - r, 255 - v, 255 - b

def gris(r, v, b):
    m = (r + v + b) // 3
    return m, m, m

print(negatif(200, 100, 30))
print(gris(200, 100, 30))
```

[colonne]

::: definition
`return a, b, c` renvoie trois valeurs : `(55, 155, 225)`, puis `(110, 110, 110)`. `//` : la **division entière** ($10 // 3$ vaut 3). `min(255, x)` : le plus petit des deux, pour ne pas dépasser 255.
:::

::: definition Les contours
Un **contour** : l'**écart** de luminosité entre un pixel et son voisin dépasse un **seuil**. `abs(a - b)` donne l'écart sans signe : `abs(60 - 190)` vaut 130.
:::

::: explication
Sur une photo d'un ballon blanc sur une pelouse sombre, deux pixels de pelouse se ressemblent : pas de contour. Entre la pelouse et le ballon, l'écart est énorme : c'est le bord du ballon.

[plus simple]

Gros écart entre deux voisins = un bord.
:::
::::

## 3. Les algorithmes de l'appareil photo

| Moment | Ce que calculent les algorithmes |
|---|---|
| Prise de vue | l'exposition, la mise au point, la stabilisation contre le bougé, les rafales |
| Développement | les couleurs de chaque pixel à partir des photosites, la balance des blancs, la netteté |
| Après | la compression du fichier (JPEG, avec perte) |
| Fusion | plusieurs photos en une : HDR (zones claires et sombres), panorama, moins de bruit |

::: piege
- Le négatif, c'est $255 - c$, pas $-c$ : une composante reste entre 0 et 255.
- Le gris, c'est la **moyenne** des trois composantes, pas leur somme.
- Un seuil plus **petit** trouve **plus** de contours.
:::

::: retenir
- Négatif : $255 - c$ ; gris : la moyenne des trois composantes ; éclaircir : ajouter, sans dépasser 255.
- En Python, une fonction reçoit `r, v, b` et renvoie les trois nouvelles composantes.
- Contour : l'écart entre deux pixels voisins dépasse un seuil.
- L'appareil : prise de vue, développement, compression ; la fusion de photos fait le HDR et le panorama.
:::
