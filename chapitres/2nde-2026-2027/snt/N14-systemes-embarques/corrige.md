# Feuille 1

## Exercice 1

::: correction
ex1-a = Actionneur
ex1-b = Capteur
ex1-c = IHM
ex1-d = Actionneur
ex1-e = Capteur
ex1-f = IHM
:::

- a) et d) Le moteur et la lampe **agissent** : ils bougent le volet, ils éclairent.
- b) et e) La cellule et le thermomètre **mesurent**.
- c) et f) L'écran et les boutons servent à l'utilisateur pour donner des ordres ou lire des informations.

## Exercice 2

::: correction
ex2-a = Marche
ex2-b = Arrêt
ex2-c = Arrêt
ex2-d = 24 {unité °C}
ex2-e = jamais, tant que l'aquarium est allumé
:::

- b) $24 < 24$ est **faux** : c'est le bloc du `else`.
- c) $25{,}5 < 24$ est faux.
- e) `while True` : la condition est toujours vraie, le programme mesure et décide sans arrêt.

## Exercice 3

::: correction
ex3-a = 1998
ex3-b = la sûreté
ex3-c = sécurité
ex3-d = plus petit et moins rapide
:::

- b) Sûreté : fonctionner sans erreur. c) Sécurité : résister aux attaques.
- d) Il est aussi moins cher et consomme moins : il y en a des milliards dans les objets.

::: erreurs-frequentes
- Ranger l'écran ou les boutons parmi les capteurs : ils servent à dialoguer avec l'utilisateur, c'est l'IHM.
- Lire `t < 24` comme « 24 ou moins » : pour 24, le test est faux.
- Confondre sûreté (pas d'erreur) et sécurité (pas d'attaque).
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = le capteur de choc ; le capteur de vide
ex1-b = le bouton « Départ » ; l'application
ex1-c = oui
:::

- 3. Il communique par Wi-Fi avec l'application du téléphone : c'est un objet connecté.

## Exercice 2

::: correction
ex2-a = Allumée
ex2-b = Éteinte
ex2-c = Éteinte
ex2-d = if pedale() and v <= 25
:::

- `and` : il faut les **deux** conditions. b) Personne n'est là. c) $50 < 30$ est faux : il fait assez clair.
- d) `or` ferait aider le moteur sans pédaler ; `v > 25` ferait l'inverse de la loi.

## Exercice 3

::: correction
ex3-a
  Attendu : un **capteur** exact (détecteur de présence, de mouvement, radar, cellule infrarouge) et un **actionneur** exact (le moteur qui ouvre et ferme la porte).
  Accepté : « une caméra » comme capteur ; « le moteur » seul comme actionneur.
  À revoir : la porte elle-même comme actionneur ; un bouton comme capteur ; un capteur et un actionneur inversés.
ex3-b
  Attendu : une boucle qui **se répète sans fin** ; à chaque tour, le programme **lit le détecteur de présence** ; **si** quelqu'un est détecté, il commande l'ouverture, **sinon** la fermeture.
  Accepté : du pseudo-code Python (`while True:`, `if … :`, `else:`) ; une attente de quelques secondes avant de refermer.
  À revoir : une seule mesure sans répétition ; aucune condition ; une porte qui s'ouvre sans mesure.
ex3-c = le changer dès la première utilisation
:::

1. Réponse modèle : *Capteur : le détecteur de présence au-dessus de la porte. Actionneur : le moteur qui fait glisser la porte.*

2. Réponse modèle : *Le programme tourne sans fin. À chaque tour, il lit le détecteur de présence. Si quelqu'un est là, il commande l'ouverture ; sinon, il referme la porte.*

3. Un mot de passe d'usine est souvent faible ou publié sur Internet : des pirates l'essaient en premier.

::: pour-le-parent
En classe, votre enfant programme parfois une vraie carte avec des capteurs et des moteurs. Ici, il apprend à reconnaître ces éléments et à lire l'algorithme. La plateforme publique Cybermalveillance.gouv.fr conseille de changer le mot de passe d'usine de chaque objet connecté du foyer.
:::

::: erreurs-frequentes
- Confondre `and` (les deux conditions) et `or` (l'une des deux suffit).
- Citer l'objet entier (« la porte ») comme actionneur au lieu de ce qui la fait bouger.
- Décrire une seule mesure au lieu d'une boucle qui se répète.
:::
