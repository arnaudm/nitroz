# Planisphère « La France et l'UE dans le monde » (G07), sur le fond de planisphere_outre_mer.py
import sys, os, math
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = sys.argv[1]
src = open(os.path.join(REPO, 'scripts/figures/planisphere_outre_mer.py')).read().split("FR = 'var(--accent)'")[0]
sys.argv = ['x', OUT]
exec(src)  # NA, SA, EURASIE, AFRIQUE, ILES, P, pts, LATMAX, LATMIN

UE = [(36.1,-5.4),(36.4,-6.2),(37.0,-7.0),(37.0,-9.0),(38.7,-9.5),(41.2,-8.7),(42.9,-9.3),(43.7,-8.0),(43.4,-3.0),(43.4,-1.8),(44.6,-1.25),(46.2,-1.2),(47.3,-2.2),(47.8,-4.4),(48.4,-4.8),(48.7,-3.0),(48.6,-1.6),(49.7,-1.9),(49.4,0.1),(49.9,1.1),(50.9,1.6),(51.4,3.5),(52.0,4.1),(53.0,4.8),(53.4,6.8),(53.6,8.1),(54.5,8.9),(55.5,8.3),(57.1,8.6),(57.7,10.5),(56.2,10.2),(55.6,9.8),(54.8,9.5),
 (54.3,10.9),(54.1,12.1),(54.6,13.6),(54.2,15.0),(54.6,17.0),(54.4,19.6),(54.3,22.8),(55.3,21.3),(55.7,21.1),(56.4,21.0),(57.6,21.6),(57.0,24.3),(58.4,24.0),(59.4,23.5),(59.5,28.0),(58.0,27.5),(56.2,28.2),(55.7,26.6),(54.0,23.5),(52.3,23.5),(50.5,24.0),(48.6,22.4),(47.9,24.9),(48.2,26.7),(46.5,28.2),(45.5,28.2),(45.2,29.7),(44.0,28.6),(43.2,28.0),(42.0,28.0),(41.7,26.4),(40.8,26.0),
 (40.9,24.5),(40.3,23.9),(40.6,22.9),(39.4,23.0),(38.0,24.0),(37.0,23.0),(36.5,22.5),(37.6,21.3),(38.6,21.1),(39.6,20.1),(39.9,20.6),(40.85,21.0),(41.1,22.7),(41.4,23.5),(42.2,22.4),(44.2,22.6),(44.6,22.4),(44.8,21.4),(45.4,20.8),(46.1,20.3),(46.15,19.6),(45.9,18.8),(45.2,19.4),(44.9,19.0),(45.1,17.0),(45.25,15.8),(45.3,14.4),
 (45.6,13.8),(45.4,12.3),(44.0,12.6),(42.5,14.2),(41.9,16.1),(40.6,18.0),(39.8,18.4),(40.4,17.2),(40.0,16.6),(38.9,16.6),(38.0,16.1),(38.2,15.6),(39.4,16.0),(40.6,14.4),(41.3,13.0),(42.4,11.2),(43.8,10.3),(44.4,8.9),(43.8,7.5),(43.1,5.9),(43.4,3.7),(42.5,3.1),(41.4,2.2),(40.6,0.6),(39.5,-0.3),(38.7,0.2),(37.6,-0.9),(36.7,-2.2),(36.7,-4.4)]
SCANDI = [(55.4,13.0),(57.7,11.9),(59.1,11.2),(61.0,12.6),(64.0,13.5),(66.0,15.0),(68.4,18.0),(69.0,20.6),(70.0,27.8),(69.0,29.0),(67.0,29.5),(64.0,30.0),(61.5,29.5),(60.5,27.7),(60.0,23.0),(60.5,21.5),(63.0,21.5),(65.5,24.5),(65.8,23.0),(64.0,21.0),(62.5,17.5),(60.5,17.5),(59.3,18.5),(58.0,16.5),(56.2,16.0)]
BALTIQUE = [(57.7,10.6),(57.7,11.9),(55.4,13.0),(56.2,16.0),(58.0,16.5),(59.3,18.5),(60.5,17.5),(62.5,17.5),(64.0,21.0),(65.8,23.0),(65.5,24.5),(63.0,21.5),(60.5,21.5),(60.0,23.0),(60.5,27.7),(59.9,30.2),(59.5,28.0),(59.4,23.5),(58.4,24.0),(57.0,24.3),(57.6,21.6),(56.4,21.0),(55.7,21.1),(55.3,21.3),(54.4,19.6),(54.6,17.0),(54.2,15.0),(54.6,13.6),(54.1,12.1),(54.3,10.9),(54.8,9.9),(55.6,9.8),(56.2,10.2)]
SUISSE = [(47.8,8.6),(47.6,9.6),(47.0,9.6),(46.5,10.4),(46.0,9.0),(45.9,7.0),(46.2,6.1),(46.9,6.4),(47.5,7.0),(47.6,7.6)]
IRL = [(55.38,-7.37),(55.22,-6.15),(54.6,-5.9),(53.35,-6.2),(52.2,-6.35),(51.85,-8.3),(51.45,-9.82),(52.1,-10.4),(53.25,-9.2),(54.3,-10.0),(54.65,-8.7),(55.2,-8.3)]
NIRL = [(55.3,-7.3),(55.22,-6.15),(54.6,-5.9),(54.05,-6.1),(54.1,-7.5),(54.5,-8.15),(55.0,-7.5)]
SICILE = [(38.25,15.65),(37.5,15.1),(36.69,15.13),(37.07,14.25),(37.8,12.43),(38.12,13.36)]
SARDAIGNE = [(41.25,9.2),(40.0,9.7),(39.2,9.1),(38.88,8.65),(39.9,8.5),(40.95,8.2)]
CORSE = [(43.0,9.42),(41.39,9.16),(41.92,8.74),(42.63,8.94)]
CRETE = [(35.3,23.55),(35.34,25.13),(35.0,26.3),(35.2,23.6)]
CHYPRE = [(35.17,32.27),(35.7,34.6),(34.67,33.04)]
TERRES = [NA, GROENLAND, ARCTIQUE_CA, SA, EURASIE, AFRIQUE, MADA, AUSTRALIE] + ILES
OM = [('Antilles', 15.3, -61.2, 4), ('Guyane', 4.0, -53.0, 4), ('Saint-Pierre-et-Miquelon', 46.8, -56.2, 3),
      ('Mayotte', -12.8, 45.15, 3.5), ('La Réunion', -21.1, 55.5, 4), ('Polynésie française', -17.6, -149.5, 11),
      ('Nouvelle-Calédonie', -21.5, 165.5, 7), ('Wallis-et-Futuna', -13.3, -176.2, 3.5)]
GUYANE = [(5.75,-54.0),(4.3,-51.65),(2.2,-52.6),(2.3,-54.5),(3.6,-54.0),(5.0,-54.4)]
UEC = 'var(--accent)'
FLUX = '#c8322f'
W, H = 360, (LATMAX - LATMIN)
LEG = 30

def t(x, y, s, size=7.5, anchor='start', color=None, italic=False, weight=700):
    st = [f'font-size:{size}px', f'font-weight:{weight}']
    if color: st.append(f'fill:{color}')
    if italic: st.append('font-style:italic')
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'

def land(l, fill='#f4f1e8', stroke='#9aa1ad', sw=0.5):
    return f'<polygon points="{pts(l)}" style="fill:{fill};stroke:{stroke};stroke-width:{sw}"/>'

def arrow(p0, c, p1, w=2.6):
    (x0, y0), (cx, cy), (x1, y1) = P(*p0), P(*c), P(*p1)
    # pointe : direction de la tangente au bout de la courbe
    dx, dy = x1 - cx, y1 - cy
    n = math.hypot(dx, dy); ux, uy = dx / n, dy / n
    L, Wd = 7, 4.2
    bx, by = x1 - ux * L, y1 - uy * L
    head = f'{x1:.1f},{y1:.1f} {bx - uy*Wd:.1f},{by + ux*Wd:.1f} {bx + uy*Wd:.1f},{by - ux*Wd:.1f}'
    return (f'<path d="M{x0:.1f},{y0:.1f} Q{cx:.1f},{cy:.1f} {bx:.1f},{by:.1f}" style="fill:none;stroke:{FLUX};stroke-width:{w};stroke-linecap:round"/>'
            f'<polygon points="{head}" style="fill:{FLUX};stroke:none"/>')

def legend_item(x, y, kind, label):
    o = []
    if kind == 'aplat':
        o.append(f'<rect x="{x}" y="{y-6}" width="12" height="7" style="fill:{UEC};fill-opacity:0.55;stroke:#5b6475;stroke-width:0.4"/>')
    elif kind == 'point':
        o.append(f'<circle cx="{x+6}" cy="{y-2.5}" r="2.8" style="fill:#1d2433;stroke:#fff;stroke-width:0.6"/>')
    elif kind == 'zee':
        o.append(f'<circle cx="{x+6}" cy="{y-2.5}" r="4.2" style="fill:#cfe3f5;stroke:#3b82c4;stroke-width:0.6;stroke-dasharray:1.5 1.2"/>')
    elif kind == 'fleche':
        o.append(f'<line x1="{x}" y1="{y-2.5}" x2="{x+8}" y2="{y-2.5}" style="stroke:{FLUX};stroke-width:2.4"/>')
        o.append(f'<polygon points="{x+13},{y-2.5} {x+7.5},{y-6} {x+7.5},{y+1}" style="fill:{FLUX};stroke:none"/>')
    o.append(t(x + 17, y, label, 7.5, weight=400))
    return o

def build(lab):
    b = [f'<rect x="0" y="0" width="{W}" height="{H}" style="fill:#eef5fb;stroke:none"/>']
    for n, la, lo, r in OM:  # ZEE sous les terres
        x, y = P(la, lo)
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" style="fill:#cfe3f5;stroke:#3b82c4;stroke-width:0.5;stroke-dasharray:1.5 1.2"/>')
    for l in TERRES:
        b.append(land(l))
    b.append(land(BALTIQUE, '#eef5fb', 'none', 0))
    for l in (UE, SCANDI, IRL, SICILE, SARDAIGNE, CORSE, CRETE, CHYPRE):
        b.append(land(l, UEC, '#5b6475', 0.3).replace(f'fill:{UEC}', f'fill:{UEC};fill-opacity:0.55'))
    for l in (SUISSE, NIRL):
        b.append(land(l, '#f4f1e8', 'none', 0))
    b.append(land(GUYANE, '#1d2433', 'none', 0))
    for n, la, lo, r in OM:
        if n != 'Guyane':
            x, y = P(la, lo)
            b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.2" style="fill:#1d2433;stroke:#fff;stroke-width:0.6"/>')
    # échanges de marchandises de l'UE (2025)
    b.append(arrow((50, -8), (60, -40), (43, -74)))
    b.append(arrow((33, 100), (52, 65), (45, 30)))
    for key, (x, y, an) in {'usa': (P(34, -104)[0], P(34, -104)[1], 'middle'), 'chine': (P(26, 100)[0], P(26, 100)[1], 'middle')}.items():
        s = lab[key]
        if len(s) <= 2:
            b.append(t(x, y, s, 10))
        else:
            l1, l2 = s.split('|')
            b.append(t(x, y - 4, l1, 7.5))
            b.append(t(x, y + 4.5, l2, 6.8, weight=400, color='#5b6475'))
    if lab.get('ue'):
        b.append(t(*P(62, -4), lab['ue'], 7.5, 'end', '#1d2433'))
    b.append(t(*P(25, -40), 'océan Atlantique', 6.5, 'middle', '#3b82c4', True, 400))
    b.append(t(*P(-35, 80), 'océan Indien', 6.5, 'middle', '#3b82c4', True, 400))
    b.append(t(*P(5, -125), 'océan Pacifique', 6.5, 'middle', '#3b82c4', True, 400))
    # légende
    b.append(f'<rect x="0" y="{H}" width="{W}" height="{LEG}" style="fill:#fff;stroke:none"/>')
    y1, y2 = H + 12, H + 25
    b += legend_item(6, y1, 'aplat', lab['l1'])
    b += legend_item(6, y2, 'point', lab['l2'])
    b += legend_item(186, y1, 'zee', lab['l3'])
    b += legend_item(186, y2, 'fleche', lab['l4'])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H + LEG}">\n' + '\n'.join(b) + '\n</svg>\n'

full = {'usa': 'États-Unis|1er client de l\'UE', 'chine': 'Chine|1er fournisseur de l\'UE', 'ue': '',
        'l1': 'l\'Union européenne (27 États)', 'l2': 'un territoire ultramarin français',
        'l3': 'l\'espace maritime français (ZEE)', 'l4': 'grands échanges de marchandises de l\'UE'}
open(os.path.join(OUT, 'carte-monde.svg'), 'w').write(build(full))
vide = {'usa': 'X', 'chine': 'Y', 'ue': '', 'l1': '1', 'l2': '2', 'l3': '3', 'l4': '4'}
open(os.path.join(OUT, 'carte-monde-vide.svg'), 'w').write(build(vide))
