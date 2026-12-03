---
titre: La chaîne d'information : capteurs, traitement, actionneurs
---

::: definition
La **chaîne d'information** (les « sens » et le « cerveau » de l'objet) **acquiert**, **traite**, puis **communique**.
:::

::: explication
Prends le volet roulant du salon. Le capteur de luminosité « voit » que la nuit tombe : c'est **acquérir**. Le microcontrôleur compare cette lumière à une limite et décide de fermer : c'est **traiter**. Il envoie l'ordre au relais et allume un voyant : c'est **communiquer**. Ensuite, c'est la chaîne d'énergie qui fait descendre le volet.

[plus simple]

Je repère, je décide, je donne l'ordre : acquérir, traiter, communiquer.
:::

[figure volet-deux-chaines 105mm]

## 1. Les trois fonctions

| Fonction | Rôle | Constituants |
|---|---|---|
| **ACQUÉRIR** | Capter une grandeur, une action | **capteurs**, bouton, récepteur radio |
| **TRAITER** | Décider en suivant le **programme** | **microcontrôleur** (carte) |
| **COMMUNIQUER** | Envoyer des **ordres** et des **messages** | ordre au relais, écran, voyant, buzzer |

## 2. Capteurs et IHM

::::colonnes
::: definition Ce que repère un capteur
- température → **capteur de température**
- passage → **détecteur de présence**
- obstacle → **capteur à ultrasons**
- lumière → **capteur de luminosité**
- bout atteint → **capteur de fin de course**

Il envoie un **oui/non** ou une **valeur** (21,5 °C).
:::

::: explication
Un capteur, c'est un sens de l'objet. Le détecteur de présence d'une porte de magasin te « voit » arriver ; le capteur de recul d'une voiture « sent » le mur qui approche. Certains répondent seulement oui ou non : « quelqu'un est là ». D'autres donnent un nombre : « le mur est à 37 cm ».

[plus simple]

Un capteur repère une chose. Il répond oui/non, ou il donne un nombre.
:::

[colonne]

::: definition L'IHM
L'**interface humain-machine** sert à dialoguer :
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

::::colonnes
::: definition
Le microcontrôleur envoie un **ordre** à la fonction **distribuer** (le relais). L'**actionneur** (moteur, vérin, lampe) reçoit l'énergie et **agit** : il est dans la **chaîne d'énergie**.
:::

::: explication
Le microcontrôleur, c'est l'arbitre d'un match : il siffle, mais il ne marque pas les buts. Son ordre est un tout petit signal électrique. Le relais reçoit ce signal et laisse passer le courant du secteur vers le moteur. C'est le moteur, l'actionneur, qui fait vraiment descendre le volet.

[plus simple]

La carte donne l'ordre. L'actionneur fait le travail, avec l'énergie.
:::

[colonne]

::: methode Repérer la fonction grâce aux verbes
*mesurer* → **acquérir** ; *comparer* → **traiter** ; *afficher, signaler* → **communiquer**.

*Exemple :* le capteur **mesure**, la carte **compare**, le buzzer **signale**.
:::
::::

::::colonnes
::: piege
- LED **témoin** : **communiquer**. LED qui **éclaire** : **convertir** (énergie).
- Le moteur reçoit un ordre, mais il est dans la chaîne d'**énergie**.
:::

::: explication
La petite lumière qui clignote sur ton téléphone quand tu as un message te prévient : c'est de l'information. La lampe torche du téléphone éclaire ton chemin : c'est de l'énergie transformée en lumière. Deux lumières, deux rôles : regarde toujours à quoi elle sert.

[plus simple]

Une LED qui prévient : information. Une LED qui éclaire : énergie.
:::

[colonne]

::: retenir
- **A**cquérir (capteurs) → **T**raiter (carte) → **C**ommuniquer (écran, buzzer)
- Un capteur : **oui/non** ou **valeur**
- **Ordres** → **distribuer** ; **actionneur** : énergie
:::
::::
