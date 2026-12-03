# Planisphère des arrivées de touristes internationaux par région (4ème, G04), sur le fond de planisphere_outre_mer.py
# Données : ONU Tourisme, Baromètre du tourisme mondial, janvier 2026 (arrivées 2025, en millions)
import sys, os, math
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = sys.argv[1]
src = open(os.path.join(REPO, 'scripts/figures/planisphere_outre_mer.py')).read().split("FR = 'var(--accent)'")[0]
sys.argv = ['x', OUT]
exec(src)  # NA, SA, EURASIE, AFRIQUE, ILES, P, pts, LATMAX, LATMIN
TERRES = [NA, GROENLAND, ARCTIQUE_CA, SA, EURASIE, AFRIQUE, MADA, AUSTRALIE] + ILES
# (région, arrivées en millions, lat, lon du cercle, numéro de la carte muette, position de l'étiquette)
REGIONS = [('Amériques', 218, 30, -95, '1', 'droite'), ('Europe', 793, 45, 12, '2', 'dedans'), ('Afrique', 81, 5, 20, '3', 'droite'),
           ('Asie-Pacifique', 331, 28, 108, '4', 'droite'), ('Moyen-Orient', 100, 28, 46, '5', 'droite')]
KR = 18 / math.sqrt(793)  # surface du cercle proportionnelle aux arrivées
W, H, LEG = 360, (LATMAX - LATMIN), 16
def t(x, y, s, size=7.5, anchor='start', color=None, italic=False, weight=700):
    st = [f'font-size:{size}px', f'font-weight:{weight}']
    if color: st.append(f'fill:{color}')
    if italic: st.append('font-style:italic')
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'
def build(vide):
    b = [f'<rect x="0" y="0" width="{W}" height="{H}" style="fill:#eef5fb;stroke:none"/>']
    for l in TERRES:
        b.append(f'<polygon points="{pts(l)}" style="fill:#f4f1e8;stroke:#9aa1ad;stroke-width:0.5"/>')
    for n, v, la, lo, num, pos in REGIONS:
        x, y = P(la, lo); r = KR * math.sqrt(v)
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" style="fill:var(--accent);fill-opacity:0.55;stroke:#1d2433;stroke-width:0.6"/>')
    for n, v, la, lo, num, pos in REGIONS:
        x, y = P(la, lo); r = KR * math.sqrt(v)
        if vide:
            b.append(t(x, y + 3.5, num, 10, 'middle'))
        elif pos == 'dedans':
            b.append(t(x, y - 1, n, 7.5, 'middle'))
            b.append(t(x, y + 7, str(v), 7.5, 'middle', weight=400))
        else:
            b.append(t(x + r + 2, y - 1, n, 7.5))
            b.append(t(x + r + 2, y + 7, str(v), 7.5, weight=400))
    b.append(t(*P(25, -40), 'océan Atlantique', 6.5, 'middle', '#3b82c4', True, 400))
    b.append(t(*P(-35, 80), 'océan Indien', 6.5, 'middle', '#3b82c4', True, 400))
    b.append(t(*P(5, -140), 'océan Pacifique', 6.5, 'middle', '#3b82c4', True, 400))
    b.append(f'<rect x="0" y="{H}" width="{W}" height="{LEG}" style="fill:#fff;stroke:none"/>')
    b.append(f'<circle cx="11" cy="{H + 8}" r="4.5" style="fill:var(--accent);fill-opacity:0.55;stroke:#1d2433;stroke-width:0.6"/>')
    b.append(t(21, H + 10.5, 'arrivées de touristes internationaux en 2025, en millions (plus le cercle est grand, plus il y en a)', 7, weight=400))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H + LEG}">\n' + '\n'.join(b) + '\n</svg>\n'
open(os.path.join(OUT, 'carte-tourisme.svg'), 'w').write(build(False))
open(os.path.join(OUT, 'carte-tourisme-vide.svg'), 'w').write(build(True))
