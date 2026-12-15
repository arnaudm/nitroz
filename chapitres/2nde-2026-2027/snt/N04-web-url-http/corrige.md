# Feuille 1

## Exercice 1

::: correction
ex1-a = C
ex1-b = A
ex1-c = B
:::

1965 : l'hypertexte existe avant le Web, qui naît en 1989 et devient accessible à tous en 1993.

## Exercice 2

::: correction
ex2-a = https
ex2-b = www.example.net
ex2-c = /meteo/lyon.html | meteo/lyon.html
ex2-d = lundi
:::

`https` est le protocole, `www.example.net` le serveur, `/meteo/lyon.html` le chemin jusqu'au `?`, et `jour=lundi` le paramètre.

## Exercice 3

::: correction
ex3-a = Non
ex3-b = Oui
ex3-c = la page demandée n'existe pas
:::

1. a) **Non** : `http`, sans le S, les échanges ne sont pas chiffrés.

::: erreurs-frequentes
- Prendre `www` pour le protocole : le protocole est avant `://`.
- Mettre les paramètres dans le chemin : le chemin s'arrête au `?`.
- Confondre 1989, la naissance du Web, et 1993, son ouverture à tous.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = Client
ex1-b = Serveur
ex1-c = Client
ex1-d = Serveur
:::

Le client demande et affiche ; le serveur stocke, fabrique et répond. d) Une page de résultats est **dynamique** : le serveur la fabrique pour ta recherche.

## Exercice 2

::: correction
ex2-a = www.example.org
ex2-b = 2
ex2-c = fr
ex2-d = /recherche | recherche
:::

- a) Le nom du serveur est sur la ligne `Host`.
- b) `mot=volcan` et `langue=fr`, séparés par `&`.
- d) Le chemin s'arrête au `?`.

## Exercice 3

::: correction
ex3-a = que les échanges sont chiffrés
ex3-b
  Attendu : deux raisons parmi : l'adresse commence par **http** et non https, les échanges ne sont **pas chiffrés** ; le **nom de domaine** n'est pas celui du club (il se termine par `cadeau.example`) ; un cadeau promis par un message est un piège classique.
  Accepté : « il manque le S de https » ; « ce n'est pas l'adresse du club » ; « c'est de l'hameçonnage ».
  À revoir : une seule raison ; « le site n'a pas de cadenas donc il ment » sans parler du chiffrement ni de l'adresse.
:::

2. Réponse modèle : *L'adresse commence par http, sans S : mon mot de passe circulerait sans être chiffré. Et le nom de domaine se termine par cadeau.example : ce n'est pas le site de mon club, même si example.org apparaît au début.*

::: erreurs-frequentes
- Croire que le serveur affiche la page : c'est le navigateur, sur ton appareil, qui l'affiche.
- Prendre la ligne `GET` pour le nom du serveur : il est sur la ligne `Host`.
- Se fier au début d'une adresse : ce qui compte, c'est la fin du nom de domaine, juste avant le premier `/`.
:::
