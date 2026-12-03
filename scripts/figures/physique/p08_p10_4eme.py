# Figures de P08 (forces), P09 (lois des circuits) et P10 (loi d'Ohm) du parcours de 4ème.
# Usage : python3 scripts/figures/physique/p08_p10_4eme.py [dossier physique-chimie]
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from circ import Svg, hwire, vwire, comp, HALF, INK, WHITE
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))

BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'chapitres/4eme-2026-2027/physique-chimie')
RED, BLUE = '#d63a2f', '#2459c9'
OBJ = 'fill:#fdf1d8;stroke:%s;stroke-width:1.4' % INK
GRID = 'stroke:#d9dee8;stroke-width:0.7'


def out(chapter, name):
    d = os.path.join(BASE, chapter, 'figures')
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, name)


class Box(Svg):
    """Svg dont la viewBox ne commence pas forcément à 0."""

    def __init__(self, x, y, w, h):
        super().__init__(w, h)
        self.x0, self.y0 = x, y

    def save(self, path):
        with open(path, 'w') as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{self.x0} {self.y0} {self.w} {self.h}">\n')
            f.write('\n'.join(self.items))
            f.write('\n</svg>\n')


def arrow(s, x1, y1, x2, y2, color=RED, width=2.6, head=14):
    a = math.atan2(y2 - y1, x2 - x1)
    bx, by = x2 - head * math.cos(a), y2 - head * math.sin(a)
    s.line(x1, y1, bx, by, style=f'stroke:{color};stroke-width:{width}')
    px, py = -math.sin(a) * head / 2, math.cos(a) * head / 2
    s.add(f'<polygon points="{x2:g},{y2:g} {bx+px:.1f},{by+py:.1f} {bx-px:.1f},{by-py:.1f}" style="fill:{color};stroke:none"/>')


def grid(s, x1, y1, x2, y2, step=25):
    x = x1
    while x <= x2:
        s.line(x, y1, x, y2, style=GRID)
        x += step
    y = y1
    while y <= y2:
        s.line(x1, y, x2, y, style=GRID)
        y += step


def bubble(s, x, y, rx, label, main=False):
    st = 'fill:#fde3d6;stroke:%s;stroke-width:2' % RED if main else 'fill:#ffffff;stroke:%s;stroke-width:1.4' % INK
    s.add(f'<ellipse cx="{x:g}" cy="{y:g}" rx="{rx}" ry="17" style="{st}"/>')
    s.text(x, y + 5, label)


# ---------------------------------------------------------------- P08 : forces
P08 = 'P08-actions-mecaniques-forces'

# Cours : diagramme objet-interaction d'une pomme accrochée à sa branche
s = Svg(300, 58)
bubble(s, 46, 22, 42, 'branche')
bubble(s, 150, 22, 42, 'pomme', main=True)
bubble(s, 254, 22, 42, 'Terre')
s.line(88, 22, 108, 22)
s.line(192, 22, 212, 22, style='stroke-dasharray:4 3')
s.text(98, 54, 'contact', cls='mesure')
s.text(202, 54, 'à distance', cls='mesure')
s.save(out(P08, 'doi-pomme.svg'))

# Cours : une corde tire une luge, 4 carreaux à 10 N
s = Box(20, 20, 235, 135)
grid(s, 25, 25, 250, 125)
s.line(25, 100, 250, 100, style='stroke:%s;stroke-width:1.4' % INK)
s.add(f'<rect x="35" y="75" width="65" height="25" rx="4" style="{OBJ}"/>')
arrow(s, 100, 87.5, 200, 87.5)
s.dot(100, 87.5)
s.text(92, 70, 'A')
s.text(150, 80, 'F', style=f'fill:{RED}')
s.text(137.5, 148, '1 carreau = 10 N', cls='mesure')
s.save(out(P08, 'force-luge.svg'))

# Feuille 1, exercice 2 : diagramme objet-interaction d'un cerf-volant
s = Svg(300, 122)
bubble(s, 40, 22, 36, 'fil')
bubble(s, 150, 22, 52, 'cerf-volant', main=True)
bubble(s, 260, 22, 36, 'air')
bubble(s, 150, 100, 40, 'Terre')
s.line(76, 22, 98, 22)
s.line(202, 22, 224, 22)
s.line(150, 39, 150, 83, style='stroke-dasharray:4 3')
s.save(out(P08, 'doi-cerf-volant.svg'))

# Feuille 1, exercice 3 : une main soulève une valise, 3 carreaux à 50 N
s = Box(20, 0, 190, 215)
grid(s, 25, 0, 200, 200)
s.add(f'<path d="M 85 100 L 85 86 Q 85 80 91 80 L 109 80 Q 115 80 115 86 L 115 100" style="stroke:{INK};stroke-width:2.4;fill:none"/>')
s.add(f'<rect x="50" y="100" width="100" height="75" rx="5" style="{OBJ}"/>')
arrow(s, 100, 100, 100, 25)
s.dot(100, 100)
s.dot(100, 137.5)
s.dot(100, 175)
s.text(124, 97, 'B')
s.text(110, 142, 'G')
s.text(110, 194, 'A')
s.text(115, 50, 'F', anchor='start', style=f'fill:{RED}')
s.text(112.5, 212, '1 carreau = 50 N', cls='mesure')
s.save(out(P08, 'force-valise.svg'))

# Feuille 1, exercice 4 : le câble d'une grue tient un conteneur, 4 carreaux à 500 N
s = Box(20, 0, 215, 240)
grid(s, 25, 0, 225, 225)
s.line(125, 0, 125, 125, cls='fin')
s.add(f'<rect x="50" y="125" width="150" height="75" style="{OBJ}"/>')
for x in range(75, 200, 25):
    s.line(x, 130, x, 195, cls='fin')
arrow(s, 125, 125, 125, 25)
s.dot(125, 125)
s.dot(125, 162.5)
s.text(112, 120, 'C', anchor='end')
s.text(135, 158, 'G', anchor='start')
s.text(137, 55, 'F', anchor='start', style=f'fill:{RED}')
s.text(125, 236, '1 carreau = 500 N', cls='mesure')
s.save(out(P08, 'grue.svg'))

# Feuille 2, exercice 2 : un dynamomètre gradué de 0 à 10 N, qui indique 7 N
s = Svg(150, 270)
s.line(20, 8, 110, 8, style='stroke-width:4')
s.line(65, 8, 65, 22)
s.add(f'<rect x="50" y="22" width="30" height="180" rx="4" style="{WHITE}"/>')
top, step = 40, 15
for n in range(0, 11):
    y = top + n * step
    s.line(50, y, 58 if n % 2 else 62, y, cls='fin')
    if n % 2 == 0:
        s.text(44, y + 4, str(n), anchor='end', cls='mesure', size=11)
s.text(44, 30, 'N', anchor='end', cls='mesure', size=11)
yp = top + 7 * step
s.line(52, yp, 78, yp, style=f'stroke:{RED};stroke-width:2.4')
s.add(f'<polygon points="80,{yp} 90,{yp-6} 90,{yp+6}" style="fill:{RED};stroke:none"/>')
s.text(94, yp + 4, 'repère', anchor='start', cls='mesure', size=11)
s.line(65, 202, 65, 222)
s.add(f'<path d="M 65 222 q -6 0 -6 6 q 0 6 6 6" style="stroke:{INK};stroke-width:1.6;fill:none"/>')
s.add(f'<path d="M 45 268 L 85 268 L 79 236 L 51 236 Z" style="{OBJ}"/>')
s.text(65, 257, 'sac', cls='mesure', size=11)
s.save(out(P08, 'dynamometre.svg'))

# Feuille 2, exercice 3 : quatre forces sur une caisse, 1 carreau = 20 N
s = Box(20, 0, 290, 265)
grid(s, 25, 0, 300, 250)
s.line(25, 175, 300, 175, style='stroke:%s;stroke-width:1.4' % INK)
s.add(f'<rect x="100" y="100" width="100" height="75" style="{OBJ}"/>')
arrow(s, 150, 137.5, 150, 237.5)
arrow(s, 150, 100, 150, 25)
arrow(s, 100, 137.5, 50, 137.5)
arrow(s, 200, 137.5, 275, 137.5)
for (x, y) in [(150, 137.5), (150, 100), (100, 137.5), (200, 137.5)]:
    s.dot(x, y)
s.text(162, 236, '1', anchor='start', style=f'fill:{RED}')
s.text(162, 34, '2', anchor='start', style=f'fill:{RED}')
s.text(54, 126, '3', style=f'fill:{RED}')
s.text(270, 126, '4', style=f'fill:{RED}')
s.text(162.5, 262, '1 carreau = 20 N', cls='mesure')
s.save(out(P08, 'fleches.svg'))


# ---------------------------------------------------------------- symbole de la DEL
def del_h(s, x, y):
    """DEL sur un fil horizontal, le courant passant de gauche à droite."""
    s.add(f'<polygon points="{x-8},{y-9} {x-8},{y+9} {x+7},{y}" style="{WHITE}"/>')
    s.line(x + 8, y - 9, x + 8, y + 9)
    for dx in (-2, 5):
        arrow(s, x + dx, y - 11, x + dx + 8, y - 21, color=INK, width=1.2, head=5)


def hwire_del(s, x1, x2, y, xd, comps=()):
    """Fil horizontal avec une DEL en xd et d'autres dipôles."""
    hwire(s, x1, xd - 9, y, [c for c in comps if c[0] < xd])
    del_h(s, xd, y)
    hwire(s, xd + 9, x2, y, [c for c in comps if c[0] > xd])


# ---------------------------------------------------------------- P09 : circuits
P09 = 'P09-intensite-tension-lois'

# Cours : les symboles
s = Svg(560, 50)
items = [('pile', 'pile'), ('lampe', 'lampe'), ('Ko', 'interrupteur'), ('M', 'moteur'),
         ('DEL', 'DEL'), ('A', 'ampèremètre'), ('V', 'voltmètre')]
step = 560 / len(items)
for i, (k, name) in enumerate(items):
    cx = step * i + step / 2
    if k == 'DEL':
        hwire_del(s, cx - 26, cx + 26, 24, cx)
    else:
        hwire(s, cx - 26, cx + 26, 24, [(cx, k)])
    s.text(cx, 48, name, cls='mesure', size=12)
s.save(out(P09, 'symboles.svg'))

# Cours : en série, en dérivation
s = Svg(345, 150)
vwire(s, 20, 22, 120, [(71, 'pile')])
hwire(s, 20, 140, 22, [(80, 'lampe')])
vwire(s, 140, 22, 120, [(71, 'M')])
hwire(s, 20, 140, 120)
s.text(80, 48, 'lampe', cls='mesure', size=11)
s.text(124, 75, 'moteur', anchor='end', cls='mesure', size=11)
s.text(80, 148, 'en série', cls='mesure')
vwire(s, 200, 22, 120, [(71, 'pile')])
hwire(s, 200, 320, 22)
hwire(s, 200, 320, 120)
vwire(s, 260, 22, 120, [(71, 'lampe')])
vwire(s, 320, 22, 120, [(71, 'M')])
s.dot(260, 22)
s.dot(260, 120)
s.text(260, 13, 'nœud', cls='mesure', size=11)
s.text(260, 133, 'nœud', cls='mesure', size=11)
s.text(260, 148, 'en dérivation', cls='mesure')
s.save(out(P09, 'circuits.svg'))

# Feuille 1, exercice 1 : trois circuits
s = Svg(345, 106)
vwire(s, 25, 15, 85, [(50, 'pile')])
hwire(s, 25, 105, 15)
hwire(s, 25, 105, 85)
vwire(s, 65, 15, 85, [(50, 'lampe')])
vwire(s, 105, 15, 85, [(50, 'lampe')])
s.dot(65, 15)
s.dot(65, 85)
s.text(65, 104, 'Circuit A')
vwire(s, 140, 15, 85, [(50, 'pile')])
hwire(s, 140, 220, 15, [(180, 'lampe')])
vwire(s, 220, 15, 85, [(50, 'M')])
hwire(s, 140, 220, 85, [(180, 'K')])
s.text(180, 104, 'Circuit B')
vwire(s, 255, 15, 85, [(50, 'pile')])
hwire(s, 255, 335, 85)
hwire(s, 255, 335, 15, [(303, 'M')])
hwire(s, 275, 335, 52, [(310, 'lampe')])
vwire(s, 275, 15, 52)
vwire(s, 335, 15, 85)
s.dot(275, 15)
s.dot(335, 52)
s.text(295, 104, 'Circuit C')
s.save(out(P09, 'trois-circuits.svg'))

# Feuille 1, exercice 3 : deux lampes en série, pile de 9 V
s = Svg(260, 140)
vwire(s, 40, 30, 120, [(75, 'pile')])
hwire(s, 40, 220, 30, [(130, 'lampe')])
vwire(s, 220, 30, 120, [(75, 'lampe')])
hwire(s, 40, 220, 120, [(130, 'A')])
s.text(58, 98, '9 V', anchor='start', cls='mesure')
s.text(130, 14, 'L₁ : 4 V', cls='mesure')
s.text(232, 79, 'L₂', anchor='start', cls='mesure')
s.text(130, 138, '0,25 A', cls='mesure')
s.save(out(P09, 'serie-lampes.svg'))

# Feuille 2, exercice 2 : deux lampes et un moteur en série, pile de 12 V
s = Svg(300, 140)
vwire(s, 40, 30, 120, [(75, 'pile')])
hwire(s, 40, 230, 30, [(100, 'lampe'), (175, 'lampe')])
vwire(s, 230, 30, 120, [(75, 'M')])
hwire(s, 40, 230, 120, [(135, 'A')])
s.text(58, 98, '12 V', anchor='start', cls='mesure')
s.text(100, 14, 'L₁ : 5 V', cls='mesure')
s.text(175, 14, 'L₂ : 3 V', cls='mesure')
s.text(242, 79, 'moteur', anchor='start', cls='mesure')
s.text(135, 138, '0,15 A', cls='mesure')
s.save(out(P09, 'serie-moteur.svg'))

# Feuille 2, exercice 3 : une lampe et un moteur en dérivation, pile de 6 V
s = Svg(300, 160)
vwire(s, 30, 25, 135, [(80, 'pile')])
hwire(s, 30, 230, 25, [(75, 'A')])
hwire(s, 30, 230, 135)
vwire(s, 140, 25, 135, [(62, 'lampe'), (105, 'A')])
vwire(s, 230, 25, 135, [(62, 'M'), (105, 'A')])
s.dot(140, 25)
s.dot(140, 135)
s.text(48, 84, '6 V', anchor='start', cls='mesure')
s.text(91, 17, '0,75 A', anchor='start', cls='mesure')
s.text(156, 66, 'lampe', anchor='start', cls='mesure')
s.text(156, 109, '0,3 A', anchor='start', cls='mesure')
s.text(246, 66, 'moteur', anchor='start', cls='mesure')
s.text(246, 109, '?', anchor='start', cls='mesure')
s.save(out(P09, 'derivation.svg'))


# ---------------------------------------------------------------- P10 : loi d'Ohm
P10 = 'P10-resistance-loi-ohm'


def fmt(v):
    return f'{v:.3f}'.rstrip('0').rstrip('.').replace('.', ',')


def graph(path, imax, istep, ilabel_every, umax, ustep, ulabel_every, R, w=290, h=210):
    s = Svg(w, h)
    x0, y0 = 44, h - 36
    x1, y1 = w - 16, 22
    sx = (x1 - x0) / imax
    sy = (y0 - y1) / umax
    for k in range(1, round(imax / istep) + 1):
        x = x0 + k * istep * sx
        s.line(x, y0, x, y1, cls='pointille')
        if k % ilabel_every == 0:
            s.text(x, y0 + 15, fmt(k * istep), cls='mesure', size=11)
    for k in range(1, round(umax / ustep) + 1):
        y = y0 - k * ustep * sy
        s.line(x0, y, x1, y, cls='pointille')
        if k % ulabel_every == 0:
            s.text(x0 - 5, y + 4, fmt(k * ustep), anchor='end', cls='mesure', size=11)
    s.text(x0 - 5, y0 + 4, '0', anchor='end', cls='mesure', size=11)
    s.line(x0, y0, x1 + 6, y0)
    s.line(x0, y0, x0, y1 - 6)
    s.add(f'<polygon points="{x1+12},{y0} {x1+4},{y0-4} {x1+4},{y0+4}" style="fill:{INK};stroke:none"/>')
    s.add(f'<polygon points="{x0},{y1-12} {x0-4},{y1-4} {x0+4},{y1-4}" style="fill:{INK};stroke:none"/>')
    u_end = min(umax, R * imax)
    s.line(x0, y0, x0 + (u_end / R) * sx, y0 - u_end * sy, cls='acc')
    s.text(x1 + 12, y0 + 28, 'intensité I (A)', anchor='end', cls='mesure')
    s.text(x0 + 6, y1 - 6, 'tension U (V)', anchor='start', cls='mesure')
    s.save(path)


# Cours : R = 50 ohms
graph(out(P10, 'caracteristique.svg'), 0.12, 0.02, 2, 6, 1, 2, 50, w=280, h=180)
# Feuille 2, exercice 2 : R = 40 ohms
graph(out(P10, 'lecture.svg'), 0.25, 0.05, 1, 10, 1, 2, 40, w=290, h=200)

# Feuille 1, exercice 2 : pile, lampe, résistance et ampèremètre en série
s = Svg(250, 125)
vwire(s, 30, 30, 110, [(70, 'pile')])
hwire(s, 30, 210, 30, [(85, 'lampe'), (160, 'R')])
vwire(s, 210, 30, 110, [(70, 'A')])
hwire(s, 30, 210, 110)
s.text(85, 14, 'lampe', cls='mesure')
s.text(160, 14, 'R', cls='mesure')
s.save(out(P10, 'circuit-resistance.svg'))

# Feuille 2, exercice 4 : une DEL protégée par une résistance, pile de 9 V
s = Svg(250, 125)
vwire(s, 30, 40, 110, [(75, 'pile')])
hwire(s, 30, 120, 40, [(80, 'R')])
hwire_del(s, 120, 210, 40, 165)
vwire(s, 210, 40, 110)
hwire(s, 30, 210, 110)
s.text(48, 79, '9 V', anchor='start', cls='mesure')
s.text(80, 66, 'R', cls='mesure')
s.text(165, 66, 'DEL', cls='mesure')
s.save(out(P10, 'del.svg'))
print('ok')
