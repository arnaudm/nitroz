# Planisphère des villes mondiales et population de Detroit (G02 de 4ème), sur le fond de planisphere_outre_mer.py
# Usage : python3 scripts/figures/villes_mondiales.py <dossier figures>
# Villes : classement GaWC 2024 (Loughborough University, 25/10/2024). Detroit : recensements des États-Unis
# (1950 à 2010) et estimation du Census Bureau au 1er juillet 2025.
import sys, os
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = sys.argv[1]
src = open(os.path.join(REPO, 'scripts/figures/planisphere_outre_mer.py')).read().split("FR = 'var(--accent)'")[0]
sys.argv = ['x', OUT]
exec(src)  # NA, GROENLAND, ARCTIQUE_CA, SA, EURASIE, AFRIQUE, MADA, AUSTRALIE, ILES, P, pts, LATMAX, LATMIN

ACC = 'var(--accent)'
INK = '#1d2433'
W, H = 360, (LATMAX - LATMIN)
LEG = 30

# (nom, lat, lon, x étiquette, y étiquette, ancrage, numéro sur la carte muette)
ALPHA2 = [('New York', 40.7, -74.0, 110, 31, 'start', '1'), ('Londres', 51.5, -0.1, 176, 9, 'end', '2')]
ALPHA1 = [('Paris', 48.9, 2.4, 186, 20, 'start', ''), ('Dubaï', 25.2, 55.3, 235, 33, 'middle', '3'),
          ('Pékin', 39.9, 116.4, 292, 20, 'end', ''), ('Shanghai', 31.2, 121.5, 305, 39, 'start', ''),
          ('Hong Kong', 22.3, 114.2, 290, 46, 'end', ''), ('Tokyo', 35.7, 139.7, 324, 27, 'start', '4'),
          ('Singapour', 1.4, 103.8, 279, 66, 'end', ''), ('Sydney', -33.9, 151.2, 326, 103, 'end', '5')]
# les 17 villes du rang suivant (Alpha), sans étiquette
ALPHA = [(37.6, 127.0), (45.5, 9.2), (43.7, -79.4), (50.1, 8.7), (41.9, -87.6), (-6.2, 106.8), (-23.6, -46.6),
         (19.4, -99.1), (19.1, 72.9), (40.4, -3.7), (52.2, 21.0), (23.1, 113.3), (41.0, 29.0), (52.4, 4.9),
         (13.8, 100.5), (34.1, -118.2), (3.1, 101.7)]
DETROIT = (42.3, -83.0)

def t(x, y, s, size=7, anchor='start', color=INK, weight=700, italic=False):
    st = [f'font-size:{size}px', f'font-weight:{weight}', f'fill:{color}']
    if italic:
        st.append('font-style:italic')
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'

def dot(x, y, r, fill=ACC):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" style="fill:{fill};stroke:#fff;stroke-width:0.6"/>'

def tri(x, y, s=4.2):
    return f'<polygon points="{x - s:.1f},{y - s * 0.7:.1f} {x + s:.1f},{y - s * 0.7:.1f} {x:.1f},{y + s * 0.9:.1f}" style="fill:#fff;stroke:{INK};stroke-width:1.1"/>'

def build(muette):
    b = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H + LEG}">',
         f'<rect x="0" y="0" width="{W}" height="{H}" style="fill:#eef5fb;stroke:none"/>']
    for l in [NA, GROENLAND, ARCTIQUE_CA, SA, EURASIE, AFRIQUE, MADA, AUSTRALIE] + ILES:
        b.append(f'<polygon points="{pts(l)}" style="fill:#f4f1e8;stroke:#9aa1ad;stroke-width:0.5"/>')
    for la, lo in ALPHA:
        b.append(dot(*P(la, lo), 1.7, '#5b6475'))
    for n, la, lo, *_ in ALPHA1:
        b.append(dot(*P(la, lo), 2.8))
    for n, la, lo, *_ in ALPHA2:
        b.append(dot(*P(la, lo), 4.2))
    dx, dy = P(*DETROIT)
    b.append(tri(dx - 3, dy - 1))
    for n, la, lo, x, y, an, num in ALPHA2 + ALPHA1:
        if not muette:
            b.append(t(x, y, n, 7.5 if (n, la) in [(c[0], c[1]) for c in ALPHA2] else 6.5, an))
        elif num:
            b.append(t(x, y, num, 8.5, an))
    b.append(t(dx - 8, dy - 4, 'A' if muette else 'Detroit', 8.5 if muette else 6.5, 'end', INK, 700, not muette))
    b.append(t(*P(25, -40), 'océan Atlantique', 6, 'middle', '#3b82c4', 400, True))
    b.append(t(*P(-30, 75), 'océan Indien', 6, 'middle', '#3b82c4', 400, True))
    b.append(t(*P(5, -130), 'océan Pacifique', 6, 'middle', '#3b82c4', 400, True))
    b.append(t(*P(5, 20), 'AFRIQUE', 6, 'middle', '#5b6475', 400))
    # légende
    b.append(f'<rect x="0" y="{H}" width="{W}" height="{LEG}" style="fill:#fff;stroke:none"/>')
    y1, y2 = H + 12, H + 25
    b.append(dot(10, y1 - 2.5, 4.2)); b.append(t(20, y1, 'les 2 premières villes mondiales', 7, weight=400))
    b.append(dot(10, y2 - 2.5, 2.8)); b.append(t(20, y2, 'les 8 villes mondiales suivantes', 7, weight=400))
    b.append(dot(186, y1 - 2.5, 1.7, '#5b6475')); b.append(t(196, y1, 'd\'autres grandes villes mondiales', 7, weight=400))
    b.append(tri(186, y2 - 2.5)); b.append(t(196, y2, 'une ville qui perd des habitants', 7, weight=400))
    b.append('</svg>')
    return '\n'.join(b) + '\n'

open(os.path.join(OUT, 'villes-mondiales.svg'), 'w').write(build(False))
open(os.path.join(OUT, 'villes-mondiales-vide.svg'), 'w').write(build(True))

# population de Detroit, en milliers d'habitants
DATA = [('1950', 1850), ('1970', 1511), ('1990', 1028), ('2010', 714), ('2025*', 649)]
GW, GH, X0, Y0, BW, STEP, K = 300, 150, 30, 120, 34, 52, 0.05
g = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {GW} {GH}">',
     f'<line x1="{X0 - 6}" y1="{Y0}" x2="{GW - 8}" y2="{Y0}" style="stroke:#5b6475;stroke-width:1"/>']
for i, (an, v) in enumerate(DATA):
    x = X0 + 6 + i * STEP
    h = v * K
    g.append(f'<rect x="{x}" y="{Y0 - h:.1f}" width="{BW}" height="{h:.1f}" style="fill:{ACC};stroke:none"/>')
    g.append(t(x + BW / 2, Y0 - h - 4, f'{v:,}'.replace(',', ' '), 10, 'middle'))
    g.append(t(x + BW / 2, Y0 + 13, an, 10, 'middle', INK, 400))
g.append(t(X0 - 6, 12, 'Habitants de Detroit, en milliers', 10, 'start', INK, 700))
g.append(t(X0 - 6, GH - 4, '* estimation au 1er juillet 2025', 8, 'start', '#5b6475', 400, True))
g.append('</svg>')
open(os.path.join(OUT, 'detroit-population.svg'), 'w').write('\n'.join(g) + '\n')
