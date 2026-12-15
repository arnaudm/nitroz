# Feuille 1

## Exercice 1

::: correction
ex1-a = 4
ex1-b = 4
ex1-c = Bron
ex1-d = age
:::

- a) La première ligne donne les descripteurs : il reste 4 lignes, donc 4 élèves.
- b) `prenom`, `classe`, `age`, `ville`.
- d) « 16 » est dans la 3e colonne de la ligne de Karim : la colonne `age`.

## Exercice 2

::: correction
ex2-a = Descripteur
ex2-b = Valeur
ex2-c = Valeur
ex2-d = Descripteur
:::

Les descripteurs sont sur la première ligne ; les valeurs, sur les lignes suivantes.

## Exercice 3

::: correction
ex3-a = Oui
ex3-b = Non
ex3-c = Oui
ex3-d = Non
:::

Le téléphone et la photo permettent d'identifier une personne. La température et le nombre d'habitants décrivent une ville, pas une personne.

::: erreurs-frequentes
- Compter la ligne des descripteurs parmi les objets.
- Confondre le descripteur (`ville`) et la valeur (`Lyon`).
- Croire qu'une donnée personnelle contient forcément le nom : une photo ou un numéro de téléphone suffisent.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = L'appareil
ex1-b = L'appareil
ex1-c = Une personne
ex1-d = L'appareil
:::

L'appareil enregistre seul la date, la position et son modèle ; le titre, c'est une personne qui le choisit.

## Exercice 2

::: correction
ex2-a = prenom,classe,age,ville
ex2-b = Inès,2nde B,15,Vénissieux
ex2-c = vCard (.vcf)
:::

- a) La première ligne d'un CSV donne les descripteurs, dans l'ordre des colonnes.
- b) Les valeurs d'Inès, dans le même ordre que les descripteurs.

## Exercice 3

::: correction
ex3-a = sont publiées pour que chacun puisse les réutiliser
ex3-b
  Attendu : les métadonnées de la photo peuvent contenir sa **position GPS** ; n'importe qui peut alors savoir **où Jade habite** ; elle aurait pu **retirer la localisation** (ou les métadonnées) avant de publier.
  Accepté : « couper la géolocalisation de l'appareil photo » ; « ne pas publier la photo » ; « mettre son compte en privé », en plus du risque de la position.
  À revoir : un risque sans lien avec les métadonnées (« on voit sa maison sur la photo » seulement) ; pas de solution.
:::

2. Réponse modèle : *La photo peut contenir les coordonnées GPS du lieu où elle a été prise. N'importe qui pourrait trouver l'adresse de Jade. Elle aurait dû retirer la localisation avant de publier, ou la couper dans les réglages de son téléphone.*

::: pour-le-parent
Sur la plupart des téléphones, l'application photo permet de couper l'enregistrement de la position, ou de la retirer au moment de partager une photo. C'est un réglage à regarder ensemble.
:::

::: erreurs-frequentes
- Mettre des espaces autour des virgules ou changer l'ordre des valeurs : chaque valeur doit tomber sous son descripteur.
- Croire que toutes les métadonnées sont tapées par l'utilisateur : l'appareil en enregistre beaucoup tout seul.
- Oublier que la position GPS d'une photo est une donnée personnelle.
:::
