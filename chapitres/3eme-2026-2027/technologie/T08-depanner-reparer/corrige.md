# Feuille 1

## Exercice 1

::: correction
ex1-a = Test
ex1-b = Hypothèse
ex1-c = Réparation
:::

a) **Test** : la mesure dit si la pile est vide ou non. · b) **Hypothèse** : « peut-être » ; c'est une cause possible, pas encore vérifiée. · c) **Réparation** : on remplace la pièce en panne.

## Exercice 2

::: correction
ex2-a = interrupteur {article, presque}
ex2-b = LED {article, presque}
ex2-c = un fil coupé
ex2-d = c'est le test le plus simple
:::

a) **L'interrupteur** : le test 2 répond « non », la flèche mène à « Changer l'interrupteur ».

b) **La LED** : les tests 1 et 2 répondent « oui », le test 3 répond « non ».

c) **Un fil coupé** : après trois « oui », l'arbre mène à la case 4, « Fils et soudures ».

d) **C'est le test le plus simple** : on commence par ce qui se vérifie vite, sans rien démonter.

## Exercice 3

::: correction
ex3-a = B | modèle B
ex3-b = A | modèle A
ex3-c = C | modèle C
ex3-d
  Attendu : l'élimination de **B** (6,4, moins que 7) et de **A** (310 €, plus que 250 €) ; la comparaison des indices de **C (7,5)** et **D (7,1)**.
  Accepté : les éliminations rappelées en une phrase (« A et B ne respectent pas le cahier des charges ») si les valeurs de C et D sont comparées.
  À revoir : A choisi pour son meilleur indice ; D choisi parce qu'il est moins cher ; un choix sans valeur.
ex3-e = démontage
ex3-f = aller chez un réparateur labellisé
:::

1. Exigence 1 : le **modèle B** a un indice de 6,4, moins que 7. Exigence 2 : le **modèle A** coûte 310 €, plus que 250 €.
2. **Modèle C**. Réponse modèle : « Le modèle B est éliminé car son indice de réparabilité est de 6,4/10, moins que 7/10. Le modèle A est éliminé car il coûte 310 €, plus que 250 €. Il reste C et D : l'indice de C est de 7,5/10, celui de D de 7,1/10. Je choisis le modèle C, qui a l'indice le plus haut. »
3. **Le démontage** : un moteur collé ne se démonte pas sans casser. Ce critère regarde les outils et les fixations.
4. **Aller chez un réparateur labellisé** : il déduit le bonus réparation de la facture, si l'appareil n'est plus sous garantie.

::: erreurs-frequentes
- Choisir le modèle A parce qu'il a le meilleur indice (8,2/10) : il ne respecte pas l'exigence 2 sur le prix. On élimine **d'abord**, on compare **ensuite**.
- Confondre hypothèse et test : une hypothèse est une **idée** de la cause ; le test est une **action** qui la vérifie.
- Sauter un test dans l'arbre : on suit les cases dans l'ordre, de haut en bas.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = Faux
ex1-b = Faux
ex1-c = Vrai
:::

a) **Faux** : l'indice de réparabilité est une note sur **10**.

b) **Faux** : un appareil fiable tombe **rarement** en panne.

c) **Vrai** : depuis le 8 avril 2025 pour les lave-linge (et le 8 janvier 2025 pour les téléviseurs), l'indice de durabilité remplace l'indice de réparabilité.

## Exercice 2

::: correction
ex2-a
  Attendu : une **cause possible** de la panne, différente de « le carillon est débranché », qui porte sur un constituant de la sonnette.
  Accepté : la pile du bouton vide ; le bouton cassé ; la prise sans courant ; le carillon en panne ; le bouton trop loin du carillon.
  À revoir : « le carillon est débranché » (l'exemple) ; une action (« je change la pile ») au lieu d'une cause.
ex2-b = je mesure sa tension
:::

a) Réponse modèle : « La pile du bouton est vide. » Autres réponses justes : le bouton est cassé ; la prise du carillon ne donne plus de courant ; le carillon est en panne ; le bouton est trop loin du carillon.

b) **Je mesure sa tension** (au multimètre) : c'est le test qui dit si la pile est vide. Changer le carillon ne vérifie rien sur la pile.

## Exercice 3

::: correction
ex3-a
  Attendu : **deux** causes possibles qui concernent le **côté droit**.
  Accepté : le moteur droit en panne ; un fil du moteur droit coupé ou débranché ; la carte qui n'envoie plus de courant au moteur droit ; la roue droite bloquée.
  À revoir : la batterie vide (la roue gauche tourne) ; une seule cause ; une cause du côté gauche.
ex3-b
  Attendu : des étapes **numérotées** ; l'instrument (**multimètre** en **voltmètre**) ; l'endroit de la mesure (**sortie de la carte vers le moteur droit**) ; la **comparaison à 6 V**.
  Accepté : « voltmètre » seul ; « aux bornes du moteur droit » pour l'endroit de la mesure.
  À revoir : un ampèremètre ; un protocole sans valeur à comparer ; une mesure aux bornes de la batterie.
ex3-c = moteur droit {article, presque}
ex3-d = vérifie que le robot avance tout droit
:::

1. Réponse modèle : « Le moteur droit est en panne. La carte n'envoie plus de courant au moteur droit. » Autres réponses justes : un fil du moteur droit est coupé ou débranché ; la roue droite est bloquée.
2. Réponse modèle :\
   « 1. Je vérifie que la batterie est chargée et je la branche.\
   2. Je règle le multimètre en voltmètre, en courant continu.\
   3. Je place les pointes sur les deux fils qui vont de la carte au moteur droit.\
   4. Je commande au robot d'avancer et je lis la tension.\
   5. Je compare la valeur lue à 6 V. »
3. **Le moteur droit** : la batterie donne bien 7,4 V, la carte envoie bien 6 V, mais le moteur droit ne tourne pas, même seul sur une alimentation de 6 V.
4. **On vérifie que le robot avance tout droit** : la dernière étape du dépannage est de vérifier que l'objet fonctionne à nouveau.

::: erreurs-frequentes
- Accuser la batterie : si elle était vide, la roue gauche ne tournerait pas non plus.
- Écrire un protocole sans instrument ni valeur à comparer : il faut dire **avec quoi** on mesure, **où**, et à **quelle valeur** on compare.
- Oublier la dernière étape : après la réparation, on **vérifie** que l'objet marche.
:::
