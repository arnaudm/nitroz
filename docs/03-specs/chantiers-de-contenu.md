# Chantiers de contenu

À mener en parallèle du développement, selon les [consignes de rédaction](../../chapitres/README.md).

| Chantier | Nécessaire pour |
|---|---|
| **Spec des réponses attendues** ✅ écrite le 30/11/2026 : [reponses-attendues.md](reponses-attendues.md). La syntaxe et les règles de comparaison sont fixées (consignes de rédaction, 26 et 27/11/2026, expressions en maths comprises). La spec ajoute le format du corrigé pour l'IA (« Attendu / Un plus », remplacé le 01/12/2026 par « Attendu / Accepté / À revoir », voir US-52), l'indice par exercice et la vérification des identifiants ; trois décisions attendent l'utilisateur (D6 à D8) | US-07, US-08, US-22 |
| **Spec des règles métier** ✅ écrite le 30/11/2026 : [regles-metier.md](regles-metier.md), avec ses exemples chiffrés et les écarts entre maquette et code ; cinq décisions attendent l'utilisateur (D1 à D5) | US-05, US-11, US-13 à US-15, US-27 |
| **Trancher la cible de la saison pilote** : 137 chapitres à trois séances font 411 séances ; du 30/11/2026 au brevet, deux séances 5 jours par semaine en font 296. Options chiffrées dans [les règles métier](regles-metier.md#10-la-cible-de-la-saison-pilote) (décision D1) | US-27 |
| Écrire les réponses attendues des chapitres écrits, au format des [consignes de rédaction](../../chapitres/README.md) (`[...=17]`, `☑`) ✅ au 30/11/2026 : les 132 feuilles des 66 chapitres ouverts, sans champ sans réponse (test des fiches : 68 sur 68). Reste, après les décisions D6 et D7 : reprendre le corrigé des 235 zones corrigées par l'IA au format « Attendu », et écrire les indices d'exercice (D8) | US-08, US-22 |
| Reprendre les feuilles pour l'écran : consignes impossibles à l'écran (aucune au 30/11/2026, recherche de « entoure », « souligne », « relie », « colorie », « dessine »), un exemple par exercice (au 30/11/2026, environ 60 exercices hors ⭐, dans 36 feuilles, sans le mot « Exemple », à vérifier un par un), consignes de forme sur le bon exercice (P02) | US-07 |
| Écrire les explications « 5 ans » des encadrés (`::: explication`, voir les consignes de rédaction) : au 30/11/2026, les 48 chapitres de maths et de français en ont ; restent les 18 chapitres ouverts des autres matières, et ceux qui s'écriront | US-20 |
| Écrire les 71 chapitres restants (au 30/11/2026 ; maths et français sont complets) : histoire 11, géographie 7, EMC 5, physique-chimie 16, SVT 17, technologie 15. Pour un élève inscrit fin novembre qui suit le rythme, l'histoire manque de chapitres dès fin janvier 2027, la technologie début avril (voir [les règles métier](regles-metier.md#3-les-séances-du-jour)) | US-05, US-27 |
| Ajouter au test des fiches la vérification que chaque exercice d'une feuille a sa partie `## Exercice N` dans le corrigé, aux mêmes numéros, et corriger les corrigés qu'elle signale : sans elle, l'exercice s'affiche sans son corrigé dans la feuille corrigée | US-48 |
| **Mettre les feuilles au format de US-52** (ajouté le 01/12/2026) : ce qui se reprend à la main dans les 302 feuilles, une fois la syntaxe et les vérifications de US-52 livrées. Terminé quand `a-reprendre.tsv` est vide dans les deux parcours. Détail [ci-dessous](#mettre-les-feuilles-au-format-de-us-52) | US-52 |

## Mettre les feuilles au format de US-52

Ajouté le 01/12/2026, découpé de [US-52](us/US-52.md) à la demande de l'utilisateur. Pour **content**. US-52 livre la syntaxe, les dix vérifications du test des fiches, `questions.tsv` et la migration par script ; ce chantier reprend à la main ce que les scripts ne savent pas faire. Il commence quand US-52 est livrée, sauf ce qui est déjà fait.

**Ce qu'il fait** : que chaque question dise ce qu'elle attend et comment elle se corrige, dans le format des [consignes de rédaction](../../chapitres/README.md). **Ce qu'il ne fait pas** : relire la justesse du contenu (une réponse attendue exacte, un fait, une date, la conformité au programme). C'est un autre travail ; un défaut de fond vu en passant se signale (US-38) ou se corrige à part, sans attendre ce chantier.

**Terminé** quand `chapitres/<parcours>/a-reprendre.tsv` est vide dans les deux parcours : chaque ligne retirée correspond à une fiche reprise, et le test des fiches refuse qu'une ligne reste quand son défaut a disparu. Les indices (point 12) continuent ensuite, au fil de l'eau.

| # | Travail | Volume au 01/12/2026 | Suivi par |
|---|---|---|---|
| 1 | Les longueurs demandées réduites à la taille de la zone (« Rédige 8 à 10 lignes » avec `[lignes 8]`), plutôt que la zone agrandie ✅ fait le 01/12/2026 | 24 chapitres (H01 à H11, G02, G03, F24, E01 à E07, et quelques autres) | vérification 5 |
| 2 | Les zones orphelines : une phrase qui nomme la zone juste au-dessus d'elle (« Corrige ici les phrases fausses : »), ou la correction par ligne d'un vrai/faux si la page le permet | 13 zones, dont M02 f2, M03 f2, S01 f1 ; H01 fait | vérification 2 |
| 3 | Les zones sans « Attendu » : sous le numéro imprimé de la question, la réponse modèle, puis « Attendu : », « Accepté : », « À revoir : » | 45 exercices | vérification 3 |
| 4 | Les libellés encore en double après les libellés précis : un champ par ligne, ou une phrase qui distingue les champs | à recenser par la vérification, à la livraison | vérification 4 |
| 5 | Les modèles de rédaction aux paragraphes collés : une ligne vide entre les paragraphes | les corrigés de H03 à H11, et ceux que la vérification trouve ; H01 fait | vérification 6 |
| 6 | Les en-têtes de tableau à première cellule vide : nommer la colonne (`\| Phrase \| Vrai \| Faux \|`) | 81 en-têtes | vérification 10 |
| 7 | Les exemples qui n'ont pas la forme de la réponse : réécrire l'exemple, ou `[exemple=…]` | à recenser par la vérification ; H01 fait | vérification 7 |
| 8 | Les choix laissés en cases par le script : `○`/`●` si une seule réponse est voulue, sinon une consigne qui dit qu'il y en a plusieurs | 35 groupes « à vérifier » | `a-reprendre.tsv` |
| 9 | Les zones de calcul sur une seule expression numérique qui partent à l'IA (`$m = …$`, une seule opération, `\dfrac`) : la cible dans la marque, `[cadre N ~$…$]` | « à vérifier », parmi les 135 zones corrigées par l'IA | `a-reprendre.tsv`, puis `questions.tsv` (« calcul (règle) ») |
| 10 | Les phrases de calculatrice que le script n'a pas déplacées : `calculatrice:` dans l'en-tête, le reste de la phrase sur l'exercice qu'il concerne | environ 26 feuilles « à vérifier » | `a-reprendre.tsv` |
| 11 | Les listes : `{liste}` ou `{sans ordre}` à la place des variantes qui énumèrent les ordres, et des « ordre croissant » ou « par ordre alphabétique » ajoutés pour départager deux champs (H07 f1 l.43, S14 f2 l.29-31, G07 f2 l.53) ; la question « guerre de position ou guerre totale » de H01 f2 en choix, puis justification | quelques dizaines ; le script de US-52 en donne la liste | `questions.tsv` (le type « liste ») |
| 12 | Les indices d'exercice `::: indice` : d'abord les 14 chapitres sans encadré « Méthode », puis les exercices les plus souvent à revoir | environ 430 exercices, sans échéance ; hors de la condition de fin | [réponses attendues](reponses-attendues.md#2-les-indices) (décision D8) |

**L'ordre.** Les points 1 à 10 ne changent pas d'identifiant, sauf une phrase ajoutée au-dessus d'une zone (son libellé change). Le point 11 en change : il vient après la vérification du libellé, livrée avec US-52, et chaque changement s'accepte par le diff de `questions.tsv`. Chaque reprise garde la fiche sur une page (`pnpm pdf` sans ⚠️) : si une phrase ajoutée la fait déborder, on raccourcit le texte, pas la zone.
