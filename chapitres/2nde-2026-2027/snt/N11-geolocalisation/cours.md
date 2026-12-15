---
titre: Géolocalisation : GPS, Galileo, cartes numériques
---

## 1. Latitude et longitude

::::colonnes
::: definition
Un point de la Terre se repère par deux angles :
- la **latitude**, de 0° à l'équateur à 90° aux pôles, **nord** (N) ou **sud** (S) ;
- la **longitude**, de 0° au méridien de Greenwich à 180°, **est** (E) ou **ouest** (O, W en anglais).

Sur une carte numérique, le sud et l'ouest prennent un signe moins : 43,2° O s'écrit −43,2.
:::

[colonne]

::: methode Des degrés-minutes aux degrés décimaux
Un degré vaut **60 minutes** : 1° = 60′.
1. Je divise les minutes par 60.
2. J'ajoute le résultat aux degrés.

45° 30′ = 45 + 30 ÷ 60 = **45,5°**.\
Dans l'autre sens : 2,25° = 2° + 0,25 × 60′ = **2° 15′**.
:::
::::

## 2. Comment le GPS trouve ta position

::::colonnes
::: definition
Chaque satellite porte une **horloge atomique** et envoie sans arrêt des messages qui contiennent l'heure d'envoi. Le récepteur mesure la **durée du trajet** du signal, qui va à la vitesse de la lumière, environ $300\,000$ km/s : il en déduit sa **distance** au satellite. Avec **au moins quatre** satellites (trois pour la position, un pour corriger son horloge), il calcule où il est. En ville, il s'aide des bornes **Wi-Fi** proches.
:::

::: explication
Imagine trois amis qui crient « il est midi pile ! » en même temps, chacun d'un endroit différent. Tu entends l'un tout de suite, l'autre un peu plus tard : plus le cri arrive tard, plus l'ami est loin. En sachant à quelle distance tu es de chacun, tu sais où tu es.

[plus simple]

Durée du trajet → distance au satellite. Plusieurs distances → ta position.
:::

[colonne]

::: exemple Distance à un satellite
Le signal met $0{,}07$ s : $d = 300\,000 \times 0{,}07 = 21\,000$ km.
:::

| Système | Origine | Altitude |
|---|---|---|
| GPS | États-Unis | 20 200 km |
| Galileo | Union européenne | 23 222 km |

Premier satellite GPS : 1978 ; Galileo en service : 2016. L'heure du GPS sert aussi à **synchroniser** les ordinateurs.
::::

## 3. Cartes numériques et vie privée

::::colonnes
::: definition
Une carte numérique superpose des **couches** qu'on affiche ou qu'on cache : routes, photos aériennes, relief, transports (cartes.gouv.fr, de l'IGN). Ses données viennent des États, de satellites, d'avions, de voitures et des utilisateurs : sur **OpenStreetMap**, chacun peut ajouter une information, visible par tous.
:::

[colonne]

::: piege
- Dans 45° 30′, 30 compte des minutes : 45° 30′ = 45,5°, pas 45,3°.
- Les satellites ne reçoivent rien de toi : c'est **ton téléphone** qui calcule sa position.
- Une appli qui a ta position **en permanence** peut suivre tes trajets et cibler ses publicités.
:::
::::

::: retenir
- Latitude : nord ou sud de l'équateur ; longitude : est ou ouest de Greenwich ; 1° = 60′.
- Distance au satellite = vitesse de la lumière × durée du trajet du signal.
- Il faut au moins quatre satellites ; GPS (États-Unis) et Galileo (Union européenne) sont deux systèmes.
- Une carte numérique superpose des couches ; OpenStreetMap est collaborative.
- Ta position est une donnée personnelle : ne l'autorise que lorsque l'application est utilisée.
:::
