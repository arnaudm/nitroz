# Tâches techniques

Elles ne sont pas des US : elles servent les US citées et se planifient avec la première qui en a besoin.

| Tâche | Sert |
|---|---|
| Lire les fiches Markdown à la demande, les transformer et les garder en cache (catalogue, cours, feuilles, corrigés, questions, explications) | US-01, US-05 à US-10 |
| Test qui vérifie toutes les fiches en CI (champ sans réponse attendue, identifiant en double, chapitre hors liste, Markdown invalide) ✅ `api/test/features/tracks/ContentTest.ts`, le 27/11/2026 ; il vérifie aussi les cases sans ☑, les expressions illisibles, les marques non reconnues et la partie du corrigé de chaque feuille | US-07, US-08 |
| Calcul de la progression d'un chapitre (étoiles, prochaine étape) et des deux séances du jour, selon la [spec des règles métier](regles-metier.md) | US-05, US-11, US-15 |
| Aligner le code sur les écarts tranchés des [règles métier](regles-metier.md#les-écarts) : la 2e séance du jour ne change pas en cours de journée (R1), ordre des étapes dues le même jour (R2), « où ça bloque » selon l'étoile de la séance (R6) ; ajouter aux tests des règles les exemples de la spec | US-05, US-15, US-26 |
| [Réponses attendues](reponses-attendues.md) : vérifier le libellé avant de reprendre ou de recopier une réponse (identifiants), indice générique qui ne nomme que ce que toute fiche de cours a (✅ le 01/12/2026, avec US-51 : « Relis la partie de la fiche de cours qui en parle, puis réessaie. »), test des fiches pour une zone corrigée par l'IA sans sa partie dans le corrigé | US-07, US-08, US-09 |
| Une seule définition des marques des fiches, lue par le rendu du site et par celui des PDF et de la maquette (✅ avec le lot 4 de [US-52](us/US-52.md)) ; la lecture du [format des exercices](format-exercices.md) et du [format du corrigé](format-corrige.md), et le test qui vérifie le lien entre les deux, à la place de `questions.tsv`, retiré avec la bascule (lot 7) ; la liste des défauts connus `a-reprendre.tsv`, qui ne peut que se vider (le [chantier de contenu](chantiers-de-contenu.md#mettre-les-feuilles-au-format-de-us-52) la vide). La vérification du libellé ci-dessus est livrée avec le lot 2 de US-52 ; une lecture n'efface plus la réponse masquée (lot 5) | US-52, US-49 |
| Jeu d'essai de la correction par l'IA et script qui le rejoue, lancé à la main avant de changer de consigne ou de modèle ([réponses attendues](reponses-attendues.md#1-la-consigne-pour-lia--rédactions-et-zones-de-calcul)) ✅ le 01/12/2026 : 77 réponses dans `api/eval/ai-grading.cases.ts`, rejouées par `pnpm eval:ai` | US-22 |
| Calcul de la semaine (séances faites et prévues) et des récompenses atteintes | US-05, US-11, US-14, US-29 |
| Calcul de la série et des jours qu'on peut manquer | US-11, US-13, US-26 |
| Calcul de la trajectoire : réel, cible, projection | US-27 |
| Envoi des e-mails (lien de connexion, accord du parent, relances, invitations, récompense atteinte, changement d'adresse) | US-02, US-03, US-23, US-25, US-30, US-32 |
| Appel à l'IA pour corriger les rédactions | US-22 |
| Purges planifiées : liens expirés, comptes inactifs (avec e-mail d'avertissement) | US-03, US-35, US-37 |
