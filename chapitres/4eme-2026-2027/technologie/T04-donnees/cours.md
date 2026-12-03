---
titre: Les données : décrire, coder, analyser une table
---

## 1. Décrire un objet avec des données

::::colonnes
::: definition Le vocabulaire
- **objet** : ce que l'on décrit (un vélo, une mesure) ;
- **descripteur** : une caractéristique (masse, couleur) ;
- **valeur** : ce que vaut le descripteur pour cet objet (18 kg) ;
- **collection** (ou liste) : plusieurs objets décrits par les mêmes descripteurs.
:::

::: explication
Pense à ta collection de cartes de foot. Chaque carte est un **objet**. Sur chaque carte, on retrouve les mêmes rubriques : nom, club, poste. Ce sont les **descripteurs**. « Paris » écrit dans la rubrique club, c'est une **valeur**. Toutes tes cartes ensemble forment une **collection**.

[plus simple]

Objet : la carte. Descripteur : la rubrique. Valeur : ce qui est écrit dedans.
:::

[colonne]

::: definition Trois types de données
- **nombre** : on calcule avec (masse, prix, température) ;
- **mot** (chaîne de caractères) : on le lit (nom, couleur, numéro de téléphone) ;
- **booléen** : **VRAI** ou **FAUX** seulement (allumé ? porte ouverte ?).
:::

::: explication
Demande-toi ce que tu fais avec la donnée. Une masse, tu peux l'additionner : nombre. Un prénom, tu le lis : mot. « La porte est-elle ouverte ? », on répond oui ou non : booléen. Un numéro de téléphone a des chiffres, mais personne ne l'additionne : c'est un mot.

[plus simple]

Je calcule avec : nombre. Je le lis : mot. Oui ou non : booléen.
:::
::::

## 2. Coder les données en binaire

::::colonnes
::: definition Bit et octet
Un **bit** est la plus petite information : **0 ou 1**. Un booléen tient sur 1 bit.\
Un **octet** = **8 bits**. 1 **ko** = 1 000 octets.\
Un caractère (lettre, chiffre, espace) est codé par un nombre, son **code ASCII**, sur **1 octet** : « B » = 66.
:::

::: explication
Un bit, c'est un interrupteur : éteint (0) ou allumé (1). Un octet, c'est une rangée de 8 interrupteurs. Un mot de 5 lettres, c'est 5 caractères : il occupe 5 octets, comme 5 rangées d'interrupteurs.

[plus simple]

Un bit : 0 ou 1. Un octet : 8 bits. Une lettre : 1 octet.
:::

[colonne]

::: exemple Du binaire au nombre
| Poids | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|---|
| Bit | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 0 |

J'additionne les poids des bits à 1 : $0100\,0010 = 64 + 2 = 66$, le code de « B ».
:::

::: explication
C'est comme payer avec des pièces de 128, 64, 32, 16, 8, 4, 2 et 1 centimes, une seule de chaque. Un 1 veut dire « je prends la pièce », un 0 « je ne la prends pas ». Ici : 64 et 2, cela fait 66.

[plus simple]

J'additionne les poids des cases à 1.
:::
::::

## 3. Analyser une table de données

Un objet enregistre ses mesures : capteur → carte → fichier **.csv** (une ligne par mesure, valeurs séparées par « ; ») → **tableur**.

::::colonnes
::: definition Une table de données
- une **ligne** = un **objet** (ici, une mesure) ;
- une **colonne** = un **descripteur**, avec un seul type ;
- **trier** : ranger les lignes ; **filtrer** : n'afficher que certaines lignes ; **calculer** : `=MOYENNE(B2:B5)`, `=MAX(B2:B5)`.
:::

::: explication
Le tableur, c'est le carnet de bord de l'objet. Trier, c'est ranger les lignes, par exemple de la plus froide à la plus chaude. Filtrer, c'est cacher ce qui ne t'intéresse pas, par exemple ne garder que les moments où la fenêtre était ouverte.

[plus simple]

Une ligne : une mesure. Une colonne : une caractéristique. Trier, filtrer, calculer.
:::

[colonne]

::: methode Interpréter le comportement d'un objet
1. Je dis ce que décrit **une ligne**.
2. Je lis les **descripteurs** et leur type.
3. Je **filtre**, je **trie** ou je **calcule**.
4. Je relie deux colonnes : quand l'une change, que fait l'autre ?

*Exemple :* quand *fenetre* = VRAI, la température baisse de 21 °C à 17 °C : ouvrir la fenêtre refroidit la pièce.
:::
::::

::: piege
- La ligne des **titres** n'est pas un objet : 5 lignes dans le tableur, 4 objets.
- **bit** (b) et **octet** (o) : 1 o = 8 b.
- Un code postal, un numéro de téléphone : des **mots**. En nombre, « 06… » perdrait son 0.
:::

::: explication
La première ligne d'un tableur porte les noms des colonnes, comme l'en-tête d'une liste d'appel : ce n'est pas un élève. Et si tu ranges 0612345678 comme un nombre, le tableur écrit 612345678 : le 0 du début disparaît.

[plus simple]

La ligne des titres ne compte pas. Un numéro, c'est du texte.
:::

::: retenir
- Un **objet** est décrit par des **descripteurs** ; types : **nombre**, **mot**, **booléen**
- **1 octet = 8 bits** ; 1 caractère = 1 octet ; 1 ko = 1 000 octets
- Binaire → nombre : j'additionne les poids des bits à 1
- Table : une **ligne** = un objet, une **colonne** = un descripteur ; trier, filtrer, calculer
:::
