# Figures de P01 à P10 (physique-chimie) du parcours de 2nde.
# Usage : python3 scripts/figures/physique/2nde_p01_p10.py [dossier physique-chimie]
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from circ import Svg, INK
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))

BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'chapitres/2nde-2026-2027/physique-chimie')
YELLOW, RED, BLUE = '#e2b400', '#d63a2f', '#2459c9'


def out(chapter, name):
    d = os.path.join(BASE, chapter, 'figures')
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, name)


def fmt(v):
    return f'{v:.3f}'.rstrip('0').rstrip('.').replace('.', ',').replace('-', '−')


def arrowhead_x(s, x, y):
    s.add(f'<polygon points="{x+6},{y} {x-2},{y-4} {x-2},{y+4}" style="fill:{INK};stroke:none"/>')


def arrowhead_y(s, x, y):
    s.add(f'<polygon points="{x},{y-6} {x-4},{y+2} {x+4},{y+2}" style="fill:{INK};stroke:none"/>')


def axes(s, x0, y0, x1, y1, xmax, xstep, xlabel_every, ymax, ystep, ylabel_every, xname, yname, ymin=0):
    """Axes gradués avec quadrillage ; renvoie les fonctions de passage aux coordonnées SVG."""
    sx = (x1 - x0) / xmax
    sy = (y0 - y1) / (ymax - ymin)
    X = lambda v: x0 + v * sx
    Y = lambda v: y0 - (v - ymin) * sy
    for k in range(1, round(xmax / xstep) + 1):
        x = X(k * xstep)
        s.line(x, y0, x, y1, cls='pointille')
        if k % xlabel_every == 0:
            s.text(x, y0 + 15, fmt(k * xstep), cls='mesure', size=11)
    n = round((ymax - ymin) / ystep)
    for k in range(0, n + 1):
        v = ymin + k * ystep
        y = Y(v)
        if k > 0:
            s.line(x0, y, x1, y, cls='pointille')
        if k % ylabel_every == 0:
            s.text(x0 - 5, y + 4, fmt(v), anchor='end', cls='mesure', size=11)
    s.line(x0, y0, x1 + 6, y0)
    s.line(x0, y0, x0, y1 - 6)
    arrowhead_x(s, x1 + 6, y0)
    arrowhead_y(s, x0, y1 - 6)
    s.text(x1 + 12, y0 + 30, xname, anchor='end', cls='mesure')
    s.text(x0 + 6, y1 - 8, yname, anchor='start', cls='mesure')
    return X, Y


# ---------------------------------------------------------------- P01 : chromatographie
P01 = 'P01-corps-purs-melanges'
s = Svg(230, 210)
s.add(f'<rect x="20" y="20" width="190" height="170" rx="3" style="fill:#ffffff;stroke:{INK};stroke-width:1.6"/>')
s.line(20, 165, 210, 165, cls='pointille')
s.line(20, 45, 210, 45, cls='pointille')
s.text(214, 49, 'front', anchor='start', cls='mesure', size=11)
s.text(214, 169, 'dépôts', anchor='start', cls='mesure', size=11)
# hauteurs inventées pour l'exercice (fraction du trajet du solvant)
spots = {'E102': [(0.70, YELLOW)], 'E124': [(0.45, RED)], 'E131': [(0.25, BLUE)], 'S': [(0.70, YELLOW), (0.25, BLUE)]}
for i, (name, taches) in enumerate(spots.items()):
    x = 45 + i * 47
    s.dot(x, 165, r=2)
    s.text(x, 205, name, cls='mesure', size=11)
    for h, color in taches:
        y = 165 - h * 120
        s.add(f'<ellipse cx="{x}" cy="{y:.1f}" rx="8" ry="5" style="fill:{color};stroke:none"/>')
s.save(out(P01, 'ccm.svg'))

# ---------------------------------------------------------------- P03 : courbe d'étalonnage (valeurs simplifiées)
P03 = 'P03-dilution-etalonnage'
s = Svg(300, 220)
X, Y = axes(s, 52, 180, 280, 26, 250, 25, 2, 1.10, 0.01, 2,
            'concentration Cm (g/L)', 'masse volumique ρ (g/mL)', ymin=1.0)
s.line(X(0), Y(1.0), X(250), Y(1.0 + 0.0004 * 250), cls='acc')
for c in (50, 100, 150, 200):
    s.dot(X(c), Y(1.0 + 0.0004 * c), r=2.5)
s.save(out(P03, 'etalonnage.svg'))

# ---------------------------------------------------------------- P06 : schémas de Lewis
P06 = 'P06-ions-lewis'
import math
BOND = 2.0


def atom(s, x, y, name):
    s.text(x, y + 6, name, size=18)


def bond(s, x1, y1, x2, y2, n=1, gap=5, trim=12):
    """n traits entre deux atomes (doublets liants)."""
    a = math.atan2(y2 - y1, x2 - x1)
    ux, uy = math.cos(a), math.sin(a)
    px, py = -uy, ux
    ax, ay = x1 + ux * trim, y1 + uy * trim
    bx, by = x2 - ux * trim, y2 - uy * trim
    for k in range(n):
        off = (k - (n - 1) / 2) * gap
        s.line(ax + px * off, ay + py * off, bx + px * off, by + py * off, style=f'stroke:{INK};stroke-width:{BOND}')


def pair(s, x, y, angle, dist=15, half=6):
    """Un doublet non liant : un petit trait, à côté de l'atome, dans la direction angle (degrés)."""
    a = math.radians(angle)
    cx, cy = x + math.cos(a) * dist, y + math.sin(a) * dist
    px, py = -math.sin(a) * half, math.cos(a) * half
    s.line(cx - px, cy - py, cx + px, cy + py, style=f'stroke:{INK};stroke-width:{BOND}')


# Cours : chlorure d'hydrogène, avec ses doublets nommés
s = Svg(260, 100)
atom(s, 40, 48, 'H')
atom(s, 120, 48, 'Cl')
bond(s, 40, 48, 120, 48, trim=13)
for a in (-90, 90, 0):
    pair(s, 120, 48, a, dist=19)
s.text(76, 92, 'doublet liant', cls='mesure', size=11)
s.line(76, 80, 76, 53, cls='fin')
s.text(170, 18, 'doublet non liant', anchor='start', cls='mesure', size=11)
s.line(168, 22, 144, 47, cls='fin')
s.save(out(P06, 'lewis-hcl.svg'))

# Feuille 1 : l'eau
s = Svg(160, 90)
atom(s, 40, 45, 'H')
atom(s, 80, 45, 'O')
atom(s, 120, 45, 'H')
bond(s, 40, 45, 80, 45, trim=11)
bond(s, 80, 45, 120, 45, trim=11)
pair(s, 80, 45, -90, dist=16)
pair(s, 80, 45, 90, dist=16)
s.save(out(P06, 'lewis-eau.svg'))

# Feuille 2 : l'ammoniac et le dioxyde de carbone
s = Svg(330, 110)
atom(s, 30, 45, 'H')
atom(s, 75, 45, 'N')
atom(s, 120, 45, 'H')
atom(s, 75, 90, 'H')
bond(s, 30, 45, 75, 45, trim=11)
bond(s, 75, 45, 120, 45, trim=11)
bond(s, 75, 45, 75, 90, trim=13)
pair(s, 75, 45, -90, dist=16)
s.text(75, 108, 'ammoniac', cls='mesure', size=11)
atom(s, 190, 50, 'O')
atom(s, 245, 50, 'C')
atom(s, 300, 50, 'O')
bond(s, 190, 50, 245, 50, n=2, trim=11)
bond(s, 245, 50, 300, 50, n=2, trim=11)
for a in (-120, 120):
    pair(s, 190, 50, a, dist=17)
for a in (-60, 60):
    pair(s, 300, 50, a, dist=17)
s.text(245, 108, 'dioxyde de carbone', cls='mesure', size=11)
s.save(out(P06, 'lewis-nh3-co2.svg'))

# ---------------------------------------------------------------- P08 : chauffage de la glace (courbe schématique)
P08 = 'P08-transformations-physiques'
s = Svg(300, 220)
X, Y = axes(s, 52, 170, 280, 26, 14, 1, 2, 40, 5, 2, 'temps (min)', 'température (°C)', ymin=-20)
pts = [(0, -20), (2, 0), (8, 0), (14, 40)]
s.add('<polyline points="' + ' '.join(f'{X(t):.1f},{Y(v):.1f}' for t, v in pts) + '" class="acc" style="fill:none"/>')
s.save(out(P08, 'chauffage-glace.svg'))
print('ok')
