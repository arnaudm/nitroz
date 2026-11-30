import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from circ import Svg, hwire, vwire
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))

OUT = os.path.join(ROOT, 'chapitres/3eme-2026-2027/physique-chimie/P14-loi-ohm/figures')
os.makedirs(OUT, exist_ok=True)


def fmt(v):
    s = f'{v:.3f}'.rstrip('0').rstrip('.')
    return s.replace('.', ',')


def graph(path, imax, istep, ilabel_every, umax, ustep, ulabel_every, R, w=290, h=210, points=None):
    s = Svg(w, h)
    x0, y0 = 44, h - 36
    x1, y1 = w - 16, 22
    sx = (x1 - x0) / imax
    sy = (y0 - y1) / umax
    n = round(imax / istep)
    for k in range(1, n + 1):
        x = x0 + k * istep * sx
        s.line(x, y0, x, y1, cls='pointille')
        if k % ilabel_every == 0:
            s.text(x, y0 + 15, fmt(k * istep), cls='mesure', size=11)
    m = round(umax / ustep)
    for k in range(1, m + 1):
        y = y0 - k * ustep * sy
        s.line(x0, y, x1, y, cls='pointille')
        if k % ulabel_every == 0:
            s.text(x0 - 5, y + 4, fmt(k * ustep), anchor='end', cls='mesure', size=11)
    s.text(x0 - 5, y0 + 4, '0', anchor='end', cls='mesure', size=11)
    s.line(x0, y0, x1 + 6, y0)
    s.line(x0, y0, x0, y1 - 6)
    s.add(f'<polygon points="{x1+12},{y0} {x1+4},{y0-4} {x1+4},{y0+4}" style="fill:#1d2433;stroke:none"/>')
    s.add(f'<polygon points="{x0},{y1-12} {x0-4},{y1-4} {x0+4},{y1-4}" style="fill:#1d2433;stroke:none"/>')
    umaxline = min(umax, R * imax)
    s.line(x0, y0, x0 + (umaxline / R) * sx, y0 - umaxline * sy, cls='acc')
    for (i, u) in points or []:
        s.add(f'<circle cx="{x0 + i*sx:g}" cy="{y0 - u*sy:g}" r="3"/>')
    s.text(x1 + 12, y0 + 28, 'intensité I (A)', anchor='end', cls='mesure')
    s.text(x0 + 6, y1 - 6, 'tension U (V)', anchor='start', cls='mesure')
    s.save(path)


# Cours : R = 100 ohms
graph(f'{OUT}/caracteristique.svg', 0.06, 0.01, 2, 6, 1, 2, 100, w=280, h=180)
# Feuille 2 : R = 200 ohms
graph(f'{OUT}/lecture.svg', 0.05, 0.01, 1, 10, 1, 2, 200, w=290, h=200)

# Montage (cours) : générateur, résistance, ampèremètre, voltmètre aux bornes de R
s = Svg(220, 120)
vwire(s, 20, 45, 110, [(78, 'pile')])
hwire(s, 20, 200, 45, [(70, 'A'), (145, 'R')])
vwire(s, 200, 45, 110)
hwire(s, 20, 200, 110)
s.dot(115, 45)
s.dot(175, 45)
vwire(s, 115, 12, 45)
vwire(s, 175, 12, 45)
hwire(s, 115, 175, 12, [(145, 'V')])
s.text(145, 70, 'R', size=12)
s.save(f'{OUT}/montage.svg')
print('ok')
