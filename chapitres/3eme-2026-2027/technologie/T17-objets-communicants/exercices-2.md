---
titre: Les objets communicants
duree: 20 min
---

## Exercice 1 : La sonnette sans fil

Écris *émetteur*, *récepteur*, *message* ou *protocole*. *Exemple :* au talkie-walkie, celui qui parle → **émetteur**.

::::colonnes
a) Le bouton, à la porte : [...=émetteur|l'émetteur]

b) Le carillon, dans la maison : [...=récepteur|le récepteur]

[colonne]

c) Le signal « on a sonné » : [...=message|le message]

d) Les règles communes (même code) : [...=protocole|le protocole]
::::

## Exercice 2 : Le cadenas connecté

::::colonnes
[figure echange-cadenas]

[colonne]

Écris le nom de l'objet ou le nombre. *Exemple :* dans « SMS de Léa à Tom », l'émetteur est Léa.

a) L'émetteur du message 1 : [...=téléphone|le téléphone]

b) L'émetteur du message 4 : [...=cadenas|le cadenas]

c) Le bon code : [...=4812]
::::

d) Le cadenas répond pour : ☑ dire au téléphone si l'ordre a marché ☐ recharger sa batterie ☐ ouvrir le téléphone

## Exercice 3 : Le compteur de visiteurs — comme au brevet ⭐

**Document 1** *(document écrit pour l'exercice)*. À l'entrée d'une exposition, la carte A détecte chaque visiteur et envoie le texte « ENTRÉE » par radio, sur le **groupe 3**. À l'accueil, la carte B compte les visiteurs et allume le voyant rouge quand il y en a **plus de 50** : la salle est pleine.

::::colonnes
```
Carte B
quand le programme démarre
    radio : choisir le groupe  (a)
    mettre visiteurs à 0
quand la radio reçoit un texte (t)
    si t = « ENTRÉE » alors
        (b)
    si visiteurs >  (c)  alors
        allumer le voyant rouge
```

[colonne]

1\. Complète la carte B.

(a) [...=3]

(b) : ☐ mettre visiteurs à 1 ☑ ajouter 1 à visiteurs ☐ radio : envoyer le texte « ENTRÉE »

(c) [...=50]
::::

2\. Pour la carte B, recevoir le message radio, c'est : ☑ acquérir ☐ traiter ☐ communiquer

3\. Par erreur, la carte B est réglée sur le groupe 5. **Explique** ce qui se passe, et pourquoi.

[lignes 2]
