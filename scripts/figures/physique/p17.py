import os
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from circ import Svg
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))

OUT = os.path.join(ROOT, 'chapitres/3eme-2026-2027/physique-chimie/P17-signaux-lumineux/figures')
os.makedirs(OUT, exist_ok=True)


def arrowhead(s, x, y, a, color='#c2410c'):
    L, W = 9, 4.5
    bx, by = x - L * math.cos(a), y - L * math.sin(a)
    px, py = -math.sin(a) * W, math.cos(a) * W
    s.add(f'<polygon points="{x:.1f},{y:.1f} {bx+px:.1f},{by+py:.1f} {bx-px:.1f},{by-py:.1f}" style="fill:{color};stroke:none"/>')


def scene(numbers):
    s = Svg(400, 190)
    sx, sy = 30, 95
    cx, cy, r = 170, 95, 28
    X = 330
    d = cx - sx
    a = math.asin(r / d)
    L = math.sqrt(d * d - r * r)
    tx, ty1, ty2 = sx + L * math.cos(a), sy - L * math.sin(a), sy + L * math.sin(a)
    y1 = sy - math.tan(a) * (X - sx)
    y2 = sy + math.tan(a) * (X - sx)
    # cône d'ombre, derrière l'objet
    s.add(f'<polygon points="{tx:.1f},{ty1:.1f} {X},{y1:.1f} {X},{y2:.1f} {tx:.1f},{ty2:.1f}" style="fill:#e5e7eb;stroke:none"/>')
    # rayons qui frôlent l'objet
    for yy, ty in ((y1, ty1), (y2, ty2)):
        s.line(sx, sy, X, yy, cls='acc')
        ang = math.atan2(yy - sy, X - sx)
        arrowhead(s, sx + 0.3 * (X - sx), sy + 0.3 * (yy - sy), ang)
        arrowhead(s, sx + 0.85 * (X - sx), sy + 0.85 * (yy - sy), ang)
    # objet : partie éclairée et ombre propre
    s.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" style="fill:#fef3c7;stroke:#1d2433;stroke-width:1.6"/>')
    s.add(f'<path d="M {tx:.1f} {ty1:.1f} A {r} {r} 0 1 1 {tx:.1f} {ty2:.1f} Z" style="fill:#4b5563;stroke:#1d2433;stroke-width:1.6"/>')
    # écran et ombre portée
    s.line(X, 8, X, 182, style='stroke-width:3')
    s.line(X, y1, X, y2, style='stroke:#111827;stroke-width:9;stroke-linecap:butt')
    # source
    s.add(f'<circle cx="{sx}" cy="{sy}" r="9" style="fill:#facc15;stroke:#b45309;stroke-width:1.2"/>')
    if numbers:
        s.text(30, 124, 'lampe', cls='mesure', size=11)
        s.text(208, 146, '①', size=16)
        s.text(352, 101, '②', size=16)
        s.text(255, 30, '③', size=16)
        s.line(203, 137, 189, 115, cls='fin')
    else:
        s.text(30, 124, 'source', cls='mesure', size=11)
        s.text(170, 148, 'objet opaque', cls='mesure', size=11)
        s.text(214, 104, 'ombre propre', cls='mesure', anchor='start', size=11)
        s.line(212, 100, 192, 97, cls='fin')
        s.text(340, 90, 'ombre', cls='mesure', anchor='start', size=11)
        s.text(340, 103, 'portée', cls='mesure', anchor='start', size=11)
        s.text(340, 178, 'écran', cls='mesure', anchor='start', size=11)
        s.text(250, 26, 'rayon lumineux', cls='mesure', size=11)
    return s


scene(False).save(f'{OUT}/ombre.svg')
scene(True).save(f'{OUT}/ombre-reperes.svg')
print('ok')
