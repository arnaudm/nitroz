---
titre: La trigonométrie : cosinus, sinus, tangente
---

## 1. Les côtés, vus depuis un angle

::::colonnes
[figure vocabulaire 75mm]

[colonne]

::: definition Vocabulaire
On travaille dans un **triangle rectangle**, et on choisit un angle aigu, ici l'angle $\widehat{C}$.
- L'**hypoténuse** est en face de l'angle droit, comme pour Pythagore.
- Le **côté opposé** à $\widehat{C}$ est en face de $\widehat{C}$.
- Le **côté adjacent** à $\widehat{C}$ touche $\widehat{C}$, et ce n'est pas l'hypoténuse.
:::

::: explication
Imagine que tu te tiens dans le coin $C$ et que tu regardes l'intérieur du triangle. Le côté opposé, c'est celui que tu vois en face de toi, tout au bout. Deux côtés partent de ton coin : le plus long est l'hypoténuse, l'autre est le côté adjacent.

[plus simple]

Opposé : en face de l'angle. Adjacent : il touche l'angle, et ce n'est pas l'hypoténuse.
:::
::::

## 2. Cosinus, sinus, tangente

::::colonnes
::: definition Les trois formules
$$\cos \widehat{C} = \frac{\text{adjacent}}{\text{hypoténuse}} \qquad \sin \widehat{C} = \frac{\text{opposé}}{\text{hypoténuse}}$$
$$\tan \widehat{C} = \frac{\text{opposé}}{\text{adjacent}}$$
:::

::: explication
Chaque formule compare deux côtés du triangle. Le résultat ne dépend que de l'angle, pas de la taille du triangle : une grande échelle et une petite, penchées pareil, donnent le même rapport.

Une échelle de 4 m fait un angle de 30° avec le sol. La hauteur qu'elle atteint sur le mur est le côté opposé à cet angle, et $\sin 30° = 0{,}5$ : elle monte à $4 \times 0{,}5 = 2$ m.

[plus simple]

Cos, sin et tan : trois rapports de côtés, qui ne dépendent que de l'angle.
:::

[colonne]

::: astuce Pour s'en souvenir : CAH SOH TOA
Dis « casse-toi » :
- **C**os = **A**djacent ÷ **H**ypoténuse
- **S**in = **O**pposé ÷ **H**ypoténuse
- **T**an = **O**pposé ÷ **A**djacent
:::

::: explication
Chaque syllabe est une formule : la 1re lettre donne la fonction, la 2e le côté du haut, la 3e le côté du bas. SOH : **S**inus = **O**pposé ÷ **H**ypoténuse.

La tangente est la seule sans hypoténuse.

[plus simple]

« Casse-toi » : CAH, SOH, TOA.
:::
::::

## 3. Calculer une longueur ou un angle

::::colonnes
::: methode Calculer une longueur
$ABC$ rectangle en $A$, $BC = 8$ cm, $\widehat{C} = 35°$. On cherche $AB$.
1. $BC$ est l'hypoténuse, $AB$ est opposé à $\widehat{C}$ : j'utilise le **sinus**.
2. $\sin \widehat{C} = \dfrac{AB}{BC}$, donc $\sin 35° = \dfrac{AB}{8}$.
3. $AB = 8 \times \sin 35° \approx 4{,}6$ cm.
:::

::: explication
Retour à l'échelle : elle mesure 8 m et fait un angle de 35° avec le sol. Tu cherches la hauteur qu'elle atteint sur le mur.

La hauteur est en face de l'angle (opposé), l'échelle est l'hypoténuse : c'est SOH, le sinus. Hauteur = $8 \times \sin 35°$, environ 4,6 m.

[plus simple]

Je repère les deux côtés en jeu, je choisis la formule, puis je calcule.
:::

[colonne]

::: methode Calculer un angle
$ABC$ rectangle en $A$, $AC = 4$ cm, $BC = 5$ cm. On cherche $\widehat{C}$.
1. $AC$ est adjacent à $\widehat{C}$, $BC$ est l'hypoténuse : j'utilise le **cosinus**.
2. $\cos \widehat{C} = \dfrac{AC}{BC} = \dfrac{4}{5} = 0{,}8$.
3. Touche $\cos^{-1}$ (ou Arccos) : $\widehat{C} \approx 37°$.
:::

::: explication
Cette fois, tu connais deux côtés et tu cherches l'angle. Une rampe de skate de 5 m de long couvre 4 m au sol : quel angle fait-elle avec le sol ?

Le sol est adjacent à l'angle, la rampe est l'hypoténuse : le cosinus de l'angle vaut 4 ÷ 5 = 0,8. La touche $\cos^{-1}$ fait le chemin inverse du cosinus : tu lui donnes 0,8, elle te rend l'angle, environ 37°.

[plus simple]

Je calcule le rapport, puis la touche $\cos^{-1}$ me donne l'angle.
:::
::::

::: piege
- La calculatrice doit être en mode **degrés** (« D » ou « DEG » à l'écran).
- Opposé et adjacent **dépendent de l'angle** choisi : on les repère à chaque nouvel angle.
- Si la longueur cherchée est **en bas** de la fraction, on divise : $\cos 60° = \dfrac{7}{x}$ donne $x = \dfrac{7}{\cos 60°}$.
:::

::: explication
Une calculatrice qui n'est pas en degrés, c'est une balance réglée en livres au lieu de kilos : elle calcule juste, mais le résultat n'est pas dans ton unité. Vérifie le « D » à l'écran.

Opposé et adjacent changent quand tu changes d'angle, comme ta gauche et ta droite quand tu te retournes.

Si $x$ est en bas : $\cos 60° = 0{,}5$, donc $\dfrac{7}{x} = 0{,}5$ et $x = 7 \div 0{,}5 = 14$.

[plus simple]

Mode degrés, côtés repérés depuis le bon angle, et je divise si $x$ est en bas.
:::

::: retenir
- Seulement dans un triangle **rectangle**, pour un angle **aigu**
- CAH SOH TOA : cos = adjacent ÷ hypoténuse, sin = opposé ÷ hypoténuse, tan = opposé ÷ adjacent
- Une longueur : je multiplie (ou je divise). Un angle : touche $\cos^{-1}$, $\sin^{-1}$ ou $\tan^{-1}$
- Calculatrice en degrés, et j'arrondis seulement à la fin
:::
