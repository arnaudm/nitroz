# SNT : chapitres à couvrir

Référence : **programme de sciences numériques et technologie de seconde générale et technologique**, annexe de l'arrêté du 17 janvier 2019 (BOEN spécial n° 1 du 22 janvier 2019), toujours en vigueur en 2026-2027. Une révision est engagée : la lettre de saisine du Conseil supérieur des programmes du 20 juillet 2026 annonce un programme rénové, avec une heure par semaine consacrée à l'intelligence artificielle, pour la **rentrée 2027** ; aucun texte ne s'applique avant (recherche du 15/12/2026). Copie locale : [`sources/2019-programme-snt-2nde.pdf`](../sources/2019-programme-snt-2nde.pdf).

Le programme a sept thèmes, « chacun enseigné sur une durée d'environ quatre semaines », dans un ordre « au libre choix des professeurs » : Internet, le Web, les réseaux sociaux, les données structurées et leur traitement, localisation, cartographie et mobilité, informatique embarquée et objets connectés, la photographie numérique. La programmation en Python (« Notions transversales de programmation » : variables, séquences, instructions conditionnelles, boucles, fonctions) traverse l'année.

Ordre : un chapitre de bases de Python d'abord, puis les thèmes dans l'ordre du programme. La programmation revient dans les thèmes (N08, N10, N11, N12, N13, N14, N15, N17).

Pas d'examen en fin de 2nde.

**Matière complète le 15/12/2026** : les 17 chapitres sont écrits, et la matière a été confrontée au programme (« Écarté ou à trancher »).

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
| N11 | Géolocalisation : GPS, Galileo, cartes numériques, confidentialité de la position | ★★ | ☑ |
| N12 | Décoder une trame NMEA 0183 | ★★ | ☑ |
| N13 | Calculer un itinéraire : un problème sur un graphe | ★★ | ☑ |

## Informatique embarquée et objets connectés
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N14 | Systèmes embarqués : capteurs, actionneurs, IHM, algorithmes de contrôle | ★★ | ☑ |
| N15 | Programmer un objet : acquérir une donnée, commander un actionneur | ★★ | ☑ |

## La photographie numérique
| Code | Chapitre | Priorité | État |
|---|---|---|---|
| N16 | Photo numérique : photosites, pixels, résolution, profondeur de couleur, EXIF | ★★ | ☑ |
| N17 | Traiter une image par programme ; les algorithmes de l'appareil photo | ★★ | ☑ |

## Écarté ou à trancher

- **Ce qui se fait sur machine ne se fait pas à l'écran d'une feuille** : écrire et exécuter un programme, construire et mettre en ligne une page Web, régler un navigateur ou un téléphone, utiliser un site de données ouvertes, un service de stockage en ligne, cartes.gouv.fr (qui a remplacé le Géoportail en 2026), OpenStreetMap, un logiciel d'itinéraire, réaliser une IHM. Les fiches en gardent ce qui se lit et se raisonne : on lit un programme et on dit ce qu'il affiche, on choisit la ligne qui manque, on complète une instruction courte ; écrire une fonction entière se fait dans une zone corrigée par l'IA.
- **Confrontation au programme (15/12/2026)**, capacité par capacité, sur les cours et les deux feuilles de N01 à N17 :
  - *Programmation* : variables, séquences, conditions, boucles, fonctions (N01), reprises dans N08, N10, N12, N13, N15, N17 ; écrire un programme : zones corrigées par l'IA (N01, N12, N15).
  - *Internet* : IP et TCP, fiabilité sans garantie de délai, réseaux physiques, trafic (N02) ; routage, DNS, pair-à-pair (N03). *Le Web* : repères, URL, pages sécurisées, requête HTTP, client et serveur (N04) ; HTML, CSS, hypertexte (N05) ; moteurs de recherche, cookies, liens trompeurs, licences et droit d'auteur (N06). *Réseaux sociaux* : identité, nombres d'utilisateurs, compte privé, modèle économique, article 222-33-2-2, cyberviolence et 3018 (N07) ; rayon, diamètre, centre, petit monde, choix des amis (N08). *Données* : donnée personnelle, formats, descripteurs, métadonnées (N09) ; rechercher, filtrer, trier, croiser, nuage, centres de données (N10).
  - *Localisation* : principe de la géolocalisation, GPS et Galileo, couches d'une carte numérique, OpenStreetMap (N11) ; trame NMEA (N12) ; itinéraire comme plus court chemin dans un graphe, choix d'un logiciel (N13) ; confidentialité de la position (N11, feuille 2) ; position dans les métadonnées EXIF (N16).
  - *Informatique embarquée* : capteurs, actionneurs, IHM, algorithmes de contrôle, sûreté et sécurité (N14) ; programmes d'acquisition et de commande, table de correspondance « A50 » (N15).
  - *Photographie* : photosites et pixels, résolutions du capteur et de l'image, profondeur de couleur, formats, EXIF (N16) ; traitement d'image sur les trois composantes (négatif, gris, éclaircir, contours), algorithmes de prise de vue, étapes de construction de l'image (N17).
  - *Écarté, car cela se fait sur machine, sur le terrain ou avec un vrai capteur* : contribuer à OpenStreetMap ; calculer un itinéraire avec un logiciel ; régler la confidentialité d'un téléphone ; brancher un récepteur GPS pour lire ses trames ; réaliser une IHM ; programmer une vraie carte avec ses capteurs et ses actionneurs ; retrouver les métadonnées d'un fichier avec un logiciel ; retoucher une photo dans un logiciel (courbes de luminosité) ; inspecter le code d'une page en ligne ; régler un navigateur ; utiliser un site de données ouvertes ou un stockage en ligne. Les fiches en gardent la lecture et le raisonnement (trames, graphes, tableaux EXIF, programmes à lire, choix de réglages).
  - *Non traité, faute de capacité attendue* : le modèle de couleurs TSL, cité par le programme comme représentation possible ; le détail des fusions d'images (super-résolution, focus stacking), résumé en « plusieurs photos en une ».
- **Les fonctions des objets (N15) sont supposées** : `lire_temperature()`, `ventilateur(v)`, `lire_lumiere()`… n'appartiennent à aucune carte réelle, chaque lycée ayant la sienne ; le cours le dit. C'est le choix le plus simple pour lire des programmes sans matériel.
- **Doute : les repères de l'informatique embarquée**. Le programme estime à 50 milliards les objets connectés en 2020 ; N14 donne le chiffre mesuré de 21,0 milliards fin 2025 (IoT Analytics, hors téléphones et ordinateurs). Il date de 1984 la « sortie de l'Airbus 320 » : repère non repris.
- **Python, en un seul chapitre (N01)**, comme le choix le plus simple : le programme veut que la programmation s'apprenne « à travers les activités liées aux thèmes ». Si N01 s'avère trop dense, le couper en deux (variables et conditions, puis boucles et fonctions) avant que des élèves n'y aient répondu.
- **Doute : les repères historiques du programme**. Le programme date de 2019 : ses chiffres d'usage (trafic prévu pour 2021, utilisateurs des réseaux sociaux en 2018) sont remplacés dans les fiches par des chiffres récents et datés (sources ci-dessous). Il écrit `.vfc` pour l'extension des fichiers vCard : c'est `.vcf` (RFC 6350), retenu dans N09. Il date de 2001 la standardisation du DOM, que les fiches ne citent pas.
- **Doute : la position des photos publiées**. La plupart des grands réseaux sociaux retirent la position GPS des photos à la publication : dans N09 (feuille 2, ex3), Jade publie donc sa photo sur son blog.
- **Doute : la taille des paquets**. Le programme écrit que les paquets sont « de taille fixe » ; les paquets IP ont en réalité une taille variable, plafonnée par le réseau (1 500 octets sur Ethernet). N02 dit « petits paquets » et prend 1 500 octets comme hypothèse d'exercice.

## Sources
- Programme de sciences numériques et technologie de seconde générale et technologique, annexe de l'arrêté du 17-1-2019, BOEN spécial n° 1 du 22-1-2019 : https://www.education.gouv.fr/sites/default/files/imported_files/document/spe641_annexe_1063085.pdf (téléchargé le 15/12/2026). Repères historiques d'Internet, du Web, des réseaux sociaux, des données (dates d'ArpaNet, de Cyclades, d'internet, du Web au CERN, de Mosaic, de Classmates, Facebook, Twitter, Instagram, Snapchat, de VisiCalc, du modèle relationnel, des cartes perforées et du disque dur), expérience de Milgram (1967) : ce programme ; « environ six liens » d'après J. Travers et S. Milgram, « An Experimental Study of the Small World Problem », *Sociometry* 32(4), 1969 (5,2 intermédiaires en moyenne sur les chaînes abouties).
- Lettre de saisine du ministre au Conseil supérieur des programmes relative à la révision du programme de SNT, 20 juillet 2026 : https://www.education.gouv.fr/sites/default/files/document/lettre-de-saisine-relative-la-revision-du-programme-de-snt-20-juillet-2026pdf-519177.pdf (consulté le 15/12/2026).
- Trafic Internet mondial (haut débit fixe 7,3 Zo et mobile 1,5 Zo en 2025, 6,2 Zo pour le fixe en 2024, croissance annuelle moyenne de 16 % et 19 % depuis 2021) : UIT, *Facts and Figures 2025*, chapitre « Internet traffic », https://www.itu.int/itu-d/reports/statistics/2025/10/15/ff25-internet-traffic/ (consulté le 15/12/2026).
- Fermeture du réseau cuivre (ADSL) en France d'ici 2030 : Arcep, « La fermeture du réseau cuivre », https://www.arcep.fr/nos-sujets/la-fermeture-du-reseau-cuivre.html (consulté le 15/12/2026).
- Adresses IPv4 (32 bits), champ « Time to Live » : RFC 791, https://www.rfc-editor.org/rfc/rfc791 ; adresses IPv6 (128 bits) : RFC 8200, https://www.rfc-editor.org/rfc/rfc8200 ; adresses réservées aux exemples (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) : RFC 5737, https://www.rfc-editor.org/rfc/rfc5737 ; noms de domaine réservés aux exemples (example.org, example.com, example.net) : RFC 2606, https://www.rfc-editor.org/rfc/rfc2606 ; taille de 1 500 octets d'une trame Ethernet : RFC 894, https://www.rfc-editor.org/rfc/rfc894 ; codes de réponse HTTP (200, 404) : RFC 9110, https://www.rfc-editor.org/rfc/rfc9110 ; format CSV : RFC 4180, https://www.rfc-editor.org/rfc/rfc4180 ; vCard et l'extension `.vcf` : RFC 6350, https://www.rfc-editor.org/rfc/rfc6350 (consultés le 15/12/2026).
- Nombre d'utilisateurs actifs par mois : Instagram, 3 milliards, annoncé par Meta le 24/09/2025, TechCrunch, https://techcrunch.com/2025/09/24/instagram-now-has-3-billion-monthly-active-users-will-test-features-to-help-users-control-their-feeds ; Facebook au-delà de 3 milliards depuis le 2e trimestre 2023, TechCrunch, « Facebook surpasses 3 billion monthly active users », 26/07/2023, https://techcrunch.com/?p=2575046 ; WhatsApp au-delà de 3 milliards, annoncé aux résultats du 1er trimestre 2025, TechCrunch, « WhatsApp now has more than 3 billion users a month », 01/05/2025, https://techcrunch.com/?p=3001817 ; TikTok, 1 milliard, annoncé le 27/09/2021, https://newsroom.tiktok.com/1-billion-people-on-tiktok?lang=en ; Snapchat, 943 millions au 3e trimestre 2025, Snap Inc., résultats du 05/11/2025, https://investor.snap.com/news/news-details/2025/Snap-Inc--Announces-Third-Quarter-2025-Financial-Results/ (consultés le 15/12/2026).
- Peines du harcèlement moral et du cyberharcèlement (article 222-33-2-2 du code pénal : 1 an et 15 000 €, 2 ans et 30 000 € avec une circonstance aggravante dont l'usage d'un service en ligne ou une victime mineure, 3 ans et 45 000 € avec deux ; « sur un mineur », rédaction issue de la loi n° 2024-247 du 21/03/2024) : Service-Public.fr, « Harcèlement moral », vérifié le 31/10/2025, https://www.service-public.gouv.fr/particuliers/vosdroits/F2354 ; le 3018 : Service-Public.fr, « Cyberharcèlement », vérifié le 10/11/2026, https://www.service-public.gouv.fr/particuliers/vosdroits/F32239 (consultés le 15/12/2026).
- Durée du droit d'auteur, 70 ans après l'année de la mort de l'auteur : article L123-1 du code de la propriété intellectuelle, https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006278936 (consulté le 15/12/2026 par une copie, Légifrance refusant l'accès automatique).
- Les quatre options des licences Creative Commons (BY, NC, ND, SA) : https://creativecommons.org/share-your-work/cclicenses/ (consulté le 15/12/2026).
- Définition d'une donnée personnelle : CNIL, https://www.cnil.fr/fr/definition/donnee-personnelle (consulté le 15/12/2026).
- Plateforme publique des données ouvertes : https://www.data.gouv.fr (consulté le 15/12/2026).
- Consommation d'électricité des centres de données (415 TWh en 2024, environ 1,5 % de l'électricité mondiale, environ 945 TWh prévus en 2030) : Agence internationale de l'énergie, *Energy and AI*, avril 2025, résumé, https://www.iea.org/reports/energy-and-ai/executive-summary (consulté le 15/12/2026).
- Les sorties des programmes Python des fiches sont celles de Python 3, exécutés un par un (avec des fonctions d'essai à la place des capteurs pour N14 et N15) ; les distances, rayons, diamètres et centres des graphes de N03, N06 et N08 sont calculés par `scripts/figures/2nde_snt.py`, qui dessine aussi les figures ; les plus courts chemins de N13 (recherche exhaustive et méthode de Dijkstra) et les sommes de contrôle des trames de N12 sont calculés par `scripts/figures/2nde_snt_n11_n17.py`, qui dessine les graphes de N13 et la mosaïque de N16.
- GPS : satellites à environ 20 200 km d'altitude, au moins quatre visibles de presque tout point, 31 satellites opérationnels au 3 juillet 2023 : gps.gov, « Space Segment », https://archive.gps.gov/systems/gps/space/ (consulté le 15/12/2026) ; premier satellite en 1978, une trentaine en service, couplage aux bornes Wi-Fi, heure du GPS pour synchroniser les ordinateurs : le programme.
- Galileo : orbites à 23 222 km, services initiaux déclarés le 15 décembre 2016 : ESA, « Galileo begins serving the globe », https://www.esa.int/Applications/Satellite_navigation/Galileo_begins_serving_the_globe (consulté le 15/12/2026).
- Quatre satellites au moins pour trois coordonnées et l'horloge du récepteur : ESA Navipedia, « An intuitive approach to the GNSS positioning », https://gssc.esa.int/navipedia/index.php/An_intuitive_approach_to_the_GNSS_positioning (consulté le 15/12/2026). Vitesse de la lumière arrondie à 300 000 km/s (299 792 458 m/s, valeur exacte du Système international).
- cartes.gouv.fr, portail cartographique de l'IGN (1 141 couches), qui remplace le Géoportail fermé en septembre 2026 : Banque des territoires (Localtis), 30/06/2026, https://www.banquedesterritoires.fr/cartesgouvfr-veut-conquerir-le-grand-public-le-geoportail-ferme-en-septembre-2026 (consulté le 15/12/2026).
- Conseils sur la géolocalisation (« uniquement lorsque l'application est utilisée », revoir les autorisations, effacer l'historique) : CNIL, « Géolocalisation et applications mobiles : comment protéger vos données ? », 07/07/2026, https://cnil.fr/fr/geolocalisation-applications-mobiles-proteger-vos-donnees (consulté le 15/12/2026).
- Trame NMEA 0183 (champs des trames GGA et RMC, latitude `ddmm.mm`, longitude `dddmm.mm`, somme de contrôle : XOR des caractères entre `$` et `*`, en deux chiffres hexadécimaux) : « NMEA Revealed », documentation de gpsd, https://gpsd.gitlab.io/gpsd/NMEA.html (consulté le 15/12/2026). La trame du cours N12 est l'exemple classique du protocole (somme `47`, recalculée par le script) ; celles des feuilles sont inventées, sommes calculées par le script.
- Méthode de Dijkstra : E. W. Dijkstra, « A note on two problems in connexion with graphs », *Numerische Mathematik*, vol. 1, p. 269-271, 1959, https://doi.org/10.1007/BF01386390 (notice Crossref consultée le 15/12/2026).
- Vélo à assistance électrique (assistance seulement quand le cycliste pédale, coupée au-dessus de 25 km/h, moteur de 250 W au plus) : Service-Public.fr, fiche F32294, vérifiée le 25/06/2024, https://www.service-public.gouv.fr/particuliers/vosdroits/F32294 (consulté le 15/12/2026).
- Objets connectés : 21,0 milliards de connexions actives fin 2025, hors ordinateurs, téléphones et tablettes : IoT Analytics, « Number of connected IoT devices », 09/12/2026, https://iot-analytics.com/number-connected-iot-devices/ (consulté le 15/12/2026). Mots de passe d'usine à changer dès la première utilisation : Cybermalveillance.gouv.fr, fiche pratique « Objets connectés », https://www.cybermalveillance.gouv.fr/medias/2020/11/Fiche-Pratique_Objets-Connectes.pdf (consulté le 15/12/2026). Repères de 1971 (processeur d'Intel), 1998 (Météor, ligne 14), 1999 (« internet des objets »), objets plus nombreux, moins chers et moins rapides, temps réel, sûreté et sécurité, objets connectés utilisés pour des attaques : le programme.
- Photographie numérique (photosites deux verts, un rouge, un bleu ; résolutions du capteur et de l'image ; 8 bits par couleur ; métadonnées EXIF ; formats RAW, BMP, TIFF, JPEG avec ou sans perte ; algorithmes de prise de vue, de développement et de fusion ; repères 1826, 1975, 2007 ; niveaux de gris par moyenne, négatif, contours par seuil) : le programme. Le million d'octets pour 1 Mo : préfixe « méga » du Système international.
