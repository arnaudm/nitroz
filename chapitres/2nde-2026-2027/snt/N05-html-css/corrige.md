# Feuille 1

## Exercice 1

::: correction
ex1-a = HTML
ex1-b = CSS
ex1-c = HTML
ex1-d = CSS
:::

Le texte et l'image font partie du contenu : HTML. La couleur et la taille sont de la présentation : CSS.

## Exercice 2

::: correction
ex2-a = h1
ex2-b = a
ex2-c = img
ex2-d = li
:::

## Exercice 3

::: correction
ex3-a = Voir la recette
ex3-b = https://www.example.com/crepes.html
ex3-c = orange
ex3-d = 4
:::

- a) et b) Le texte cliquable est entre `<a …>` et `</a>` ; l'adresse est dans `href`.
- c) La règle `h1 { color: orange; }` s'applique au titre `h1`.

::: erreurs-frequentes
- Croire que la couleur d'un titre s'écrit dans le HTML : c'est le rôle du CSS.
- Confondre le texte d'un lien et son adresse.
- Écrire la balise avec ses chevrons quand on demande seulement son nom.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = Faux
ex1-b = Vrai
ex1-c = Faux
ex1-d = Vrai
:::

- a) **Faux** : la couleur se règle dans le CSS.
- c) **Faux** : le CSS change l'allure de la page, le texte est dans le HTML.

## Exercice 2

::: correction
ex2-a = <a href="https://www.example.org">Accueil</a>
ex2-b = blue
ex2-c = href
:::

- a) L'adresse va dans `href`, le texte cliquable entre les balises.
- b) Les couleurs du CSS s'écrivent en anglais : `blue`.

## Exercice 3

::: correction
ex3-a
  Attendu : une balise ouvrante **`<a`** avec l'attribut **`href`** égal à l'adresse `https://www.example.org/inscription.html`, puis le texte « Je m'inscris », puis la balise fermante **`</a>`**.
  Accepté : des apostrophes droites autour de l'adresse ; des espaces ou un retour à la ligne entre les balises ; une petite faute dans le texte affiché.
  À revoir : l'adresse et le texte inversés ; l'attribut `src` à la place de `href` ; la balise fermante oubliée ; une adresse incomplète.
:::

Réponse modèle :

```html
<a href="https://www.example.org/inscription.html">Je m'inscris</a>
```

::: pour-le-parent
Votre enfant n'a pas besoin d'ordinateur pour cette feuille : il lit et écrit du code comme un texte. Sur machine, il peut vérifier son lien en l'écrivant dans un fichier `.html` ouvert avec le navigateur.
:::

::: erreurs-frequentes
- Mettre l'adresse entre les balises et le texte dans `href` : le lien affiche alors l'adresse et mène nulle part.
- Écrire `src` au lieu de `href` : `src` sert aux images.
- Oublier la balise fermante `</a>`.
:::
