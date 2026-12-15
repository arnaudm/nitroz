# Backlog

Il découle du [plan du site](../01-cadrage/plan-du-site.md), de la [maquette](../02-maquettes/index.html), du [glossaire](glossaire.md) et des [consignes de rédaction](../../chapitres/README.md).

Le backlog suit l'histoire d'un élève. Il découvre Nitroz, s'inscrit, fait sa première séance et gagne sa première étoile : c'est le **scénario nominal** (US-01 à US-11), à livrer en premier, de bout en bout. Puis il revient, deux séances par jour, garde sa série, se fait aider (US-12 à US-24). Sa famille le suit, chacun selon son niveau d'accès : elle prévoit une récompense, voit sa trajectoire (US-25 à US-34). Enfin, ce qui inspire confiance avant l'ouverture (US-35). Les US ajoutées ensuite (US-36 et suivantes) suivent, dans l'ordre de leurs numéros.

Chaque US a son fichier dans [us/](us/) : le récit, ce qu'on voit, les critères d'acceptation, les références (page, tables, API) et, une fois livrée, la note de livraison qui dit ce qui a été tranché en route. Ce fichier-ci ne garde que la liste et les statuts.

**Statuts** : « À faire », « En cours » (l'US dit ce qui reste) ou « ✅ Livrée le JJ/MM/AAAA ».

**Une US n'est terminée que si elle respecte aussi ces règles :**

- **Le ton** : on tutoie l'élève et on vouvoie les adultes qui le suivent (décidé le 27/11/2026), on décrit sans juger (« à revoir », jamais « faux »), aucune pression (pas de chrono, pas de compte à rebours, pas de date de fin).
- **Sobre, sans habillage de jeu** : on compte en séances et en étoiles. Pas de palier, de badge, de cadre, de coffre ni de niveau.
- **Une seule action principale par écran**, en violet. L'or est réservé à ce qui est gagné : les étoiles, la récompense des parents atteinte.
- **La prochaine marche, pas tout l'escalier** : l'élève ne voit jamais le programme de l'année ni ce qui lui reste. La vue d'ensemble est pour le parent.
- **Le bilan ordonne, il ne verrouille pas** : le bilan d'entrée ([US-59](us/US-59.md)) choisit par quoi commencer et ce qui est proposé ; il ne rend jamais un chapitre obligatoire, et aucun chapitre n'est un prérequis d'un autre. Tout ce qu'il change au parcours est appliqué en un seul endroit, `liftChapters` — les écrans qui choisissent un chapitre n'ont pas à le connaître. Une US qui voudrait bloquer l'élève sur un chapitre reprend d'abord cette règle.
- **Le code devant le titre** partout où un chapitre est nommé : « M05 · Calcul littéral… ».
- **Mobile** : tout fonctionne à 390 px de large, sans défilement horizontal de la page.
- **La mascotte** n'apparaît qu'aux endroits fixés par [US-44](us/US-44.md), une par écran au plus, jamais triste, jamais pendant qu'on lit ou qu'on répond. Une nouvelle US qui l'ajoute à un écran dit la pose, la taille et la bulle.
- **Accessibilité** : navigation au clavier, focus visible, cibles de 44 px au moins, animations coupées si l'appareil le demande.
- **Les réponses attendues, les consignes de correction et le corrigé** ne partent jamais vers le navigateur de l'élève avant l'heure.
- **Les e-mails** sont courts, disent ce qui se passe et ce qu'il faut faire.

**Ajouter une US** : au numéro qui suit le dernier, en fin de tableau, au format des US existantes (récit, ce qu'on voit avec les libellés exacts entre « », critères avec les cas limites, références). Un numéro ne bouge jamais. Une US livrée ne se réécrit pas : un comportement à changer devient une nouvelle US qui dit ce qu'elle reprend.

| US | Titre | Statut |
|---|---|---|
| [US-01](us/US-01.md) | Découvrir le site | ✅ Livrée le 24/11/2026 |
| [US-02](us/US-02.md) | Créer mon compte | ✅ Livrée le 24/11/2026 |
| [US-03](us/US-03.md) | Me connecter avec le lien reçu | ✅ Livrée le 24/11/2026 |
| [US-04](us/US-04.md) | Personnaliser mon espace | ✅ Livrée le 24/11/2026 |
| [US-05](us/US-05.md) | Voir mes séances du jour | ✅ Livrée le 24/11/2026 |
| [US-06](us/US-06.md) | Lire la fiche de cours | ✅ Livrée le 24/11/2026 |
| [US-07](us/US-07.md) | Remplir ma feuille à l'écran | ✅ Livrée le 24/11/2026 |
| [US-08](us/US-08.md) | Savoir tout de suite ce qui est juste | ✅ Livrée le 26/11/2026 |
| [US-09](us/US-09.md) | Reprendre les questions à revoir | ✅ Livrée le 26/11/2026 |
| [US-10](us/US-10.md) | Lire le corrigé | ✅ Livrée le 26/11/2026 |
| [US-11](us/US-11.md) | Gagner ma première étoile | ✅ Livrée le 26/11/2026 |
| [US-12](us/US-12.md) | Quitter et reprendre une séance | ✅ Livrée le 27/11/2026 |
| [US-13](us/US-13.md) | Garder ma série | ✅ Livrée le 27/11/2026 |
| [US-14](us/US-14.md) | Voir ma semaine | ✅ Livrée le 27/11/2026 |
| [US-15](us/US-15.md) | Refaire une feuille, faire la feuille 2, réviser | ✅ Livrée le 27/11/2026 |
| [US-16](us/US-16.md) | Voir mes chapitres | ✅ Livrée le 27/11/2026 |
| [US-17](us/US-17.md) | Ouvrir un chapitre et le travailler quand je veux | ✅ Livrée le 27/11/2026 |
| [US-18](us/US-18.md) | Relire un cours hors séance | ✅ Livrée le 27/11/2026 |
| [US-19](us/US-19.md) | Choisir une autre matière, ou un autre chapitre | ✅ Livrée le 27/11/2026 |
| [US-20](us/US-20.md) | Me faire réexpliquer un encadré | ✅ Livrée le 27/11/2026 |
| [US-21](us/US-21.md) | Dire que je n'ai toujours pas compris | ✅ Livrée le 27/11/2026 |
| [US-22](us/US-22.md) | Rédiger une réponse, corrigée par l'IA | ✅ Livrée le 27/11/2026 |
| [US-23](us/US-23.md) | Me reconnecter | ✅ Livrée le 24/11/2026 |
| [US-24](us/US-24.md) | Mes réglages et mon compte | ✅ Livrée le 27/11/2026 |
| [US-25](us/US-25.md) | Être prévenu et donner mon accord | ✅ Livrée le 27/11/2026 |
| [US-26](us/US-26.md) | Voir où en est mon enfant | ✅ Livrée le 27/11/2026 |
| [US-27](us/US-27.md) | Suivre la trajectoire jusqu'au brevet | ✅ Livrée le 27/11/2026 |
| [US-28](us/US-28.md) | Prévoir une récompense | ✅ Livrée le 27/11/2026 |
| [US-29](us/US-29.md) | Voir la récompense arriver et l'atteindre | ✅ Livrée le 27/11/2026 |
| [US-30](us/US-30.md) | Donner une récompense atteinte | ✅ Livrée le 27/11/2026 |
| [US-31](us/US-31.md) | Voir le détail des essais | ✅ Livrée le 27/11/2026 |
| [US-32](us/US-32.md) | Inviter un adulte et choisir ce qu'il voit | ✅ Livrée le 27/11/2026 |
| [US-33](us/US-33.md) | Accepter une invitation | ✅ Livrée le 27/11/2026 |
| [US-34](us/US-34.md) | Suivre un élève en encouragement | ✅ Livrée le 27/11/2026 |
| [US-35](us/US-35.md) | Savoir qui édite le site et ce qu'il fait de mes données | ✅ Livrée le 27/11/2026 |
| [US-36](us/US-36.md) | Lire les cours, les feuilles et les corrigés de l'élève que je suis | ✅ Livrée le 27/11/2026 |
| [US-37](us/US-37.md) | Ne garder que les comptes et les données qui servent | ✅ Livrée le 27/11/2026 |
| [US-38](us/US-38.md) | Signaler une erreur dans une fiche | ✅ Livrée le 27/11/2026 |
| [US-39](us/US-39.md) | Savoir où j'en suis dans la séance, et revenir à la fiche | ✅ Livrée le 27/11/2026 |
| [US-40](us/US-40.md) | Corriger mes réponses à revoir, même quand la feuille est réussie | ✅ Livrée le 27/11/2026 |
| [US-41](us/US-41.md) | Corriger mes réponses à revoir là où je les vois | ✅ Livrée le 30/11/2026 |
| [US-42](us/US-42.md) | M'inscrire en 4ème | ✅ Livrée le 30/11/2026 (4ème ouverte le 03/12/2026) |
| [US-43](us/US-43.md) | Retrouver d'abord ce qui revient, puis ce que j'ai terminé | ✅ Livrée le 30/11/2026 |
| [US-44](us/US-44.md) | Retrouver le renard qui m'encourage aux moments clés | ✅ Livrée le 30/11/2026 (sans les bulles) |
| [US-45](us/US-45.md) | Suivre les inscriptions et l'activité du site | ✅ Livrée le 30/11/2026 |
| [US-46](us/US-46.md) | Dépanner un compte | ✅ Livrée le 30/11/2026 |
| [US-47](us/US-47.md) | Recopier l'unité sans être compté à revoir | ✅ Livrée le 30/11/2026 |
| [US-48](us/US-48.md) | Lire le corrigé sur ma feuille, avec la même mise en page | ✅ Livrée le 02/12/2026 |
| [US-49](us/US-49.md) | Imprimer une fiche telle que je la vois sur le site | ✅ Livrée le 02/12/2026 (PDF régénérés le 03/12/2026) |
| [US-50](us/US-50.md) | Arriver dans mon espace quand je suis déjà connecté | ✅ Livrée le 30/11/2026 |
| [US-51](us/US-51.md) | Savoir que ma réponse est presque juste, à l'orthographe près | ✅ Livrée le 01/12/2026 |
| [US-52](us/US-52.md) | Écrire une feuille d'exercices qui déclare ce que l'élève saisit, et un corrigé qui déclare comment le vérifier | ✅ Livrée le 02/12/2026 |
| [US-53](us/US-53.md) | Inviter mes amis sur Nitroz | ✅ Livrée le 03/12/2026 |
| [US-54](us/US-54.md) | Voir la semaine de mes amis | ✅ Livrée le 03/12/2026 |
| [US-55](us/US-55.md) | Choisir un affichage clair ou sombre | ✅ Livrée le 04/12/2026 |
| [US-56](us/US-56.md) | Gagner des badges pour mes efforts | À faire |
| [US-57](us/US-57.md) | Réviser mes bases en maths, dans un parcours de primaire | ✅ Livrée le 09/12/2026 (18 chapitres, plus M0a et M0b en rattrapage ; le parcours ouvre avec [US-66](us/US-66.md)) |
| [US-58](us/US-58.md) | Créer mon compte de parent, celui de mon enfant, et basculer dessus | ✅ Livrée le 07/12/2026 |
| [US-59](us/US-59.md) | Commencer par un bilan qui dit par où démarrer | ✅ Livrée le 09/12/2026 |
| [US-60](us/US-60.md) | Revoir un chapitre longtemps après, pour qu'il tienne | À faire |
| [US-61](us/US-61.md) | Changer de classe | À faire |
| [US-62](us/US-62.md) | Souffler quand un chapitre résiste | ✅ Livrée le 11/12/2026 (retour après 7 séances, plafonné à 30 jours ; le compteur de « plus tard » est abandonné) |
| [US-63](us/US-63.md) | Refaire une feuille sans refaire la même | À faire |
| [US-64](us/US-64.md) | Savoir ce qu'une séance lui a coûté | À faire |
| [US-65](us/US-65.md) | Voir d'un coup d'œil lequel de mes enfants a besoin de moi | À faire |
| [US-66](us/US-66.md) | Arriver sur un accueil qui parle à ma classe, du CM1 à la 3ème | ✅ Livrée le 09/12/2026 |
| [US-67](us/US-67.md) | Lire des mots que je comprends, du CM1 à la 3ème | À faire |
| [US-68](us/US-68.md) | Travailler mon français au CM1 | ✅ Livrée le 09/12/2026, complétée le 10/12/2026 (17 chapitres et le bilan d'entrée) |
| [US-69](us/US-69.md) | Continuer quand j'en ai encore envie | ✅ Livrée le 12/12/2026 (une carte proposée sous le message d'arrêt, sans limite ; `SESSIONS_PER_DAY` inchangé) |
| [US-70](us/US-70.md) | Mettre Nitroz sur mon écran d'accueil | ✅ Livrée le 15/12/2026 (installable, sans service worker ; à vérifier sur un vrai iPhone et un vrai Android) |
| [US-71](us/US-71.md) | M'inscrire en 2nde, avec la SES et la SNT | Développée le 15/12/2026, parcours fermé : ouverture après relecture et accord |

## Tâches techniques

Ce qui ne relève d'aucune US.

- **Le tri des classes du tableau de bord admin** (`admin.service.ts`, 09/12/2026) trie par code décroissant, comme l'accueil avant [US-66](us/US-66.md). Il sort « CM1 · 4ème · 3ème », le bon ordre par accident. À reprendre avec l'ordre explicite du front (`byAge`) quand une classe au code moins commode ouvrira.

## À trancher

Les décisions qui attendent l'utilisateur, avec la recommandation. Celles d'US-56 sont tranchées dans l'US.

- **Nombre d'exercices par feuille** (venu du plan du site) : il varie (au 04/12/2026, feuille 1 : 3 à 5, feuille 2 : 2 à 5). Recommandation : ne pas le fixer ; la durée de la feuille (environ 15 min pour la feuille 1, 20 pour la feuille 2, dans [chapitres/README.md](../../chapitres/README.md)) est la vraie contrainte pour l'élève.
- **Un chapitre de rattrapage mérite-t-il un parcours allégé ?** (relevé le 11/12/2026, en corrigeant les écarts d'[US-59](us/US-59.md)) Un rattrapage demande aujourd'hui les trois étoiles de tout chapitre : feuille 1, feuille 2, révision. Trois rattrapages remontés font donc neuf séances avant le premier chapitre du programme, de quoi décrocher. Ses feuilles sont déjà plus courtes (10 min contre 15 et 20), mais le nombre d'étapes est le même. Recommandation : **ne rien changer pour l'instant**, et décider sur des élèves réels. Le filtre posé le 11/12/2026 fait qu'un élève ne reçoit que les rattrapages que son bilan a remontés — souvent aucun : le cas des neuf séances venait surtout de l'anomalie. Si la question se repose, **deux étoiles** (feuille 1 + révision) plutôt qu'une : un automatisme de calcul se fixe par la reprise espacée, et c'est justement l'objet de ces chapitres. Coût à connaître : le nombre d'étoiles est écrit en dur à cinq endroits (`progress.rules.ts`, `chapters.service.ts`, `stars.tsx`, `chapter-page.tsx`, `starsWon`), `outcomeOf` ne connaît pas le chapitre, et les chapitres déjà commencés seraient à migrer.
- **Les délais de `outcomeOf` se comptent en jours, pas en séances** (relevé le 11/12/2026, en livrant [US-62](us/US-62.md)). La feuille 2 à +2 jours et la révision à +7 représentent des quantités de travail très différentes selon le rythme : ~4 et ~14 séances pour qui révise tous les jours, ~2 et ~6 pour qui révise trois jours par semaine. Recommandation : **distinguer les deux**. La révision vise la mémorisation, que l'oubli gouverne — elle reste en jours, et son horizon mériterait d'être rallongé ([US-60](us/US-60.md)). La feuille 2 vise l'espacement de la pratique, et gagnerait à se compter en séances. À ne pas glisser dans une autre US : changer `outcomeOf` touche les `due_on` déjà écrits de tous les élèves en cours.
- **Le rythme choisi tient-il le programme ?** (relevé le 11/12/2026) `study_schedule` laisse choisir ses jours sans aucune contrainte, et rien ne dit à l'élève ni au parent qu'à deux jours par semaine le parcours ne rentre pas dans l'année. La trajectoire existe déjà (`family.service.ts`) mais n'est montrée qu'au parent en suivi complet, et jamais au moment du choix. Recommandation : le dire au parent au choix des jours et quand l'écart se creuse ; à l'élève, seulement sous une forme qui ne met aucune pression (règle du ton : pas de compte à rebours, pas de date de fin).
- **Un vocabulaire pour tous, ou un par cycle ?** ([US-67](us/US-67.md), 09/12/2026) Le site sert le primaire depuis [US-66](us/US-66.md), et trois mots structurants ne sont pas des mots du primaire (« réviser », « cours », « notion »). Recommandation : **un seul vocabulaire**, choisi dans le socle commun aux deux âges, avec une exception possible sur le seul couple « cours » ↔ « leçon ». Garder « séance » à l'écran : c'est l'unité de compte du produit, pas un habillage.

## À lire avec les US

- [Format des exercices](format-exercices.md) et [format du corrigé](format-corrige.md) : ce que déclare une feuille d'exercices, et comment son corrigé dit de vérifier chaque réponse et ce qu'il affiche.
- [Plus tard](plus-tard.md) : mascotte, badges, team, et ce qui est hors backlog pour l'instant.
