---
titre: La chaîne d'information
---

::: definition
La **chaîne d'information**, ce sont les « sens » et le « cerveau » de l'objet : elle **recueille** des informations, **décide** grâce à un programme, puis **envoie des ordres** et des **messages**.
:::

::: explication
Pense à toi quand tu traverses la rue. Tes yeux et tes oreilles repèrent les voitures : c'est **acquérir**. Ton cerveau décide si tu peux y aller : c'est **traiter**. Puis il envoie l'ordre à tes jambes d'avancer, et tu fais signe au conducteur : c'est **communiquer**. Une porte automatique de supermarché fait pareil : le capteur te voit arriver, la carte décide d'ouvrir, elle envoie l'ordre au moteur.

[plus simple]

Je repère, je décide, je donne l'ordre et je préviens : acquérir, traiter, communiquer.
:::

[figure deux-chaines 112mm]

## 1. Les 3 fonctions

| Fonction | Rôle | Exemples de constituants |
|---|---|---|
| **ACQUÉRIR** | Capter une information (grandeur physique ou action de l'utilisateur) | capteurs, bouton, clavier, récepteur radio |
| **TRAITER** | Analyser les informations et décider, selon le **programme** | microcontrôleur (carte programmable) |
| **COMMUNIQUER** | Envoyer des **ordres** à la chaîne d'énergie et des **messages** à l'utilisateur | écran, LED témoin, buzzer, Wi-Fi |

**IHM** (interface humain-machine) : tout ce qui permet à l'utilisateur de dialoguer avec l'objet (boutons, écran tactile, voyants).

## 2. Les types d'information

::::colonnes
::: definition Logique (tout ou rien)
Seulement **2 états** : 0 ou 1, oui ou non.
*Bouton appuyé ou non, présence détectée ou non.*
:::

::: explication
C'est une question à laquelle on ne répond que par oui ou par non. Le bouton A de ta manette est appuyé ou il ne l'est pas : il n'y a rien entre les deux. Pour la carte, « oui » s'écrit 1 et « non » s'écrit 0.

[plus simple]

Logique : deux états seulement, 1 ou 0, oui ou non.
:::

[colonne]

::: definition Analogique
Une **valeur qui varie** : *21,4 °C, 37 cm*. Le microcontrôleur la transforme en **nombre** qu'il peut traiter.
:::

::: explication
Sur ta manette, la gâchette pour accélérer dans un jeu de course n'est pas juste appuyée ou relâchée : plus tu l'enfonces, plus tu vas vite. C'est une valeur qui varie petit à petit, comme une température ou une distance. La carte ne sait travailler qu'avec des nombres : elle traduit cette valeur en nombre.

[plus simple]

Analogique : une valeur qui peut prendre plein de valeurs, comme 21,4 °C ou 37 cm.
:::
::::

::: methode Repérer la chaîne d'information dans un document : les verbes
*détecter, mesurer, capter* → **acquérir** ; *la carte commande, calcule, décide* → **traiter** ; *affiche, signale, envoie, prévient* → **communiquer**
:::

::: explication
Les verbes sont des indices, comme dans une enquête. « Le capteur **détecte** une voiture, la carte **décide** d'ouvrir la barrière, l'écran **affiche** Bienvenue » : détecte, c'est acquérir ; décide, c'est traiter ; affiche, c'est communiquer.

[plus simple]

Détecter, mesurer : acquérir. Décider, calculer : traiter. Afficher, prévenir : communiquer.
:::

::: piege Une même pièce, deux rôles possibles
Une LED **témoin** qui prévient l'utilisateur → **communiquer** (information). Une LED qui **éclaire** une pièce → **convertir** (énergie). On regarde toujours **à quoi elle sert**.
:::

::: explication
Prends ton téléphone. La petite lumière qui clignote pour dire « tu as un message » te prévient : c'est de l'information, donc **communiquer**. La lampe torche qui éclaire ton chemin dans le noir transforme l'électricité en lumière : c'est de l'énergie, donc **convertir**. Deux lumières, deux rôles différents.

[plus simple]

Une LED qui prévient : chaîne d'information. Une LED qui éclaire : chaîne d'énergie.
:::

::: retenir
- **A**cquérir → **T**raiter → **C**ommuniquer
- Capteurs = acquérir ; microcontrôleur = traiter ; écran, LED témoin, Wi-Fi = communiquer
- Les **ordres** partent de la chaîne d'information vers **distribuer** (chaîne d'énergie)
:::
