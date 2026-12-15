# Feuille 1

## Exercice 1

::: correction
ex1-a = Vrai
ex1-b = Faux
ex1-c = Faux
ex1-d = Vrai
:::

- b) C'est la **latitude** de l'équateur qui vaut 0° ; la longitude y change d'un point à l'autre.
- c) La latitude va de 0° à **90°** ; c'est la longitude qui va jusqu'à 180°.
- d) Le sud prend un signe moins.

## Exercice 2

::: correction
ex2-a = 48,25
ex2-b = 2,35
ex2-c = 45
ex2-d = 10,75
:::

- a) 15 ÷ 60 = 0,25, donc 48,25. b) 21 ÷ 60 = 0,35, donc 2,35.
- c) 0,75 × 60 = 45 minutes.
- d) `en_decimal(10, 45)` renvoie 10 + 45 ÷ 60 = 10,75 ; Python l'écrit `10.75`.

## Exercice 3

::: correction
ex3-a = 20 400 {unité km}
ex3-b = 23 400 {unité km}
ex3-c = quatre satellites
:::

- a) $300\,000 \times 0{,}068 = 20\,400$ km. b) $300\,000 \times 0{,}078 = 23\,400$ km.
- c) Trois satellites donnent la position ; un quatrième corrige l'horloge du récepteur, moins précise que les horloges atomiques des satellites.

## Exercice 4

::: correction
ex4-a = on superpose les deux couches
ex4-b = devient visible par tous
ex4-c = des photos prises par des satellites et des avions ; des informations ajoutées par les utilisateurs
:::

- b) OpenStreetMap est une carte collaborative en libre accès : chacun peut l'enrichir.
- c) Les données viennent aussi des services de l'État et des voitures qui photographient les rues ; jamais des messages ni des appels.

::: erreurs-frequentes
- Lire les minutes comme des dixièmes : 48° 15′ n'est pas 48,15°.
- Confondre latitude (nord-sud) et longitude (est-ouest).
- Diviser par la durée au lieu de multiplier : distance = vitesse × durée.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = l'Union européenne
ex1-b = l'heure d'envoi
ex1-c = les bornes Wi-Fi proches
ex1-d = synchroniser les horloges des ordinateurs
:::

- b) Le satellite ne connaît pas ta position : il envoie l'heure, et ton téléphone calcule lui-même la distance.
- c) Les immeubles cachent une partie du ciel : le téléphone voit moins de satellites.

## Exercice 2

::: correction
ex2-a = 5,8
ex2-b = 24
ex2-c = 0,077 {unité s}
ex2-d = 48,1 ; 2,35 {dans l'ordre}
ex2-e = return 300000 * duree
:::

- a) 48 ÷ 60 = 0,8, donc 5,8. b) 0,4 × 60 = 24 minutes.
- c) Durée = distance ÷ vitesse : $23\,222 \div 300\,000 \approx 0{,}0774$ s, soit $0{,}077$ s.
- d) 48 + 6 ÷ 60 = 48,1 et 2 + 21 ÷ 60 = 2,35 ; Python affiche `48.1 2.35`.
- e) Distance = vitesse × durée.

## Exercice 3

::: correction
ex3-a = Uniquement lorsque l'application est utilisée
ex3-b = Jamais
ex3-c = suivre tes trajets ; t'envoyer des publicités selon les lieux où tu vas
ex3-d
  Attendu : un conseil prudent (**limiter** le partage à quelques proches de confiance, le **couper** quand il ne sert plus, ou ne le partager que pour un trajet) et une raison (tout le groupe saurait **où elle est** et pourrait suivre ses trajets, savoir quand elle n'est pas chez elle).
  Accepté : « désactiver le partage » ; « partager seulement le temps d'un trajet » ; une raison liée à la sécurité ou à la vie privée.
  À revoir : un conseil sans raison ; une raison sans conseil ; « ce n'est pas grave, le GPS est anonyme ».
:::

1. La navigation a besoin de ta position, mais seulement pendant le trajet.
2. Une lampe de poche n'a aucun besoin de savoir où tu es.
4. Réponse modèle : *Je lui conseille de ne partager sa position qu'avec quelques proches, et de couper le partage quand il ne sert plus. Sinon, tout le groupe sait où elle est à chaque instant et peut suivre ses trajets.*

::: pour-le-parent
La CNIL conseille de n'accorder la localisation que « lorsque l'application est utilisée », de revoir régulièrement les autorisations et d'effacer l'historique de positions (« Géolocalisation et applications mobiles : comment protéger vos données ? », juillet 2026). Le chapitre est l'occasion de regarder ensemble les réglages du téléphone de votre enfant.
:::

::: erreurs-frequentes
- Multiplier par 60 au lieu de diviser pour passer des minutes aux degrés.
- Calculer une durée en multipliant : durée = distance ÷ vitesse.
- Croire que le satellite connaît la position du téléphone.
:::
