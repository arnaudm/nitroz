# Planisphère des grands flux de migrants (G03 de 4ème), sur le fond de planisphere_outre_mer.py
# Usage : python3 scripts/figures/migrations_monde.py <dossier figures>
# Données : ONU (UN DESA), International Migrant Stock 2024 (migrants nés dans un pays et vivant dans un autre, mi-2024).
import sys, os, math
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = sys.argv[1]
src = open(os.path.join(REPO, 'scripts/figures/planisphere_outre_mer.py')).read().split("FR = 'var(--accent)'")[0]
sys.argv = ['x', OUT]
exec(src)  # NA, GROENLAND, ARCTIQUE_CA, SA, EURASIE, AFRIQUE, MADA, AUSTRALIE, ILES, P, pts, LATMAX, LATMIN

INK = '#1d2433'
FLUX = '#c8322f'
ACC = 'var(--accent)'
# la carte est recadrée : longitudes -125 à 150, latitudes 62 à -35
X0, Y0 = P(62, -125)
X1, Y1 = P(-35, 150)
MW, MH = X1 - X0, Y1 - Y0
LEG = 58

# (numéro, départ, arrivée, millions de migrants, départ (lat, lon), contrôle, arrivée, place du numéro)
FLUX_LIST = [
    (1, 'Mexique', 'États-Unis', '11,3', (21, -101), (30, -110), (38, -98), (16, -104)),
    (2, 'Afghanistan', 'Iran', '3,8', (34, 67), (39, 61), (33, 54), (29, 68)),
    (3, 'Syrie', 'Turquie', '3,6', (34, 38), (39, 41), (39, 33), (31, 37)),
    (4, 'Inde', 'Émirats arabes unis', '3,2', (21, 78), (14, 66), (24, 55), (16, 80)),
    (5, 'Venezuela', 'Colombie', '2,9', (8, -63), (11, -70), (4, -74), (4, -61)),
    (6, 'Burkina Faso', 'Côte d\'Ivoire', '1,8', (13, -1), (11, -7), (7, -5.5), (15, 4)),
    (7, 'Algérie', 'France', '1,4', (29, 3), (38, -3), (46, 2), (27, -3)),
    (8, 'Ukraine', 'Allemagne', '1,4', (49, 33), (55, 21), (51, 11), (45, 34)),
]
# les trois premiers pays d'accueil : (nom, lat, lon, millions)
ACCUEIL = [('États-Unis', 40, -98, 52.4), ('Allemagne', 51, 10, 16.8), ('Arabie saoudite', 24, 45, 13.7)]

def t(x, y, s, size=7, anchor='start', color=INK, weight=700, italic=False):
    st = [f'font-size:{size}px', f'font-weight:{weight}', f'fill:{color}']
    if italic:
        st.append('font-style:italic')
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'

def width(v):
    return 1.2 + float(v.replace(',', '.')) * 0.35

def arrow(p0, c, p1, w):
    (x0, y0), (cx, cy), (x1, y1) = P(*p0), P(*c), P(*p1)
    dx, dy = x1 - cx, y1 - cy
    n = math.hypot(dx, dy); ux, uy = dx / n, dy / n
    L, Wd = 3.5 + w, 2.2 + w * 0.6
    bx, by = x1 - ux * L, y1 - uy * L
    head = f'{x1:.1f},{y1:.1f} {bx - uy * Wd:.1f},{by + ux * Wd:.1f} {bx + uy * Wd:.1f},{by - ux * Wd:.1f}'
    return (f'<path d="M{x0:.1f},{y0:.1f} Q{cx:.1f},{cy:.1f} {bx:.1f},{by:.1f}" style="fill:none;stroke:{FLUX};stroke-width:{w:.1f};stroke-linecap:round"/>'
            f'<polygon points="{head}" style="fill:{FLUX};stroke:none"/>')

def num(x, y, n):
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.6" style="fill:#fff;stroke:{INK};stroke-width:0.6"/>'
            + t(x, y + 2.3, str(n), 6, 'middle'))

def build(muette):
    leg = 18 if muette else LEG
    b = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{X0} {Y0} {MW} {MH + leg}">',
         f'<rect x="{X0}" y="{Y0}" width="{MW}" height="{MH}" style="fill:#eef5fb;stroke:none"/>']
    for l in [NA, GROENLAND, ARCTIQUE_CA, SA, EURASIE, AFRIQUE, MADA, AUSTRALIE] + ILES:
        b.append(f'<polygon points="{pts(l)}" style="fill:#f4f1e8;stroke:#9aa1ad;stroke-width:0.5"/>')
    for n, la, lo, v in ACCUEIL:
        x, y = P(la, lo)
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{1.3 * math.sqrt(v):.1f}" style="fill:{ACC};fill-opacity:0.35;stroke:{ACC};stroke-width:0.6"/>')
    for n, a, d, v, p0, c, p1, lab in FLUX_LIST:
        b.append(arrow(p0, c, p1, width(v)))
    for n, a, d, v, p0, c, p1, lab in FLUX_LIST:
        b.append(num(*P(*lab), n))
    b.append(t(*P(30, -45), 'océan Atlantique', 5.5, 'middle', '#3b82c4', 400, True))
    b.append(t(*P(-25, 78), 'océan Indien', 5.5, 'middle', '#3b82c4', 400, True))
    b.append(t(*P(5, -100), 'océan Pacifique', 5.5, 'middle', '#3b82c4', 400, True))
    # légende
    ly = Y1
    b.append(f'<rect x="{X0}" y="{ly}" width="{MW}" height="{leg}" style="fill:#fff;stroke:none"/>')
    b.append(f'<line x1="{X0 + 4}" y1="{ly + 9}" x2="{X0 + 14}" y2="{ly + 9}" style="stroke:{FLUX};stroke-width:2.4"/>')
    b.append(f'<polygon points="{X0 + 19},{ly + 9} {X0 + 13},{ly + 5.5} {X0 + 13},{ly + 12.5}" style="fill:{FLUX};stroke:none"/>')
    b.append(t(X0 + 23, ly + 11, 'un grand flux de migrants', 6.5, weight=400))
    b.append(f'<circle cx="{X0 + 120}" cy="{ly + 8.5}" r="4" style="fill:{ACC};fill-opacity:0.35;stroke:{ACC};stroke-width:0.6"/>')
    b.append(t(X0 + 127, ly + 11, 'un des 3 premiers pays d\'accueil', 6.5, weight=400))
    if not muette:
        for i, (n, a, d, v, *_rest) in enumerate(FLUX_LIST):
            col, row = divmod(i, 4)
            x, y = X0 + 4 + col * 137, ly + 22 + row * 10
            b.append(num(x + 3, y - 2.2, n))
            b.append(t(x + 9, y, f'{a} → {d} : {v} millions', 6.3, weight=400))
    b.append('</svg>')
    return '\n'.join(b) + '\n'

open(os.path.join(OUT, 'migrations-monde.svg'), 'w').write(build(False))
open(os.path.join(OUT, 'migrations-monde-vide.svg'), 'w').write(build(True))
