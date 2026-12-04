# Plus tard

Trois chantiers validés par l'utilisateur le 27/11/2026 pour une prochaine version. Ce sont des pistes à reprendre, pas des US : on ne les développe pas maintenant.

## Une mascotte, compagnon de l'élève

**Ce qu'elle fait** : elle apparaît à quelques moments clés, pas sur chaque écran.
- Sur « Aujourd'hui », elle annonce la séance du jour.
- Au bilan, elle félicite l'effort, même quand la feuille est à revoir.
- Elle dit les phrases de la série (« Pas de séance hier : ta série continue »).
- Elle porte « Explique-moi comme si j'avais 5 ans » : c'est elle qui réexplique l'encadré.

**Règles** :
- Elle ne culpabilise jamais : pas de mascotte triste ou malade quand l'élève ne révise pas. Elle rassure toujours, comme le veut le principe « on ne perd jamais rien ».
- Elle peut incarner l'élan de Nitroz (turbo, flamme).

**Pistes** :
- Des accessoires gagnés au fil des séances : une façon douce de remettre un peu de jeu.
- L'élève la nomme ou la dessine.

**Fabrication** : un illustrateur dessine le personnage et 6 à 10 expressions. Les animations sont en SVG ou en Lottie et sont coupées si l'appareil demande moins d'animations. Côté front, un composant avec plusieurs états et une bulle de texte.

**Première piste (27/11/2026)** : un renard violet en sweat à capuche marqué d'un éclair, dont la queue est une flamme, en 8 expressions ([image](../01-cadrage/mascotte/piste-renard-2026-11-27.png)). Elle a été générée par une IA d'images : c'est une piste, pas le dessin final.
- **Validé le 30/11/2026** : l'élève préfère ce renard. Une seule couleur de pull et de baskets pour toutes les expressions : on reconnaît une mascotte à sa silhouette et à ses couleurs fixes. La ressemblance avec le logo de Firefox ne gêne pas.
- **À garder** : les couleurs du site, l'éclair et l'élan, un personnage identique d'une expression à l'autre, aucune expression triste. L'expression « à revoir » encourage, poing levé.
- **Version retenue le 30/11/2026** ([planche](../01-cadrage/mascotte/planche-renard-2026-11-30.png), rangée du haut) : pull gris clair chiné avec l'éclair doré, pantalon violet, baskets blanches à lacets violets, queue en flamme. Elle a 8 poses et une tête seule pour les petites tailles. Le pull gris se détache du fond du site, ce que le bleu nuit (rangée du bas) ne fait pas.
- **SVG provisoires** dans [mascotte/svg/v2/](../01-cadrage/mascotte/svg/v2/) : `renard-presente`, `-bravo`, `-etoile`, `-a-revoir`, `-reflechit`, `-elan`, `-emerveille`, `-serein`, `-tete`. Retenus le 30/11/2026 parmi quatre essais ([comparaison](../01-cadrage/mascotte/svg/comparaison.html)) : tracés depuis la planche, ramenés à 13 couleurs en aplats et une soixantaine de formes, environ 40 Ko chacun. Ils suffisent pour la maquette et un premier composant, mais restent des tracés automatiques, sans calques séparés pour l'animation. Le premier tracé, granuleux et à 250 Ko, est gardé dans `v0/`.
- **À reprendre pour la version finale** :
  - un vrai dessin vectoriel, léger, avec la queue, les bras et les yeux sur des calques séparés pour l'animer ;
  - le « ? » et les « ! » en blanc ou en violet clair, pas en or : l'or reste à l'éclair et à l'étoile, ce qui est gagné ;
  - un violet un peu plus sombre pour le pantalon, pour le séparer du pelage (secondaire) ;
  - vérifier la tête seule à 48 px dans le site (un critère d'US-44).
- **L'avatar par défaut** reste le renard (🦊) : il rejoint la mascotte, c'est voulu (30/11/2026).
- **À faire** : faire choisir le nom à l'élève.
- **Elle entre dans le site avec [US-44](us/US-44.md)** (30/11/2026), avec les SVG de `v2/` : les endroits où elle apparaît, sa pose, sa taille et sa bulle. Les accessoires, son nom et ses animations par calques restent pour plus tard.
- **04/12/2026 : on la garde en l'état.** Sa tête est le logo de tous et le favicon. Le reste de cette section attend.

### Poses qui manquent

Les situations du parcours qu'aucune des 9 poses ne couvre bien (30/11/2026). Le même personnage, les mêmes couleurs, aucune expression triste. Dans l'ordre où elles manquent le plus :

1. **Coucou** : debout, une main levée qui salue, grand sourire. Pour la bienvenue et « C'est bon, tu es connecté », et pour accueillir un élève qui revient après plusieurs jours sans séance, sans reproche. `presente` le remplace à la bienvenue ; ailleurs, rien.
2. **Explique** : tient une petite fiche et la montre du doigt, bouche ouverte, comme en train d'expliquer. Pour « Explique-moi comme si j'avais 5 ans » en grand (aujourd'hui la tête seule) et pour « Le corrigé va t'aider à comprendre » : `reflechit` et son « ? » peuvent se lire comme un doute.
3. **Cadeau** : tient un paquet à ruban doré, yeux pétillants. Pour la récompense des parents atteinte au bilan, et sa carte sur « Aujourd'hui ». `emerveille` le remplace au bilan.
4. **Courrier** : tient une enveloppe ouverte, ou un téléphone marqué d'un éclair. Pour « Regarde ta boîte mail », à l'inscription et à la connexion, où il n'y a pas de mascotte en attendant.
5. **Corrige** : lit une feuille, un crayon à la main, attentif et souriant. Pour l'attente de la correction, où `reflechit` sert en attendant.
6. **Clin d'œil** : un clin d'œil, la main ouverte, l'air de dire « tranquille ». Pour « Pas de séance hier : ta série continue. », aujourd'hui dit par la pose du jour.
7. **Longue-vue** : regarde au loin à la longue-vue, ou suit une étoile filante. Pour la page introuvable (« Elle est peut-être partie avec une étoile filante. »), où `reflechit` sert en attendant.

## Badges et succès

Retirés de la première version le 24/11/2026, à réintégrer. **Deviennent [US-56](us/US-56.md) le 04/12/2026** : six familles en bronze, argent et or, et quatre badges cachés. Les badges « boss » attendent les sujets de fin de matière.

**Principes** :
- Récompenser l'effort et la régularité, pas la note.
- Quelques badges cachés, pour la surprise.
- Ne jamais rien retirer.
- Renouveler les badges régulièrement. À trancher : le plan a écarté les saisons, parce qu'une date de fin fait compte à rebours. Un renouvellement sans date affichée reste possible.
- Réintégrer les badges « boss » : un sujet type brevet réussi en fin de matière.

**Ce qui est déjà prêt** : les badges pourront être calculés après coup, y compris pour ce qui a été fait avant leur arrivée, sans rien enregistrer de plus. Le modèle garde déjà tous les événements utiles :
- chaque séance terminée (`study_sessions.finished_at`, `day`) ;
- chaque feuille réussie, donc chaque étoile (`attempts.passed`) ;
- les jours de série, qui se déduisent des séances et des jours de révision (`study_schedules`).

## Team : voir l'avancement de ses amis

Elle correspond aux écrans « squad » et « salle d'étude » que l'élève a aimés dans les maquettes. Appelée « squad » jusqu'au 03/12/2026, puis « team » dans le site, au choix de l'utilisateur.

**Première marche le 03/12/2026** : [US-53](us/US-53.md) crée le lien entre deux élèves, par un lien d'ami avec un code. Pas d'accord du parent à attendre (décision du 03/12/2026) : il est informé sur sa page d'accord (US-25). Les amis ne s'y voient que par le prénom et l'avatar ; [US-54](us/US-54.md) leur montre la semaine l'un de l'autre, dans l'onglet « Ma team ». Restent les encouragements et l'objectif commun : le 04/12/2026, l'utilisateur demande d'abord à l'élève ce qu'il imaginerait.

- On rejoint une team d'amis par un code d'invitation, avec l'accord du parent : beaucoup d'élèves ont moins de 15 ans (RGPD).
- On voit l'effort, jamais les notes : séances de la semaine, série, étoiles. Ni réponses, ni pourcentages.
- Des encouragements prédéfinis (un emoji, « Bien joué ! »), pas de texte libre : ni modération ni harcèlement possibles. Ça reste cohérent avec « pas de chat ».
- Un objectif commun plutôt qu'une compétition : « La team a fait 38 séances cette semaine, objectif 50 ».
- Aucun classement.


## Hors backlog pour l'instant

Classé « plus tard » dans le plan : sujet de fin de matière, échauffement et homophones, contestations, rythme réglé par le parent, déconnexion de tous les appareils.

**Envoyer les e-mails depuis l'Union européenne** (noté le 30/11/2026) : Mandrill est américain, et « Tes données » le dit depuis le 30/11 (US-35). Un service d'envoi européen (Brevo, Mailjet) rendrait vraie la promesse « tout reste dans l'UE », simple à donner aux parents d'élèves mineurs. Le changement ne touche que la configuration de l'envoi.

**Passer de la 4ème à la 3ème** (noté le 30/11/2026, après US-42) : à la rentrée 2027, un élève de 4ème en 2026-2027 doit continuer en 3ème avec le même compte, sans écrire au contact. C'est le moment où l'on garde ou perd les élèves : une US avant la rentrée 2027.

**Voir les e-mails non délivrés dans l'administration** (noté le 30/11/2026, après US-45 et US-46) : une adresse mal tapée ne se voit aujourd'hui que lorsque l'élève ou le parent écrit au contact. Mandrill sait quels e-mails ont rebondi. L'administration pourrait les lister, avec le compte concerné, pour corriger l'adresse (US-46) avant que quelqu'un ne se plaigne. Le cas le plus utile est l'e-mail d'accord du parent : s'il rebondit, l'accord n'arrivera jamais.

**Écrire à tous les élèves depuis l'administration** (noté le 30/11/2026, après US-45) : prévenir d'une coupure, de nouveaux chapitres ou de la rentrée suivante demande aujourd'hui un envoi à la main. Avant d'en faire une US, il faut trancher : qui reçoit (les élèves, les parents, une classe seulement), comment on se désinscrit, et si un message dans le site suffit plutôt qu'un e-mail.
