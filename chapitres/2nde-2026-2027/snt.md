# SNT : chapitres à couvrir

Référence : **programme de sciences numériques et technologie de seconde générale et technologique**, annexe de l'arrêté du 17 janvier 2019 (BOEN spécial n° 1 du 22 janvier 2019), toujours en vigueur en 2026-2027. Une révision est engagée : la lettre de saisine du Conseil supérieur des programmes du 20 juillet 2026 annonce un programme rénové, avec une heure par semaine consacrée à l'intelligence artificielle, pour la **rentrée 2027** ; aucun texte ne s'applique avant (recherche du 15/12/2026). Copie locale : [`sources/2019-programme-snt-2nde.pdf`](../sources/2019-programme-snt-2nde.pdf).

Le programme a sept thèmes, « chacun enseigné sur une durée d'environ quatre semaines », dans un ordre « au libre choix des professeurs » : Internet, le Web, les réseaux sociaux, les données structurées et leur traitement, localisation, cartographie et mobilité, informatique embarquée et objets connectés, la photographie numérique. La programmation en Python (« Notions transversales de programmation » : variables, séquences, instructions conditionnelles, boucles, fonctions) traverse l'année.

Ordre : un chapitre de bases de Python d'abord, puis les thèmes dans l'ordre du programme. La programmation revient dans les thèmes (N08, N10, N13, N15, N17).

Pas d'examen en fin de 2nde.

Priorité : ★★★ essentiel pour la suite (spécialité NSI, usage du numérique au lycée) et très présent en classe, ★★ important, ★ plus rare ou utilisé en appui.

## Programmer en Python
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N01 | Python : variables, conditions, boucles, fonctions | ★★★ | ☑ |

## Internet
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N02 | Internet : réseaux physiques, adresses IP, paquets, protocoles TCP et IP, trafic | ★★★ | ☑ |
| N03 | Routage, DNS et pair-à-pair | ★★★ | ☑ |

## Le Web
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N04 | Le Web : repères historiques, URL, requête HTTP, client et serveur | ★★★ | ☑ |
| N05 | Pages Web : HTML, CSS, liens hypertextes | ★★ | ☑ |
| N06 | Moteurs de recherche, sécurité de la navigation, notions juridiques | ★★ | ☑ |

## Les réseaux sociaux
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N07 | Réseaux sociaux : identité numérique, modèle économique, cyberviolence | ★★★ | ☑ |
| N08 | Graphes et « petit monde » : distance, rayon, diamètre, centre | ★★ | ☑ |

## Les données structurées et leur traitement
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N09 | Données structurées : descripteurs, tables, CSV, métadonnées, données personnelles | ★★★ | ☑ |
| N10 | Traiter des données : rechercher, filtrer, trier, croiser ; données dans le nuage | ★★ | ☑ |

## Localisation, cartographie et mobilité
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N11 | Géolocalisation : GPS, Galileo, cartes numériques, confidentialité de la position | ★★ | ☐ |
| N12 | Décoder une trame NMEA 0183 | ★★ | ☐ |
| N13 | Calculer un itinéraire : un problème sur un graphe | ★★ | ☐ |

## Informatique embarquée et objets connectés
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N14 | Systèmes embarqués : capteurs, actionneurs, IHM, algorithmes de contrôle | ★★ | ☐ |
| N15 | Programmer un objet : acquérir une donnée, commander un actionneur | ★★ | ☐ |

## La photographie numérique
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N16 | Photo numérique : photosites, pixels, résolution, profondeur de couleur, EXIF | ★★ | ☐ |
| N17 | Traiter une image par programme ; les algorithmes de l'appareil photo | ★★ | ☐ |

## Écarté ou à trancher

- **Ce qui se fait sur machine ne se fait pas à l'écran d'une feuille** : écrire et exécuter un programme, construire et mettre en ligne une page Web, régler un navigateur ou un téléphone, utiliser un site de données ouvertes, un service de stockage en ligne, GeoPortail, OpenStreetMap, un logiciel d'itinéraire, réaliser une IHM. Les fiches en gardent ce qui se lit et se raisonne : on lit un programme et on dit ce qu'il affiche, on choisit la ligne qui manque, on complète une instruction courte ; écrire une fonction entière se fait dans une zone corrigée par l'IA.
- **Python, en un seul chapitre (N01)**, comme le choix le plus simple : le programme veut que la programmation s'apprenne « à travers les activités liées aux thèmes ». Si N01 s'avère trop dense, le couper en deux (variables et conditions, puis boucles et fonctions) avant que des élèves n'y aient répondu.
- **Doute : les repères historiques du programme**. Le programme date de 2019 : ses chiffres d'usage (trafic prévu pour 2021, utilisateurs des réseaux sociaux en 2018) sont remplacés dans les fiches par des chiffres récents et datés (sources ci-dessous). Il écrit `.vfc` pour l'extension des fichiers vCard : c'est `.vcf` (RFC 6350), retenu dans N09. Il date de 2001 la standardisation du DOM, que les fiches ne citent pas.
- **Doute : la taille des paquets**. Le programme écrit que les paquets sont « de taille fixe » ; les paquets IP ont en réalité une taille variable, plafonnée par le réseau (1 500 octets sur Ethernet). N02 dit « petits paquets » et prend 1 500 octets comme hypothèse d'exercice.

## Sources
- Programme de sciences numériques et technologie de seconde générale et technologique, annexe de l'arrêté du 17-1-2019, BOEN spécial n° 1 du 22-1-2019 : https://www.education.gouv.fr/sites/default/files/imported_files/document/spe641_annexe_1063085.pdf (téléchargé le 15/12/2026). Repères historiques d'Internet, du Web, des réseaux sociaux, des données (dates d'ArpaNet, de Cyclades, d'internet, du Web au CERN, de Mosaic, de Classmates, Facebook, Twitter, Instagram, Snapchat, de VisiCalc, du modèle relationnel, des cartes perforées et du disque dur), expérience de Milgram (1967) : ce programme.
- Lettre de saisine du ministre au Conseil supérieur des programmes relative à la révision du programme de SNT, 20 juillet 2026 : https://www.education.gouv.fr/sites/default/files/document/lettre-de-saisine-relative-la-revision-du-programme-de-snt-20-juillet-2026pdf-519177.pdf (consulté le 15/12/2026).
- Trafic Internet mondial (haut débit fixe 7,3 Zo et mobile 1,5 Zo en 2025, 6,2 Zo pour le fixe en 2024, croissance annuelle moyenne de 16 % et 19 % depuis 2021) : UIT, *Facts and Figures 2025*, chapitre « Internet traffic », https://www.itu.int/itu-d/reports/statistics/2025/10/15/ff25-internet-traffic/ (consulté le 15/12/2026).
- Fermeture du réseau cuivre (ADSL) en France d'ici 2030 : Arcep, « La fermeture du réseau cuivre », https://www.arcep.fr/nos-sujets/la-fermeture-du-reseau-cuivre.html (consulté le 15/12/2026).
- Adresses IPv4 (32 bits), champ « Time to Live » : RFC 791, https://www.rfc-editor.org/rfc/rfc791 ; adresses IPv6 (128 bits) : RFC 8200, https://www.rfc-editor.org/rfc/rfc8200 ; adresses réservées aux exemples (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) : RFC 5737, https://www.rfc-editor.org/rfc/rfc5737 ; noms de domaine réservés aux exemples (example.org, example.com, example.net) : RFC 2606, https://www.rfc-editor.org/rfc/rfc2606 ; taille de 1 500 octets d'une trame Ethernet : RFC 894, https://www.rfc-editor.org/rfc/rfc894 ; codes de réponse HTTP (200, 404) : RFC 9110, https://www.rfc-editor.org/rfc/rfc9110 ; format CSV : RFC 4180, https://www.rfc-editor.org/rfc/rfc4180 ; vCard et l'extension `.vcf` : RFC 6350, https://www.rfc-editor.org/rfc/rfc6350 (consultés le 15/12/2026).
- Nombre d'utilisateurs actifs par mois : Instagram, 3 milliards, annoncé par Meta le 24/09/2025, Facebook au-delà de 3 milliards en janvier 2025 et WhatsApp en mai 2025, TechCrunch, https://techcrunch.com/2025/09/24/instagram-now-has-3-billion-monthly-active-users-will-test-features-to-help-users-control-their-feeds ; TikTok, 1 milliard, annoncé le 27/09/2021, https://newsroom.tiktok.com/1-billion-people-on-tiktok?lang=en ; Snapchat, 943 millions au 3e trimestre 2025, Snap Inc., résultats du 05/11/2025, https://investor.snap.com/news/news-details/2025/Snap-Inc--Announces-Third-Quarter-2025-Financial-Results/ (consultés le 15/12/2026).
- Peines du harcèlement moral et du cyberharcèlement (article 222-33-2-2 du code pénal : 1 an et 15 000 €, 2 ans et 30 000 € avec une circonstance aggravante dont l'usage d'un service en ligne ou une victime mineure, 3 ans et 45 000 € avec deux) : Service-Public.fr, « Harcèlement moral », vérifié le 31/10/2025, https://www.service-public.gouv.fr/particuliers/vosdroits/F2354 ; le 3018 : Service-Public.fr, « Cyberharcèlement », vérifié le 10/11/2026, https://www.service-public.gouv.fr/particuliers/vosdroits/F32239 (consultés le 15/12/2026).
- Durée du droit d'auteur, 70 ans après l'année de la mort de l'auteur : article L123-1 du code de la propriété intellectuelle, https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006278936 (consulté le 15/12/2026 par une copie, Légifrance refusant l'accès automatique).
- Les quatre options des licences Creative Commons (BY, NC, ND, SA) : https://creativecommons.org/share-your-work/cclicenses/ (consulté le 15/12/2026).
- Définition d'une donnée personnelle : CNIL, https://www.cnil.fr/fr/definition/donnee-personnelle (consulté le 15/12/2026).
- Plateforme publique des données ouvertes : https://www.data.gouv.fr (consulté le 15/12/2026).
- Consommation d'électricité des centres de données (415 TWh en 2024, environ 1,5 % de l'électricité mondiale, environ 945 TWh prévus en 2030) : Agence internationale de l'énergie, *Energy and AI*, avril 2025, résumé, https://www.iea.org/reports/energy-and-ai/executive-summary (consulté le 15/12/2026).
- Les sorties des programmes Python des fiches sont celles de Python 3, exécutés un par un ; les distances, rayons, diamètres et centres des graphes de N03, N06 et N08 sont calculés par `scripts/figures/2nde_snt.py`, qui dessine aussi les figures.
