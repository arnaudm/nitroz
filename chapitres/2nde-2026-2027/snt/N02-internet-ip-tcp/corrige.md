# Feuille 1

## Exercice 1

::: correction
ex1-a = TCP
ex1-b = IP
ex1-c = TCP
ex1-d = TCP
:::

IP s'occupe de l'adresse et du trajet ; TCP vérifie que tout arrive et remet de l'ordre.

## Exercice 2

::: correction
ex2-a = Oui
ex2-b = Non
ex2-c = Non
ex2-d = Oui
:::

- b) **Non** : 256 dépasse 255.
- c) **Non** : il n'y a que 3 nombres, il en faut 4.

## Exercice 3

::: correction
ex3-a = Sans fil
ex3-b = Filaire
ex3-c = Sans fil
ex3-d = Filaire
ex3-e = 2000
ex3-f = non
:::

2. $3\,000\,000 \div 1\,500 = 2\,000$ paquets.
3. **Non** : chaque paquet prend son propre chemin ; c'est TCP qui les remet dans l'ordre à l'arrivée.

::: erreurs-frequentes
- Attribuer à IP le travail de TCP : IP ne vérifie pas que les paquets sont arrivés.
- Accepter un nombre plus grand que 255 dans une adresse IPv4.
- Croire que la fibre optique est sans fil : c'est un câble, qui transporte de la lumière.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = Faux
ex1-b = Vrai
ex1-c = Faux
ex1-d = Vrai
:::

- a) **Faux** : le Web est un service qui utilise Internet, comme la messagerie.
- c) **Faux** : TCP garantit que les paquets arrivent, pas qu'ils arrivent à temps.

## Exercice 2

::: correction
ex2-a = $7{,}3 \times 10^{21}$ {unité octets}
ex2-b = 8,8 {unité Zo}
ex2-c = les réseaux fixes
ex2-d
  Attendu : l'augmentation **7,3 − 6,2 = 1,1** Zo divisée par la valeur de **2024** (6,2), puis multipliée par 100.
  Accepté : le calcul en une ligne, (7,3 − 6,2) ÷ 6,2 × 100 ; le coefficient 7,3 ÷ 6,2 ≈ 1,18, puis « + 18 % ».
  À revoir : une division par 7,3 au lieu de 6,2 ; l'augmentation 1,1 donnée comme pourcentage ; un arrondi fait avant la fin du calcul.
ex2-e = 18 {unité %}
:::

1. $7{,}3$ Zo $= 7{,}3 \times 10^{21}$ octets.
2. $7{,}3 + 1{,}5 = 8{,}8$ Zo.
3. Les réseaux fixes : $7{,}3$ Zo, presque cinq fois plus que les réseaux mobiles.
4. $7{,}3 - 6{,}2 = 1{,}1$ Zo ; $1{,}1 \div 6{,}2 \times 100 \approx 17{,}7$, soit **18 %** à l'unité.

## Exercice 3

::: correction
ex3-a = TCP
ex3-b
  Attendu : les paquets de l'appel peuvent arriver **en retard** ou être perdus puis redemandés ; Internet et TCP ne garantissent **aucun délai** d'arrivée, et une vidéo en direct ne peut pas attendre.
  Accepté : « les paquets prennent des chemins différents et certains arrivent plus tard » ; « le réseau est encombré ».
  À revoir : « TCP perd des paquets » ; une explication par le seul débit du Wi-Fi, sans les paquets ni le délai ; « l'appel n'utilise pas Internet ».
:::

2. Réponse modèle : *Les images de l'appel voyagent en paquets. Certains arrivent en retard, ou se perdent et sont redemandés. Internet ne garantit aucun délai : la vidéo attend les paquets en retard et se fige, alors que le téléchargement peut patienter jusqu'à ce que tout soit arrivé.*

::: pour-le-parent
Les chiffres du trafic sont ceux de l'Union internationale des télécommunications (*Facts and Figures 2025*). Un zettaoctet, c'est mille milliards de milliards d'octets.
:::

::: erreurs-frequentes
- Confondre Internet, le réseau, et le Web, un service qui l'utilise.
- Calculer un pourcentage d'évolution en divisant par la valeur d'arrivée : on divise par la valeur de départ.
- Croire que TCP garantit une heure d'arrivée : il garantit seulement que tout finit par arriver.
:::
