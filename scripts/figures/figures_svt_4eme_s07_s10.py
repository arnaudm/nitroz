import math
import os
import sys

# Figures de SVT 4ème : S07 (fécondation, placenta), S08 (trajet, neurone), S09 (aires, sommeil), S10 (graphique)
# Usage : python3 scripts/figures/figures_svt_4eme_s07_s10.py [dossier svt du parcours]
BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "..", "..", "chapitres", "4eme-2026-2027", "svt")
S07 = f"{BASE}/S07-reproduction-humaine/figures"
S08 = f"{BASE}/S08-systeme-nerveux/figures"
S09 = f"{BASE}/S09-cerveau-hygiene-de-vie/figures"
S10 = f"{BASE}/S10-methode-demarche-document/figures"

INK, MUTED, ACC = "#1d2433", "#5b6475", "#2459c9"


def write(folder, name, w, h, body):
    os.makedirs(folder, exist_ok=True)
    with open(f"{folder}/{name}.svg", "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">\n' + "\n".join(body) + "\n</svg>\n")


def text(x, y, s, anchor="middle", cls=None, style=None):
    c = f' class="{cls}"' if cls else ""
    st = f' style="{style}"' if style else ""
    return f'<text{c} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}"{st}>{s}</text>'


def leader(x1, y1, x2, y2):
    return f'<line class="fin" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"/>'


def head(x, y, dx, dy, color, size=7):
    n = math.hypot(dx, dy)
    ux, uy = dx / n, dy / n
    px, py = -uy, ux
    a = (x - ux * size + px * size * 0.55, y - uy * size + py * size * 0.55)
    b = (x - ux * size - px * size * 0.55, y - uy * size - py * size * 0.55)
    return (f'<polygon points="{x:.1f},{y:.1f} {a[0]:.1f},{a[1]:.1f} {b[0]:.1f},{b[1]:.1f}" '
            f'style="fill:{color};stroke:{color};stroke-width:1"/>')


def arrow(x1, y1, x2, y2, color, width=2.4):
    n = math.hypot(x2 - x1, y2 - y1)
    ex, ey = x2 - (x2 - x1) / n * 6, y2 - (y2 - y1) / n * 6
    return [f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" style="stroke:{color};stroke-width:{width}"/>',
            head(x2, y2, x2 - x1, y2 - y1, color)]


def badge(x, y, s):
    return [f'<circle cx="{x}" cy="{y}" r="8.5" style="fill:{ACC}"/>',
            text(x, y + 4.5, s, style="fill:#fff;font-size:12px")]


# ---------- S07 : de l'ovulation à la nidation ----------
def fecondation(events, organes=True):
    p = []
    for side in (-1, 1):
        cx = 180 + side * 104
        trompe = f"M{180 + side * 38},56 C{180 + side * 60},40 {180 + side * 86},38 {180 + side * 100},50 C{180 + side * 108},58 {180 + side * 110},70 {180 + side * 110},80"
        p.append(f'<path d="{trompe}" style="stroke:#7d5a50;stroke-width:9;fill:none"/>')
        p.append(f'<path d="{trompe}" style="stroke:#f3c9c4;stroke-width:6;fill:none"/>')
        for k in range(4):
            p.append(leader(180 + side * 110, 80, 180 + side * (104 + 5 * k), 92).replace('/>', ' style="stroke:#7d5a50"/>'))
        p.append(f'<ellipse cx="{cx}" cy="104" rx="18" ry="11" style="fill:#f6dcb8;stroke:#333;stroke-width:1.2"/>')
    # utérus, muqueuse, cavité, vagin
    p.append('<path d="M140,58 C140,36 220,36 220,58 C220,88 206,110 196,126 L196,140 L164,140 L164,126 C154,110 140,88 140,58 Z" style="fill:#f7c6c0;stroke:#333;stroke-width:1.2"/>')
    p.append('<path d="M151,60 C156,48 204,48 209,60 C207,84 195,104 185,120 L175,120 C165,104 153,84 151,60 Z" style="fill:#e58e8e;stroke:none"/>')
    p.append('<path d="M162,64 C168,57 192,57 198,64 C194,82 188,98 182,114 L178,114 C172,98 166,82 162,64 Z" style="fill:#fff;stroke:none"/>')
    p.append('<rect x="178" y="114" width="4" height="27" style="fill:#fff;stroke:none"/>')
    p.append('<path d="M162,140 L158,192 L202,192 L198,140 Z" style="fill:#f7c6c0;stroke:none"/>')
    p.append('<path d="M172,140 L170,192 L190,192 L188,140 Z" style="fill:#fff;stroke:none"/>')
    p.append('<path d="M162,140 L158,192 M198,140 L202,192 M172,140 L170,192 M188,140 L190,192" style="stroke:#333;stroke-width:1.2"/>')
    # trajet des spermatozoïdes (pointillés) jusqu'à la trompe droite
    p.append(f'<path d="M180,186 L180,122 C182,96 192,72 214,58 C228,50 240,46 252,46" style="stroke:{ACC};stroke-width:1.6;stroke-dasharray:5 4;fill:none"/>')
    p.append(head(258, 46, 1, 0, ACC, 6))
    # 1 ovulation : l'ovule quitte l'ovaire droit
    p.append(f'<circle cx="294" cy="86" r="5" style="fill:#fff;stroke:#b23a48;stroke-width:1.6"/>')
    # 2 fécondation dans la trompe droite
    p.append(f'<circle cx="266" cy="44" r="5.5" style="fill:#fff;stroke:#b23a48;stroke-width:1.6"/>')
    for (x, y) in ((276, 38), (277, 49), (266, 33)):
        p.append(f'<circle cx="{x}" cy="{y}" r="1.6" style="fill:{INK}"/>')
    # 3 la cellule-œuf se divise en descendant la trompe
    for (x, y) in ((232, 48), (237, 48)):
        p.append(f'<circle cx="{x}" cy="{y}" r="2.6" style="fill:#fff;stroke:#b23a48;stroke-width:1.2"/>')
    # 4 nidation : l'embryon s'implante dans la muqueuse
    for (x, y) in ((158, 80), (162, 77), (162, 83), (166, 80)):
        p.append(f'<circle cx="{x}" cy="{y}" r="2.6" style="fill:#fff;stroke:#b23a48;stroke-width:1.2"/>')
    for (x, y, s) in ((312, 76, events[0]), (270, 20, events[1]), (226, 26, events[2]), (132, 86, events[3])):
        if s:
            p += badge(x, y, s)
    if organes:
        p += [leader(112, 44, 104, 24), text(104, 18, "trompe"),
              leader(68, 114, 56, 128), text(56, 142, "ovaire"),
              leader(150, 104, 124, 166), text(120, 174, "utérus", "end"),
              leader(206, 92, 236, 140), text(240, 144, "muqueuse utérine", "start"),
              leader(200, 178, 236, 180), text(240, 184, "vagin", "start")]
    return p


# ---------- S07 : les échanges au placenta ----------
def placenta():
    p = []
    boxes = ((4, 108, "sang de la mère", "#fde4dc"), (148, 82, "placenta", "#f7c6c0"), (290, 86, "fœtus", "#fff4cc"))
    for (x, w, s, col) in boxes:
        p.append(f'<rect x="{x}" y="24" width="{w}" height="38" rx="8" style="fill:{col};stroke:#5b6472;stroke-width:1.2"/>')
        p.append(text(x + w / 2, 47.5, s))
    p.append('<line x1="112" y1="43" x2="148" y2="43" style="stroke:#b23a48;stroke-width:5"/>')
    p.append('<path d="M230,43 C238,33 246,53 254,43 C262,33 270,53 278,43 L290,43" style="stroke:#7d5a50;stroke-width:3;fill:none"/>')
    p.append(text(260, 16, "cordon ombilical"))
    p += arrow(20, 80, 362, 80, ACC)
    p.append(text(191, 98, "dioxygène, nutriments (sucres, eau…)", cls="mesure"))
    p += arrow(362, 112, 20, 112, "#b23a48")
    p.append(text(191, 130, "dioxyde de carbone, déchets", cls="mesure"))
    return p


# ---------- S08 : le trajet du message nerveux ----------
def trajet():
    p = []
    nodes = ((4, ["oreille"], "#fff4cc"), (104, ["cerveau"], "#dbe8f6"),
             (204, ["moelle", "épinière"], "#dbe8f6"), (304, ["muscle"], "#fde4dc"))
    for (x, lines, col) in nodes:
        p.append(f'<rect x="{x}" y="26" width="72" height="44" rx="8" style="fill:{col};stroke:#5b6472;stroke-width:1.2"/>')
        if len(lines) == 1:
            p.append(text(x + 36, 52.5, lines[0]))
        else:
            p.append(text(x + 36, 45, lines[0]))
            p.append(text(x + 36, 61, lines[1]))
    for x in (79, 179, 279):
        p += arrow(x, 48, x + 22, 48, "#7a1f2b")
    p.append(text(90, 16, "nerf auditif"))
    p.append(text(290, 16, "nerf moteur"))
    p.append(f'<path d="M104,80 L104,86 L276,86 L276,80" style="stroke:{ACC};stroke-width:1.2;fill:none"/>')
    p.append(text(40, 88, "organe", cls="acc-t"))
    p.append(text(40, 100, "des sens", cls="acc-t"))
    p.append(text(190, 100, "centres nerveux", cls="acc-t"))
    p.append(text(376, 88, "il se contracte", "end", cls="acc-t"))
    return p


# ---------- S08 : le neurone ----------
def neurone(lab):
    p = []
    for d in ("M56,66 L34,40 L18,36 M34,40 L28,22", "M50,84 L26,96 L10,92 M26,96 L18,114",
              "M70,100 L66,126 L54,138 M66,126 L76,142", "M76,54 L84,30 L98,22 M84,30 L74,14"):
        p.append(f'<path d="{d}" style="stroke:#7a1f2b;stroke-width:2.2;fill:none"/>')
    p.append('<path d="M48,78 C46,58 64,48 80,52 C98,56 106,70 100,86 C94,100 78,106 64,100 C54,96 50,88 48,78 Z" style="fill:#fde4dc;stroke:#7a1f2b;stroke-width:1.4"/>')
    p.append('<circle cx="74" cy="77" r="9" style="fill:#b23a48"/>')
    p.append('<path d="M100,78 L276,78" style="stroke:#7a1f2b;stroke-width:4;fill:none"/>')
    for (y2, x2) in ((60, 300), (78, 304), (96, 300)):
        p.append(f'<path d="M276,78 L{x2},{y2}" style="stroke:#7a1f2b;stroke-width:2.2;fill:none"/>')
        p.append(f'<circle cx="{x2 + 3}" cy="{y2}" r="4.5" style="fill:#b23a48"/>')
    p.append('<path d="M324,40 C312,56 312,100 324,116 L380,116 L380,40 Z" style="fill:#dbe8f6;stroke:#1f4e79;stroke-width:1.4"/>')
    p.append('<circle cx="309" cy="78" r="19" style="fill:none;stroke:#e0a000;stroke-width:1.4;stroke-dasharray:4 3"/>')
    p += arrow(130, 62, 250, 62, "#e0a000", 2.2)
    p.append(text(190, 54, "sens du message nerveux", cls="mesure", style="font-size:11px"))
    p.append(text(352, 82, "neurone", cls="mesure", style="font-size:11px"))
    p.append(text(352, 95, "suivant", cls="mesure", style="font-size:11px"))
    for (x1, y1, x2, y2, tx, ty, anchor, s) in (
            (24, 30, 40, 10, 44, 12, "start", lab[0]),
            (96, 62, 128, 36, 132, 32, "start", lab[1]),
            (74, 77, 54, 150, 50, 158, "middle", lab[2]),
            (200, 80, 200, 118, 200, 132, "middle", lab[3]),
            (309, 97, 300, 134, 300, 148, "middle", lab[4])):
        p.append(leader(x1, y1, x2, y2))
        p.append(text(tx, ty, s, anchor))
    return p


# ---------- S09 : les aires du cerveau ----------
def aires(lab):
    g = ['<g transform="translate(40,34) scale(0.8)">',
         '<rect x="216" y="150" width="20" height="64" rx="4" style="fill:#f3e1d6;stroke:#333;stroke-width:1.2"/>',
         '<ellipse cx="268" cy="166" rx="36" ry="18" style="fill:#f3e1d6;stroke:#333;stroke-width:1.2"/>',
         '<path d="M242,160 C258,154 280,156 296,164 M244,170 C262,164 282,166 298,174" style="stroke:#a07a6a;stroke-width:1;fill:none"/>',
         '<path d="M58,118 C44,78 74,32 144,24 C214,16 296,34 318,84 C332,118 318,146 290,150 C268,154 250,146 232,150 C214,156 196,170 168,168 C138,166 120,150 102,150 C80,150 64,138 58,118 Z" style="fill:#f8ece6;stroke:#333;stroke-width:1.4"/>',
         '<path d="M176,22 L196,20 C188,50 180,80 174,108 L156,112 C162,82 170,52 176,22 Z" style="fill:#f7c6c0;stroke:none"/>',
         '<path d="M196,20 L216,22 C208,52 200,82 192,110 L174,108 C180,80 188,50 196,20 Z" style="fill:#fde68a;stroke:none"/>',
         '<ellipse cx="300" cy="110" rx="17" ry="27" style="fill:#bfdbfe;stroke:none"/>',
         '<ellipse cx="180" cy="134" rx="28" ry="10" style="fill:#bbf7d0;stroke:none"/>',
         '<path d="M112,128 C146,112 190,106 230,118" style="stroke:#7d5a50;stroke-width:1.6;fill:none"/>',
         '<path d="M196,20 C188,50 180,80 174,108" style="stroke:#7d5a50;stroke-width:1.6;fill:none"/>',
         '<path d="M58,118 C44,78 74,32 144,24 C214,16 296,34 318,84 C332,118 318,146 290,150 C268,154 250,146 232,150 C214,156 196,170 168,168 C138,166 120,150 102,150 C80,150 64,138 58,118 Z" style="fill:none;stroke:#333;stroke-width:1.4"/>',
         '</g>']
    p = list(g)
    for (x1, y1, x2, y2, tx, ty, anchor, s) in (
            (172, 74, 150, 22, 146, 16, "end", lab[0]),
            (203, 71, 232, 22, 236, 16, "start", lab[1]),
            (290, 112, 312, 104, 316, 100, "start", lab[2]),
            (182, 141, 124, 186, 120, 194, "end", lab[3])):
        p.append(leader(x1, y1, x2, y2))
        if len(s) > 2 and s.startswith("aire de "):
            p.append(text(tx, ty, "aire de", anchor))
            p.append(text(tx, ty + 14, s[len("aire de "):], anchor))
        else:
            p.append(text(tx, ty, s, anchor))
    p += [leader(276, 172, 310, 178), text(314, 182, "cervelet", "start", cls="mesure"),
          leader(222, 196, 252, 204), text(256, 208, "moelle épinière", "start", cls="mesure")]
    p.append(text(60, 70, "avant", cls="acc-t"))
    p.append(text(330, 60, "arrière", cls="acc-t"))
    return p


# ---------- S09 : le sommeil des collégiens (EnCLASS 2018) ----------
def sommeil():
    p = []
    y0, k = 170, 14  # 0 h en y0, 14 px par heure
    for h in range(0, 11, 2):
        y = y0 - h * k
        p.append(f'<line x1="52" y1="{y}" x2="346" y2="{y}" style="stroke:#d3d8e2;stroke-width:0.8"/>')
        p.append(text(46, y + 4, str(h), "end", cls="mesure"))
    p.append(f'<line x1="52" y1="{y0}" x2="350" y2="{y0}"/>')
    p.append(f'<line x1="52" y1="{y0}" x2="52" y2="14"/>')
    data = (("6ème", 8 * 60 + 50, "8 h 50"), ("5ème", 8 * 60 + 29, "8 h 29"),
            ("4ème", 7 * 60 + 58, "7 h 58"), ("3ème", 7 * 60 + 45, "7 h 45"))
    for i, (c, m, s) in enumerate(data):
        x = 86 + i * 68
        top = y0 - m / 60 * k
        p.append(f'<rect x="{x}' + f'" y="{top:.1f}" width="46" height="{y0 - top:.1f}" style="fill:{ACC};stroke:none"/>')
        p.append(text(x + 23, top + 16, s, style="fill:#fff;font-size:12px"))
        p.append(text(x + 23, y0 + 16, c, cls="mesure"))
    y9 = y0 - 9 * k
    p.append(f'<line x1="52" y1="{y9}" x2="346" y2="{y9}" style="stroke:#b23a48;stroke-width:1.6;stroke-dasharray:6 4"/>')
    p.append(text(346, y9 - 6, "9 h : durée minimale recommandée", "end", style="fill:#b23a48;font-size:11px"))
    p.append(text(12, 92, "Sommeil (h)", cls="mesure", style="font-size:11px").replace("<text", '<text transform="rotate(-90 12 92)"'))
    return p


# ---------- S10 : cœur de la daphnie et température ----------
def daphnie():
    p = []
    x0, y0 = 56, 172
    kx, ky = 10, 0.4  # 10 px par °C à partir de 0 °C ; 0,4 px par battement/min
    for t in range(0, 36, 5):
        x = x0 + t * kx
        p.append(f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{y0 - 350 * ky}" style="stroke:#d3d8e2;stroke-width:0.8"/>')
        p.append(text(x, y0 + 15, str(t), cls="mesure"))
    for b in range(0, 351, 50):
        y = y0 - b * ky
        p.append(f'<line x1="{x0}" y1="{y}" x2="{x0 + 35 * kx}" y2="{y}" style="stroke:#d3d8e2;stroke-width:0.8"/>')
        p.append(text(x0 - 5, y + 4, str(b), "end", cls="mesure"))
    p.append(f'<line x1="{x0}" y1="{y0}" x2="{x0 + 35 * kx + 6}" y2="{y0}"/>')
    p.append(f'<line x1="{x0}" y1="{y0}" x2="{x0}" y2="{y0 - 350 * ky - 6}"/>')
    pts = ((5, 100), (10, 150), (15, 200), (20, 250), (25, 300), (30, 200))
    p.append('<polyline class="acc" points="' + " ".join(f"{x0 + t * kx},{y0 - b * ky:.0f}" for t, b in pts) + '"/>')
    for t, b in pts:
        p.append(f'<circle cx="{x0 + t * kx}" cy="{y0 - b * ky:.0f}" r="2.8"/>')
    p.append(text(x0 + 17.5 * kx, y0 + 31, "Température de l'eau (°C)", cls="mesure"))
    p.append(text(14, 102, "Battements par minute", cls="mesure", style="font-size:11px").replace("<text", '<text transform="rotate(-90 14 102)"'))
    return p


write(S07, "fecondation", 360, 196, fecondation(["1", "2", "3", "4"]))
write(S07, "fecondation-lettres", 360, 196, fecondation(["A", "B", "", "C"]))
write(S07, "placenta", 380, 136, placenta())
write(S08, "trajet", 380, 104, trajet())
write(S08, "neurone", 380, 162, neurone(["dendrite", "corps cellulaire", "noyau", "axone", "synapse"]))
write(S08, "neurone-lettres", 380, 162, neurone(["A", "B", "C", "D", "E"]))
write(S09, "aires", 380, 214, aires(["aire motrice", "aire du toucher", "aire de la vision", "aire de l'audition"]))
write(S09, "aires-lettres", 380, 214, aires(["A", "B", "C", "D"]))
write(S09, "sommeil", 360, 196, sommeil())
write(S10, "daphnie", 430, 212, daphnie())
