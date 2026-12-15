# Cartes de géographie de 2nde, tracées depuis des données réelles :
#   fonds : Natural Earth 1:110m et 1:50m, pays, fleuves (domaine public, naturalearthdata.com) ;
#   G03 : les 11 parcs nationaux (Parcs nationaux de France), placés à leurs coordonnées (point central approximatif) ;
#   G04 : fécondité par pays en 2024, ONU, World Population Prospects 2024 (variante moyenne) ;
#   G05 : catégories d'IDH en 2025, PNUD, Rapport sur le développement humain 2026 ;
#   G10 : l'Afrique australe, ses pays, ses villes et ses fleuves.
# Usage : python3 scripts/figures/2nde_cartes_geo.py <g03|g04|g05|g10> <dossier figures du chapitre>
# Les données sont téléchargées une fois dans $NITROZ_CACHE (par défaut ~/.cache/nitroz-figures).
import sys, os, json, math, csv, gzip, io, urllib.request

CACHE = os.environ.get('NITROZ_CACHE', os.path.expanduser('~/.cache/nitroz-figures'))
os.makedirs(CACHE, exist_ok=True)
NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
SRC = {
    'countries110.json': NE + 'ne_110m_admin_0_countries.geojson',
    'countries50.json': NE + 'ne_50m_admin_0_countries.geojson',
    'rivers50.json': NE + 'ne_50m_rivers_lake_centerlines.geojson',
    'lakes50.json': NE + 'ne_50m_lakes.geojson',
    'wpp2024.csv.gz': 'https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Demographic_Indicators_Medium.csv.gz',
    'hdr2026.csv': 'https://hdr.undp.org/sites/default/files/2026_HDR/HDR26_Composite_indices_complete_time_series.csv',
}


def fetch(name):
    p = os.path.join(CACHE, name)
    if not os.path.exists(p):
        req = urllib.request.Request(SRC[name], headers={'User-Agent': 'Mozilla/5.0 (figures)'})
        with urllib.request.urlopen(req, timeout=180) as r, open(p, 'wb') as f:
            f.write(r.read())
    return p


def load(name):
    return json.load(open(fetch(name)))


INK, GREY, SEA, LAND, COAST, BLUE = '#1d2433', '#5b6475', '#eef5fb', '#f4f1e8', '#9aa1ad', '#3b82c4'
ACC, RED = 'var(--accent)', '#c8322f'
HALO = 'paint-order:stroke;stroke:#fff;stroke-width:2.2;stroke-linejoin:round'


def txt(x, y, s, size=7, anchor='start', color=INK, italic=False, weight=400, halo=False):
    st = [f'font-size:{size}px', f'fill:{color}', f'font-weight:{weight}']
    if italic:
        st.append('font-style:italic')
    if halo:
        st.append(HALO)
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'


def badge(x, y, s, r=4.6, size=6.5):
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" style="fill:#fff;stroke:{INK};stroke-width:0.7"/>'
            + txt(x, y + size * 0.36, s, size, 'middle', INK, weight=700))


def svg(x0, y0, w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {w:.1f} {h:.1f}">\n' + '\n'.join(body) + '\n</svg>\n'


def write(out, name, s):
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, name + '.svg'), 'w').write(s)
    print('écrit', os.path.join(out, name + '.svg'))


def rings(geom):
    if geom['type'] == 'Polygon':
        return [geom['coordinates'][0]]
    if geom['type'] == 'MultiPolygon':
        return [p[0] for p in geom['coordinates']]
    return []


def lines(geom):
    if geom['type'] == 'LineString':
        return [geom['coordinates']]
    if geom['type'] == 'MultiLineString':
        return geom['coordinates']
    return []


def simplify(pts, tol):
    # Douglas-Peucker sur les points projetés
    if len(pts) < 3:
        return pts
    if pts[0] == pts[-1]:
        # anneau fermé : on le coupe au point le plus éloigné du départ
        far = max(range(len(pts)), key=lambda k: math.hypot(pts[k][0] - pts[0][0], pts[k][1] - pts[0][1]))
        if far == 0:
            return pts[:1]
        return simplify(pts[:far + 1], tol)[:-1] + simplify(pts[far:], tol)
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


def d_of(seq, proj, tol, close=True):
    p = simplify([proj(lat, lon) for lon, lat in seq], tol)
    if len(p) < 2:
        return ''
    s = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in p)
    return s + ('Z' if close else '')


# --- planisphère (équirectangulaire, 1 unité = 1 degré, sans l'Antarctique) -----------------
LATMAX, LATMIN = 80, -58


def PW(lat, lon):
    return (lon + 180, LATMAX - max(min(lat, LATMAX), LATMIN))


def code(p):
    a = p.get('ISO_A3')
    return a if a and a != '-99' else p.get('ADM0_A3')


def choropleth(values, classes, labels, numeros, legend_title, source):
    # values : code ISO3 -> classe (0..n-1) ; numeros : liste (texte, lat, lon) posés sur la carte
    feats = load('countries110.json')['features']
    W, H, LEG = 360, LATMAX - LATMIN, 26
    b = [f'<rect x="0" y="0" width="{W}" height="{H}" style="fill:{SEA};stroke:none"/>']
    for f in feats:
        c = code(f['properties'])
        if c == 'ATA':
            continue
        k = values.get(c)
        fill = classes[k] if k is not None else '#e4e4e4'
        d = ''.join(d_of(r, PW, 0.15) for r in rings(f['geometry']))
        b.append(f'<path d="{d}" style="fill:{fill};stroke:#fff;stroke-width:0.25"/>')
    for s, la, lo, *pt in numeros:
        x, y = PW(la, lo)
        if pt:
            # pays trop petit pour sa pastille : pastille à côté, reliée au pays par un trait
            px, py = PW(*pt)
            b.append(f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{px:.1f}" y2="{py:.1f}" style="stroke:{INK};stroke-width:0.6"/>')
            b.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="1" style="fill:{INK};stroke:#fff;stroke-width:0.3"/>')
        if len(s) <= 2:
            b.append(badge(x, y, s))
        else:
            b.append(txt(x, y, s, 6.2, 'middle', INK, weight=700, halo=True))
    # légende
    y = H + 9
    b.append(txt(4, y, legend_title, 6.5, weight=700))
    x = 4
    for col, lab in zip(classes, labels):
        b.append(f'<rect x="{x}" y="{y + 4}" width="10" height="7" style="fill:{col};stroke:{GREY};stroke-width:0.3"/>')
        b.append(txt(x + 13, y + 10, lab, 6.2))
        x += 13 + len(lab) * 3.1 + 10
    b.append(f'<rect x="{x}" y="{y + 4}" width="10" height="7" style="fill:#e4e4e4;stroke:{GREY};stroke-width:0.3"/>')
    b.append(txt(x + 13, y + 10, 'pas de donnée', 6.2))
    b.append(txt(W - 3, y + 20, source, 5.6, 'end', GREY, italic=True))
    return svg(0, 0, W, H + LEG, b)


SEQ4 = ['#fde7c8', '#f6b26b', '#e06c3c', '#a3302a']  # du plus clair au plus foncé


def g04(out):
    # fécondité 2024 par pays, ONU WPP 2024
    tfr = {}
    with gzip.open(fetch('wpp2024.csv.gz'), 'rt', encoding='utf-8', errors='replace') as fh:
        for r in csv.DictReader(fh):
            if r['Time'] == '2024' and r['ISO3_code'] and r['TFR']:
                tfr[r['ISO3_code']] = float(r['TFR'])
    vals = {}
    for c, v in tfr.items():
        vals[c] = 0 if v < 1.5 else 1 if v < 2.1 else 2 if v < 4 else 3
    labels = ['moins de 1,5', '1,5 à 2,1', '2,1 à 4', '4 et plus']
    title = 'Nombre moyen d\'enfants par femme en 2024'
    src = 'Source : ONU, World Population Prospects 2024'
    noms = [('Niger', 17, 9), ('Inde', 22, 79), ('Japon', 38, 139), ('Chine', 33, 104), ('France', 47, 2.5),
            ('Brésil', -10, -52), ('Nigeria', 9, 8)]
    write(out, 'fecondite-monde', choropleth(vals, SEQ4, labels, [], title, src))
    nums = [('1', 17, 9), ('2', 22, 79), ('3', 31, 151, 36.5, 139), ('4', -10, -52), ('5', 50, -14, 46.6, 2.4)]
    write(out, 'fecondite-monde-numeros', choropleth(vals, SEQ4, labels, nums, title, src))
    for n, la, lo in noms:
        print(n, tfr.get({'Niger': 'NER', 'Inde': 'IND', 'Japon': 'JPN', 'Chine': 'CHN', 'France': 'FRA', 'Brésil': 'BRA', 'Nigeria': 'NGA'}[n]))
    transition(out)


def transition(out):
    # schéma (modèle, pas des données) de la transition démographique
    W, H = 300, 150
    X0, X1, Y0, Y1 = 34, 290, 18, 112
    b = [f'<rect x="0" y="0" width="{W}" height="{H}" style="fill:#fff;stroke:none"/>']
    # phases
    xs = [X0, 98, 194, X1]
    names = ['Phase 1', 'Phase 2', 'Phase 3']
    for i in range(3):
        if i == 1:
            b.append(f'<rect x="{xs[i]}" y="{Y0}" width="{xs[i + 1] - xs[i]}" height="{Y1 - Y0}" style="fill:#fdf1df;stroke:none"/>')
        b.append(txt((xs[i] + xs[i + 1]) / 2, Y0 - 5, names[i], 7, 'middle', INK, weight=700))
    for x in xs[1:3]:
        b.append(f'<line x1="{x}" y1="{Y0}" x2="{x}" y2="{Y1}" style="stroke:{GREY};stroke-width:0.6;stroke-dasharray:2,2"/>')
    b.append(f'<line x1="{X0}" y1="{Y1}" x2="{X1}" y2="{Y1}" style="stroke:{INK};stroke-width:0.8"/>')
    b.append(f'<line x1="{X0}" y1="{Y1}" x2="{X0}" y2="{Y0 - 2}" style="stroke:{INK};stroke-width:0.8"/>')
    b.append(txt(X0 - 4, Y0 + 4, 'taux', 6.2, 'end', GREY))
    b.append(txt(X0 - 4, Y0 + 11, 'élevé', 6.2, 'end', GREY))
    b.append(txt(X0 - 4, Y1 - 3, 'faible', 6.2, 'end', GREY))
    b.append(txt(X1, Y1 + 9, 'temps', 6.2, 'end', GREY))
    # natalité : haute, reste haute en phase 2, baisse en phase 3, basse ensuite
    nat = f'M{X0},28 C70,30 90,26 108,30 C150,38 165,92 194,96 C230,99 260,98 {X1},98'
    mort = f'M{X0},32 C55,26 70,36 98,36 C125,40 130,88 160,94 C190,98 240,99 {X1},99'
    b.append(f'<path d="{nat}" style="fill:none;stroke:{BLUE};stroke-width:2"/>')
    b.append(f'<path d="{mort}" style="fill:none;stroke:{RED};stroke-width:2;stroke-dasharray:5,2.5"/>')
    # légende
    y = 128
    b.append(f'<line x1="{X0}" y1="{y}" x2="{X0 + 16}" y2="{y}" style="stroke:{BLUE};stroke-width:2"/>')
    b.append(txt(X0 + 20, y + 2.3, 'natalité', 7))
    b.append(f'<line x1="{X0 + 70}" y1="{y}" x2="{X0 + 86}" y2="{y}" style="stroke:{RED};stroke-width:2;stroke-dasharray:5,2.5"/>')
    b.append(txt(X0 + 90, y + 2.3, 'mortalité', 7))
    b.append(f'<rect x="{X0 + 140}" y="{y - 4}" width="12" height="8" style="fill:#fdf1df;stroke:{GREY};stroke-width:0.3"/>')
    b.append(txt(X0 + 156, y + 2.3, 'forte croissance de la population', 7))
    b.append(txt(X1, H - 4, 'Schéma : un modèle, chaque pays suit son propre rythme', 5.8, 'end', GREY, italic=True))
    write(out, 'transition-demographique', svg(0, 0, W, H, b))


IDH4 = ['#a3302a', '#e06c3c', '#9cc3e4', '#2f6db5']


def g05(out):
    vals = {}
    with open(fetch('hdr2026.csv'), encoding='utf-8', errors='replace') as fh:
        for r in csv.DictReader(fh):
            k = {'Low': 0, 'Medium': 1, 'High': 2, 'Very High': 3}.get(r['hdicode'])
            if k is not None and len(r['iso3']) == 3:
                vals[r['iso3']] = k
    labels = ['faible', 'moyen', 'élevé', 'très élevé']
    title = 'Indice de développement humain (IDH) en 2025'
    src = 'Source : PNUD, Rapport sur le développement humain 2026'
    write(out, 'idh-monde', choropleth(vals, IDH4, labels, [], title, src))
    nums = [('1', -10, -52), ('2', 22, 79), ('3', 17, 9), ('4', 50, -14, 46.6, 2.4), ('5', -29, 24.5)]
    write(out, 'idh-monde-numeros', choropleth(vals, IDH4, labels, nums, title, src))
    for c in ('BRA', 'IND', 'NER', 'FRA', 'ZAF'):
        print(c, vals.get(c))


# --- cartes régionales (projection équirectangulaire corrigée de la latitude) ----------------
def projector(lat0, lon0, lat1, lon1, K):
    C = math.cos(math.radians((lat0 + lat1) / 2))

    def P(lat, lon):
        return ((lon - lon0) * C * K, (lat0 - lat) * K)
    w, h = P(lat1, lon1)
    return P, w, h


AUSTRALE = ['ZAF', 'NAM', 'BWA', 'ZWE', 'MOZ', 'AGO', 'ZMB', 'MWI', 'LSO', 'SWZ', 'MDG']
NOMS_AUS = {  # nom, lat, lon de l'étiquette, numéro de la carte muette
    'ZAF': ('Afrique du Sud', -31.7, 22.6, '1'), 'NAM': ('Namibie', -21.5, 17.3, '2'), 'BWA': ('Botswana', -21.9, 25.2, '3'),
    'ZWE': ('Zimbabwe', -19.3, 29.8, '4'), 'MOZ': ('Mozambique', -14.4, 38.0, '5'), 'AGO': ('Angola', -12.0, 17.7, '6'),
    'ZMB': ('Zambie', -13.6, 26.0, '7'), 'MWI': ('Malawi', -11.5, 34.0, ''), 'LSO': ('Lesotho', -29.9, 28.3, ''),
    'SWZ': ('Eswatini', -27.5, 31.5, ''), 'MDG': ('Madagascar', -21.6, 46.3, '8'),
}
VILLES_AUS = [  # nom, lat, lon, dx, dy, ancrage, lettre de la carte muette
    ('Johannesburg', -26.20, 28.05, -3, 8, 'end', 'A'), ('Pretoria', -25.75, 28.19, 4, 1, 'start', ''),
    ('Le Cap', -33.92, 18.42, 4, 4, 'start', 'B'), ('Durban', -29.86, 31.03, 4, 3, 'start', 'C'),
    ('Maputo', -25.97, 32.57, 4, 1, 'start', ''), ('Luanda', -8.84, 13.23, 4, 2, 'start', 'D'),
    ('Harare', -17.83, 31.05, 4, 2, 'start', ''), ('Lusaka', -15.39, 28.32, -4, 2, 'end', ''),
    ('Windhoek', -22.56, 17.08, 4, 3, 'start', ''), ('Gaborone', -24.65, 25.91, 0, -4, 'middle', ''),
    ('Antananarivo', -18.88, 47.51, 0, -5, 'middle', ''),
]
REPERES_AUS = [  # nom (lignes), lat, lon, couleur, lettre ou numéro de la carte muette
    (['désert', 'du Namib'], -24.8, 14.2, GREY, 'E'), (['désert du', 'Kalahari'], -24.9, 21.6, GREY, 'F'),
    (['delta de', "l'Okavango"], -19.2, 22.6, BLUE, ''), (['chutes', 'Victoria'], -17.92, 25.86, BLUE, 'G'),
]
FLEUVES_AUS = {'Zambezi': 'Zambèze', 'Limpopo': 'Limpopo', 'Orange': 'Orange', 'Okavango': '', 'Cubango': ''}
FLBL_AUS = {'Zambèze': (-16.2, 34.1, 'start'), 'Limpopo': (-22.9, 30.7, 'start'), 'Orange': (-28.2, 18.6, 'middle')}


def g10(out):
    P, W, H = projector(-4.0, 10.0, -35.5, 51.5, 7.0)
    feats = load('countries50.json')['features']
    rivers = load('rivers50.json')['features']
    lakes = load('lakes50.json')['features']

    def build(muette):
        LEG = 0 if muette else 30
        cid = 'clip-aus-muette' if muette else 'clip-aus'
        b = [f'<clipPath id="{cid}"><rect x="0" y="0" width="{W:.1f}" height="{H:.1f}"/></clipPath>',
             f'<rect x="0" y="0" width="{W:.1f}" height="{H:.1f}" style="fill:{SEA};stroke:none"/>',
             f'<g clip-path="url(#{cid})">']
        for f in feats:
            p = f['properties']
            c = code(p)
            g = f['geometry']
            bb = [pt for r in rings(g) for pt in r]
            if not any(-37 < la < -2 and 8 < lo < 53 for lo, la in bb):
                continue
            fill = '#fbe3c4' if c in AUSTRALE else '#e9e6dc'
            d = ''.join(d_of(r, P, 0.3) for r in rings(g))
            b.append(f'<path d="{d}" style="fill:{fill};stroke:{COAST};stroke-width:0.6"/>')
        for f in lakes:
            for r in rings(f['geometry']):
                if any(-37 < la < -2 and 8 < lo < 53 for lo, la in r):
                    b.append(f'<path d="{d_of(r, P, 0.3)}" style="fill:{SEA};stroke:{COAST};stroke-width:0.4"/>')
        for f in rivers:
            n = f['properties'].get('name')
            if n in FLEUVES_AUS:
                for l in lines(f['geometry']):
                    b.append(f'<path d="{d_of(l, P, 0.3, False)}" style="fill:none;stroke:{BLUE};stroke-width:1.2"/>')
        b.append('</g>')
        if not muette:
            for n, (la, lo, a) in FLBL_AUS.items():
                x, y = P(la, lo)
                b.append(txt(x, y, n, 7, a, BLUE, italic=True, halo=True))
        b.append(txt(*P(-28.6, 13.4), 'océan', 8, 'middle', BLUE, True))
        b.append(txt(*P(-29.8, 13.4), 'Atlantique', 8, 'middle', BLUE, True))
        b.append(txt(*P(-30, 41), 'océan Indien', 8, 'middle', BLUE, True))
        # repères physiques
        for ls, la, lo, col, m in REPERES_AUS:
            x, y = P(la, lo)
            if ls[0] == 'chutes':
                b.append(f'<polygon points="{x:.1f},{y - 3.5:.1f} {x + 3.5:.1f},{y + 2.5:.1f} {x - 3.5:.1f},{y + 2.5:.1f}" style="fill:{BLUE};stroke:#fff;stroke-width:0.6"/>')
                if muette:
                    if m:
                        b.append(badge(x + 9, y + 1, m, 4.8, 6.8))
                else:
                    b.append(txt(x - 5, y - 2, 'chutes Victoria', 6.8, 'end', BLUE, weight=700, halo=True))
                continue
            if muette:
                if m:
                    b.append(badge(x, y, m, 4.8, 6.8))
            else:
                for i, l in enumerate(ls):
                    b.append(txt(x, y + i * 7.5, l, 6.8, 'middle', col, italic=True, weight=700, halo=True))
        # pays
        for c, (n, la, lo, num) in NOMS_AUS.items():
            x, y = P(la, lo)
            if muette:
                if num:
                    b.append(badge(x, y, num, 5.2, 7.5))
            else:
                b.append(txt(x, y, n.upper(), 6 if c in ('LSO', 'SWZ', 'MWI') else 7, 'middle', INK, weight=700, halo=True))
        # villes
        for n, la, lo, dx, dy, a, m in VILLES_AUS:
            x, y = P(la, lo)
            b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.2" style="fill:{INK};stroke:#fff;stroke-width:0.6"/>')
            if muette:
                if m:
                    mx, my, ma = (-4, 3, 'end') if dx < 0 or a == 'end' else (4, 3, 'start')
                    b.append(txt(x + mx, y + my, m, 8, ma, RED, weight=700, halo=True))
            else:
                b.append(txt(x + dx, y + dy, n, 6.8, a, INK, halo=True))
        if not muette:
            y = H + 10
            b.append(f'<rect x="6" y="{y - 6}" width="12" height="8" style="fill:#fbe3c4;stroke:{COAST};stroke-width:0.5"/>')
            b.append(txt(22, y + 1, "pays d'Afrique australe", 7))
            b.append(f'<circle cx="130" cy="{y - 2}" r="2.2" style="fill:{INK}"/>')
            b.append(txt(136, y + 1, 'grande ville', 7))
            b.append(f'<line x1="190" y1="{y - 2}" x2="204" y2="{y - 2}" style="stroke:{BLUE};stroke-width:1.2"/>')
            b.append(txt(208, y + 1, 'fleuve', 7))
            b.append(txt(W - 4, y + 15, 'Fond : Natural Earth', 5.8, 'end', GREY, italic=True))
        return svg(0, 0, W, H + LEG, b)

    write(out, 'afrique-australe', build(False))
    write(out, 'afrique-australe-muette', build(True))


# --- G03 : les parcs nationaux ----------------------------------------------------------------
PARCS = [  # numéro, nom, lat, lon, dx, dy, ancrage (Parcs nationaux de France ; coordonnées : point central approximatif)
    ('1', 'Vanoise', 45.33, 6.83, 6, 3, 'start'), ('2', 'Port-Cros', 43.00, 6.40, 6, 6, 'start'),
    ('3', 'Pyrénées', 42.83, -0.18, 0, 12, 'middle'), ('4', 'Cévennes', 44.20, 3.40, -6, 3, 'end'),
    ('5', 'Écrins', 44.86, 6.26, -6, 3, 'end'), ('6', 'Mercantour', 44.17, 7.08, 6, 3, 'start'),
    ('7', 'Calanques', 43.21, 5.45, -6, 6, 'end'), ('8', 'Forêts', 47.90, 4.83, 6, 3, 'start'),
]
PARCS_OM = [  # numéro, nom du parc, territoire, emprise de l'encart (lat0, lon0, lat1, lon1), point du parc
    ('9', 'Guadeloupe', 'Guadeloupe', (16.60, -61.90, 15.80, -60.95), (16.08, -61.68)),
    ('10', 'Amazonien de Guyane', 'Guyane', (6.00, -54.80, 1.95, -51.40), (2.84, -53.77)),
    ('11', 'La Réunion', 'La Réunion', (-20.82, 55.15, -21.45, 55.90), (-21.15, 55.50)),
]


def g03(out):
    feats = load('countries50.json')['features']
    fra = [f for f in feats if code(f['properties']) == 'FRA'][0]
    voisins = [f for f in feats if code(f['properties']) in ('ESP', 'AND', 'ITA', 'CHE', 'DEU', 'BEL', 'LUX', 'MCO', 'GBR', 'NLD')]
    lat0, lon0, lat1, lon1 = 51.6, -5.6, 41.0, 10.0
    P, W, H = projector(lat0, lon0, lat1, lon1, 22.0)

    def in_box(r, box):
        a0, o0, a1, o1 = box
        return any(a1 <= la <= a0 and o0 <= lo <= o1 for lo, la in r)

    def build(muette):
        IW = 92  # largeur de la colonne des encarts
        cid = 'clip-parcs-muette' if muette else 'clip-parcs'
        b = [f'<clipPath id="{cid}"><rect x="0" y="0" width="{W:.1f}" height="{H:.1f}"/></clipPath>',
             f'<rect x="0" y="0" width="{W:.1f}" height="{H:.1f}" style="fill:{SEA};stroke:none"/>',
             f'<g clip-path="url(#{cid})">']
        for f in voisins:
            d = ''.join(d_of(r, P, 0.4) for r in rings(f['geometry']) if in_box(r, (lat0 + 2, lon0 - 2, lat1 - 2, lon1 + 2)))
            if d:
                b.append(f'<path d="{d}" style="fill:#e9e6dc;stroke:{COAST};stroke-width:0.5"/>')
        d = ''.join(d_of(r, P, 0.4) for r in rings(fra['geometry']) if in_box(r, (lat0, lon0, lat1, lon1)))
        b.append(f'<path d="{d}" style="fill:{LAND};stroke:{INK};stroke-width:0.7"/>')
        b.append('</g>')
        for n, nom, la, lo, dx, dy, a in PARCS:
            x, y = P(la, lo)
            b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.4" style="fill:#3f8f4f;stroke:#fff;stroke-width:0.8"/>')
            if muette:
                b.append(badge(x + (dx if dx else 0), y + (dy if dx else 9), n, 4.6, 6.5))
            else:
                b.append(txt(x + dx, y + dy, nom, 7, a, INK, weight=700, halo=True))
        b.append(txt(*P(46.2, -4.2), 'océan', 7.5, 'middle', BLUE, True))
        b.append(txt(*P(45.75, -4.2), 'Atlantique', 7.5, 'middle', BLUE, True))
        b.append(txt(*P(42.3, 5.3), 'mer Méditerranée', 7.5, 'middle', BLUE, True))
        # encarts d'outre-mer, chacun à sa propre échelle
        x0, y0 = W + 6, 4
        hbox = (H - 8) / 3 - 4
        for n, nom, terr, box, pt in PARCS_OM:
            a0, o0, a1, o1 = box
            C = math.cos(math.radians((a0 + a1) / 2))
            k = min((IW - 6) / ((o1 - o0) * C), (hbox - 14) / (a0 - a1))

            def Q(la, lo, a0=a0, o0=o0, C=C, k=k):
                return (x0 + 3 + (lo - o0) * C * k, y0 + 12 + (a0 - la) * k)
            b.append(f'<rect x="{x0}" y="{y0}" width="{IW}" height="{hbox:.1f}" style="fill:{SEA};stroke:{GREY};stroke-width:0.6"/>')
            b.append(txt(x0 + 3, y0 + 8, terr, 6.8, 'start', INK, weight=700))
            d = ''.join(d_of(r, Q, 0.3) for r in rings(fra['geometry']) if in_box(r, box))
            b.append(f'<path d="{d}" style="fill:{LAND};stroke:{INK};stroke-width:0.6"/>')
            x, y = Q(*pt)
            b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.4" style="fill:#3f8f4f;stroke:#fff;stroke-width:0.8"/>')
            if muette:
                b.append(badge(x + 9, y, n, 4.6, 6.5))
            else:
                lab = nom.split(' ')
                if len(lab) > 1 and terr == 'Guyane':
                    b.append(txt(x + 6, y - 1, 'Amazonien', 6.5, 'start', INK, weight=700, halo=True))
                    b.append(txt(x + 6, y + 6, 'de Guyane', 6.5, 'start', INK, weight=700, halo=True))
                else:
                    b.append(txt(x + 6, y + 2, nom, 6.5, 'start', INK, weight=700, halo=True))
            y0 += hbox + 4
        LEG = 16
        y = H + 10
        b.append(f'<circle cx="8" cy="{y - 2.5}" r="3.4" style="fill:#3f8f4f;stroke:#fff;stroke-width:0.8"/>')
        b.append(txt(15, y, 'parc national (position approximative)' + ('' if muette else ' ; encarts à des échelles différentes'), 6.8))
        b.append(txt(W + IW + 6, y + 4, 'Source : Parcs nationaux de France', 5.6, 'end', GREY, italic=True))
        return svg(0, 0, W + IW + 8, H + LEG, b)

    write(out, 'parcs-nationaux', build(False))
    write(out, 'parcs-nationaux-muette', build(True))


if __name__ == '__main__':
    quoi, OUT = sys.argv[1], sys.argv[2]
    {'g03': g03, 'g04': g04, 'g05': g05, 'g10': g10}[quoi](OUT)
