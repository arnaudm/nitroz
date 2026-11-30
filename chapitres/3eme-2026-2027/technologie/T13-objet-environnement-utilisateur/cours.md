---
titre: L'objet, son environnement et l'utilisateur
---

## 1. Les interacteurs

::::colonnes
::: definition Interacteur
Tout ce qui est **en relation** avec l'objet quand il sert, **sans en faire partie** : les **usagers**, les **données** (réglages, code), les **autres objets** (chargeur, téléphone) et l'**environnement** (pluie, soleil, sol).
:::

::: explication
Imagine ton vélo le matin. Toi, tu pédales : tu es un usager. La pluie le mouille, la route le secoue : c'est l'environnement. L'antivol s'accroche au cadre : c'est un autre objet. Le code de ton antivol est une donnée. Aucun d'eux ne fait partie du vélo, mais chacun agit sur lui, et le vélo doit être prévu pour eux. Les freins ou la chaîne, eux, sont des pièces du vélo : ce ne sont pas des interacteurs.

[plus simple]

Un interacteur est autour de l'objet et agit sur lui, sans être une de ses pièces.
:::

[colonne]

[figure interacteurs]

<p class="legende">Diagramme des interacteurs : l'objet au centre, ce qui l'entoure autour.</p>
::::

::: methode Du diagramme aux exigences
1. Je place l'**objet** au centre, les **interacteurs** autour.
2. Pour chaque lien, j'écris une **exigence** : un **critère** et un **niveau**. *Pluie → résister aux projections d'eau : **IPX4** ; piétons → vitesse : **25 km/h au plus**.*
:::

::: explication
Chaque trait du diagramme pose une question : « que doit faire l'objet face à cet interacteur ? ». Face à la pluie, la trottinette doit rester étanche. Face aux piétons, elle ne doit pas rouler trop vite : en France, une trottinette électrique est limitée à 25 km/h. La réponse devient une exigence, avec un chiffre qu'on peut vérifier.

[plus simple]

Un trait du diagramme = une exigence chiffrée.
:::

## 2. Les contraintes : normes, marquages, labels

::::colonnes
::: definition Norme
Un document qui fixe des **règles communes** aux fabricants, pour des objets **sûrs** et **compatibles**. *La prise USB-C est obligatoire sur les téléphones neufs vendus dans l'Union européenne depuis le 28 décembre 2024.*
:::

::: explication
Une norme, c'est comme la règle du jeu écrite pour tous les fabricants. Grâce à elle, ton chargeur USB-C se branche dans le téléphone de ton ami, même s'ils viennent de deux marques différentes. Sans règle commune, chacun ferait sa propre prise, et il faudrait un câble par appareil.

[plus simple]

Une norme : la même règle pour tous les fabricants, pour que ce soit sûr et que tout se branche.
:::

::: definition Indice de protection IP
**IP**, un chiffre pour la poussière, un chiffre pour l'eau (**X** : pas testé). **IPX4** : la pluie, de toutes les directions ; **IPX5** : des jets d'eau ; **IPX7** : plongé jusqu'à **1 m** pendant **30 min**.
:::

::: explication
C'est le permis de se mouiller de l'objet. Une enceinte IPX4 supporte la pluie sur la terrasse, mais pas la piscine. Une enceinte IPX7 peut tomber dans la piscine et en ressortir. Limite de l'image : un objet IPX7 a été testé dans l'eau, pas forcément sous un jet puissant. On lit donc exactement ce qui a été testé.

[plus simple]

IPX4 : la pluie. IPX7 : la chute dans l'eau. Le X : la poussière n'a pas été testée.
:::

[colonne]

::: definition Marquage ou label ?
- **CE** : le fabricant déclare que l'objet respecte les règles **européennes** de sécurité. **Obligatoire** (jouets, appareils électriques), mais ce n'est **pas** un label de qualité.
- **NF** : un organisme **indépendant** contrôle l'objet. **Volontaire**.
- **Écolabel européen** : un label pour l'**environnement**.
:::

::: explication
Le marquage CE, c'est comme le contrôle à l'entrée d'une salle de concert : sans lui, l'objet n'a pas le droit d'être vendu en Europe, mais il ne dit pas si l'objet est bon. NF, c'est un examen passé devant un jury extérieur, que le fabricant choisit de passer. L'Écolabel dit que l'objet pollue moins que beaucoup d'autres de sa catégorie.

[plus simple]

CE : obligatoire pour être vendu. NF et les labels : un contrôle en plus, choisi par le fabricant.
:::

::: piege
- Une **pièce** de l'objet (batterie, moteur) n'est **pas** un interacteur ; le **chargeur**, si.
- **CE** n'est pas un label de qualité : c'est l'autorisation d'être vendu.
:::

::: explication
La batterie est à l'intérieur de la trottinette : c'est une de ses pièces. Le chargeur reste dans le salon et se branche dessus : il est autour. Et le marquage CE ne veut pas dire « bon produit » : un objet peut le porter et être fragile ou peu pratique.

[plus simple]

Dedans : une pièce. Autour : un interacteur. CE : le droit d'être vendu, pas une note.
:::
::::

## 3. L'ergonomie

::::colonnes
::: definition Ergonomie
Adapter l'objet à l'**utilisateur** pour qu'il soit **facile**, **confortable** et **sûr** : taille, prise en main, effort, place des commandes, lisibilité. Ce n'est pas la même chose que **joli**. *Dans un lieu public, un interrupteur ou un digicode est placé entre **0,90 m** et **1,30 m** de haut, à portée d'une personne en fauteuil roulant.*
:::

::: explication
Une manette de console est arrondie pour tenir dans tes mains pendant des heures, et ses gâchettes tombent pile sous tes doigts : c'est de l'ergonomie. Une télécommande très élégante mais aux boutons minuscules, elle, ne l'est pas. Pour la vérifier, on fait essayer l'objet à plusieurs personnes et on note le temps qu'elles mettent, leurs erreurs et leur avis : c'est l'**expérience utilisateur**.

[plus simple]

Ergonomique : l'objet s'adapte à la personne, pas l'inverse. Joli et pratique, ce n'est pas pareil.
:::

[colonne]

::: retenir
- **Interacteurs** : usagers, données, autres objets, environnement
- Chaque interacteur donne une **exigence** : critère + niveau
- **CE** : obligatoire, pas un label de qualité ; **NF**, labels : volontaires
- **Ergonomie** : l'objet adapté à l'utilisateur
:::
::::
