# Maths : chapitres à couvrir

Référence : programme de mathématiques de la classe de seconde générale et technologique, annexe de l'arrêté du 26 février 2026 (JO du 27 mars 2026, NOR MENE2602914A), publié au BO n° 14 du 2 avril 2026. Il remplace celui de 2019 (arrêté du 17 janvier 2019) et s'applique en 2nde dès la rentrée 2026-2027 : c'est le programme de cette année. Copie : [`sources/2026-programme-maths-2nde.pdf`](../sources/2026-programme-maths-2nde.pdf).

Ce que le programme place en 2nde : les ensembles $\mathbb{N}$, $\mathbb{Z}$, $\mathbb{D}$, $\mathbb{Q}$, $\mathbb{R}$, les intervalles et la valeur absolue (comme distance) ; multiples, diviseurs, parité ; les règles de calcul sur les racines carrées et $\sqrt{a^2} = |a|$ ; les identités $(a + b)^2$ et $(a - b)^2$ (au collège, seule $(a + b)(a - b)$) ; l'ensemble des solutions d'une équation ou d'une inéquation du premier degré, le produit d'une inégalité par un nombre négatif ; l'ensemble de définition, la courbe d'équation $y = f(x)$, les variations, les extremums, le tableau de variations ; les fonctions de référence (carré, inverse, valeur absolue ; racine carrée et cube pour résoudre $f(x) = k$) ; les tableaux de signes d'un produit ou d'un quotient ; les vecteurs en repère, la norme, le déterminant et la colinéarité ; les équations de droites ; les pourcentages de pourcentages, les évolutions successives et réciproques ; l'écart type, les séries regroupées en classes ; le tableau croisé et les fréquences conditionnelles ; les probabilités conditionnelles et les arbres pondérés. Trois parties transversales se travaillent toute l'année : vocabulaire ensembliste et logique, algorithmique et programmation en Python, automatismes.

Ce qui est nouveau par rapport au programme de 2019 : les probabilités conditionnelles et les arbres (en 1ère auparavant), le croisement de deux variables qualitatives, le déterminant de deux vecteurs, la fonction valeur absolue, les tableaux de signes et l'équation quotient, la liste détaillée des automatismes. L'échantillonnage (intervalle de fluctuation) n'a plus de contenu propre : il ne reste que la simulation en Python.

Ordre : les tableaux suivent l'année, pas les parties du programme. C'est l'ordre courant d'une classe de 2nde (nombres et calcul d'abord, puis fonctions et vecteurs, les statistiques et les probabilités en fin d'année), et l'ordre où on les écrit. Le programme demande un enseignement « en spirale » : chaque professeur a sa progression, un élève peut voir un chapitre plus tôt ou plus tard.

Priorité : ★★★ essentiel pour la suite (1ère, spécialité maths, voie technologique) et très présent en classe, ★★ important, ★ plus rare ou utilisé en appui.

## Septembre à décembre
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| M01 | Les nombres réels : ensembles de nombres, droite numérique, irrationnels, encadrement et arrondi | ★★ | ☑ |
| M02 | Intervalles et valeur absolue : notations, représentation, distance entre deux nombres | ★★★ | ☑ |
| M03 | Multiples, diviseurs, nombres pairs et impairs : démontrer avec $a = kb$, fraction irréductible | ★★ | ☑ |
| M04 | Puissances et racines carrées : règles de calcul, simplifier une racine | ★★★ | ☑ |
| M05 | Calcul littéral : développer, factoriser, identités remarquables, expressions fractionnaires | ★★★ | ☑ |
| M06 | Équations et inéquations du premier degré : ensemble des solutions, $x^2 = a$, isoler une variable | ★★★ | ☑ |
| M07 | Généralités sur les fonctions : ensemble de définition, courbe, image, antécédent, résolution graphique | ★★★ | ☑ |

## Janvier à mars
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| M08 | Vecteurs : égalité, somme, relation de Chasles, produit par un nombre réel | ★★★ | ☑ |
| M09 | Variations et extremums : fonction croissante, décroissante, tableau de variations, maximum, minimum | ★★★ | ☑ |
| M10 | Proportions et évolutions : pourcentage de pourcentage, taux d'évolution, évolutions successives et réciproques | ★★★ | ☑ |
| M11 | Vecteurs dans un repère : coordonnées, norme, distance, milieu, déterminant et colinéarité | ★★★ | ☐ |
| M12 | Fonctions affines : coefficient directeur, ordonnée à l'origine, variations, signe | ★★★ | ☐ |
| M13 | Fonctions de référence : carré, inverse, valeur absolue, racine carrée, cube | ★★★ | ☐ |
| M14 | Équations de droites : vecteur directeur, équation cartésienne, équation réduite, pente, intersection | ★★★ | ☐ |

## Avril à juin
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| M15 | Tableaux de signes : produit, quotient, équation produit nul, équation quotient | ★★★ | ☐ |
| M16 | Statistiques : moyenne pondérée, écart type, séries regroupées en classes, classe médiane | ★★ | ☐ |
| M17 | Croiser deux variables qualitatives : tableau croisé, fréquences marginales et conditionnelles | ★★ | ☐ |
| M18 | Probabilités : modèle, loi de probabilité, loi des grands nombres, simulation | ★★ | ☐ |
| M19 | Probabilités conditionnelles et arbres pondérés : $P_A(B)$, faux positifs | ★★★ | ☐ |

## Toute l'année
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| M20 | Python : variables, affectation, instruction conditionnelle, boucles `for` et `while`, fonctions | ★★★ | ☐ |
| M21 | Logique et ensembles : proposition, « et », « ou », négation, implication, réciproque, contre-exemple | ★★ | ☐ |
| M22 | Automatismes : calcul, information chiffrée, représentations graphiques | ★★★ | ☐ |

## Doutes de programme

- **La notation des intervalles** : le programme écrit $[a, b]$, avec une virgule ; les classes et les manuels français écrivent $[a \,;\, b]$. Les fiches prennent le point-virgule, qui ne se confond pas avec la virgule décimale ($[1{,}5 \,;\, 3]$).
- **La racine carrée et le cube** : le programme ne les définit pas comme fonctions de référence (seules la valeur absolue, le carré et l'inverse le sont), mais demande de résoudre $f(x) = k$ et $f(x) < k$ pour elles. M13 les traite par la courbe, sans étude.
- **La fluctuation d'échantillonnage** est citée dans les objectifs de « Statistiques et probabilités », sans contenu ni capacité attendue : M18 s'en tient à la simulation en Python et à la loi des grands nombres.
- **Les parties transversales** (logique, Python, automatismes) « ne donnent pas lieu à des séquences de cours spécifiques » : M20, M21 et M22 sont des chapitres de révision qui reprennent ce qui est vu ailleurs, pas des chapitres de la progression.
- **Les automatismes** reprennent le collège (Pythagore, Thalès, trigonométrie, aires et volumes, statistiques, probabilités simples) : ils ne font pas de chapitres de révision, le programme le dit (« Elles n'ont pas vocation à faire l'objet de chapitres de révisions »). Ils vont dans M22.

## Couverture du programme

Relu le 15/12/2026 contre le programme (`sources/2026-programme-maths-2nde.pdf`), pour les dix chapitres écrits. La matière est « avancée », pas « finie » : M11 à M22 restent à écrire.

- **Couvert par au moins une question** : $\mathbb{N}$, $\mathbb{Z}$, multiples, diviseurs, parité, fraction irréductible (M03) ; $\mathbb{D}$, $\mathbb{Q}$, $\mathbb{R}$, irrationnels, abscisse sur une droite graduée, encadrement à $10^{-n}$ près, chiffres significatifs (M01) ; intervalles, appartenance, valeur absolue comme distance, $|x - a| \leqslant r$ (M02) ; puissances entières relatives, racines carrées, $\sqrt{a^2} = |a|$ (M04) ; identités, factorisation, choix de la forme, expressions fractionnaires (M05) ; $ax + b = cx + d$, inéquations, produit d'une inégalité par un négatif, $x^2 = a$, isoler une variable ($U = RI$, $d = vt$, $ax + by = c$), modéliser par une inéquation (M06) ; ensemble de définition, courbe $y = f(x)$, appartenance, $f(x) = k$, $f(x) < k$, $f(x) = g(x)$, $f(x) < g(x)$ graphiquement (M07) ; égalité, somme et Chasles, somme de même origine, produit par un réel, colinéarité (M08) ; variations, tableau, extremums, comparaison d'images, optimisation (M09) ; pourcentage de pourcentage, variation absolue, coefficient multiplicateur, taux, évolutions successives et réciproques, proportion ou évolution (M10).
- **Manques** (une règle pourrait les corriger, aucune question ne les pose) : la **somme d'inégalités** ; la **comparaison de deux quantités** par leur différence ou par leur rapport hors d'une évolution (M10 ne la fait qu'à travers la variation absolue et le coefficient multiplicateur) ; les démonstrations du programme « la somme de deux multiples de $a$ est un multiple de $a$ » (seulement le cas $a = 2$, en exemple de M03, feuille 2) et « le carré d'un impair est impair » (exemple du cours de M03, sans question). « $\frac{1}{3}$ n'est pas décimal », « $\sqrt{2}$ est irrationnel » et « $\sqrt{ab} = \sqrt{a}\sqrt{b}$ » sont énoncés, pas démontrés.
- **Écarté** (un tracé) : placer un réel sur une droite graduée, représenter un intervalle, représenter la somme de deux vecteurs ; les fiches les font lire sur une figure donnée.

## Sources
- Programme de 2026, annexe publiée au BO n° 14 du 2 avril 2026 : https://www.education.gouv.fr/sites/default/files/document/Annexe%20%E2%80%93%20Programme%20d%26%23039%3Benseignement%20de%20math%C3%A9matiques%20de%20la%20classe%20de%20seconde%20g%C3%A9n%C3%A9rale%20et%20technologique-515402.pdf
- Le BO n° 14 du 2 avril 2026 (sommaire) : https://www.education.gouv.fr/bo/2026/Hebdo14
- Entrée en vigueur à la rentrée 2026-2027 en seconde et en première, rentrée 2027-2028 en terminale : académie de Bordeaux, https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/publication-des-nouveaux-programmes-lycee/
