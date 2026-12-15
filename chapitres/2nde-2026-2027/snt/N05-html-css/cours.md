---
titre: Pages Web : HTML, CSS et liens hypertextes
---

## 1. HTML : le contenu

::::colonnes
::: definition
Le langage **HTML** décrit le **contenu** d'une page et sa structure, avec des **balises**. Une balise ouvrante, `<p>`, et une balise fermante, `</p>`, entourent le contenu.
:::

| Balise | Rôle |
|---|---|
| `h1` | le titre principal |
| `p` | un paragraphe |
| `a` | un lien |
| `img` | une image |
| `ul`, `li` | liste, élément de liste |
| `strong` | important, en gras |

[colonne]

::: exemple Une page de club
```html
<h1>Club de basket</h1>
<p>Entraînement le
  <strong>mercredi</strong>.</p>
<a href="horaires.html">Les horaires</a>
<img src="equipe.jpg" alt="L'équipe">
```
Le navigateur affiche un titre, un paragraphe où « mercredi » est en gras, un lien « Les horaires » et une photo.
:::
::::

## 2. CSS : le style

::::colonnes
::: definition
Le langage **CSS** décrit la **présentation** : couleurs, tailles, polices. Une règle s'écrit `sélecteur { propriété: valeur; }`. Le même HTML avec un autre CSS change d'allure, pas de contenu.
:::

::: explication
Le HTML, c'est le texte de ton exposé. Le CSS, c'est la mise en page que tu choisis ensuite : la couleur des titres, la taille des lettres. Tu peux changer toute la mise en page sans réécrire un seul mot de l'exposé.

[plus simple]

HTML : ce qui est écrit. CSS : à quoi ça ressemble.
:::

[colonne]

```css
h1 {
  color: navy;
  font-size: 32px;
}
p {
  color: gray;
}
```

Les titres `h1` sont bleu marine et font 32 pixels ; les paragraphes sont gris.
::::

## 3. Les liens hypertextes

::::colonnes
::: methode Lire un lien
`<a href="adresse">texte</a>`
1. `href` donne l'**adresse** où mène le lien.
2. Le **texte** entre les balises est ce qu'on voit et ce qu'on clique.
:::

[colonne]

::: piege
- Oublier la balise fermante : le reste de la page devient un lien, ou passe en gras.
- Le texte d'un lien peut être différent de l'adresse où il mène : on lit le `href`.
- La couleur d'un titre se règle dans le CSS, pas dans le HTML.
:::
::::

::: retenir
- HTML : le contenu, avec des balises ouvrantes et fermantes (`h1`, `p`, `a`, `img`).
- CSS : la présentation, avec des règles `sélecteur { propriété: valeur; }`.
- Un lien : `<a href="adresse">texte cliquable</a>`.
:::
