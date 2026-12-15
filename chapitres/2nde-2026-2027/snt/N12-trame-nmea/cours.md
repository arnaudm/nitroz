---
titre: Décoder une trame NMEA 0183
---

## 1. Une trame, une ligne de texte

::: definition
Un récepteur GPS envoie sa position en lignes de texte, les **trames**, au format **NMEA 0183**. Une trame commence par `$`, ses **champs** sont séparés par des **virgules**, et elle finit par `*` suivi de la **somme de contrôle**. La trame GGA donne position et altitude ; la trame RMC, position, vitesse et date.
:::

```
$GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,*47
```

::::colonnes
| Champ | Valeur | Ce qu'elle dit |
|---|---|---|
| 0 | `$GPGGA` | trame GGA |
| 1 | `123519` | 12 h 35 min 19 s (UTC) |
| 2 | `4807.038` | latitude : 48° 07,038′ |
| 3 | `N` | nord |

[colonne]

| Champ | Valeur | Ce qu'elle dit |
|---|---|---|
| 4 | `01131.000` | longitude : 11° 31′ |
| 5 | `E` | est |
| 6 | `1` | 1 : position trouvée |
| 7 | `08` | 8 satellites suivis |
| 9 | `545.4` | altitude en mètres |
::::

## 2. Décoder la position

::::colonnes
::: methode Décoder la latitude et la longitude
1. Je sépare degrés et minutes : `4807.038` → 48° et 07,038′.
2. Je convertis : 48 + 7,038 ÷ 60 ≈ **48,117°**.
3. S ou W (ouest) : j'ajoute un signe moins.

`01131.000` → 11° 31′ → 11 + 31 ÷ 60 ≈ **11,517°**.
:::

[colonne]

::: piege
- `4807.038` : 48° et 07,038 **minutes**.
- Longitude : **3** chiffres de degrés.
- Les champs se comptent **à partir de 0**.
:::
::::

## 3. Somme de contrôle et Python

```python
trame = "$GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,*47"
champs = trame.split(",")
print(champs[7])
print(float(champs[9]) + 100)
```

::::colonnes
::: definition Lire la trame en Python
`trame.split(",")` coupe à chaque virgule : une **liste**. `champs[7]` est l'élément n° 7, compté à partir de 0 : `08`. `float(…)` change un texte en nombre.
:::

[colonne]

::: definition La somme de contrôle
Les deux caractères après `*` sont calculés à partir de **tous les caractères** entre `$` et `*`. Recalculée à l'arrivée, si elle ne correspond pas, la trame a été abîmée : elle est **ignorée**.
:::

::: explication
C'est comme compter les billes d'un sac avant et après l'envoi. Si le compte ne tombe pas juste à l'arrivée, il s'est passé quelque chose en route : on ne se fie pas au sac.

[plus simple]

Somme différente → trame abîmée → on la jette.
:::
::::

::: retenir
- Une trame NMEA : des champs séparés par des virgules, une somme de contrôle après `*`.
- Trame GGA : heure, latitude, N ou S, longitude, E ou W, qualité, satellites, altitude.
- Latitude `ddmm.mmm`, longitude `dddmm.mmm` : degrés + minutes ÷ 60 ; S et W : signe moins.
- `split(",")` donne la liste des champs, numérotés à partir de 0.
:::
