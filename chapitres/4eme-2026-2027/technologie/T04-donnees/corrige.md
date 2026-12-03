# Feuille 1

## Exercice 1

::: correction
ex1-a = Mot
ex1-b = Nombre
ex1-c = Booléen
ex1-d = Nombre
ex1-e = Mot
:::

a) **Mot** : on le lit · b) **Nombre** : on peut additionner les buts · c) **Booléen** : vrai ou faux · d) **Nombre** · e) **Mot** : on ne calcule jamais avec un code postal, et en nombre « 01000 » perdrait son 0.

## Exercice 2

::: correction
ex2-a = 4
ex2-b = 4
ex2-c = booléen {article, presque}
ex2-d = Cosmo
ex2-e = 3
:::

a) **4** objets : les lignes 2 à 5 ; la ligne 1 porte les titres.
b) **4** descripteurs : Modèle, Masse, Autonomie, Pliable.
c) **booléen** : VRAI ou FAUX seulement.
d) **Cosmo** : 18 km, la plus petite autonomie.
e) **3** lignes : Alpha, Cosmo et Delta.

## Exercice 3

::: correction
ex3-a = 5
ex3-b = 20
ex3-c = 5
ex3-d = 16
:::

a) **5** : $4 + 1$ · b) **20** : $16 + 4$ · c) **5** octets : 5 caractères, 1 octet chacun · d) **16** bits : $2 \times 8$.

## Exercice 4

::: correction
ex4-a = l'état de la serre à une heure donnée
ex4-b = booléen {article, presque}
ex4-c = 27 {unité °C}
ex4-d = 10:00 | 10h00 | 10 h 00 | 10 h | 10h
ex4-e
  Attendu : à 10:00, l'humidité (**28 %**) est **inférieure à 30 %** : la pompe **arrose** (arrosage = VRAI), donc la terre est plus humide à 12:00.
  Accepté : « la pompe s'est mise en marche à 10 h » sans citer la valeur, si l'arrosage est relié à la hausse ; « la terre a été arrosée ».
  À revoir : une explication par la température (« il fait plus chaud ») ; une réponse qui ne parle pas de l'arrosage.
:::

1. **L'état de la serre à une heure donnée** : chaque ligne est une mesure, à 08:00, 10:00…
2. **booléen** : VRAI ou FAUX.
3. **27** °C, à 14:00.
4. **10:00** : c'est la seule ligne où arrosage vaut VRAI.
5. Réponse modèle : *À 10:00, l'humidité vaut 28 %, moins de 30 % : la pompe arrose (arrosage = VRAI). La terre est mouillée, l'humidité monte à 55 % à 12:00.*

::: erreurs-frequentes
- Compter la ligne des titres comme un objet : 5 lignes dans le tableur, mais 4 trottinettes.
- Mettre un code postal ou un numéro de téléphone dans « Nombre » : on ne calcule pas avec, c'est un **mot**.
- Lire le binaire de gauche à droite avec les poids 1, 2, 4… : le bit de **droite** vaut 1.
- Expliquer une hausse d'humidité par la chaleur, alors que la colonne arrosage montre la cause.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = 0 ou 1
ex1-b = 8 bits
ex1-c = un descripteur
ex1-d = nombre
:::

1. **0 ou 1** · 2. **8 bits** · 3. **un descripteur** : une ligne, c'est un objet · 4. **nombre** : on peut calculer avec 21,5.

## Exercice 2

::: correction
ex2-a = 10
ex2-b = 129
ex2-c = 7
ex2-d = 56
:::

a) **10** : $8 + 2$ · b) **129** : $128 + 1$ · c) **7** octets : 7 lettres · d) **56** bits : $7 \times 8$.

## Exercice 3

::: correction
ex3-a = 5
ex3-b = booléen {article, presque}
ex3-c = =MOYENNE(B2:B6) | =SOMME(B2:B6)/5
ex3-d = 5,8
ex3-e
  Attendu : quand la porte est ouverte (**18:20**), la température **monte** (de 4 °C à **9 °C**) ; porte refermée, elle **redescend** (7 °C, puis 5 °C).
  Accepté : « l'air chaud de la cuisine entre » ; les valeurs citées autrement (« elle passe à 9 », « elle revient vers 4 »).
  À revoir : « la température baisse quand on ouvre » ; une réponse sans aucune valeur de la table.
ex3-f = 144
ex3-g = 2880 {unité octets}
:::

1. **5** mesures : les lignes 2 à 6.
2. **booléen** : VRAI ou FAUX.
3. **=MOYENNE(B2:B6)** : $(4 + 4 + 9 + 7 + 5) \div 5 = 29 \div 5 = 5{,}8$.
4. Réponse modèle : *À 18:20, la porte est ouverte et la température monte de 4 °C à 9 °C. Une fois la porte refermée, elle redescend : 7 °C, puis 5 °C.*
5. **144** lignes : 6 par heure, $6 \times 24 = 144$. Taille : $144 \times 20 = 2\,880$ octets, soit 2,88 ko.

::: erreurs-frequentes
- Compter la ligne des titres comme une mesure : 6 lignes, mais 5 mesures.
- Écrire `=MOYENNE(B1:B6)` : la cellule B1 contient le titre, pas une mesure.
- Compter 1 ligne par heure au lieu de 6 : une mesure toutes les 10 minutes, c'est 6 par heure.
- Confondre bits et octets : un caractère occupe 1 octet, soit 8 bits.
:::

::: pour-le-parent
Ce chapitre suit les repères de 4ème : décrire et analyser une table de données qui montre le comportement d'un objet. Les fichiers, les dossiers et leur rangement sont vus en 5ème, et la façon dont les données circulent sur Internet en 3ème. Ouvrir avec votre enfant un fichier .csv dans un tableur, puis trier et filtrer une colonne, est le meilleur entraînement.
:::
