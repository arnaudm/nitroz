# Planisphère des grandes routes maritimes, passages stratégiques et grands ports (4ème, G05), sur le fond de planisphere_outre_mer.py
# Routes : tracés schématiques passant par des points en mer (lat, lon) ; passages et ports à leurs coordonnées réelles
import sys, os, math
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = sys.argv[1]
src = open(os.path.join(REPO, 'scripts/figures/planisphere_outre_mer.py')).read().split("FR = 'var(--accent)'")[0]
sys.argv = ['x', OUT]
exec(src)  # NA, SA, EURASIE, AFRIQUE, ILES, P, pts, LATMAX, LATMIN
TERRES = [NA, GROENLAND, ARCTIQUE_CA, SA, EURASIE, AFRIQUE, MADA, AUSTRALIE] + ILES
ROUTES = [
 # Asie - Europe, par Malacca, Bab el-Mandeb, Suez et Gibraltar
 [(31.2,122.0),(28,123),(22,117),(15,112),(7,107),(1.3,104.2),(3,100.3),(5,98.3),(6,94),(5,81),(9,65),(12.3,50),(12.3,47),(12.6,43.4),(15,41.5),(20,39.3),(24,36.6),(27.5,34.1),(30.5,32.4),(32,32.3),(33.6,28),(35.8,15),(37.6,8),(36.5,0),(36,-5.6),(37,-9.8),(43.5,-10),(48.3,-6),(50,-2),(51,1.5),(51.9,3.8)],
 # golfe Persique - mer d'Arabie, par Ormuz
 [(26.6,56.3),(24.4,58.5),(18,62),(12.3,50)],
 # transpacifique, coupée à la ligne de changement de date
 [(31.2,122.0),(30,131),(34,145),(40,170),(41,180)],
 [(41,-180),(38,-150),(34,-122),(33.7,-118.3)],
 # transatlantique
 [(51,1.5),(49.5,-5.5),(45,-30),(41,-60),(40.6,-73.9)],
 # côte est - côte ouest de l'Amérique, par Panama
 [(40.6,-73.9),(32,-74),(24,-72),(19.9,-73.6),(14,-76),(9.4,-79.9),(8.9,-79.5),(6,-80),(10,-90),(20,-108),(30,-117.5),(33.7,-118.3)],
]
# passages : (nom, lat, lon, numéro de la carte muette, x et y de l'étiquette par rapport au point, ancrage)
PASSAGES = [('Panama', 9.1, -79.7, '1', -4, 6, 'end'), ('Gibraltar', 36.0, -5.6, '2', -4, 4, 'end'), ('Suez', 30.5, 32.4, '3', -3, -4, 'end'),
            ('Ormuz', 26.6, 56.3, '4', 4, -3, 'start'), ('Malacca', 4.2, 99.6, '5', -4, 7, 'end'), ('Pas-de-Calais', 51.0, 1.5, None, -4, -3, 'end')]
PORTS = [('Shanghai', 31.2, 121.5, 4, -2, 'start'), ('Singapour', 1.3, 103.8, 4, 5, 'start'), ('Rotterdam', 51.9, 4.1, 4, -1, 'start'),
         ('Los Angeles', 33.7, -118.3, -4, 4, 'end'), ('New York', 40.6, -74.0, 4, -2, 'start')]
ROUTE, PASS = '#1f5fa8', '#c8322f'
W, H, LEG = 360, (LATMAX - LATMIN), 16
def t(x, y, s, size=7.5, anchor='start', color=None, italic=False, weight=700):
    st = [f'font-size:{size}px', f'font-weight:{weight}']
    if color: st.append(f'fill:{color}')
    if italic: st.append('font-style:italic')
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'
def path(seq):
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in (P(a, b) for a, b in seq))
def build(vide):
    b = [f'<rect x="0" y="0" width="{W}" height="{H}" style="fill:#eef5fb;stroke:none"/>']
    for l in TERRES:
        b.append(f'<polygon points="{pts(l)}" style="fill:#f4f1e8;stroke:#9aa1ad;stroke-width:0.5"/>')
    for r in ROUTES:
        b.append(f'<path d="{path(r)}" style="fill:none;stroke:{ROUTE};stroke-width:1.6;stroke-opacity:0.8;stroke-linejoin:round;stroke-linecap:round"/>')
    for n, la, lo, dx, dy, an in PORTS:
        x, y = P(la, lo)
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.3" style="fill:#1d2433;stroke:#fff;stroke-width:0.6"/>')
        b.append(t(x + dx, y + dy, n, 6.5, an))
    for n, la, lo, num, dx, dy, an in PASSAGES:
        x, y = P(la, lo)
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.8" style="fill:#fff;stroke:{PASS};stroke-width:1.4"/>')
        s = num if (vide and num) else n
        b.append(t(x + dx, y + dy, s, 9 if len(s) == 1 else 6.5, an, PASS))
    b.append(t(*P(25, -45), 'océan Atlantique', 6.5, 'middle', '#3b82c4', True, 400))
    b.append(t(*P(-35, 80), 'océan Indien', 6.5, 'middle', '#3b82c4', True, 400))
    b.append(t(*P(5, -140), 'océan Pacifique', 6.5, 'middle', '#3b82c4', True, 400))
    b.append(f'<rect x="0" y="{H}" width="{W}" height="{LEG}" style="fill:#fff;stroke:none"/>')
    y = H + 10
    b.append(f'<line x1="6" y1="{y - 2.5}" x2="20" y2="{y - 2.5}" style="stroke:{ROUTE};stroke-width:1.8"/>')
    b.append(t(24, y, 'grande route maritime', 7, weight=400))
    b.append(f'<circle cx="122" cy="{y - 2.5}" r="2.8" style="fill:#fff;stroke:{PASS};stroke-width:1.4"/>')
    b.append(t(129, y, 'passage stratégique (détroit, canal)', 7, weight=400))
    b.append(f'<circle cx="262" cy="{y - 2.5}" r="2.3" style="fill:#1d2433;stroke:#fff;stroke-width:0.6"/>')
    b.append(t(269, y, 'grand port', 7, weight=400))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H + LEG}">\n' + '\n'.join(b) + '\n</svg>\n'
open(os.path.join(OUT, 'carte-mers.svg'), 'w').write(build(False))
open(os.path.join(OUT, 'carte-mers-vide.svg'), 'w').write(build(True))
