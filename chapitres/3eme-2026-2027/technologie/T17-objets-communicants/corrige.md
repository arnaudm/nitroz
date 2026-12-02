# Feuille 1

## Exercice 1

::: correction
ex1-a = NFC
ex1-b = Bluetooth
ex1-c = Wi-Fi
ex1-d = Infrarouge
:::

a) **NFC** : la carte est posée tout près, à quelques centimètres. · b) **Bluetooth** : à 1 m, sa portée suffit, et il consomme peu, ce qui convient à une pile. · c) **Wi-Fi** : il faut passer par la box pour aller sur Internet, et une vidéo demande un gros débit. · d) **Infrarouge** : il faut viser l'écran, sans obstacle.

## Exercice 2

::: correction
ex2-a = NON
ex2-b = OUI
ex2-c = rien
:::

a) **NON** : le bouton B envoie 2 ; le test « n = 1 » est faux, la carte B passe dans le « sinon ».

b) **OUI** : le bouton A envoie 1 ; le test « n = 1 » est vrai.

c) **Rien** : les deux cartes ne sont plus sur le même groupe (12 et 5). Le message part, mais la carte B ne le reçoit pas, et le bloc « quand la radio reçoit » ne se déclenche jamais.

## Exercice 3

::: correction
ex3-a = 4
ex3-b = 30
ex3-c = allumer la pompe
ex3-d = elle s'allume
ex3-e
  Attendu : la carte A **envoie 25** ; la carte B le **reçoit** (même groupe, **4**) ; le test « 25 plus petit que 30 » est **vrai**, donc la carte B allume la pompe.
  Accepté : « n vaut 25 » ; sans le numéro du groupe, si la réception par la carte B est dite.
  À revoir : « elle s'éteint » ; un trajet qui oublie la radio ou le test.
:::

1. (a) **4** : le même groupe que la carte A, sinon le message n'arrive pas. · (b) **30** : la pompe s'allume sous 30 %. · (c) **allumer la pompe** : c'est l'action quand le sol est trop sec.
2. **Elle s'allume**. Réponse modèle : « La carte A mesure 25 % et envoie le nombre 25 par radio, sur le groupe 4. La carte B, sur le même groupe, le reçoit : n vaut 25. Le test « n plus petit que 30 » est vrai, car $25 < 30$ : la carte B allume la pompe. »

::: erreurs-frequentes
- Mettre un autre groupe que 4 sur la carte B : les deux cartes doivent avoir le **même** groupe.
- Choisir « radio : envoyer le nombre (n) » en (c) : la carte B reçoit le message, elle n'a rien à renvoyer ; elle doit **agir** sur la pompe.
- Répondre « elle s'éteint » : 25 est **plus petit** que 30, le test est vrai.
:::

# Feuille 2

## Exercice 1

::: correction
ex1-a = émetteur {article, presque}
ex1-b = récepteur {article, presque}
ex1-c = message {article, presque}
ex1-d = protocole {article, presque}
:::

a) **émetteur** · b) **récepteur** · c) **message** · d) **protocole** : les deux appareils doivent utiliser le même code (et la même fréquence) pour se comprendre.

## Exercice 2

::: correction
ex2-a = téléphone {article, presque}
ex2-b = cadenas {article, presque}
ex2-c = 4812
ex2-d = dire au téléphone si l'ordre a marché
:::

a) **téléphone** : la flèche 1 part du téléphone. · b) **cadenas** : la flèche 4 part du cadenas. · c) **4812** : le cadenas répond « OUVERT » à ce code, alors qu'il répond « CODE FAUX » à 4821.

d) **Dire au téléphone si l'ordre a marché** : c'est un accusé de réception. Sans réponse, le téléphone ne saurait pas si le cadenas s'est ouvert.

## Exercice 3

::: correction
ex3-a = 3
ex3-b = ajouter 1 à visiteurs
ex3-c = 50
ex3-d = acquérir
ex3-e
  Attendu : la carte B **ne reçoit rien** (le compteur ne bouge pas, le voyant ne s'allume pas), car les deux cartes ne sont **pas sur le même groupe** (3 et 5).
  Accepté : le mot protocole, ou « règles communes », en plus.
  À revoir : « la carte B reçoit mais ne comprend pas » ; « le voyant s'allume tout de suite ».
:::

1. (a) **3** : le même groupe que la carte A. · (b) **ajouter 1 à visiteurs** : chaque message « ENTRÉE » est un visiteur de plus. « Mettre visiteurs à 1 » remettrait le compteur à 1 à chaque passage. · (c) **50** : le voyant s'allume quand il y a **plus de 50** visiteurs.
2. **Acquérir** : pour la carte B, le message radio est une information qui arrive, comme la mesure d'un capteur.
3. Réponse modèle : « Le compteur reste à 0 et le voyant rouge ne s'allume jamais. La carte A envoie ses messages sur le groupe 3, mais la carte B n'écoute que le groupe 5 : elle ne reçoit aucun message. Les deux cartes ne respectent plus le même protocole. »

::: erreurs-frequentes
- Choisir « mettre visiteurs à 1 » : le compteur resterait bloqué à 1. Pour compter, on **ajoute** 1.
- Répondre « communiquer » à la question 2 : pour la carte B, **recevoir**, c'est **acquérir** ; c'est la carte A qui communique.
- Penser que la carte B « reçoit mais ne comprend pas » avec un autre groupe : elle ne reçoit **rien** du tout.
:::
