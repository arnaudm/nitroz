---
titre: La chaîne d'information
---

::: definition
La **chaîne d'information**, ce sont les « sens » et le « cerveau » de l'objet : elle **recueille** des informations, **décide** grâce à un programme, puis **envoie des ordres** et des **messages**.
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

[colonne]

::: definition Analogique
Une **valeur qui varie** : *21,4 °C, 37 cm*. Le microcontrôleur la transforme en **nombre** qu'il peut traiter.
:::
::::

::: methode Repérer la chaîne d'information dans un document : les verbes
*détecter, mesurer, capter* → **acquérir** ; *la carte commande, calcule, décide* → **traiter** ; *affiche, signale, envoie, prévient* → **communiquer**
:::

::: piege Une même pièce, deux rôles possibles
Une LED **témoin** qui prévient l'utilisateur → **communiquer** (information). Une LED qui **éclaire** une pièce → **convertir** (énergie). On regarde toujours **à quoi elle sert**.
:::

::: retenir
- **A**cquérir → **T**raiter → **C**ommuniquer
- Capteurs = acquérir ; microcontrôleur = traiter ; écran, LED témoin, Wi-Fi = communiquer
- Les **ordres** partent de la chaîne d'information vers **distribuer** (chaîne d'énergie)
:::
