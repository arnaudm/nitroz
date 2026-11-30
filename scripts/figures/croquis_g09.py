# Figures de G09 (méthode du croquis) : familles de figurés, croquis de la France, schéma de La Réunion
import sys, os, math
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = sys.argv[1]
src = open(os.path.join(REPO, 'scripts/figures/carte_france.py')).read().split('# Positions des étiquettes')[0]
sys.argv = ['x', OUT]
exec(src)  # FRANCE, CORSE, P, pts, path, txt, mers, MX, MY, LON0, LAT0, C, K

ORANGE = '#f0a050'
VERT = '#cfe3b4'
ROUGE = '#c8322f'
BLEU = '#3b82c4'
GRIS = '#5b6475'

def T(x, y, s, size=11, anchor='start', color=None, weight=700, italic=False):
    st = [f'font-size:{size}px', f'font-weight:{weight}']
    if color: st.append(f'fill:{color}')
    if italic: st.append('font-style:italic')
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'

def rect(x, y, w, h, fill, stroke='none', sw=0, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" style="fill:{fill};stroke:{stroke};stroke-width:{sw}{extra}"/>'

def circ(x, y, r, fill, stroke='#fff', sw=1):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" style="fill:{fill};stroke:{stroke};stroke-width:{sw}"/>'

def line(x1, y1, x2, y2, color, w, dash=None):
    d = f';stroke-dasharray:{dash}' if dash else ''
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke:{color};stroke-width:{w};stroke-linecap:butt{d}"/>'

def arrow(x1, y1, x2, y2, color=ROUGE, w=3, head=8):
    dx, dy = x2 - x1, y2 - y1
    n = math.hypot(dx, dy); ux, uy = dx / n, dy / n
    bx, by = x2 - ux * head, y2 - uy * head
    hw = head * 0.6
    return (line(x1, y1, bx, by, color, w) +
            f'<polygon points="{x2:.1f},{y2:.1f} {bx - uy*hw:.1f},{by + ux*hw:.1f} {bx + uy*hw:.1f},{by - ux*hw:.1f}" style="fill:{color};stroke:none"/>')

HACH = ('<defs><pattern id="hach" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        '<line x1="0" y1="0" x2="0" y2="6" style="stroke:#8a4b0f;stroke-width:1.6"/></pattern></defs>')

def svg(name, w, h, body):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}">\n' + '\n'.join(body) + '\n</svg>\n'
    open(os.path.join(OUT, name + '.svg'), 'w').write(s)

# 1. Les quatre familles de figurés (cours)
b = [HACH]
cols = [('Ponctuel', 'un lieu précis :', 'ville, port'),
        ('Linéaire', 'un axe, une limite :', 'LGV, frontière'),
        ('Flèche', 'un mouvement :', 'touristes, marchandises'),
        ('Surfacique', 'un espace, une zone :', 'région, espace agricole')]
for i, (titre, l1, l2) in enumerate(cols):
    x0 = i * 110
    b.append(rect(x0 + 2, 2, 104, 96, '#fbfaf6', '#d9d6cc', 1))
    b.append(T(x0 + 55, 18, titre, 12, 'middle'))
    cy = 44
    if i == 0:
        b += [circ(x0 + 30, cy, 10, ROUGE), circ(x0 + 55, cy, 5, ROUGE), rect(x0 + 72, cy - 6, 12, 12, BLEU)]
    elif i == 1:
        b += [line(x0 + 15, cy - 6, x0 + 95, cy - 6, ROUGE, 4), line(x0 + 15, cy + 7, x0 + 95, cy + 7, GRIS, 2, '6 4')]
    elif i == 2:
        b.append(arrow(x0 + 18, cy + 8, x0 + 92, cy - 6, ROUGE, 4, 12))
    else:
        b += [rect(x0 + 14, cy - 11, 24, 22, ORANGE), rect(x0 + 43, cy - 11, 24, 22, VERT), rect(x0 + 72, cy - 11, 24, 22, 'url(#hach)', '#8a4b0f', 0.8)]
    b.append(T(x0 + 55, 76, l1, 9.5, 'middle', weight=400))
    b.append(T(x0 + 55, 89, l2, 9.5, 'middle', weight=400, italic=True))
svg('figures', 440, 100, b)

# 2. Figurés numérotés (feuille 1, exercice 2)
b = []
for i in range(6):
    x0 = i * 72
    cy = 22
    if i == 0:
        b.append(circ(x0 + 32, cy, 11, ROUGE))
    elif i == 1:
        b.append(circ(x0 + 32, cy, 5, ROUGE))
    elif i == 2:
        b.append(line(x0 + 8, cy, x0 + 56, cy, ROUGE, 6))
    elif i == 3:
        b.append(line(x0 + 8, cy, x0 + 56, cy, GRIS, 1.5))
    elif i == 4:
        b.append(rect(x0 + 18, cy - 12, 28, 24, ORANGE))
    else:
        b.append(rect(x0 + 18, cy - 12, 28, 24, VERT))
    b.append(T(x0 + 32, 56, str(i + 1), 14, 'middle'))
svg('figures-numeros', 432, 62, b)

# 3. Croquis de la France
def ell(lat, lon, rlat, rlon):
    return [(lat + rlat * math.sin(a), lon + rlon * math.cos(a)) for a in [k * math.pi / 8 for k in range(16)]]
DYN = [ell(48.85, 2.4, 0.55, 0.95), ell(45.55, 5.2, 0.7, 0.9), ell(43.6, 1.45, 0.4, 0.55),
       [(43.75, 3.3), (43.85, 4.5), (43.75, 5.6), (43.95, 7.2), (43.7, 7.6), (43.5, 6.9), (43.3, 6.1), (43.45, 5.0), (43.6, 4.2), (43.6, 3.6)],
       [(47.55, -2.4), (47.45, -1.2), (46.3, -0.9), (45.1, -0.2), (44.6, -0.4), (44.6, -1.2), (45.4, -1.15), (46.2, -1.3), (46.9, -2.1)]]
FAIBLE = [(49.95, 4.3), (49.65, 5.4), (48.6, 4.9), (47.0, 3.9), (45.7, 3.9), (44.4, 3.4), (43.95, 1.9), (43.95, 0.2), (44.3, -0.6),
          (45.2, 0.4), (46.3, 1.3), (47.5, 2.6), (48.6, 3.7)]
METRO = [('Paris', 48.857, 2.352), ('Lyon', 45.764, 4.836), ('Marseille', 43.296, 5.370), ('Lille', 50.630, 3.060),
         ('Toulouse', 43.605, 1.444), ('Bordeaux', 44.838, -0.579), ('Nantes', 47.218, -1.554), ('Strasbourg', 48.573, 7.752)]
LGV = [('Paris', 'Lille'), ('Paris', 'Lyon'), ('Lyon', 'Marseille'), ('Paris', 'Bordeaux'), ('Paris', 'Strasbourg'), ('Paris', 'Nantes')]
PORTS = [(49.49, 0.11), (43.40, 4.90), (51.03, 2.37), (47.28, -2.20)]
FRONT = [((49.15, 6.15), (49.75, 6.15)), ((46.0, 6.35), (46.35, 7.05))]
LBL = {'Paris': (-12, -12, 'end'), 'Lyon': (10, 5, 'start'), 'Marseille': (0, 22, 'middle'), 'Lille': (10, -4, 'start'),
       'Toulouse': (-10, 5, 'end'), 'Bordeaux': (10, 14, 'start'), 'Nantes': (-4, 22, 'middle'), 'Strasbourg': (-8, -10, 'end')}

def croquis(labels):
    out = [f'<polygon points="{pts(FRANCE)}" style="fill:#f4f1e8;stroke:{GRIS};stroke-width:1.3"/>',
           f'<polygon points="{pts(CORSE)}" style="fill:#f4f1e8;stroke:{GRIS};stroke-width:1.3"/>',
           f'<polygon points="{pts(FAIBLE)}" style="fill:{VERT};stroke:none"/>']
    for d in DYN:
        out.append(f'<polygon points="{pts(d)}" style="fill:{ORANGE};fill-opacity:0.85;stroke:none"/>')
    c = {n: P(a, o) for n, a, o in METRO}
    for a, z in LGV:
        out.append(line(*c[a], *c[z], ROUGE, 3.2))
    for la, lo in PORTS:
        x, y = P(la, lo)
        out.append(rect(x - 6, y - 6, 12, 12, BLEU, '#fff', 1))
    for (a, z) in FRONT:
        out.append(arrow(*P(*a), *P(*z), '#7c3aed', 3.5, 11))
    for n, a, o in METRO:
        x, y = c[n]
        out.append(circ(x, y, 11 if n == 'Paris' else 6.5, ROUGE))
    for n, (dx, dy, an) in LBL.items():
        s = labels.get(n)
        if s:
            x, y = c[n]
            out.append(T(x + dx, y + dy, s, 22 if len(s) <= 2 else 15, an))
    out += mers()
    return out

W = MX * 2 + (9.7 - LON0) * C * K
H = MY + (LAT0 - 41.2) * K
svg('croquis-france', W, H, croquis({n: n for n in ['Paris', 'Lyon', 'Marseille', 'Lille', 'Toulouse', 'Bordeaux']}))
svg('croquis-france-vide', W, H, croquis({'Lille': '1', 'Lyon': '2', 'Bordeaux': '3'}))

# légende du croquis (à part, pour la placer à côté)
def legende(txts):
    b = [T(4, 14, 'L\'organisation du territoire français', 12)]
    y = 32
    items = [('I. Des espaces inégalement dynamiques', None),
             (txts[0], 'orange'), (txts[1], 'vert'),
             ('II. Des métropoles reliées', None),
             (txts[2], 'paris'), (txts[3], 'metro'), (txts[4], 'lgv'),
             ('III. Un territoire ouvert', None),
             (txts[5], 'port'), (txts[6], 'fleche')]
    for s, k in items:
        if k is None:
            y += 4
            b.append(T(4, y, s, 10.5, color='var(--accent)'))
            y += 15
            continue
        x = 14
        if k == 'orange': b.append(rect(x, y - 9, 20, 11, ORANGE))
        if k == 'vert': b.append(rect(x, y - 9, 20, 11, VERT))
        if k == 'paris': b.append(circ(x + 10, y - 3.5, 7, ROUGE))
        if k == 'metro': b.append(circ(x + 10, y - 3.5, 4.5, ROUGE))
        if k == 'lgv': b.append(line(x, y - 3.5, x + 20, y - 3.5, ROUGE, 3))
        if k == 'port': b.append(rect(x + 5, y - 8.5, 10, 10, BLEU))
        if k == 'fleche': b.append(arrow(x, y - 3.5, x + 21, y - 3.5, '#7c3aed', 3, 8))
        b.append(T(x + 28, y, s, 10.5, weight=400))
        y += 16
    return b, y
L = ['espace dynamique', 'espace de faible densité', 'Paris, la capitale', 'métropole régionale',
     'ligne à grande vitesse (LGV)', 'grand port maritime', 'travailleurs frontaliers']
b, h = legende(L)
svg('croquis-legende', 230, h - 6, b)
Lv = list(L)
Lv[1] = 'a. ……………………'
Lv[6] = 'b. ……………………'
b, h = legende(Lv)
svg('croquis-legende-vide', 230, h - 6, b)

# 4. Schéma de La Réunion (feuille 2, exercice 3)
b = [rect(0, 0, 340, 220, '#eef5fb')]
cx, cy = 140, 112
b.append(f'<ellipse cx="{cx}" cy="{cy}" rx="118" ry="88" style="fill:{ORANGE};fill-opacity:0.85;stroke:{GRIS};stroke-width:1.3"/>')
b.append(f'<ellipse cx="{cx - 4}" cy="{cy - 2}" rx="80" ry="56" style="fill:{VERT};stroke:none"/>')
b.append(circ(cx - 10, 34, 9, ROUGE))                       # Saint-Denis
b.append(circ(cx - 60, 176, 5.5, ROUGE))                    # Saint-Pierre
b.append(rect(cx - 98, 50, 13, 13, BLEU, '#fff', 1))        # Le Port
b.append(f'<polygon points="{cx+62},{cy+40} {cx+74},{cy+18} {cx+86},{cy+40}" style="fill:#8a4b0f;stroke:#fff;stroke-width:1"/>')  # Fournaise
b.append(arrow(cx + 66, 44, 252, 8, '#7c3aed', 3.5, 11))
b.append(T(262, 18, 'vers l\'Hexagone', 9.5, 'start', GRIS, 400, True))
b.append(T(262, 30, '(9 000 km)', 9.5, 'start', GRIS, 400, True))
b.append(T(16, 210, 'océan Indien', 10, 'start', BLEU, 400, True))
num = {1: (cx - 10, 32, 'b'), 2: (cx + 100, 150, 'n'), 3: (cx - 8, cy + 4, 'n'), 4: (cx - 92, 74, 'b'),
       5: (cx + 74, cy + 58, 'n'), 6: (cx + 112, 62, 'n')}
pos = {1: (cx + 4, 30), 2: (cx + 30, 192), 3: (cx - 14, cy + 6), 4: (cx - 112, 60), 5: (cx + 92, cy + 36), 6: (cx + 72, 22)}
for n, (x, y) in pos.items():
    b.append(T(x, y, str(n), 18, 'middle'))
svg('schema-reunion-vide', 340, 220, b)
