import os
import random

# Figures SVG des chapitres S01 à S10 de SVT de 2nde, écrites dans le dossier figures/ de chaque chapitre
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "chapitres", "2nde-2026-2027", "svt")
S01 = f"{BASE}/S01-cellules-specialisees/figures"
S02 = f"{BASE}/S02-adn/figures"
S03 = f"{BASE}/S03-metabolisme-cellules/figures"
S06 = f"{BASE}/S06-forces-evolutives/figures"
S08 = f"{BASE}/S08-erosion/figures"
S09 = f"{BASE}/S09-sedimentation-roches-detritiques/figures"


def write(folder, name, w, h, body):
    os.makedirs(folder, exist_ok=True)
    with open(f"{folder}/{name}.svg", "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">\n{body}\n</svg>\n')


def label(p, x1, y1, x2, y2, txt, anchor="start", big=False):
    # trait de rappel du point (x1, y1) au texte posé en (x2, y2)
    p.append(f'<line class="fin" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>')
    dx = 4 if anchor == "start" else -4 if anchor == "end" else 0
    dy = -4 if anchor == "middle" else 4
    style = ' style="font-size:18px"' if big else ''
    p.append(f'<text x="{x2 + dx}" y="{y2 + dy + (3 if big else 0)}" text-anchor="{anchor}"{style}>{txt}</text>')


# ---------- S01 : cellule animale et cellule végétale ----------
def cellules(noms):
    p = []
    # cellule animale
    p.append('<path d="M40,110 C36,70 70,44 112,48 C152,52 176,80 170,116 C164,152 130,170 92,166 C58,162 42,140 40,110 Z" '
             'style="fill:#fde8e4;stroke:#7a4b45;stroke-width:2"/>')
    p.append('<circle cx="100" cy="106" r="20" style="fill:#d9c8f0;stroke:#5b3f8a;stroke-width:1.5"/>')
    p.append('<circle cx="104" cy="102" r="5" style="fill:#5b3f8a"/>')
    for cx, cy, rot in [(66, 90, 30), (140, 128, -20), (128, 72, 60)]:
        p.append(f'<ellipse cx="{cx}" cy="{cy}" rx="11" ry="5" transform="rotate({rot} {cx} {cy})" '
                 'style="fill:#f6b26b;stroke:#a0522d;stroke-width:1"/>')
    # cellule végétale
    p.append('<rect x="250" y="40" width="150" height="132" rx="6" style="fill:#e3f1d6;stroke:#6b8e23;stroke-width:5"/>')
    p.append('<rect x="256" y="46" width="138" height="120" rx="4" style="fill:none;stroke:#7a4b45;stroke-width:1.2"/>')
    p.append('<rect x="276" y="62" width="100" height="86" rx="18" style="fill:#d6ebf7;stroke:#4a7ea0;stroke-width:1.2"/>')
    p.append('<circle cx="380" cy="64" r="11" style="fill:#d9c8f0;stroke:#5b3f8a;stroke-width:1.5"/>')
    for cx, cy in [(266, 70), (266, 140), (318, 156), (360, 156), (386, 112)]:
        p.append(f'<ellipse cx="{cx}" cy="{cy}" rx="8" ry="4.5" style="fill:#4caf50;stroke:#2e7d32;stroke-width:1"/>')
    # la cellule végétale a aussi des mitochondries
    for cx, cy, rot in [(266, 105, 90), (318, 54, 0)]:
        p.append(f'<ellipse cx="{cx}" cy="{cy}" rx="8" ry="3.5" transform="rotate({rot} {cx} {cy})" '
                 'style="fill:#f6b26b;stroke:#a0522d;stroke-width:1"/>')
    p.append('<text class="mesure" x="105" y="216" text-anchor="middle">Cellule animale</text>')
    p.append('<text class="mesure" x="325" y="216" text-anchor="middle">Cellule végétale</text>')
    marks = [
        ("noyau", 104, 92, 130, 22, "start"),
        ("membrane", 60, 60, 20, 30, "start"),
        ("cytoplasme", 70, 140, 20, 186, "start"),
        ("mitochondrie", 140, 128, 150, 186, "start"),
        ("paroi", 250, 60, 220, 22, "start"),
        ("chloroplaste", 386, 112, 412, 112, "start"),
        ("vacuole", 326, 105, 412, 168, "start"),
    ]
    for i, (nom, x1, y1, x2, y2, anchor) in enumerate(marks, 1):
        label(p, x1, y1, x2, y2, nom if noms else str(i), anchor, big=not noms)
    return "\n".join(p)


write(S01, "cellules", 500, 224, cellules(True))
write(S01, "cellules-numeros", 500, 224, cellules(False))


# ---------- S02 : ADN déroulé ----------
COULEUR = {"A": "#e57373", "T": "#64b5f6", "C": "#ffd54f", "G": "#81c784"}
PAIRE = {"A": "T", "T": "A", "C": "G", "G": "C"}


def adn(brin, trous=None):
    p = []
    x0, pas, haut, bas = 50, 40, 46, 134
    n = len(brin)
    p.append(f'<line x1="{x0 - 22}" y1="{haut}" x2="{x0 + pas * (n - 1) + 22}" y2="{haut}" style="stroke:#555;stroke-width:5"/>')
    p.append(f'<line x1="{x0 - 22}" y1="{bas}" x2="{x0 + pas * (n - 1) + 22}" y2="{bas}" style="stroke:#555;stroke-width:5"/>')
    for i, b in enumerate(brin):
        x = x0 + pas * i
        c = PAIRE[b]
        p.append(f'<rect x="{x - 9}" y="{haut + 3}" width="18" height="40" style="fill:{COULEUR[b]};stroke:#333;stroke-width:1"/>')
        p.append(f'<text x="{x}" y="{haut + 28}" text-anchor="middle">{b}</text>')
        if trous and i in trous:
            p.append(f'<rect x="{x - 9}" y="{bas - 43}" width="18" height="40" style="fill:#fff;stroke:#333;stroke-width:1;stroke-dasharray:3 2"/>')
            p.append(f'<text x="{x}" y="{bas + 26}" text-anchor="middle" style="font-size:17px">{trous[i]}</text>')
        else:
            p.append(f'<rect x="{x - 9}" y="{bas - 43}" width="18" height="40" style="fill:{COULEUR[c]};stroke:#333;stroke-width:1"/>')
            p.append(f'<text x="{x}" y="{bas - 18}" text-anchor="middle">{c}</text>')
    xe = x0 + pas * (n - 1) + 22
    if trous is None:
        p.append(f'<text class="mesure" x="{xe + 6}" y="{haut + 4}">brin 1</text>')
        p.append(f'<text class="mesure" x="{xe + 6}" y="{bas + 4}">brin 2</text>')
        # un nucléotide entouré
        p.append(f'<rect class="pointille" x="{x0 - 15}" y="{haut - 8}" width="30" height="50" style="fill:none"/>')
        p.append(f'<line class="fin" x1="{x0}" y1="{haut - 8}" x2="{x0 + 30}" y2="14"/>')
        p.append(f'<text class="mesure" x="{x0 + 34}" y="17">un nucléotide</text>')
        p.append(f'<line class="fin" x1="{x0 + pas * 3}" y1="{bas + 4}" x2="{x0 + pas * 3}" y2="160"/>')
        p.append(f'<text class="mesure" x="{x0 + pas * 3}" y="174" text-anchor="middle">une paire de bases complémentaires</text>')
    else:
        p.append(f'<text class="mesure" x="{xe + 6}" y="{haut + 4}">brin 1</text>')
        p.append(f'<text class="mesure" x="{xe + 6}" y="{bas + 4}">brin 2</text>')
    return "\n".join(p)


write(S02, "adn", 420, 182, adn("ATGCTA"))
write(S02, "adn-trous", 420, 160, adn("GCATTG", {1: "1", 2: "2", 4: "3"}))


# ---------- S03 : dioxygène d'une suspension de chlorelles, lumière puis obscurité ----------
def graphe_o2():
    p = []
    x0, y0, w, h = 60, 180, 340, 150      # origine, largeur et hauteur du tracé
    tmax, vmin, vmax = 20, 7, 11

    def X(t):
        return x0 + w * t / tmax

    def Y(v):
        return y0 - h * (v - vmin) / (vmax - vmin)

    p.append(f'<rect x="{X(10)}" y="{y0 - h}" width="{w / 2}" height="{h}" style="fill:#d6d6dc;stroke:none"/>')
    p.append(f'<text class="mesure" x="{X(5)}" y="{y0 - h - 6}" text-anchor="middle">lumière</text>')
    p.append(f'<text class="mesure" x="{X(15)}" y="{y0 - h - 6}" text-anchor="middle">obscurité</text>')
    for t in range(0, 21, 2):
        p.append(f'<line x1="{X(t)}" y1="{y0}" x2="{X(t)}" y2="{y0 - h}" style="stroke:#c4c9d4;stroke-width:0.6"/>')
        if t % 4 == 0:
            p.append(f'<text class="mesure" x="{X(t)}" y="{y0 + 15}" text-anchor="middle">{t}</text>')
    for k in range(0, 9):
        v = vmin + k * 0.5
        p.append(f'<line x1="{x0}" y1="{Y(v):.1f}" x2="{x0 + w}" y2="{Y(v):.1f}" style="stroke:#c4c9d4;stroke-width:0.6"/>')
        if k % 2 == 0:
            p.append(f'<text class="mesure" x="{x0 - 5}" y="{Y(v) + 4:.1f}" text-anchor="end">{int(v)}</text>')
    p.append(f'<line x1="{x0}" y1="{y0}" x2="{x0 + w + 6}" y2="{y0}"/>')
    p.append(f'<line x1="{x0}" y1="{y0}" x2="{x0}" y2="{y0 - h - 4}"/>')
    pts = [(0, 8), (10, 10), (20, 9)]
    p.append('<polyline class="acc" points="' + " ".join(f"{X(t):.1f},{Y(v):.1f}" for t, v in pts) + '"/>')
    p.append(f'<text class="mesure" x="{x0 + w / 2}" y="{y0 + 32}" text-anchor="middle">Temps (min)</text>')
    p.append(f'<text class="mesure" transform="rotate(-90 16 {y0 - h / 2})" x="16" y="{y0 - h / 2}" text-anchor="middle">Dioxygène (mg/L)</text>')
    return "\n".join(p)


write(S03, "dioxygene", 420, 222, graphe_o2())


# ---------- S06 : dérive génétique simulée (modèle de Wright-Fisher) ----------
def simule(n_individus, generations, graine):
    rng = random.Random(graine)
    copies = 2 * n_individus
    p, suite = 0.5, [0.5]
    for _ in range(generations):
        k = sum(1 for _ in range(copies) if rng.random() < p)
        p = k / copies
        suite.append(p)
    return suite


def graphe_derive():
    p = []
    gens = 40
    couleurs = ["#c62828", "#1565c0", "#2e7d32", "#ef6c00"]
    panneaux = [("Population de 10 individus", 10, [4, 9, 1, 29], 60),
                ("Population de 1 000 individus", 1000, [1, 2, 3, 4], 300)]
    for titre, n, graines, x0 in panneaux:
        y0, w, h = 175, 200, 130

        def X(g):
            return x0 + w * g / gens

        def Y(f):
            return y0 - h * f

        p.append(f'<text class="mesure" x="{x0 + w / 2}" y="22" text-anchor="middle">{titre}</text>')
        for f in (0, 0.5, 1):
            p.append(f'<line x1="{x0}" y1="{Y(f)}" x2="{x0 + w}" y2="{Y(f)}" style="stroke:#c4c9d4;stroke-width:0.6"/>')
            p.append(f'<text class="mesure" x="{x0 - 5}" y="{Y(f) + 4}" text-anchor="end">{str(f).replace(".", ",")}</text>')
        for g in range(0, gens + 1, 10):
            p.append(f'<text class="mesure" x="{X(g)}" y="{y0 + 15}" text-anchor="middle">{g}</text>')
        p.append(f'<line x1="{x0}" y1="{y0}" x2="{x0 + w + 4}" y2="{y0}"/>')
        p.append(f'<line x1="{x0}" y1="{y0}" x2="{x0}" y2="{y0 - h - 4}"/>')
        for graine, c in zip(graines, couleurs):
            suite = simule(n, gens, graine)
            pts = " ".join(f"{X(g):.1f},{Y(f):.1f}" for g, f in enumerate(suite))
            p.append(f'<polyline points="{pts}" style="stroke:{c};stroke-width:1.8;fill:none"/>')
        p.append(f'<text class="mesure" x="{x0 + w / 2}" y="{y0 + 31}" text-anchor="middle">Générations</text>')
    p.append('<text class="mesure" transform="rotate(-90 14 110)" x="14" y="110" text-anchor="middle">Fréquence de l\'allèle</text>')
    return "\n".join(p)


write(S06, "derive", 520, 215, graphe_derive())


# ---------- S08 : de la montagne à la mer ----------
def paysage(noms):
    p = []
    sol = "M10,40 L40,30 L70,52 L100,44 C140,80 190,118 250,136 C290,146 320,150 350,152 L350,200 L10,200 Z"
    p.append(f'<path d="{sol}" style="fill:#d7c4a3;stroke:#6d5a3c;stroke-width:1.5"/>')
    p.append('<rect x="350" y="152" width="140" height="48" style="fill:#bfe0f5;stroke:none"/>')
    p.append('<line x1="350" y1="152" x2="490" y2="152" style="stroke:#4a7ea0;stroke-width:1.5"/>')
    # rivière
    p.append('<path d="M96,48 C140,84 190,120 250,134 C290,143 320,148 352,150" style="stroke:#3b82c4;stroke-width:4;fill:none"/>')
    # blocs anguleux en montagne
    for x, y in [(52, 46), (66, 56), (84, 54)]:
        p.append(f'<polygon points="{x},{y} {x + 9},{y - 4} {x + 13},{y + 5} {x + 3},{y + 9}" style="fill:#9e8f7a;stroke:#4a3f30;stroke-width:1"/>')
    # galets arrondis le long du cours d'eau
    for x, y in [(170, 108), (196, 122), (222, 132)]:
        p.append(f'<ellipse cx="{x}" cy="{y + 8}" rx="6" ry="4" style="fill:#b5a58d;stroke:#4a3f30;stroke-width:1"/>')
    # couches de sédiments fins en mer
    for k, c in enumerate(["#e8dcc0", "#d9c9a6", "#e8dcc0"]):
        y = 176 + k * 8
        p.append(f'<path d="M352,{y} C390,{y - 3} 440,{y - 3} 488,{y}" style="stroke:{c};stroke-width:7;fill:none"/>')
    p.append('<text class="mesure" x="16" y="22">amont</text>')
    p.append('<text class="mesure" x="455" y="144" text-anchor="middle">aval (mer)</text>')
    marks = [
        ("altération, érosion", 70, 50, 130, 26),
        ("transport", 196, 124, 196, 76),
        ("sédimentation", 380, 182, 380, 108),
    ]
    for i, (nom, x1, y1, x2, y2) in enumerate(marks, 1):
        label(p, x1, y1, x2, y2, nom if noms else str(i), "middle" if x2 != 130 else "start", big=not noms)
    return "\n".join(p)


write(S08, "paysage", 500, 205, paysage(True))
write(S08, "paysage-numeros", 500, 205, paysage(False))


# ---------- S09 : trois roches détritiques vues à la loupe ----------
def roches(noms):
    p = []
    rng = random.Random(7)
    centres = [(80, 80), (240, 80), (400, 80)]
    titres = ["conglomérat", "grès", "pélite"] if noms else ["A", "B", "C"]
    fonds = ["#e3d5b8", "#efe0b9", "#c9c2b5"]
    for (cx, cy), titre, fond, k in zip(centres, titres, fonds, range(3)):
        p.append(f'<clipPath id="loupe{k}{int(noms)}"><circle cx="{cx}" cy="{cy}" r="62"/></clipPath>')
        p.append(f'<circle cx="{cx}" cy="{cy}" r="62" style="fill:{fond};stroke:none"/>')
        g = [f'<g clip-path="url(#loupe{k}{int(noms)})">']
        if k == 0:
            for _ in range(14):
                x, y = cx + rng.uniform(-60, 60), cy + rng.uniform(-60, 60)
                rx, ry = rng.uniform(9, 17), rng.uniform(7, 12)
                g.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" style="fill:#a1907a;stroke:#4a3f30;stroke-width:1"/>')
        elif k == 1:
            for i in range(-60, 61, 7):
                for j in range(-60, 61, 7):
                    x, y = cx + i + rng.uniform(-1.5, 1.5), cy + j + rng.uniform(-1.5, 1.5)
                    g.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="3" ry="2.6" style="fill:#d4b86a;stroke:#7d6a3a;stroke-width:0.5"/>')
        else:
            for _ in range(160):
                x, y = cx + rng.uniform(-60, 60), cy + rng.uniform(-60, 60)
                # 0,2 unité = 0,05 mm à l'échelle (40 unités pour 1 cm) : moins de 1/16 mm
                g.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="0.2" height="0.2" style="fill:#8a8378;stroke:none"/>')
        g.append('</g>')
        p.extend(g)
        p.append(f'<circle cx="{cx}" cy="{cy}" r="62" style="fill:none;stroke:#333;stroke-width:1.5"/>')
        p.append(f'<text x="{cx}" y="{cy + 84}" text-anchor="middle"{"" if noms else " style=\"font-size:18px\""}>{titre}</text>')
    p.append('<line x1="200" y1="190" x2="240" y2="190"/>')
    p.append('<text class="mesure" x="246" y="194">1 cm</text>')
    return "\n".join(p)


write(S09, "roches", 480, 200, roches(True))
write(S09, "roches-lettres", 480, 200, roches(False))
