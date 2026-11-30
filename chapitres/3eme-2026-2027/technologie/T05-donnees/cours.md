---
titre: Les données : bit, octet, types, fichiers
---

## 1. Le bit et l'octet

::::colonnes
::: definition Bit et octet
Un **bit** est la plus petite information : **0 ou 1**. Un **octet** = **8 bits**.\
Avec $n$ bits, on écrit $2^n$ valeurs différentes : 1 bit → 2 valeurs, 2 bits → 4, 3 bits → 8… 1 octet → $2^8 = 256$ valeurs (de 0 à 255).
:::

::: explication
Imagine une rangée d'interrupteurs : chacun est éteint (0) ou allumé (1). Avec un interrupteur, tu as 2 possibilités. Avec deux, tu en as 4 : éteint-éteint, éteint-allumé, allumé-éteint, allumé-allumé. Chaque interrupteur de plus double le nombre de possibilités : avec 8, il y en a 256.

[plus simple]

Un bit : 0 ou 1. Huit bits : un octet. Chaque bit en plus double le nombre de valeurs.
:::

[colonne]

::: methode Convertir (en base 1 000)
1 **ko** = 1 000 octets ; 1 **Mo** = 1 000 ko ;\
1 **Go** = 1 000 Mo ; 1 **To** = 1 000 Go.
1. Vers une unité **plus petite** : je multiplie par 1 000.
2. Vers une unité **plus grande** : je divise par 1 000.

*Exemple :* 2,5 Go = $2{,}5 \times 1\,000$ = 2 500 Mo.
:::

::: explication
C'est comme les grammes et les kilogrammes : 1 kg = 1 000 g. Le « k » de ko veut dire mille, comme dans km. Quand tu passes à une unité plus petite, il en faut plus : tu multiplies. Quand tu passes à une plus grande, il en faut moins : tu divises.

Tu verras parfois 1 024 au lieu de 1 000 : c'est une autre unité, le kibioctet (Kio). Dans cette fiche, on compte toujours par 1 000.

[plus simple]

ko, Mo, Go, To : à chaque marche, × 1 000 ou ÷ 1 000.
:::
::::

## 2. Représenter des données

::::colonnes
::: definition Trois types de données
- **nombre** : on peut calculer avec (âge, masse, prix) ;
- **mot** (ou chaîne de caractères) : un texte (prénom, couleur, numéro de téléphone) ;
- **booléen** : deux valeurs seulement, **vrai** ou **faux** (1 bit suffit).
:::

::: explication
Demande-toi ce que tu peux faire avec la donnée. Une masse, tu peux l'additionner : c'est un nombre. Un prénom, tu le lis : c'est un mot. « A-t-il un abonnement ? », la réponse est oui ou non : c'est un booléen. Un numéro de téléphone contient des chiffres, mais on ne l'additionne jamais : c'est un mot.

[plus simple]

Je calcule avec : nombre. Je lis : mot. Oui ou non : booléen.
:::

[colonne]

[figure octet 74mm]

::: exemple Du binaire au décimal
J'additionne les **poids** des bits qui valent 1 : $0100\,0001 = 64 + 1 = 65$.
Un caractère est codé par un nombre (code **ASCII**) : 65 code la lettre « A ». **1 caractère = 1 octet.**
:::

::: explication
C'est comme payer avec des pièces de 128, 64, 32, 16, 8, 4, 2 et 1 centimes, une seule de chaque. Un 1 veut dire « je prends la pièce », un 0 « je ne la prends pas ». 0100 0001 : je prends 64 et 1, cela fait 65.

[plus simple]

J'additionne les poids des cases à 1.
:::
::::

## 3. Fichiers et tableur

::::colonnes
::: definition Fichiers
L'**extension** donne le type : **.txt** (texte), **.csv** (tableau de données), **.jpg**, **.png** (image), **.mp3** (son), **.mp4** (vidéo).\
Tailles habituelles : un texte, quelques **ko** ; une photo, quelques **Mo** ; un film, quelques **Go**.
:::

::: explication
L'extension, c'est l'étiquette sur le bocal : elle dit à l'ordinateur ce qu'il y a dedans et quel logiciel l'ouvre. Pour la taille, pense à ce qu'il faut stocker : un texte n'a que des lettres, une photo des millions de points de couleur, et un film des dizaines d'images par seconde avec du son.

[plus simple]

L'extension donne le type. Texte : ko. Photo : Mo. Film : Go.
:::

[colonne]

::: definition Une table de données
Dans un tableur, chaque **ligne** décrit un **objet** et chaque **colonne** un **descripteur**, avec un seul type. On peut **trier**, **filtrer** et **calculer** : `=MOYENNE(B2:B5)`.
:::

::: explication
Une table, c'est une liste de fiches rangées en tableau. Pour des vélos, chaque ligne est un vélo, et chaque colonne une de leurs caractéristiques : le nom, la masse, électrique ou non. Trier, c'est les ranger, par exemple du plus léger au plus lourd. Filtrer, c'est n'afficher que ceux qui t'intéressent, par exemple les électriques.

[plus simple]

Une ligne : un objet. Une colonne : une caractéristique.
:::
::::

::: piege
- **bit** (b) et **octet** (o) : 1 o = 8 b.
- Un numéro de téléphone est un **mot** : en nombre, « 06… » perdrait son 0.
:::

::: explication
Les débits d'Internet s'écrivent en bits par seconde (Mbit/s), les tailles de fichiers en octets (Mo) : 8 Mbit, c'est seulement 1 Mo. Et si tu ranges 0612345678 comme un nombre, le tableur écrit 612345678 : le 0 du début disparaît.

[plus simple]

b : bit, o : octet, 8 bits par octet. Un numéro, c'est du texte.
:::

::: retenir
- **1 octet = 8 bits** ; avec $n$ bits, $2^n$ valeurs
- 1 ko = 1 000 o ; 1 Mo = 1 000 ko ; 1 Go = 1 000 Mo
- Types : **nombre**, **mot**, **booléen** (vrai ou faux)
- Tableur : une ligne = un **objet**, une colonne = un **descripteur**
:::
