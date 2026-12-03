---
titre: La chaîne d'information : capteurs, traitement, actionneurs
---

::: definition
La **chaîne d'information**, ce sont les « sens » et le « cerveau » de l'objet : elle **acquiert** des informations, les **traite** avec un programme, puis **communique** des ordres à la chaîne d'énergie et des messages à l'utilisateur.
:::

::: explication
Prends le volet roulant du salon. Le capteur de luminosité « voit » que la nuit tombe : c'est **acquérir**. Le microcontrôleur compare cette lumière à une limite et décide de fermer : c'est **traiter**. Il envoie l'ordre au relais et allume un voyant : c'est **communiquer**. Ensuite, c'est la chaîne d'énergie qui fait descendre le volet.

[plus simple]

Je repère, je décide, je donne l'ordre : acquérir, traiter, communiquer.
:::

[figure volet-deux-chaines 125mm]

## 1. Les trois fonctions

| Fonction | Rôle | Constituants |
|---|---|---|
| **ACQUÉRIR** | Capter une information : une grandeur (lumière, distance) ou une action de l'utilisateur | **capteurs**, bouton, clavier, récepteur radio |
| **TRAITER** | Décider en suivant le **programme** | **microcontrôleur** (carte programmable) |
| **COMMUNIQUER** | Envoyer des **ordres** à la chaîne d'énergie, des **messages** à l'utilisateur | sortie vers un relais, écran, voyant, buzzer, Wi-Fi |

## 2. Capteurs et IHM

::::colonnes
::: definition Ce que repère un capteur
- température → **capteur de température**
- quelqu'un qui passe → **détecteur de présence**
- distance d'un obstacle → **capteur à ultrasons**
- quantité de lumière → **capteur de luminosité**
- pièce arrivée au bout → **capteur de fin de course**

Il envoie un **oui/non** (présence, fin de course) ou une **valeur** (21,5 °C, 37 cm).
:::

::: explication
Un capteur, c'est un sens de l'objet. Le détecteur de présence d'une porte de magasin te « voit » arriver ; le capteur de recul d'une voiture « sent » le mur qui approche. Certains répondent seulement oui ou non : « quelqu'un est là ». D'autres donnent un nombre : « le mur est à 37 cm ».

[plus simple]

Un capteur repère une chose. Il répond oui/non, ou il donne un nombre.
:::

[colonne]

::: definition L'IHM
L'**interface humain-machine** permet à l'utilisateur de dialoguer avec l'objet :
- il **donne** des ordres : boutons, clavier, écran tactile (**acquérir**) ;
- il **reçoit** des messages : écran, voyant, buzzer (**communiquer**).
:::

::: explication
Sur un micro-ondes, les touches et le bouton « départ » servent à lui parler : il acquiert ce que tu veux. L'écran qui affiche le temps qui reste et le « bip » de la fin lui servent à te répondre : il communique.

[plus simple]

Je parle à l'objet avec les boutons. Il me répond avec l'écran et les bips.
:::
::::

## 3. Les ordres et les actionneurs

::: definition
Le microcontrôleur n'a pas assez d'énergie pour faire bouger le volet : il envoie un **ordre** à la fonction **distribuer** (le relais). L'**actionneur** (moteur, vérin, lampe) reçoit alors l'énergie et **agit** : il est dans la **chaîne d'énergie**.
:::

::: explication
Le microcontrôleur, c'est l'arbitre d'un match : il siffle, mais il ne marque pas les buts. Son ordre est un tout petit signal électrique. Le relais reçoit ce signal et laisse passer le courant du secteur vers le moteur. C'est le moteur, l'actionneur, qui fait vraiment descendre le volet.

[plus simple]

La carte donne l'ordre. L'actionneur fait le travail, avec l'énergie.
:::

::::colonnes
::: methode Repérer la fonction grâce aux verbes
*détecter, mesurer, appuyer* → **acquérir** ; *décider, comparer, calculer* → **traiter** ; *afficher, signaler, envoyer, commander* → **communiquer**.

*Exemple :* « Le capteur **mesure** la distance, la carte la **compare** à 20 cm, le buzzer **signale** l'obstacle. » → capteur : acquérir ; carte : traiter ; buzzer : communiquer.
:::

[colonne]

::: piege
- Une LED **témoin** prévient l'utilisateur : **communiquer**. Une LED qui **éclaire** une pièce : **convertir** (chaîne d'énergie).
- Le moteur reçoit un ordre, mais c'est un **actionneur** : chaîne d'**énergie**.
:::

::: explication
La petite lumière qui clignote sur ton téléphone quand tu as un message te prévient : c'est de l'information. La lampe torche du téléphone éclaire ton chemin : c'est de l'énergie transformée en lumière. Deux lumières, deux rôles : regarde toujours à quoi elle sert.

[plus simple]

Une LED qui prévient : information. Une LED qui éclaire : énergie.
:::
::::

::: retenir
- **A**cquérir → **T**raiter → **C**ommuniquer
- Capteurs, boutons : acquérir ; microcontrôleur : traiter ; écran, voyant, buzzer : communiquer
- Un capteur donne un **oui/non** ou une **valeur**
- Les **ordres** vont à **distribuer** ; l'**actionneur** (moteur, vérin, lampe) est dans la chaîne d'énergie
:::
