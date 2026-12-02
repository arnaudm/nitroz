# Feuille 1

## Exercice 1

::: correction
ex1-a = C
ex1-b = D
ex1-c = B
ex1-d = E
ex1-e = A
:::

a) C : la chaleur de l'air · b) D : la quantité de lumière · c) B : une personne qui passe · d) E : la distance d'un obstacle · e) A : la position d'une pièce en bout de course

## Exercice 2

::: correction
ex2-a = communiquer {presque}
ex2-b = traiter {presque}
ex2-c = acquérir {presque}
ex2-d = communiquer {presque}
ex2-e = acquérir {presque}
ex2-f = communiquer {presque}
ex2-g = traiter {presque}
ex2-h = communiquer {presque}
:::

écran LCD : communiquer · microcontrôleur : traiter · capteur d'humidité : acquérir · buzzer : communiquer · bouton-poussoir : acquérir · module Wi-Fi qui envoie une alerte : communiquer · carte programmable : traiter · voyant « batterie faible » : communiquer

## Exercice 3

::: correction
ex3-a = Logique (0 ou 1)
ex3-b = Analogique (valeur qui varie)
ex3-c = Logique (0 ou 1)
ex3-d = Analogique (valeur qui varie)
ex3-e = Logique (0 ou 1)
ex3-f = Analogique (valeur qui varie)
:::

a) logique · b) analogique · c) logique · d) analogique · e) logique · f) analogique

Astuce : si la réponse est « oui ou non », c'est logique. Si c'est « combien ? », c'est analogique.

::: erreurs-frequentes
- Confondre le **détecteur de présence** (une personne passe : **B**) et le **capteur à ultrasons** (la distance d'un obstacle : **E**).
- Écrire *convertir* pour le buzzer ou le voyant LED : ils donnent une information à l'utilisateur, ils **communiquent**. Le module Wi-Fi aussi : il envoie l'alerte.
- Cocher *analogique* pour le détecteur de présence parce qu'il utilise de l'infrarouge : sa réponse est seulement « personne / pas personne », elle est **logique**.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = information {article, presque}
ex1-b = acquérir {presque}
ex1-c = information {article, presque}
ex1-d = traiter {presque}
ex1-e = énergie {article, presque}
ex1-f = alimenter {presque}
ex1-g = énergie {article, presque}
ex1-h = distribuer {presque}
:::

| Constituant | Chaîne | Fonction |
|---|---|---|
| Capteur de luminosité | information | acquérir |
| Carte électronique | information | traiter |
| Batterie | énergie | alimenter (elle stocke l'énergie) |
| Transistor | énergie | distribuer |

Pour compléter : la lampe LED **éclaire la rue**, elle est dans la chaîne d'énergie (convertir). Le panneau solaire alimente, le détecteur de présence acquiert.

## Exercice 2

::: correction
ex2-a
  Attendu : les fonctions dans l'ordre **acquérir → traiter → communiquer**, avec chaque constituant sous sa fonction : le **capteur de distance** et le **capteur de niveau** sous acquérir, la **carte micro:bit** sous traiter, la **LED verte**, l'**écran** et le **module Wi-Fi** sous communiquer.
  Accepté : une seule ligne, sans cadres : « acquérir (capteur de distance, capteur de niveau) → traiter (micro:bit) → communiquer (LED, écran, Wi-Fi) » ; une flèche « ordre » de la carte vers le servomoteur.
  À revoir : le servomoteur ou les piles sous une fonction de la chaîne d'information (ils sont dans la chaîne d'énergie) ; un constituant sous la mauvaise fonction (l'écran sous acquérir) ; un constituant du document oublié.
ex2-b = analogique
ex2-c
  Attendu : la distance mesurée peut prendre **beaucoup de valeurs**, pas seulement oui ou non.
  Accepté : un exemple de valeur (« 37 cm ») ; « c'est le programme qui compare à 15 cm ».
  À revoir : « logique car le couvercle s'ouvre ou pas » (c'est la décision, pas la mesure).
ex2-d
  Attendu : **deux entrées** (la distance de la main, le niveau de déchets) et **deux sorties** (ouvrir le couvercle, allumer la LED verte, afficher « PLEINE », envoyer la notification).
  Accepté : « le servomoteur » pour ouvrir le couvercle ; « l'écran » pour afficher « PLEINE ».
  À revoir : une entrée et une sortie inversées (l'écran en entrée) ; les piles comme entrée.
:::

1. Réponse modèle : **Acquérir** : capteur de distance, capteur de niveau → **Traiter** : carte micro:bit → **Communiquer** : LED verte, écran, module Wi-Fi (et les **ordres** vers le servomoteur, qui est dans la chaîne d'énergie).
2. **Analogique**. Réponse modèle : *le capteur mesure une distance qui peut prendre n'importe quelle valeur, par exemple 37 cm. C'est le programme qui la compare à 15 cm pour décider.*
3. Réponse modèle : *Entrées : la distance de la main, le niveau de déchets. Sorties : ouvrir le couvercle avec le servomoteur, afficher « PLEINE » sur l'écran.* Les autres sorties sont justes aussi : allumer la LED verte, envoyer la notification.

::: erreurs-frequentes
- Mettre le **transistor** dans la chaîne d'information parce que la carte le commande : il laisse passer l'énergie vers la lampe, il **distribue**.
- Écrire *convertir* pour la batterie : elle stocke et fournit l'énergie, elle **alimente**.
- Placer le **servomoteur** ou les **piles** dans la chaîne d'information : ils sont dans la chaîne d'énergie.
- Répondre « logique » à la question 2 parce que la poubelle « s'ouvre ou pas » : c'est la **décision** qui est oui ou non, pas la **mesure**.
:::
