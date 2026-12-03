# Cartes des plaques, des séismes et des volcans (SVT 4ème : S01, S02, S03), tracées depuis des données réelles :
#   côtes : Natural Earth 1:110m et 1:50m (domaine public) ;
#   limites de plaques : modèle PB2002 (Bird, 2003), version GeoJSON de github.com/fraxen/tectonicplates ;
#   séismes : catalogue USGS, magnitude 6 ou plus, 2000 à 2024 ;
#   volcans : Smithsonian GVP, Volcanoes of the World, éruption depuis 1900 ;
#   GPS d'Islande : NASA JPL, vitesses des stations REYK et HOFN (repère IGS14).
# Usage : python3 scripts/figures/carte_plaques.py <figures S01> <figures S02> <figures S03>
# Les données sont téléchargées une fois dans $NITROZ_CACHE (par défaut ~/.cache/nitroz-figures).
import sys, os, json, math, urllib.request

OUT1, OUT2, OUT3 = sys.argv[1:4]
CACHE = os.environ.get('NITROZ_CACHE', os.path.expanduser('~/.cache/nitroz-figures'))
os.makedirs(CACHE, exist_ok=True)
SRC = {
    'land110.json': 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson',
    'land50.json': 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson',
    'pb_steps.json': 'https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_steps.json',
    'pb_bound.json': 'https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_boundaries.json',
    'seismes.json': 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2000-01-01&endtime=2025-01-01&minmagnitude=6&orderby=time-asc',
    'volcans.json': 'https://webservices.volcano.si.edu/geoserver/GVP-VOTW/ows?service=WFS&version=2.0.0&request=GetFeature&typeName=GVP-VOTW:Smithsonian_VOTW_Holocene_Volcanoes&outputFormat=application%2Fjson',
}

def load(name):
    p = os.path.join(CACHE, name)
    if not os.path.exists(p):
        req = urllib.request.Request(SRC[name], headers={'User-Agent': 'figures-svt'})
        with urllib.request.urlopen(req, timeout=120) as r, open(p, 'wb') as f:
            f.write(r.read())
    return json.load(open(p))

# Planisphère équirectangulaire centré sur le méridien de Greenwich
LATMAX, LATMIN, K = 80, -66, 1.0
W, H = 360 * K, (LATMAX - LATMIN) * K
def P(lat, lon):
    return ((lon + 180) * K, (LATMAX - lat) * K)

def rings(geom):
    if geom['type'] == 'Polygon':
        return [geom['coordinates'][0]]
    if geom['type'] == 'MultiPolygon':
        return [p[0] for p in geom['coordinates']]
    return []

def simplify(pts, tol):
    # Douglas-Peucker sur les points projetés : allège le fichier sans changer le tracé à l'œil
    if len(pts) < 3:
        return pts
    (x0, y0), (x1, y1) = pts[0], pts[-1]
    dx, dy = x1 - x0, y1 - y0
    n = math.hypot(dx, dy) or 1e-9
    i, dmax = 0, -1
    for k in range(1, len(pts) - 1):
        d = abs(dy * (pts[k][0] - x0) - dx * (pts[k][1] - y0)) / n
        if d > dmax:
            i, dmax = k, d
    if dmax <= tol:
        return [pts[0], pts[-1]]
    return simplify(pts[:i + 1], tol)[:-1] + simplify(pts[i:], tol)

def path_of(seq, proj, tol=0.25):
    pts = [proj(la, lo) for lo, la in seq]
    if len(pts) > 3 and pts[0] == pts[-1]:
        # anneau fermé : on le coupe au point le plus éloigné du départ avant de simplifier
        k = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]))
        pts = simplify(pts[:k + 1], tol)[:-1] + simplify(pts[k:], tol)
    else:
        pts = simplify(pts, tol)
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)

def lines(geom):
    if geom['type'] == 'LineString':
        return [geom['coordinates']]
    if geom['type'] == 'MultiLineString':
        return geom['coordinates']
    return []

def split_antimeridian(seq):
    out, cur = [], [seq[0]]
    for a, b in zip(seq, seq[1:]):
        if abs(b[0] - a[0]) > 180:
            out.append(cur); cur = []
        cur.append(b)
    out.append(cur)
    return [s for s in out if len(s) > 1]

def T(x, y, s, size=6.5, anchor='middle', color='#1d2433', weight=700, italic=False, halo=False):
    st = [f'font-size:{size}px', f'font-weight:{weight}', f'fill:{color}']
    if italic: st.append('font-style:italic')
    if halo: st += ['paint-order:stroke', 'stroke:#fff', 'stroke-width:2px', 'stroke-linejoin:round']
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'

def save(d, name, w, h, body):
    with open(os.path.join(d, name + '.svg'), 'w') as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}">\n' + '\n'.join(body) + '\n</svg>\n')

MER, TERRE, COTE = '#eef5fb', '#ece6d6', '#a9a395'
DIV, CONV, AUTRE = '#d9480f', '#1f4e9c', '#8a909c'

def fond(nom):
    # tout ce qui suit est coupé au cadre de la carte ; fin() ferme le groupe
    b = [f'<defs><clipPath id="cadre-{nom}"><rect x="0" y="0" width="{W:.0f}" height="{H:.0f}"/></clipPath></defs>',
         f'<rect x="0" y="0" width="{W:.0f}" height="{H:.0f}" style="fill:{MER};stroke:none"/>', f'<g clip-path="url(#cadre-{nom})">']
    d = ''.join(path_of(r, P) + 'Z' for f in load('land110.json')['features'] for r in rings(f['geometry']))
    b.append(f'<path d="{d}" style="fill:{TERRE};stroke:{COTE};stroke-width:0.35"/>')
    return b

def limites_simples(color='#5b6475', width=0.7):
    d = ''.join(path_of(s, P) for f in load('pb_bound.json')['features'] for l in lines(f['geometry']) for s in split_antimeridian(l))
    return [f'<path d="{d}" style="fill:none;stroke:{color};stroke-width:{width};stroke-linejoin:round"/>']

def legende(items, y0):
    # items : (dessin, libellé) ; dessin reçoit (x, y)
    b, x = [], 6
    for draw, lab in items:
        b += draw(x, y0)
        b.append(T(x + 12, y0 + 2.7, lab, 7.5, 'start', weight=400))
        x += 14 + len(lab) * 3.75 + 10
    return b

def trait(color, width):
    return lambda x, y: [f'<line x1="{x}" y1="{y}" x2="{x+9}" y2="{y}" style="stroke:{color};stroke-width:{width}"/>']

# 1. Carte des plaques (S01) : limites colorées selon le mouvement, d'après la classe des segments de PB2002
CLASSE = {'OSR': DIV, 'CRB': DIV, 'SUB': CONV, 'OCB': CONV, 'CCB': CONV, 'OTF': AUTRE, 'CTF': AUTRE}
LARG = {DIV: 1.3, CONV: 1.3, AUTRE: 0.6}
b = fond('plaques')
# les microplaques de PB2002 sont rattachées à une grande plaque voisine : seules les limites entre grandes plaques
# (et le rift est-africain, entre les plaques africaine et somalienne) sont tracées
GRANDE = {'SU': 'EU', 'AM': 'EU', 'YA': 'EU', 'ON': 'EU', 'AS': 'EU', 'AT': 'EU', 'BU': 'EU', 'MS': 'EU', 'OK': 'NA',
          'AP': 'SA', 'ND': 'SA', 'PM': 'CA', 'RI': 'CO', 'GP': 'NZ', 'EA': 'NZ', 'JZ': 'NZ', 'MA': 'PS', 'CL': 'PA',
          'NB': 'PA', 'MN': 'PA', 'SW': 'SC', 'SL': 'AN', 'TI': 'AU', 'BH': 'AU', 'MO': 'AU', 'BS': 'AU', 'KE': 'AU',
          'TO': 'AU', 'NI': 'AU', 'FT': 'AU', 'CR': 'AU', 'BR': 'AU', 'NH': 'AU', 'WL': 'AU', 'SB': 'AU', 'SS': 'AU'}
def grandes(pb):
    a, b = GRANDE.get(pb[:2], pb[:2]), GRANDE.get(pb[3:5], pb[3:5])
    return a != b
steps = [f['properties'] for f in load('pb_steps.json')['features'] if grandes(f['properties']['PLATEBOUND'])]
cls = [CLASSE.get(p['STEPCLASS'], AUTRE) for p in steps]
# une faille transformante courte (moins de 400 km) entre deux segments de même classe prend leur couleur :
# une dorsale découpée par ses failles se lit d'un seul trait
i = 0
while i < len(steps):
    if cls[i] != AUTRE:
        i += 1; continue
    j = i
    while j < len(steps) and cls[j] == AUTRE and steps[j]['PLATEBOUND'] == steps[i]['PLATEBOUND']:
        j += 1
    run = sum(steps[k]['STEPLENGTH'] for k in range(i, j))
    if i > 0 and j < len(steps) and cls[i - 1] == cls[j] and run < 400 \
            and steps[i - 1]['PLATEBOUND'] == steps[j]['PLATEBOUND'] == steps[i]['PLATEBOUND']:
        for k in range(i, j):
            cls[k] = cls[j]
    i = max(j, i + 1)
# segments consécutifs de même classe réunis en un seul tracé
traces, cur, prev = [], None, None
for p, c in zip(steps, cls):
    lo0, la0, lo1, la1 = p['STARTLONG'], p['STARTLAT'], p['FINALLONG'], p['FINALLAT']
    if abs(lo1 - lo0) > 180:
        cur = None
        continue
    if cur and cur[0] == c and prev == (round(lo0, 3), round(la0, 3)):
        cur[1].append((lo1, la1))
    else:
        cur = [c, [(lo0, la0), (lo1, la1)]]
        traces.append(cur)
    prev = (round(lo1, 3), round(la1, 3))
for c in (AUTRE, DIV, CONV):
    d = ''.join(path_of(seq, P) for cc, seq in traces if cc == c)
    b.append(f'<path d="{d}" style="fill:none;stroke:{c};stroke-width:{LARG[c]};stroke-linecap:round;stroke-linejoin:round"/>')
NOMS = [('Pacifique', -5, -135), ('Pacifique', 30, 156), ('Nord-américaine', 52, -100), ('Sud-américaine', -22, -40),
        ('Eurasienne', 55, 75), ('Africaine', 8, 18), ('Antarctique', -62, 20), ('Indienne', 6, 75),
        ('Australienne', -26, 128), ('Nazca', -20, -92), ('Cocos', 6, -98), ('Caraïbe', 15, -76),
        ('Philippine', 16, 132), ('Arabique', 22, 47)]
for n, la, lo in NOMS:
    x, y = P(la, lo)
    b.append(T(x, y, n, 8, halo=True))
HL = 18
b.append('</g>')
b.append(f'<rect x="0" y="{H:.0f}" width="{W:.0f}" height="{HL}" style="fill:#fff;stroke:none"/>')
b += legende([(trait(DIV, 1.6), 'écartement (dorsale)'),
              (trait(CONV, 1.6), 'rapprochement (subduction, collision)'),
              (trait(AUTRE, 0.9), 'autre limite')], H + 10)
save(OUT1, 'carte-plaques', W, H + HL, b)

# 2. Carte des séismes de magnitude 6 ou plus, 2000-2024 (S02)
eq = load('seismes.json')['features']
b = fond('seismes') + limites_simples()
d = ''
for f in eq:
    lo, la = f['geometry']['coordinates'][:2]
    if LATMIN < la < LATMAX:
        x, y = P(la, lo)
        d += f'M{x:.1f} {y:.1f}h0'
# un point = un trait de longueur nulle à bout rond : un seul tracé pour tous les séismes
b.append(f'<path d="{d}" style="fill:none;stroke:#c8322f;stroke-opacity:0.65;stroke-width:1.9;stroke-linecap:round"/>')
b.append('</g>')
b.append(f'<rect x="0" y="{H:.0f}" width="{W:.0f}" height="{HL}" style="fill:#fff;stroke:none"/>')
pt = lambda x, y: [f'<circle cx="{x+4.5}" cy="{y}" r="1.8" style="fill:#c8322f;fill-opacity:0.8;stroke:none"/>']
b += legende([(pt, f'séisme de magnitude 6 ou plus (2000-2024)'), (trait('#5b6475', 1), 'limite de plaques')], H + 10)
save(OUT2, 'carte-seismes', W, H + HL, b)
print('séismes M6+ 2000-2024 :', len(eq))

# 3. Carte des volcans entrés en éruption depuis 1900 (S03)
vo = [f['properties'] for f in load('volcans.json')['features'] if (f['properties']['Last_Eruption_Year'] or -99999) >= 1900]
def tri(x, y, s=2.1):
    return f'<polygon points="{x:.1f},{y-s:.1f} {x+s*0.9:.1f},{y+s*0.6:.1f} {x-s*0.9:.1f},{y+s*0.6:.1f}" style="fill:#e8590c;stroke:#7a2e0e;stroke-width:0.35"/>'
b = fond('volcans') + limites_simples()
for p in vo:
    x, y = P(p['Latitude'], p['Longitude'])
    if LATMIN < p['Latitude'] < LATMAX:
        b.append(tri(x, y))
for n, la, lo, dx, anc in [('Hawaï', 19.4, -155.3, 5, 'start'), ('La Réunion', -21.2, 55.7, 5, 'start'), ('Islande', 64.4, -23.5, -2, 'end')]:
    x, y = P(la, lo)
    b.append(T(x + dx, y + 2.6, n, 7.5, anc, halo=True))
b.append('</g>')
b.append(f'<rect x="0" y="{H:.0f}" width="{W:.0f}" height="{HL}" style="fill:#fff;stroke:none"/>')
b += legende([(lambda x, y: [tri(x + 4.5, y, 2.6)], 'volcan entré en éruption depuis 1900'), (trait('#5b6475', 1), 'limite de plaques')], H + 10)
save(OUT3, 'carte-volcans', W, H + HL, b)
print('volcans en éruption depuis 1900 :', len(vo))

# 4. L'Islande et deux stations GPS (S01)
LA_N, LA_S, LO_W, LO_E, S = 66.8, 63.1, -25.0, -12.5, 60.0
CL = math.cos(math.radians(65))
def Q(lat, lon):
    return ((lon - LO_W) * CL * S, (LA_N - lat) * S)
IW, IH = (LO_E - LO_W) * CL * S, (LA_N - LA_S) * S
b = [f'<defs><clipPath id="cadre-islande"><rect x="0" y="0" width="{IW:.0f}" height="{IH:.0f}"/></clipPath></defs>',
     f'<rect x="0" y="0" width="{IW:.0f}" height="{IH:.0f}" style="fill:{MER};stroke:none"/>', '<g clip-path="url(#cadre-islande)">']
for f in load('land50.json')['features']:
    for r in rings(f['geometry']):
        if any(LA_S - 1 < la < LA_N + 1 and LO_W - 1 < lo < LO_E + 1 for lo, la in r):
            b.append(f'<path d="{path_of(r, Q, 0.5)}Z" style="fill:{TERRE};stroke:{COTE};stroke-width:0.8"/>')
for f in load('pb_bound.json')['features']:
    if f['properties']['Name'] == 'EU-NA':
        for l in lines(f['geometry']):
            b.append(f'<path d="{path_of(l, Q)}" style="fill:none;stroke:{DIV};stroke-width:3;stroke-dasharray:7 4"/>')
b.append('</g>')
# vitesses horizontales (mm/an), NASA JPL, repère IGS14 : (nom, lat, lon, nord, est)
GPS = [('Reykjavik', 64.138789, -21.955491, 19.835, -9.703), ('Höfn', 64.267295, -15.197914, 14.975, 13.894)]
EC = 4.0  # px par mm/an
for n, la, lo, vn, ve in GPS:
    x, y = Q(la, lo)
    x1, y1 = x + ve * EC, y - vn * EC
    ux, uy = (x1 - x) / math.hypot(x1 - x, y1 - y), (y1 - y) / math.hypot(x1 - x, y1 - y)
    bx, by = x1 - ux * 9, y1 - uy * 9
    b.append(f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{bx:.1f}" y2="{by:.1f}" style="stroke:{CONV};stroke-width:3"/>')
    b.append(f'<polygon points="{x1:.1f},{y1:.1f} {bx - uy*5:.1f},{by + ux*5:.1f} {bx + uy*5:.1f},{by - ux*5:.1f}" style="fill:{CONV};stroke:none"/>')
    b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4" style="fill:#1d2433;stroke:#fff;stroke-width:1.2"/>')
    v = math.hypot(vn, ve) / 10
    b.append(T(x - 8, y + 20, n, 14, 'end' if ve < 0 else 'start', halo=True) if ve < 0 else T(x + 2, y + 22, n, 14, halo=True))
    mx, my = (x + x1) / 2, (y + y1) / 2
    b.append(T(mx + (-10 if ve > 0 else 10), my, f'{v:.1f} cm/an'.replace('.', ','), 13, 'end' if ve > 0 else 'start', CONV, halo=True))
    print(n, f'{v:.2f} cm/an')
b.append(T(8, 22, 'plaque nord-américaine', 14, 'start', italic=True, halo=True))
b.append(T(IW - 8, IH - 12, 'plaque eurasienne', 14, 'end', italic=True, halo=True))
# rose des vents
nx, ny = IW - 20, 30
b.append(f'<polygon points="{nx},{ny-16} {nx+5},{ny} {nx-5},{ny}" style="fill:#1d2433;stroke:none"/>')
b.append(T(nx, ny + 13, 'N', 12))
LG = 22
b.append(f'<rect x="0" y="{IH:.0f}" width="{IW:.0f}" height="{LG}" style="fill:#fff;stroke:none"/>')
b.append(f'<line x1="6" y1="{IH+12:.0f}" x2="30" y2="{IH+12:.0f}" style="stroke:{DIV};stroke-width:3;stroke-dasharray:7 4"/>')
b.append(T(36, IH + 16, 'frontière de plaques', 11.5, 'start', weight=400))
b.append(f'<line x1="160" y1="{IH+12:.0f}" x2="180" y2="{IH+12:.0f}" style="stroke:{CONV};stroke-width:3"/>')
b.append(f'<polygon points="186,{IH+12:.0f} 178,{IH+7:.0f} 178,{IH+17:.0f}" style="fill:{CONV};stroke:none"/>')
b.append(T(192, IH + 16, 'déplacement (GPS)', 11.5, 'start', weight=400))
save(OUT1, 'islande', IW, IH + LG, b)

# Distance entre les deux stations : vitesse d'allongement (projection de la vitesse relative sur la ligne qui les joint)
(n0, la0, lo0, vn0, ve0), (n1, la1, lo1, vn1, ve1) = GPS
de, dn = (lo1 - lo0) * math.cos(math.radians((la0 + la1) / 2)) * 111.2, (la1 - la0) * 111.2
d = math.hypot(de, dn)
print(f'distance {d:.0f} km ; allongement {((ve1 - ve0) * de + (vn1 - vn0) * dn) / d / 10:.2f} cm/an')
