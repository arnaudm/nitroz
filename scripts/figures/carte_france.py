# Carte schématique de la France (G08) depuis des coordonnées (lat, lon)
import math, sys, os
OUT = sys.argv[1]
K = 40.0
C = math.cos(math.radians(46.5))
LON0, LAT0 = -5.6, 51.4
MX, MY = 40, 16
def P(lat, lon):
    return (MX + (lon - LON0) * C * K, MY + (LAT0 - lat) * K)
def pts(seq):
    return ' '.join(f'{x:.1f},{y:.1f}' for x, y in (P(a, b) for a, b in seq))
def path(seq):
    p = [P(a, b) for a, b in seq]
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in p)

FRANCE = [(51.08,2.55),(51.05,2.37),(50.95,1.85),(50.87,1.58),(50.72,1.60),(50.52,1.58),(50.22,1.60),(50.06,1.37),(49.93,1.08),(49.76,0.37),(49.70,0.20),(49.49,0.10),(49.42,0.23),(49.37,0.08),(49.28,-0.25),(49.39,-1.05),(49.67,-1.26),(49.65,-1.62),(49.72,-1.94),(49.37,-1.80),(48.84,-1.60),(48.64,-1.51),(48.65,-2.02),(48.68,-2.32),(48.53,-2.75),(48.78,-3.05),(48.82,-3.45),(48.72,-3.98),(48.60,-4.56),(48.33,-4.77),(48.25,-4.50),(48.04,-4.74),(47.80,-4.37),(47.87,-3.92),(47.73,-3.37),(47.48,-3.12),(47.55,-2.85),(47.29,-2.51),(47.27,-2.20),(47.11,-2.10),(46.95,-2.20),(46.70,-1.94),(46.50,-1.78),(46.16,-1.15),(45.90,-1.20),(45.62,-1.03),(45.57,-1.07),(45.00,-1.20),(44.65,-1.25),(44.20,-1.30),(43.64,-1.45),(43.48,-1.56),(43.37,-1.78),
 (43.25,-1.40),(43.05,-1.00),(42.85,-0.30),(42.80,0.30),(42.70,0.70),(42.55,1.45),(42.50,1.75),(42.45,2.20),(42.43,2.90),(42.44,3.17),
 (42.52,3.08),(42.70,3.04),(42.90,3.05),(43.17,3.18),(43.28,3.50),(43.40,3.70),(43.53,3.93),(43.53,4.13),(43.45,4.43),(43.33,4.83),(43.40,4.95),(43.30,5.37),(43.21,5.54),(43.10,5.93),(43.03,6.15),(43.27,6.64),(43.42,6.77),(43.55,7.02),(43.70,7.27),(43.78,7.50),
 (44.12,7.68),(44.36,6.90),(44.70,7.00),(44.93,6.72),(45.25,6.95),(45.68,6.88),(45.83,6.86),(45.95,7.04),(46.18,6.80),(46.39,6.80),(46.40,6.59),(46.37,6.48),(46.25,6.25),(46.13,6.00),(46.20,5.97),(46.36,6.13),(46.71,6.37),(46.95,6.50),(47.10,6.75),(47.30,7.00),(47.45,6.95),(47.50,7.15),(47.58,7.58),
 (47.95,7.55),(48.30,7.72),(48.58,7.80),(48.97,8.23),(49.04,7.94),(49.15,7.45),(49.11,7.07),(49.19,6.90),(49.47,6.37),(49.50,6.00),(49.52,5.80),(49.55,5.45),(49.80,4.90),(50.15,4.82),(49.98,4.45),(50.05,4.15),(50.28,4.00),(50.45,3.65),(50.50,3.30),(50.70,3.15),(50.78,3.12),(50.69,2.88),(50.85,2.60)]
CORSE = [(43.00,9.42),(42.70,9.45),(42.40,9.53),(41.86,9.40),(41.60,9.28),(41.39,9.16),(41.67,8.90),(41.92,8.74),(42.13,8.59),(42.38,8.55),(42.57,8.76),(42.63,8.94),(42.68,9.30),(42.95,9.35)]
FLEUVES = {
 'Seine': [(47.49,4.72),(47.86,4.57),(48.30,4.08),(48.52,3.73),(48.38,2.95),(48.54,2.66),(48.85,2.35),(48.97,2.25),(48.99,2.10),(48.99,1.72),(49.09,1.48),(49.24,1.41),(49.44,1.10),(49.45,0.25)],
 'Loire': [(44.84,4.22),(45.04,3.88),(45.45,4.15),(46.03,4.07),(46.48,3.98),(46.99,3.16),(47.64,2.74),(47.90,1.90),(47.59,1.33),(47.39,0.69),(47.26,-0.08),(47.40,-0.55),(47.21,-1.55),(47.27,-2.18)],
 'Garonne': [(42.85,0.65),(43.11,0.72),(43.35,1.20),(43.60,1.44),(44.05,1.05),(44.20,0.62),(44.50,0.17),(44.55,-0.25),(44.84,-0.57),(45.03,-0.55),(45.30,-0.75),(45.57,-1.03)],
 'Rhône': [(46.20,6.15),(46.10,5.82),(45.96,5.83),(45.75,5.68),(45.85,5.35),(45.75,4.83),(45.52,4.87),(44.93,4.89),(44.56,4.75),(43.95,4.81),(43.68,4.63),(43.33,4.83)],
 'Rhin': [(47.58,7.62),(47.95,7.59),(48.30,7.76),(48.58,7.84),(48.97,8.27)],
}
MASSIFS = {  # (lat, lon) des triangles
 'Alpes': [(44.25,6.80),(44.75,6.55),(45.20,6.70),(45.65,6.75),(44.95,7.00)],
 'Pyrénées': [(42.95,-0.60),(42.85,0.20),(42.75,1.00),(42.65,1.85)],
 'Massif central': [(45.10,2.70),(45.55,3.00),(44.70,3.45),(45.30,3.55)],
 'Jura': [(46.55,6.00),(46.95,6.30)],
 'Vosges': [(47.95,6.95),(48.35,7.10)],
 'Corse': [(42.15,9.05)],
}
VILLES = [('Paris',48.857,2.352),('Lyon',45.764,4.836),('Marseille',43.296,5.370),('Lille',50.630,3.060),('Toulouse',43.605,1.444),('Bordeaux',44.838,-0.579),('Nantes',47.218,-1.554),('Strasbourg',48.573,7.752),('Montpellier',43.611,3.877),('Rennes',48.117,-1.678)]

ACC = 'var(--accent)'
EAU = '#3b82c4'
def tri(lat, lon, s=8):
    x, y = P(lat, lon)
    return f'<polygon points="{x-s:.1f},{y+s*0.8:.1f} {x:.1f},{y-s*0.9:.1f} {x+s:.1f},{y+s*0.8:.1f}" style="fill:#8a7448;stroke:none"/>'
def txt(x, y, s, size=10, anchor='start', color=None, italic=False, weight=None):
    st = [f'font-size:{size}px']
    if color: st.append(f'fill:{color}')
    if italic: st.append('font-style:italic')
    if weight: st.append(f'font-weight:{weight}')
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'

def base(rivers=True, massifs=True, villes=True):
    out = [f'<polygon points="{pts(FRANCE)}" style="fill:#f4f1e8;stroke:#5b6475;stroke-width:1.3"/>',
           f'<polygon points="{pts(CORSE)}" style="fill:#f4f1e8;stroke:#5b6475;stroke-width:1.3"/>']
    if massifs:
        for m, l in MASSIFS.items():
            out += [tri(a, b) for a, b in l]
    if rivers:
        for f, l in FLEUVES.items():
            out.append(f'<path d="{path(l)}" style="fill:none;stroke:{EAU};stroke-width:2;stroke-linejoin:round"/>')
    if villes:
        for n, a, b in VILLES:
            x, y = P(a, b)
            r = 7 if n == 'Paris' else 5
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" style="fill:#c8322f"/>')
    return out

def mers():
    return [txt(*P(50.0,-2.6), 'Manche', 13, 'middle', EAU, True, 400),
            txt(*P(46.0,-4.0), 'océan', 13, 'middle', EAU, True, 400),
            txt(*P(45.6,-4.0), 'Atlantique', 13, 'middle', EAU, True, 400),
            txt(*P(42.30,5.0), 'mer Méditerranée', 13, 'middle', EAU, True, 400)]

def svg(name, body, w=None, h=None):
    W = MX * 2 + (9.7 - LON0) * C * K
    H = MY + (LAT0 - 41.2) * K
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.0f}">\n' + '\n'.join(body) + '\n</svg>\n'
    open(os.path.join(OUT, name + '.svg'), 'w').write(s)

# Positions des étiquettes des villes (décalage x, y, ancrage)
LBL = {'Paris':(9,-6,'start'),'Lyon':(8,5,'start'),'Marseille':(4,18,'middle'),'Lille':(8,-4,'start'),'Toulouse':(-8,5,'end'),
       'Bordeaux':(8,5,'start'),'Nantes':(0,19,'middle'),'Strasbourg':(-7,-8,'end'),'Montpellier':(-2,19,'end'),'Rennes':(0,-10,'middle')}
FLBL = {'Seine':(49.15,0.95,'end'),'Loire':(47.70,0.10,'middle'),'Garonne':(44.12,0.25,'end'),'Rhône':(44.25,5.00,'start'),'Rhin':(48.10,8.05,'start')}
MLBL = {'Alpes':(44.70,7.35,'start'),'Pyrénées':(42.25,0.55,'middle'),'Massif central':(44.28,2.95,'middle'),'Jura':(46.60,5.85,'end'),'Vosges':(47.70,6.80,'end'),'Corse':(41.15,8.75,'middle')}

# Carte complète (cours)
b = base() + mers()
for n, a, c in VILLES:
    x, y = P(a, c); dx, dy, an = LBL[n]
    b.append(txt(x+dx, y+dy, n, 13, an))
for f, (a, c, an) in FLBL.items():
    x, y = P(a, c); b.append(txt(x, y, f, 13, an, EAU, True))
for m, (a, c, an) in MLBL.items():
    x, y = P(a, c); b.append(txt(x, y, m, 12, an, '#6b5530'))
svg('carte-france', b)

# Carte vide 1 : les villes numérotées (Paris donnée en exemple)
NUM1 = {'Paris':'Paris','Lyon':'1','Marseille':'2','Lille':'3','Toulouse':'4','Bordeaux':'5','Nantes':'6','Strasbourg':'7','Montpellier':'8','Rennes':'9'}
b = base(rivers=True, massifs=False) + mers()
for n, a, c in VILLES:
    x, y = P(a, c); dx, dy, an = LBL[n]
    b.append(txt(x+dx, y+dy, NUM1[n], 16 if n != 'Paris' else 13, an, None if n != 'Paris' else '#5b6475'))
svg('carte-villes-vide', b)

# Carte vide 2 : fleuves (lettres) et massifs (chiffres), Rhin donné en exemple
FL2 = {'Seine':'A','Loire':'B','Garonne':'C','Rhône':'D','Rhin':'Rhin'}
MA2 = {'Alpes':'1','Pyrénées':'2','Massif central':'3','Jura':'4','Vosges':'5','Corse':None}
b = base(villes=False) + mers()
for f, (a, c, an) in FLBL.items():
    x, y = P(a, c); b.append(txt(x, y, FL2[f], 16 if f != 'Rhin' else 13, an, EAU, f == 'Rhin'))
for m, (a, c, an) in MLBL.items():
    if MA2[m]:
        x, y = P(a, c); b.append(txt(x, y, MA2[m], 16, an, '#6b5530'))
svg('carte-relief-vide', b)

# Carte vide 3 (feuille 2) : mélange, autre numérotation
b = base() + mers()
MIX_V = {'Bordeaux':'1','Strasbourg':'2','Lille':'3','Marseille':'4','Lyon':'5'}
for n, a, c in VILLES:
    if n in MIX_V:
        x, y = P(a, c); dx, dy, an = LBL[n]; b.append(txt(x+dx, y+dy, MIX_V[n], 16, an))
MIX_F = {'Loire':'A','Seine':'B','Rhône':'C','Garonne':'D'}
for f, (a, c, an) in FLBL.items():
    if f in MIX_F:
        x, y = P(a, c); b.append(txt(x, y, MIX_F[f], 16, an, EAU))
MIX_M = {'Massif central':'E','Pyrénées':'F'}
for m, (a, c, an) in MLBL.items():
    if m in MIX_M:
        x, y = P(a, c); b.append(txt(x, y, MIX_M[m], 16, an, '#6b5530'))
svg('carte-melange-vide', b)
