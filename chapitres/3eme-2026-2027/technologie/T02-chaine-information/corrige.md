---
titre: La chaîne d'information
---

# Feuille 1

## Exercice 1 : Que détecte ce capteur ?
a) C : la chaleur de l'air · b) D : la quantité de lumière · c) B : une personne qui passe · d) E : la distance d'un obstacle · e) A : la position d'une pièce en bout de course

## Exercice 2 : Acquérir, traiter ou communiquer ?
écran LCD : communiquer · microcontrôleur : traiter · capteur d'humidité : acquérir · buzzer : communiquer · bouton-poussoir : acquérir · module Wi-Fi qui envoie une alerte : communiquer · carte programmable : traiter · voyant « batterie faible » : communiquer

## Exercice 3 : Logique ou analogique ?
a) logique · b) analogique · c) logique · d) analogique · e) logique · f) analogique

Astuce : si la réponse est « oui ou non », c'est logique. Si c'est « combien ? », c'est analogique.

::: piege Erreurs fréquentes à surveiller
- Confondre le **détecteur de présence** (une personne passe : **B**) et le **capteur à ultrasons** (la distance d'un obstacle : **E**).
- Écrire *convertir* pour le buzzer ou le voyant LED : ils donnent une information à l'utilisateur, ils **communiquent**. Le module Wi-Fi aussi : il envoie l'alerte.
- Cocher *analogique* pour le détecteur de présence parce qu'il utilise de l'infrarouge : sa réponse est seulement « personne / pas personne », elle est **logique**.
:::

# Feuille 2

## Exercice 1 : Le lampadaire solaire
| Constituant | Chaîne | Fonction |
|---|---|---|
| Capteur de luminosité | information | acquérir |
| Carte électronique | information | traiter |
| Batterie | énergie | alimenter (elle stocke l'énergie) |
| Transistor | énergie | distribuer |

Pour compléter : la lampe LED **éclaire la rue**, elle est dans la chaîne d'énergie (convertir). Le panneau solaire alimente, le détecteur de présence acquiert.

## Exercice 2 : La poubelle automatique
1. **Acquérir** : capteur de distance, capteur de niveau → **Traiter** : carte micro:bit → **Communiquer** : LED verte, écran, module Wi-Fi (et les **ordres** vers le servomoteur, qui est dans la chaîne d'énergie).
   Attendu : le schéma est juste s'il donne les fonctions dans l'ordre **acquérir → traiter → communiquer**, avec chaque constituant sous sa fonction : le capteur de distance et le capteur de niveau sous *acquérir*, la carte micro:bit sous *traiter*, la LED verte, l'écran et le module Wi-Fi sous *communiquer*. Au clavier, une ligne suffit, sans cadres : « acquérir (capteur de distance, capteur de niveau) → traiter (micro:bit) → communiquer (LED, écran, Wi-Fi) » est juste ; une flèche « ordre » de la carte vers le servomoteur est acceptée. Le schéma est faux si le servomoteur ou les piles sont placés sous une fonction de la chaîne d'information (ils sont dans la chaîne d'énergie), si un constituant est sous la mauvaise fonction (l'écran sous *acquérir*), ou si un constituant du document manque.
2. **Analogique** : le capteur mesure une distance qui peut prendre n'importe quelle valeur (par exemple 37 cm). C'est le **programme** qui la compare à 15 cm pour décider.
   La justification doit contenir : la distance mesurée peut prendre **beaucoup de valeurs** (pas seulement oui ou non).
3. Entrées : la distance de la main, le niveau de déchets. Sorties : ouvrir le couvercle (servomoteur), allumer la LED verte, afficher « PLEINE », envoyer la notification. Deux de chaque suffisent.
   La réponse doit contenir : **deux entrées** (distance de la main, niveau de déchets) et **deux sorties** parmi les quatre.

::: piege Erreurs fréquentes à surveiller
- Mettre le **transistor** dans la chaîne d'information parce que la carte le commande : il laisse passer l'énergie vers la lampe, il **distribue**.
- Écrire *convertir* pour la batterie : elle stocke et fournit l'énergie, elle **alimente**.
- Placer le **servomoteur** ou les **piles** dans la chaîne d'information : ils sont dans la chaîne d'énergie.
- Répondre « logique » à la question 2 parce que la poubelle « s'ouvre ou pas » : c'est la **décision** qui est oui ou non, pas la **mesure**.
:::
