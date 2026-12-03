"""Figures de SVT de 4ème : S04 (fécondation), S05 (effectif d'une population), S06 (appareils reproducteurs, cycle).

python3 scripts/figures/svt_4eme_reproduction.py <figures de S04> <figures de S05> <figures de S06>
"""
import os
import sys

OUT4, OUT5, OUT6 = sys.argv[1], sys.argv[2], sys.argv[3]
INK = "#1d2433"


def save(folder, name, w, h, body):
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, name + ".svg"), "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">\n' + "\n".join(body) + "\n</svg>\n")


def text(x, y, s, anchor="start", size=None, cls=None, color=None):
    a = "" if anchor == "start" else f' text-anchor="{anchor}"'
    c = f' class="{cls}"' if cls else ""
    st = []
    if size:
        st.append(f"font-size:{size}px")
    if color:
        st.append(f"fill:{color}")
    s_ = f' style="{";".join(st)}"' if st else ""
    return f'<text x="{x}" y="{y}"{a}{c}{s_}>{s}</text>'


def arrow(x1, y1, x2, y2, color=INK, width=1.6):
    import math
    n = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / n, (y2 - y1) / n
    px, py = -uy, ux
    s = 7
    a = (x2 - ux * s + px * s * 0.5, y2 - uy * s + py * s * 0.5)
    b = (x2 - ux * s - px * s * 0.5, y2 - uy * s - py * s * 0.5)
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2 - ux * 3:.1f}" y2="{y2 - uy * 3:.1f}" style="stroke:{color};stroke-width:{width}"/>\n'
            f'<polygon points="{x2},{y2} {a[0]:.1f},{a[1]:.1f} {b[0]:.1f},{b[1]:.1f}" style="fill:{color};stroke:{color};stroke-width:1"/>')


def leader(x1, y1, x2, y2):
    return f'<line class="fin" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>'


# ---------- S04 : de deux parents à un nouvel individu ----------
def fecondation(lab):
    big = None if lab["sperm"] != "1" else 18
    b = []
    for y, nom in ((14, "mâle"), (104, "femelle")):
        b.append(f'<rect x="4" y="{y}" width="64" height="26" rx="6" style="fill:#eef5fb;stroke:#5b6475;stroke-width:1.2"/>')
        b.append(text(36, y + 18, nom, "middle"))
    b.append(arrow(70, 27, 94, 27))
    b.append(arrow(70, 117, 100, 117))
    # spermatozoïde : flagelle ondulé puis tête
    b.append('<path d="M98,27 q2,-4 4,0 q2,4 4,0 q2,-4 4,0" style="stroke:#5b6475;stroke-width:1.4;fill:none"/>')
    b.append(f'<ellipse cx="117" cy="27" rx="7" ry="5" style="fill:#7aa7d9;stroke:{INK};stroke-width:1"/>')
    b.append(text(117, 54, lab["sperm"], "middle", big))
    # ovule
    b.append(f'<circle cx="118" cy="117" r="13" style="fill:#fde4dc;stroke:{INK};stroke-width:1.2"/>')
    b.append(f'<circle cx="118" cy="117" r="4" style="fill:#e58e8e;stroke:none"/>')
    b.append(text(118, 146, lab["ovule"], "middle", big))
    # rencontre des gamètes
    b.append(arrow(126, 31, 222, 68))
    b.append(arrow(132, 110, 222, 76))
    b.append(text(160, 76, lab["fec"], "middle", big, color="#9a3412"))
    # cellule-œuf, puis nouvel individu
    b.append(f'<circle cx="238" cy="72" r="13" style="fill:#fde9a8;stroke:{INK};stroke-width:1.2"/>')
    b.append(f'<circle cx="238" cy="72" r="4.5" style="fill:#c2410c;stroke:none"/>')
    b.append(text(238, 102, lab["oeuf"], "middle", big))
    b.append(arrow(254, 72, 274, 72))
    b.append(text(302, 68, "nouvel", "middle"))
    b.append(text(302, 84, "individu", "middle"))
    return b


save(OUT4, "fecondation", 332, 152, fecondation({"sperm": "spermatozoïde", "ovule": "ovule", "fec": "fécondation", "oeuf": "cellule-œuf"}))
save(OUT4, "fecondation-numeros", 332, 152, fecondation({"sperm": "1", "ovule": "2", "fec": "3", "oeuf": "4"}))


# ---------- S05 : ce qui fait varier l'effectif d'une population ----------
VERT, ROUGE = "#2e7d32", "#c62828"
b = [f'<rect x="122" y="28" width="96" height="54" rx="8" style="fill:#eef5fb;stroke:{INK};stroke-width:1.6"/>',
     text(170, 52, "population", "middle"),
     text(170, 70, "(effectif)", "middle", cls="mesure"),
     arrow(98, 34, 120, 44, VERT, 2), arrow(98, 78, 120, 66, VERT, 2),
     arrow(220, 44, 242, 34, ROUGE, 2), arrow(220, 66, 242, 78, ROUGE, 2),
     text(94, 38, "+ naissances", "end", color=VERT), text(94, 84, "+ arrivées", "end", color=VERT),
     text(246, 38, "− morts", color=ROUGE), text(246, 84, "− départs", color=ROUGE)]
save(OUT5, "effectif", 330, 110, b)


# ---------- S06 : appareil reproducteur féminin, vu de face ----------
def feminin(lab):
    p = []
    for s in (1, -1):  # trompes et ovaires, à gauche puis en miroir
        X = (lambda x: x) if s == 1 else (lambda x: 300 - x)
        d = f"M{X(122)},56 C{X(100)},40 {X(70)},40 {X(58)},62"
        p.append(f'<path d="{d}" style="stroke:#7d5a50;stroke-width:9;fill:none"/>')
        p.append(f'<path d="{d}" style="stroke:#f3c9c4;stroke-width:6;fill:none"/>')
        for dx, dy in ((-3, 12), (-6, 11), (-9, 10), (-12, 11)):
            p.append(f'<line class="fin" x1="{X(58)}" y1="62" x2="{X(58 + dx)}" y2="{62 + dy}" style="stroke:#7d5a50"/>')
        p.append(f'<ellipse cx="{X(66)}" cy="84" rx="16" ry="10" style="fill:#f6dcb8;stroke:#333;stroke-width:1.2"/>')
        p.append(f'<circle cx="{X(72)}" cy="82" r="3" style="fill:#fff;stroke:#7d5a50;stroke-width:0.8"/>')
        p.append(f'<circle cx="{X(60)}" cy="87" r="2.2" style="fill:#fff;stroke:#7d5a50;stroke-width:0.8"/>')
    # utérus, muqueuse et cavité, col
    p.append('<path d="M120,60 C120,38 180,38 180,60 C182,85 170,105 162,118 L162,128 L138,128 L138,118 C130,105 118,85 120,60 Z" style="fill:#f7c6c0;stroke:#333;stroke-width:1.2"/>')
    p.append('<path d="M131,62 C137,53 163,53 169,62 C167,80 159,98 153,112 L147,112 C141,98 133,80 131,62 Z" style="fill:#e58e8e;stroke:none"/>')
    p.append('<path d="M139,64 C144,59 156,59 161,64 C158,80 154,94 151,106 L149,106 C146,94 142,80 139,64 Z" style="fill:#fff;stroke:none"/>')
    p.append('<rect x="148.4" y="106" width="3.2" height="23" style="fill:#fff;stroke:none"/>')
    # vagin
    p.append('<path d="M138,128 L134,186 L166,186 L162,128 Z" style="fill:#f7c6c0;stroke:none"/>')
    p.append('<path d="M145,128 L143,186 L157,186 L155,128 Z" style="fill:#fff;stroke:none"/>')
    p.append('<path d="M138,128 L134,186 M162,128 L166,186 M145,128 L143,186 M155,128 L157,186" style="stroke:#333;stroke-width:1.2"/>')
    big = None if lab["ovaire"] != "1" else 18
    p.append(leader(98, 45, 92, 22) + text(92, 16, lab["trompe"], "middle", big))
    p.append(leader(56, 92, 34, 112) + text(30, 128, lab["ovaire"], "middle", big))
    p.append(leader(177, 92, 258, 114) + text(262, 118, lab["uterus"], size=big))
    if lab.get("muqueuse"):
        p.append(leader(157, 88, 258, 140) + text(262, 144, lab["muqueuse"]))
    p.append(leader(161, 166, 258, 172) + text(262, 176, lab["vagin"], size=big))
    return p


save(OUT6, "appareil-feminin", 380, 192, feminin({"ovaire": "ovaire", "trompe": "trompe", "uterus": "utérus", "muqueuse": "muqueuse utérine", "vagin": "vagin"}))
save(OUT6, "appareil-feminin-numeros", 300, 192, feminin({"ovaire": "1", "trompe": "2", "uterus": "3", "vagin": "4"}))


# ---------- S06 : appareil reproducteur masculin, vu de face ----------
def masculin(lab):
    p = []
    p.append('<ellipse cx="150" cy="38" rx="32" ry="24" style="fill:#fde9a8;stroke:#333;stroke-width:1.2"/>')
    for s in (1, -1):
        X = (lambda x: x) if s == 1 else (lambda x: 300 - x)
        rot = -30 if s == 1 else 30
        d = f"M{X(124)},154 C{X(110)},126 {X(96)},100 {X(100)},76 C{X(104)},58 {X(122)},58 {X(132)},72 L{X(146)},82"
        p.append(f'<path d="{d}" style="stroke:#7d5a50;stroke-width:7;fill:none"/>')
        p.append(f'<path d="{d}" style="stroke:#f3e2d6;stroke-width:4;fill:none"/>')
        p.append(f'<ellipse cx="{X(124)}" cy="62" rx="11" ry="6" transform="rotate({rot} {X(124)} 62)" style="fill:#e8c39e;stroke:#333;stroke-width:1"/>')
        p.append(f'<ellipse cx="{X(124)}" cy="170" rx="13" ry="17" style="fill:#f6dcb8;stroke:#333;stroke-width:1.2"/>')
    p.append('<ellipse cx="150" cy="78" rx="17" ry="12" style="fill:#e8b89e;stroke:#333;stroke-width:1.2"/>')
    p.append('<path d="M140,90 L140,176 Q150,192 160,176 L160,90 Z" style="fill:#f3c9c4;stroke:#333;stroke-width:1.2"/>')
    p.append('<line x1="150" y1="60" x2="150" y2="186" style="stroke:#7d5a50;stroke-width:2"/>')
    big = None if lab["testicule"] != "5" else 18
    p.append(leader(176, 30, 228, 26) + text(232, 30, "vessie"))
    if lab.get("vesicule"):
        p.append(leader(184, 58, 228, 56) + text(232, 60, lab["vesicule"]))
    p.append(leader(166, 80, 228, 88) + text(232, 92, lab["prostate"], size=big))
    p.append(leader(152, 128, 228, 128) + text(232, 132, lab["uretre"], size=big))
    p.append(leader(111, 170, 102, 170) + text(98, 175, lab["testicule"], "end", big))
    p.append(leader(100, 104, 92, 106) + text(88, 110, lab["spermiducte"], "end", big))
    if lab.get("penis"):
        p.append(leader(150, 192, 150, 200) + text(150, 214, lab["penis"], "middle"))
    return p


save(OUT6, "appareil-masculin", 360, 220, masculin({"testicule": "testicule", "spermiducte": "spermiducte", "vesicule": "vésicule séminale",
                                                    "prostate": "prostate", "uretre": "urètre", "penis": "pénis"}))
save(OUT6, "appareil-masculin-numeros", 290, 200, masculin({"testicule": "5", "spermiducte": "6", "prostate": "7", "uretre": "8"}))


# ---------- S06 : la muqueuse utérine pendant un cycle (schéma simplifié) ----------
def xj(d):
    return 40 + (d - 1) * 10


EP = {1: 50, 2: 38, 3: 26, 4: 16, 5: 10, 6: 11, 8: 18, 10: 26, 12: 34, 14: 41, 16: 48, 18: 54, 20: 59, 22: 62, 24: 64, 26: 64, 28: 62}
pts = " ".join(f"{xj(d)},{110 - t}" for d, t in EP.items())
b = [text(40, 18, "épaisseur de la muqueuse utérine", cls="mesure"),
     f'<polygon points="{xj(1)},110 {pts} {xj(28)},110" style="fill:#f3c9c4;stroke:#b05a55;stroke-width:1.6"/>',
     f'<line x1="{xj(1)}" y1="110" x2="{xj(28) + 8}" y2="110" style="stroke:{INK};stroke-width:1.6"/>']
for d in range(1, 29):
    h = 6 if d in (1, 7, 14, 21, 28) else 3
    b.append(f'<line class="fin" x1="{xj(d)}" y1="110" x2="{xj(d)}" y2="{110 + h}"/>')
for d in (1, 7, 14, 21, 28):
    b.append(text(xj(d), 129, str(d), "middle", cls="mesure"))
b.append(f'<rect x="{xj(1) - 4}" y="137" width="{xj(5) - xj(1) + 8}" height="9" rx="2" style="fill:{ROUGE};stroke:none"/>')
b.append(text(xj(5) + 10, 146, "règles", color=ROUGE))
b.append(f'<polygon points="{xj(14)},136 {xj(14) - 6},147 {xj(14) + 6},147" style="fill:#1d4ed8;stroke:none"/>')
b.append(text(xj(14) + 10, 146, "ovulation", color="#1d4ed8"))
b.append(text(175, 166, "jours du cycle", "middle", cls="mesure"))
save(OUT6, "cycle", 340, 172, b)
