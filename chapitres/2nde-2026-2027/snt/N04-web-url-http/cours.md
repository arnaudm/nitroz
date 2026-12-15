---
titre: Le Web : URL, requête HTTP, client et serveur
---

## 1. Le Web

::::colonnes
::: definition
Le **Web** est un ensemble de pages et de fichiers reliés par des **liens hypertextes**, accessibles par Internet. Un **hypertexte** est un texte qui contient des liens vers d'autres contenus.
:::

[colonne]

| Année | Repère |
|---|---|
| 1965 | Ted Nelson invente l'hypertexte |
| 1989 | naissance du Web au CERN, avec Tim Berners-Lee |
| 1993 | le Web est mis dans le domaine public ; navigateur Mosaic |
| 1995 | JavaScript et PHP : des sites interactifs |
::::

## 2. L'URL, l'adresse d'une page

::: exemple Décomposer une URL
`https://www.example.org/sport/foot.html?equipe=lyon&page=2`

- `https` : le **protocole** ;
- `www.example.org` : le **nom de domaine**, celui du serveur ;
- `/sport/foot.html` : le **chemin** de la page sur le serveur ;
- `?equipe=lyon&page=2` : les **paramètres**, des paires `nom=valeur` séparées par `&`.
:::

::: explication
Une URL, c'est une adresse postale complète : la façon d'envoyer (le protocole), la ville (le nom de domaine), puis la rue et le numéro (le chemin). Les paramètres, ce sont des précisions ajoutées à ta demande, comme « l'équipe de Lyon, page 2 ».

[plus simple]

Protocole, puis serveur, puis chemin, puis les précisions après le `?`.
:::

## 3. Client et serveur

::::colonnes
::: definition
Le **client** (ton navigateur) envoie une **requête HTTP** au **serveur** : `GET /sport/foot.html`. Le serveur renvoie la page, stockée ou fabriquée à la demande (une page **dynamique**). Le code `200` veut dire que tout va bien, `404` que la page n'existe pas.
:::

[colonne]

::: methode Qui fait quoi ?
1. Le **client** demande, reçoit et affiche la page ; il exécute le JavaScript qu'elle contient.
2. Le **serveur** stocke les pages, fabrique les pages dynamiques (en PHP, par exemple) et répond.
:::
::::

## 4. HTTPS

::::colonnes
::: definition
**HTTPS** est la version sécurisée de HTTP : les échanges sont **chiffrés**. Le navigateur affiche un cadenas. Avant de taper un mot de passe, on vérifie `https` et le nom de domaine.
:::

[colonne]

::: piege
- Le cadenas dit que les échanges sont chiffrés, **pas** que le site est honnête.
- Les paramètres sont **après** le `?`, le chemin **avant**.
:::
::::

::: retenir
- Le Web : des pages reliées par des liens hypertextes, né au CERN en 1989.
- Une URL : protocole, nom de domaine, chemin, puis paramètres après le `?`.
- Le client envoie une requête HTTP, le serveur répond avec la page.
- HTTPS chiffre les échanges : c'est une page sécurisée.
:::
