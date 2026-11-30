import os

# Figures SVG de S13, S14, S16 et S17, écrites dans le dossier figures/ de chaque chapitre
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "chapitres", "3eme-2026-2027", "svt")
S13 = f"{BASE}/S13-alimentation-digestion-microbiote/figures"
S14 = f"{BASE}/S14-respiration-circulation-effort/figures"
S16 = f"{BASE}/S16-microbes-immunite/figures"
S17 = f"{BASE}/S17-vaccination-antibiotiques/figures"


def write(folder, name, w, h, body, x0=0):
    os.makedirs(folder, exist_ok=True)
    with open(f"{folder}/{name}.svg", "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} 0 {w - x0} {h}">\n{body}\n</svg>\n')


def arrow_head(x, y, dx, dy, color, size=7):
    # pointe pleine en (x, y), orientée selon (dx, dy)
    import math
    n = math.hypot(dx, dy)
    ux, uy = dx / n, dy / n
    px, py = -uy, ux
    a = (x - ux * size + px * size * 0.55, y - uy * size + py * size * 0.55)
    b = (x - ux * size - px * size * 0.55, y - uy * size - py * size * 0.55)
    return (f'<polygon points="{x:.1f},{y:.1f} {a[0]:.1f},{a[1]:.1f} {b[0]:.1f},{b[1]:.1f}" '
            f'style="fill:{color};stroke:{color};stroke-width:1"/>')


# ---------- S13 : appareil digestif ----------
def digestif(labels):
    p = []
    p.append('<line x1="160" y1="28" x2="168" y2="100" style="stroke:#b86b67;stroke-width:11"/>')
    p.append('<line x1="160" y1="28" x2="168" y2="100" style="stroke:#f0b2ac;stroke-width:8"/>')
    p.append('<path d="M150,172 C175,160 225,158 246,164 C246,176 214,180 192,182 C170,184 152,182 150,172 Z" style="fill:#f3d27c;stroke:#333;stroke-width:1"/>')
    p.append('<path d="M62,98 C85,80 160,78 182,92 C176,108 150,122 118,132 C92,140 68,134 62,118 Z" style="fill:#c98a6e;stroke:#333;stroke-width:1"/>')
    p.append('<path d="M166,96 C185,82 230,88 236,116 C242,144 218,166 190,166 C174,166 164,158 166,146 C180,140 186,124 172,112 Z" style="fill:#f0a8a0;stroke:#333;stroke-width:1"/>')
    grele = ("M167,152 C156,162 154,176 158,188 C161,198 170,205 182,207 L208,207 Q222,214 208,221 L128,221 "
             "Q114,229 128,237 L208,237 Q222,245 208,253 L128,253 Q114,261 128,269 L208,269 Q222,277 200,282 L112,284")
    p.append(f'<path d="{grele}" style="stroke:#b86b67;stroke-width:10;fill:none"/>')
    p.append(f'<path d="{grele}" style="stroke:#f6c4c0;stroke-width:7;fill:none"/>')
    colon = "M108,292 L108,200 Q108,190 118,190 L234,190 Q246,190 246,202 L246,282 Q246,298 224,300 L178,302 Q166,303 166,312 L166,318"
    p.append(f'<path d="{colon}" style="stroke:#8a5a44;stroke-width:16;fill:none"/>')
    p.append(f'<path d="{colon}" style="stroke:#d9a77f;stroke-width:13;fill:none"/>')
    p.append('<path d="M142,22 C150,14 170,14 178,22 C170,30 150,30 142,22 Z" style="fill:#e57f7f;stroke:#333;stroke-width:1"/>')
    # repères : (nom, point sur l'organe, point du texte, côté)
    marks = [
        ("bouche", (180, 22), (258, 22), "d"),
        ("œsophage", (168, 64), (258, 64), "d"),
        ("foie", (70, 110), (46, 110), "g"),
        ("estomac", (236, 118), (258, 118), "d"),
        ("pancréas", (246, 170), (258, 170), "d"),
        ("intestin grêle", (128, 245), (96, 245), "g"),
        ("gros intestin", (254, 240), (258, 240), "d"),
        ("anus", (172, 318), (258, 318), "d"),
    ]
    for i, (nom, (x1, y1), (x2, y2), side) in enumerate(marks, 1):
        p.append(f'<line class="fin" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>')
        txt = nom if labels else str(i)
        big = '' if labels else ' style="font-size:20px"'
        dy = 4 if labels else 7
        if side == "d":
            p.append(f'<text x="{x2 + 4}" y="{y2 + dy}"{big}>{txt}</text>')
        else:
            p.append(f'<text x="{x2 - 4}" y="{y2 + dy}" text-anchor="end"{big}>{txt}</text>')
    return "\n".join(p)


write(S13, "appareil-digestif", 350, 330, digestif(True))
write(S13, "appareil-digestif-numeros", 290, 330, digestif(False), x0=10)


# ---------- S14 : poumons et alvéole ----------
def poumons(labels):
    p = []
    rouge, fonce = "#c62828", "#7a1f2b"
    # poumons
    p.append('<path d="M76,70 C52,62 22,110 18,168 C16,196 42,204 74,192 C82,188 82,176 82,160 L82,82 Z" style="fill:#f7c6c0;stroke:#333;stroke-width:1"/>')
    p.append('<path d="M104,70 C128,62 156,110 160,168 C162,196 136,204 108,192 C100,186 112,176 104,166 C100,160 98,150 98,140 L98,82 Z" style="fill:#f7c6c0;stroke:#333;stroke-width:1"/>')
    # trachée et bronches
    tube = "M90,8 L90,66 M90,66 C80,76 64,86 52,104 M52,104 L42,140 M52,104 L62,132 M90,66 C100,76 116,86 128,104 M128,104 L138,140 M128,104 L118,132"
    p.append(f'<path d="{tube}" style="stroke:#7d5a50;stroke-width:9;fill:none"/>')
    p.append(f'<path d="{tube}" style="stroke:#f3e2d6;stroke-width:6;fill:none"/>')
    # loupe
    p.append('<circle cx="42" cy="146" r="9" style="fill:none;stroke:#333;stroke-width:1.2"/>')
    p.append('<line class="pointille" x1="50" y1="140" x2="214" y2="52"/>')
    p.append('<line class="pointille" x1="50" y1="152" x2="214" y2="190"/>')
    p.append('<circle cx="275" cy="121" r="72" style="fill:#fbfbfb;stroke:#333;stroke-width:1.2"/>')
    # bronchiole et alvéole
    p.append('<path d="M226,78 L248,96" style="stroke:#7d5a50;stroke-width:15;fill:none"/>')
    p.append('<path d="M226,78 L248,96" style="stroke:#f3e2d6;stroke-width:12;fill:none"/>')
    p.append('<circle cx="268" cy="118" r="32" style="fill:#fde4dc;stroke:#7d5a50;stroke-width:1.6"/>')
    # capillaire autour de l'alvéole
    cap = "M234,176 C254,170 272,166 292,164 C316,160 322,132 316,110 C312,96 310,84 322,76"
    p.append(f'<path d="{cap}" style="stroke:{fonce};stroke-width:12;fill:none"/>')
    p.append(f'<path d="{cap}" style="stroke:{rouge};stroke-width:9;fill:none"/>')
    # échanges de gaz
    p.append(f'<line x1="280" y1="132" x2="298" y2="150" style="stroke:#1d4ed8;stroke-width:2"/>')
    p.append(arrow_head(301, 153, 1, 1, "#1d4ed8"))
    p.append(f'<line x1="312" y1="112" x2="292" y2="114" style="stroke:#374151;stroke-width:2"/>')
    p.append(arrow_head(288, 114.4, -1, 0.1, "#374151"))
    p.append(arrow_head(325, 71, 0.6, -1, rouge, 8))
    if labels:
        p.append('<text x="246" y="122" class="mesure" style="font-size:11px">air</text>')
        p.append('<text x="262" y="142" style="font-size:11px;fill:#1d4ed8">O₂</text>')
        p.append('<text x="266" y="108" style="font-size:11px;fill:#374151">CO₂</text>')
    marks = [
        ("trachée", (96, 30), (120, 30), "d"),
        ("bronche", (66, 82), (40, 70), "g"),
        ("poumon", (30, 160), (20, 212), "g0"),
        ("alvéole", (252, 92), (240, 34), "c"),
        ("capillaire sanguin", (246, 172), (240, 210), "c"),
        ("6", (276, 128), (276, 128), "x"),
        ("7", (300, 110), (300, 110), "x"),
    ]
    for i, (nom, (x1, y1), (x2, y2), side) in enumerate(marks, 1):
        if side == "x":
            if not labels:
                if nom == "6":
                    p.append('<text x="266" y="142">6</text>')
                else:
                    p.append('<text x="274" y="110">7</text>')
            continue
        p.append(f'<line class="fin" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>')
        txt = nom if labels else str(i)
        if side == "d":
            p.append(f'<text x="{x2 + 4}" y="{y2 + 4}">{txt}</text>')
        elif side == "g":
            p.append(f'<text x="{x2 - 4}" y="{y2 + 4}" text-anchor="end">{txt}</text>')
        elif side == "g0":
            p.append(f'<text x="{x2}" y="{y2 + 12}" text-anchor="start">{txt}</text>')
        else:
            dy = -4 if y2 < y1 else 13
            p.append(f'<text x="{x2}" y="{y2 + dy}" text-anchor="middle">{txt}</text>')
    return "\n".join(p)


write(S14, "poumons", 350, 230, poumons(True), x0=-26)
write(S14, "poumons-numeros", 350, 230, poumons(False), x0=-10)


# ---------- S14 : double circulation ----------
def circulation(colored):
    rouge, fonce, gris = "#d32f2f", "#6d1f2c", "#6b7280"
    riche = rouge if colored else gris
    pauvre = fonce if colored else gris
    p = []
    p.append('<rect x="66" y="6" width="168" height="40" rx="8" style="fill:#fde4dc;stroke:#333;stroke-width:1.2"/>')
    p.append('<text x="150" y="32" text-anchor="middle" style="font-size:17px">poumons</text>')
    p.append('<rect x="66" y="210" width="168" height="44" rx="8" style="fill:#eef5e3;stroke:#333;stroke-width:1.2"/>')
    p.append('<text x="150" y="230" text-anchor="middle" style="font-size:17px">organes</text>')
    p.append('<text x="150" y="247" text-anchor="middle" class="mesure" style="font-size:13px">(muscles, cerveau…)</text>')
    p.append('<rect x="84" y="100" width="64" height="58" rx="10" style="fill:#f8d7da;stroke:#333;stroke-width:1.2"/>')
    p.append('<rect x="152" y="100" width="64" height="58" rx="10" style="fill:#f8d7da;stroke:#333;stroke-width:1.2"/>')
    p.append('<text x="116" y="125" text-anchor="middle" style="font-size:15px">cœur</text>')
    p.append('<text x="116" y="143" text-anchor="middle" style="font-size:15px">droit</text>')
    p.append('<text x="184" y="125" text-anchor="middle" style="font-size:15px">cœur</text>')
    p.append('<text x="184" y="143" text-anchor="middle" style="font-size:15px">gauche</text>')
    w = 4.5
    p.append(f'<polyline points="110,100 110,46" style="stroke:{pauvre};stroke-width:{w};fill:none"/>')
    p.append(arrow_head(110, 66, 0, -1, pauvre, 10))
    p.append(f'<polyline points="190,46 190,100" style="stroke:{riche};stroke-width:{w};fill:none"/>')
    p.append(arrow_head(190, 80, 0, 1, riche, 10))
    p.append(f'<polyline points="216,129 266,129 266,232 234,232" style="stroke:{riche};stroke-width:{w};fill:none"/>')
    p.append(arrow_head(266, 186, 0, 1, riche, 10))
    p.append(f'<polyline points="66,232 34,232 34,129 84,129" style="stroke:{pauvre};stroke-width:{w};fill:none"/>')
    p.append(arrow_head(34, 176, 0, -1, pauvre, 10))
    if colored:
        p.append('<text x="102" y="80" text-anchor="end" class="mesure" style="font-size:14px">artère</text>')
        p.append('<text x="198" y="80" class="mesure" style="font-size:14px">veine</text>')
        p.append('<text x="272" y="160" class="mesure" style="font-size:14px">artère</text>')
        p.append('<text x="28" y="160" text-anchor="end" class="mesure" style="font-size:14px">veine</text>')
        p.append(f'<line x1="6" y1="276" x2="30" y2="276" style="stroke:{rouge};stroke-width:5"/>')
        p.append('<text x="35" y="281" class="mesure" style="font-size:14px">riche en O₂</text>')
        p.append(f'<line x1="160" y1="276" x2="184" y2="276" style="stroke:{fonce};stroke-width:5"/>')
        p.append('<text x="189" y="281" class="mesure" style="font-size:14px">pauvre en O₂</text>')
    else:
        p.append('<text x="100" y="82" text-anchor="end" style="font-size:18px">1</text>')
        p.append('<text x="200" y="82" style="font-size:18px">2</text>')
        p.append('<text x="276" y="192" style="font-size:18px">3</text>')
        p.append('<text x="24" y="192" text-anchor="end" style="font-size:18px">4</text>')
    h = 288 if colored else 258
    return h, "\n".join(p)


h, b = circulation(True)
write(S14, "double-circulation", 300, h, b)
h, b = circulation(False)
write(S14, "double-circulation-numeros", 300, h, b)


# ---------- S14 : fréquence cardiaque à l'effort ----------
def graph_fc():
    X = lambda t: 50 + t * 9.5
    Y = lambda f: 180 - (f - 40) * 0.9
    p = []
    p.append(f'<rect x="{X(5)}" y="{Y(190)}" width="{X(15) - X(5)}" height="{Y(40) - Y(190)}" style="fill:#eef5e3;stroke:none"/>')
    for f in range(60, 200, 20):
        p.append(f'<line class="pointille" x1="50" y1="{Y(f)}" x2="{X(30)}" y2="{Y(f)}"/>')
        p.append(f'<text class="mesure" x="44" y="{Y(f) + 4}" text-anchor="end">{f}</text>')
    for t in range(5, 31, 5):
        p.append(f'<line class="pointille" x1="{X(t)}" y1="{Y(40)}" x2="{X(t)}" y2="{Y(190)}"/>')
    for t in range(0, 31, 5):
        p.append(f'<text class="mesure" x="{X(t)}" y="{Y(40) + 16}" text-anchor="middle">{t}</text>')
    p.append(f'<line x1="50" y1="{Y(40)}" x2="{X(30) + 6}" y2="{Y(40)}"/>')
    p.append(f'<line x1="50" y1="{Y(40)}" x2="50" y2="{Y(190) - 6}"/>')
    p.append(f'<text class="mesure" x="44" y="{Y(40) + 4}" text-anchor="end">40</text>')
    a = [(0, 60), (5, 60), (6, 105), (7, 128), (8, 137), (9, 140), (15, 140), (16, 110), (17, 85), (18, 70), (19, 63), (20, 60), (30, 60)]
    b = [(0, 80), (5, 80), (6, 125), (7, 152), (8, 165), (9, 170), (15, 170), (16, 152), (17, 138), (18, 126), (19, 116), (20, 107), (21, 99), (22, 93), (23, 88), (24, 84), (25, 80), (30, 80)]
    pa = " ".join(f"{X(t):.1f},{Y(f):.1f}" for t, f in a)
    pb = " ".join(f"{X(t):.1f},{Y(f):.1f}" for t, f in b)
    p.append(f'<polyline class="acc" points="{pa}"/>')
    p.append(f'<polyline points="{pb}" style="stroke:#1d2433;stroke-width:2.2;stroke-dasharray:6 4;fill:none"/>')
    p.append(f'<text class="mesure" x="{X(15)}" y="{Y(40) + 30}" text-anchor="middle">Temps (min)</text>')
    p.append(f'<text class="mesure" x="12" y="{Y(115)}" text-anchor="middle" transform="rotate(-90 12 {Y(115)})">Fréquence cardiaque (bpm)</text>')
    # légende
    ly = 14
    p.append(f'<line class="acc" x1="60" y1="{ly}" x2="82" y2="{ly}"/>')
    p.append(f'<text class="mesure" x="87" y="{ly + 4}" style="font-size:11px">élève A</text>')
    p.append(f'<line x1="140" y1="{ly}" x2="162" y2="{ly}" style="stroke:#1d2433;stroke-width:2.2;stroke-dasharray:6 4"/>')
    p.append(f'<text class="mesure" x="167" y="{ly + 4}" style="font-size:11px">élève B</text>')
    p.append(f'<rect x="222" y="{ly - 6}" width="20" height="12" style="fill:#eef5e3;stroke:none"/>')
    p.append(f'<text class="mesure" x="247" y="{ly + 4}" style="font-size:11px">effort</text>')
    return "\n".join(p)


write(S14, "frequence-cardiaque", 350, 220, graph_fc())


# ---------- S16 : phagocytose ----------
def phagocytose(labels):
    cell = "fill:#dbe8f5;stroke:#4a6b8a;stroke-width:1.4"
    noyau = "fill:#8fa9cf;stroke:#4a6b8a;stroke-width:1"
    bact = "fill:#8bc34a;stroke:#4e7a1e;stroke-width:1.2"
    p = []
    cy = 66
    # 1 adhésion
    p.append(f'<circle cx="50" cy="{cy}" r="30" style="{cell}"/>')
    p.append(f'<path d="M38,{cy+14} C42,{cy+6} 58,{cy+6} 62,{cy+14} C58,{cy+22} 42,{cy+22} 38,{cy+14} Z" style="{noyau}"/>')
    p.append(f'<rect x="62" y="28" width="24" height="11" rx="5.5" transform="rotate(-35 74 33)" style="{bact}"/>')
    # 2 ingestion
    c2 = f"M117,{cy} A30,30 0 1 0 177,{cy} C177,{cy-14} 172,{cy-22} 170,{cy-34} Q168,{cy-46} 160,{cy-42} Q156,{cy-30} 147,{cy-28} Q138,{cy-30} 134,{cy-42} Q126,{cy-46} 124,{cy-34} C122,{cy-22} 117,{cy-14} 117,{cy} Z"
    p.append(f'<path d="{c2}" style="{cell}"/>')
    p.append(f'<path d="M135,{cy+14} C139,{cy+6} 155,{cy+6} 159,{cy+14} C155,{cy+22} 139,{cy+22} 135,{cy+14} Z" style="{noyau}"/>')
    p.append(f'<rect x="135" y="{cy-44}" width="24" height="11" rx="5.5" style="{bact}"/>')
    # 3 digestion
    p.append(f'<circle cx="240" cy="{cy}" r="30" style="{cell}"/>')
    p.append(f'<path d="M228,{cy+14} C232,{cy+6} 248,{cy+6} 252,{cy+14} C248,{cy+22} 232,{cy+22} 228,{cy+14} Z" style="{noyau}"/>')
    p.append(f'<circle cx="240" cy="{cy-10}" r="13" style="fill:#fff6cf;stroke:#b08a2e;stroke-width:1"/>')
    p.append(f'<rect x="231" y="{cy-15}" width="9" height="7" rx="3" style="{bact}"/>')
    p.append(f'<rect x="242" y="{cy-11}" width="8" height="6" rx="3" style="{bact}"/>')
    p.append(f'<rect x="235" y="{cy-6}" width="6" height="5" rx="2.5" style="{bact}"/>')
    # 4 rejet
    p.append(f'<circle cx="335" cy="{cy}" r="30" style="{cell}"/>')
    p.append(f'<path d="M323,{cy+14} C327,{cy+6} 343,{cy+6} 347,{cy+14} C343,{cy+22} 327,{cy+22} 323,{cy+14} Z" style="{noyau}"/>')
    for (x, y) in [(352, 26), (360, 34), (346, 20), (364, 24)]:
        p.append(f'<circle cx="{x}" cy="{y}" r="2.6" style="fill:#4e7a1e"/>')
    p.append(f'<line x1="348" y1="40" x2="356" y2="31" style="stroke:#4e7a1e;stroke-width:1.4"/>')
    p.append(arrow_head(358, 29, 1, -1.1, "#4e7a1e", 5))
    # flèches entre les étapes
    for x in (86, 183, 277):
        p.append(f'<line x1="{x}" y1="{cy}" x2="{x + 18}" y2="{cy}" style="stroke:#333;stroke-width:1.6"/>')
        p.append(arrow_head(x + 22, cy, 1, 0, "#333", 7))
    names = [("adhésion",), ("ingestion",), ("digestion",), ("rejet", "des déchets")]
    for i, (x, n) in enumerate(zip((50, 147, 240, 335), names), 1):
        if labels:
            p.append(f'<text x="{x}" y="116" text-anchor="middle">{i}. {n[0]}</text>')
            if len(n) > 1:
                p.append(f'<text x="{x}" y="130" text-anchor="middle">{n[1]}</text>')
        else:
            p.append(f'<text x="{x}" y="116" text-anchor="middle">{i}</text>')
    if labels:
        p.append('<text x="96" y="16" class="mesure" style="font-size:11px">bactérie</text>')
        p.append('<text x="50" y="60" class="mesure" text-anchor="middle" style="font-size:10px">phagocyte</text>')
    return "\n".join(p)


write(S16, "phagocytose", 380, 134, phagocytose(True))
write(S16, "phagocytose-numeros", 380, 122, phagocytose(False))


# ---------- S16 : virus et anticorps ----------
def graph_infection():
    X = lambda d: 50 + d * 14
    Y = lambda v: 176 - v * 1.4
    p = []
    for v in range(20, 101, 20):
        p.append(f'<line class="pointille" x1="50" y1="{Y(v)}" x2="{X(20)}" y2="{Y(v)}"/>')
        p.append(f'<text class="mesure" x="44" y="{Y(v) + 4}" text-anchor="end">{v}</text>')
    for d in range(2, 21, 2):
        p.append(f'<line class="pointille" x1="{X(d)}" y1="{Y(0)}" x2="{X(d)}" y2="{Y(100)}"/>')
    for d in range(0, 21, 2):
        p.append(f'<text class="mesure" x="{X(d)}" y="{Y(0) + 16}" text-anchor="middle">{d}</text>')
    p.append(f'<line x1="50" y1="{Y(0)}" x2="{X(20) + 6}" y2="{Y(0)}"/>')
    p.append(f'<line x1="50" y1="{Y(0)}" x2="50" y2="{Y(100) - 8}"/>')
    p.append(f'<text class="mesure" x="44" y="{Y(0) + 4}" text-anchor="end">0</text>')
    virus = [(0, 2), (1, 8), (2, 24), (3, 48), (4, 70), (5, 80), (6, 74), (7, 58), (8, 38), (9, 20), (10, 9), (11, 3), (12, 0), (20, 0)]
    ac = [(0, 0), (6, 0), (7, 8), (8, 22), (9, 38), (10, 52), (11, 64), (12, 72), (13, 77), (14, 80), (20, 80)]
    pv = " ".join(f"{X(d):.1f},{Y(v):.1f}" for d, v in virus)
    pa = " ".join(f"{X(d):.1f},{Y(v):.1f}" for d, v in ac)
    p.append(f'<polyline points="{pv}" style="stroke:#1d2433;stroke-width:2.2;stroke-dasharray:6 4;fill:none"/>')
    p.append(f'<polyline class="acc" points="{pa}"/>')
    p.append(f'<text class="mesure" x="{X(10)}" y="{Y(0) + 30}" text-anchor="middle">Jours après la contamination</text>')
    p.append(f'<text class="mesure" x="12" y="{Y(50)}" text-anchor="middle" transform="rotate(-90 12 {Y(50)})">Quantité (unités arbitraires)</text>')
    ly = 14
    p.append(f'<line x1="60" y1="{ly}" x2="82" y2="{ly}" style="stroke:#1d2433;stroke-width:2.2;stroke-dasharray:6 4"/>')
    p.append(f'<text class="mesure" x="87" y="{ly + 4}" style="font-size:11px">virus</text>')
    p.append(f'<line class="acc" x1="140" y1="{ly}" x2="162" y2="{ly}"/>')
    p.append(f'<text class="mesure" x="167" y="{ly + 4}" style="font-size:11px">anticorps</text>')
    return "\n".join(p)


write(S16, "virus-anticorps", 350, 216, graph_infection())


# ---------- S17 : mémoire immunitaire ----------
def graph_memoire(valeurs):
    X = lambda d: 50 + d * 3
    Y = lambda a: 170 - a * 1.3
    p = []
    if valeurs:
        for a in range(10, 101, 10):
            p.append(f'<line class="pointille" x1="50" y1="{Y(a)}" x2="{X(90)}" y2="{Y(a)}"/>')
        for a in range(20, 101, 20):
            p.append(f'<text class="mesure" x="44" y="{Y(a) + 4}" text-anchor="end">{a}</text>')
        p.append(f'<text class="mesure" x="44" y="{Y(10) + 4}" text-anchor="end" style="font-size:10px">10</text>')
        for d in range(10, 91, 10):
            p.append(f'<line class="pointille" x1="{X(d)}" y1="{Y(0)}" x2="{X(d)}" y2="{Y(100)}"/>')
        for d in range(0, 91, 10):
            p.append(f'<text class="mesure" x="{X(d)}" y="{Y(0) + 16}" text-anchor="middle">{d}</text>')
        p.append(f'<text class="mesure" x="44" y="{Y(0) + 4}" text-anchor="end">0</text>')
    p.append(f'<line x1="50" y1="{Y(0)}" x2="{X(90) + 6}" y2="{Y(0)}"/>')
    p.append(f'<line x1="50" y1="{Y(0)}" x2="50" y2="{Y(100) - 8}"/>')
    pts = [(0, 0), (6, 0), (8, 2), (10, 5), (12, 8), (14, 10), (18, 10), (24, 8), (32, 6), (45, 3.5), (60, 2.5),
           (61, 6), (62, 22), (63, 48), (64, 72), (65, 90), (66, 98), (68, 100), (76, 100), (82, 96), (90, 90)]
    pp = " ".join(f"{X(d):.1f},{Y(a):.1f}" for d, a in pts)
    p.append(f'<polyline class="acc" points="{pp}"/>')
    for d, t1, t2 in ((0, "1er contact", "(vaccin)"), (60, "2e contact", "(vrai microbe)")):
        p.append(f'<line x1="{X(d)}" y1="{Y(0) + 34}" x2="{X(d)}" y2="{Y(0) + 22}" style="stroke:#1d2433;stroke-width:1.6"/>')
        p.append(arrow_head(X(d), Y(0) + 19, 0, -1, "#1d2433", 6))
        p.append(f'<text class="mesure" x="{X(d) + 6}" y="{Y(0) + 34}" style="font-size:11px">{t1} {t2}</text>')
    if valeurs:
        p.append(f'<text class="mesure" x="{X(45)}" y="{Y(0) + 52}" text-anchor="middle">Jours</text>')
        p.append(f'<text class="mesure" x="12" y="{Y(50)}" text-anchor="middle" transform="rotate(-90 12 {Y(50)})">Anticorps (unités arbitraires)</text>')
        return "\n".join(p), 230
    p.append(f'<text class="mesure" x="{X(88)}" y="{Y(0) - 6}" text-anchor="end" style="font-size:11px">temps</text>')
    p.append(f'<text class="mesure" x="56" y="{Y(100) - 2}" style="font-size:11px">quantité d\'anticorps</text>')
    p.append(f'<text x="{X(20)}" y="{Y(10) - 8}" style="font-size:11px">lente et faible</text>')
    p.append(f'<text x="{X(70)}" y="{Y(80)}" style="font-size:11px">rapide et forte</text>')
    return "\n".join(p), 212


b, h = graph_memoire(True)
write(S17, "memoire-valeurs", 340, h, b)
b, h = graph_memoire(False)
write(S17, "memoire", 340, h, b)


# ---------- S17 : antibiogramme ----------
def antibiogramme():
    p = []
    p.append('<circle cx="110" cy="100" r="92" style="fill:#e9eef2;stroke:#333;stroke-width:1.4"/>')
    p.append('<circle cx="110" cy="100" r="86" style="fill:#e6d9a8;stroke:#9c8a4a;stroke-width:1"/>')
    halos = [(62, 58, 34, "A"), (158, 58, 0, "B"), (62, 142, 15, "C"), (158, 142, 24, "D")]
    for x, y, r, _ in halos:
        if r:
            p.append(f'<circle cx="{x}" cy="{y}" r="{r}" style="fill:#fbf8ee;stroke:#c8bb8a;stroke-width:0.8"/>')
    for x, y, _, l in halos:
        p.append(f'<circle cx="{x}" cy="{y}" r="9" style="fill:#ffffff;stroke:#333;stroke-width:1"/>')
        p.append(f'<text x="{x}" y="{y + 4.5}" text-anchor="middle" style="font-size:11px">{l}</text>')
    p.append('<line class="fin" x1="62" y1="24" x2="62" y2="6"/>')
    p.append('<text class="mesure" x="66" y="10" style="font-size:10px">zone claire</text>')
    p.append('<line class="fin" x1="185" y1="92" x2="212" y2="78"/>')
    p.append('<text class="mesure" x="214" y="74" style="font-size:10px">bactéries</text>')
    return "\n".join(p)


write(S17, "antibiogramme", 280, 196, antibiogramme())
print("ok")
