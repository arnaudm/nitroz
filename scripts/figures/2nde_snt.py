"""Figures de SNT, parcours 2nde 2026-2027 : réseaux de routeurs (N03), liens entre pages (N06),
graphes d'amis (N08).

python3 scripts/figures/2nde_snt.py
écrit les SVG dans le dossier figures/ de chaque chapitre et affiche les réponses des feuilles
qui se lisent sur les figures (plus courts chemins, liens entrants, excentricités, rayon,
diamètre, centre), calculées ici plutôt que de tête ; les assert les vérifient.
"""

import math
import os
from collections import deque

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "chapitres", "2nde-2026-2027", "snt")
N03 = f"{BASE}/N03-routage-dns/figures"
N06 = f"{BASE}/N06-moteurs-securite-droit/figures"
N08 = f"{BASE}/N08-graphes-petit-monde/figures"

INK = "var(--ink,#1d2433)"
ACC = "var(--m,#2459c9)"
SOFT = "#eef2fb"
HALO = "paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round"


def write(folder, name, w, h, body, fs=14):
    os.makedirs(folder, exist_ok=True)
    with open(f"{folder}/{name}.svg", "w", encoding="utf-8") as f:
        f.write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" style="font-size:{fs}px">\n'
            f"{body}\n</svg>\n"
        )


def distances(edges, start):
    """Distances en nombre d'arêtes depuis start, dans un graphe non orienté."""
    nxt = {}
    for a, b in edges:
        nxt.setdefault(a, set()).add(b)
        nxt.setdefault(b, set()).add(a)
    dist = {start: 0}
    todo = deque([start])
    while todo:
        u = todo.popleft()
        for v in sorted(nxt[u]):
            if v not in dist:
                dist[v] = dist[u] + 1
                todo.append(v)
    return dist


def shortest_paths(edges, a, b):
    """Tous les plus courts chemins de a à b."""
    d = distances(edges, a)
    if b not in d:
        return []
    nxt = {}
    for x, y in edges:
        nxt.setdefault(x, set()).add(y)
        nxt.setdefault(y, set()).add(x)
    paths = [[a]]
    for _ in range(d[b]):
        paths = [p + [v] for p in paths for v in sorted(nxt[p[-1]]) if d.get(v) == d[p[-1]] + 1]
    return [p for p in paths if p[-1] == b]


def without(edges, node):
    return [(a, b) for a, b in edges if node not in (a, b)]


def eccentricities(edges):
    nodes = sorted({n for e in edges for n in e})
    return {n: max(distances(edges, n).values()) for n in nodes}


# ---------- dessin ----------
def edge_line(p, a, b, pos, r=17, arrow=False):
    (x1, y1), (x2, y2) = pos[a], pos[b]
    ang = math.atan2(y2 - y1, x2 - x1)
    sx, sy = x1 + r * math.cos(ang), y1 + r * math.sin(ang)
    ex, ey = x2 - r * math.cos(ang), y2 - r * math.sin(ang)
    if not arrow:
        p.append(f'<line style="stroke:{INK};stroke-width:2" x1="{sx:.1f}" y1="{sy:.1f}" x2="{ex:.1f}" y2="{ey:.1f}"/>')
        return
    head, half = 11, 5
    bx, by = ex - head * math.cos(ang), ey - head * math.sin(ang)
    p.append(f'<line style="stroke:{INK};stroke-width:2" x1="{sx:.1f}" y1="{sy:.1f}" x2="{bx:.1f}" y2="{by:.1f}"/>')
    p1 = (bx + half * math.sin(ang), by - half * math.cos(ang))
    p2 = (bx - half * math.sin(ang), by + half * math.cos(ang))
    p.append(
        f'<polygon style="fill:{INK}" points="{ex:.1f},{ey:.1f} {p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"/>'
    )


def router(p, name, x, y):
    p.append(f'<circle cx="{x}" cy="{y}" r="17" style="fill:{SOFT};stroke:{ACC};stroke-width:2"/>')
    p.append(f'<text x="{x}" y="{y + 5}" text-anchor="middle" style="font-weight:bold">{name}</text>')


def computer(p, name, x, y):
    p.append(f'<rect x="{x - 19}" y="{y - 14}" width="38" height="28" rx="4" style="fill:#fff;stroke:{INK};stroke-width:2"/>')
    p.append(f'<text x="{x}" y="{y + 5}" text-anchor="middle" style="font-weight:bold">{name}</text>')


def network(folder, name, w, h, pos, edges):
    p = []
    for a, b in edges:
        edge_line(p, a, b, pos, r=18)
    for n, (x, y) in pos.items():
        (computer if n in ("A", "B") else router)(p, n, x, y)
    write(folder, name, w, h, "\n".join(p))


def friends(folder, name, w, h, pos, edges):
    p = []
    for a, b in edges:
        edge_line(p, a, b, {k: v[:2] for k, v in pos.items()}, r=9)
    for n, (x, y, side) in pos.items():
        p.append(f'<circle cx="{x}" cy="{y}" r="8" style="fill:{ACC}"/>')
        dx, dy, anchor = {"n": (0, -14, "middle"), "s": (0, 24, "middle"), "e": (13, 5, "start"), "o": (-13, 5, "end")}[side]
        p.append(f'<text x="{x + dx}" y="{y + dy}" text-anchor="{anchor}" style="{HALO}">{n}</text>')
    write(folder, name, w, h, "\n".join(p), fs=17)


def pages(folder, name, w, h, pos, links):
    p = []
    for a, b in links:
        edge_line(p, a, b, pos, r=22, arrow=True)
    for n, (x, y) in pos.items():
        p.append(f'<rect x="{x - 22}" y="{y - 16}" width="44" height="32" rx="3" style="fill:#fff;stroke:{ACC};stroke-width:2"/>')
        p.append(f'<text x="{x}" y="{y + 5}" text-anchor="middle" style="font-weight:bold">{n}</text>')
    write(folder, name, w, h, "\n".join(p))


# ---------- N03 : réseaux de routeurs ----------
RES_COURS_POS = {"A": (30, 90), "R1": (100, 90), "R2": (190, 30), "R3": (190, 150), "R4": (280, 90), "B": (350, 90)}
RES_COURS = [("A", "R1"), ("R1", "R2"), ("R1", "R3"), ("R2", "R4"), ("R3", "R4"), ("R4", "B")]
RES_F1_POS = {
    "A": (30, 110), "R1": (100, 110), "R2": (180, 40), "R3": (180, 180),
    "R4": (280, 40), "R5": (280, 180), "R6": (370, 110), "B": (440, 110),
}
RES_F1 = [
    ("A", "R1"), ("R1", "R2"), ("R1", "R3"), ("R2", "R4"), ("R2", "R5"),
    ("R3", "R5"), ("R3", "R6"), ("R4", "R6"), ("R5", "R6"), ("R6", "B"),
]
RES_F2_POS = {
    "A": (30, 60), "R1": (100, 60), "R2": (200, 30), "R3": (200, 130), "R4": (300, 30),
    "R5": (300, 130), "R6": (400, 80), "R7": (300, 210), "B": (470, 80),
}
RES_F2 = [
    ("A", "R1"), ("R1", "R2"), ("R1", "R3"), ("R2", "R4"), ("R3", "R4"), ("R3", "R5"),
    ("R3", "R7"), ("R4", "R6"), ("R5", "R6"), ("R7", "R6"), ("R6", "B"),
]


def routers_on(path):
    return [n for n in path if n.startswith("R")]


cours = shortest_paths(RES_COURS, "A", "B")
assert [routers_on(p) for p in cours] == [["R1", "R2", "R4"], ["R1", "R3", "R4"]], cours
f1 = shortest_paths(RES_F1, "A", "B")
assert [routers_on(p) for p in f1] == [["R1", "R3", "R6"]], f1
f1_panne = shortest_paths(without(RES_F1, "R3"), "A", "B")
assert {len(routers_on(p)) for p in f1_panne} == {4}, f1_panne
f2 = shortest_paths(RES_F2, "A", "B")
f2_r4 = shortest_paths(without(RES_F2, "R4"), "A", "B")
f2_r4_r3 = shortest_paths(without(without(RES_F2, "R4"), "R3"), "A", "B")
print("N03 f1 :", [routers_on(p) for p in f1], "· sans R3 :", [routers_on(p) for p in f1_panne])
print("N03 f2 :", [routers_on(p) for p in f2], "· sans R4 :", [routers_on(p) for p in f2_r4],
      "· sans R4 ni R3 :", [routers_on(p) for p in f2_r4_r3])
assert {len(routers_on(p)) for p in f2} == {4}
assert {len(routers_on(p)) for p in f2_r4} == {4}
assert f2_r4_r3 == []

# ---------- N06 : liens entre pages ----------
PAGES_POS = {"A": (40, 50), "B": (190, 30), "C": (340, 50), "D": (110, 170), "E": (270, 170)}
PAGES_F1 = [("A", "B"), ("A", "D"), ("C", "B"), ("D", "B"), ("E", "B"), ("E", "C"), ("D", "E")]
PAGES_F2_POS = {"A": (40, 40), "B": (200, 40), "C": (360, 40), "D": (120, 170), "E": (280, 170)}
PAGES_F2 = [("A", "D"), ("B", "D"), ("C", "E"), ("E", "D"), ("B", "E"), ("D", "C"), ("C", "B")]


def incoming(links):
    nodes = sorted({n for link in links for n in link})
    return {n: sum(1 for _, b in links if b == n) for n in nodes}


inc1, inc2 = incoming(PAGES_F1), incoming(PAGES_F2)
print("N06 liens entrants f1 :", inc1, "· f2 :", inc2)
assert max(inc1, key=inc1.get) == "B" and sorted(inc1.values())[-2] < inc1["B"]
assert max(inc2, key=inc2.get) == "D" and sorted(inc2.values())[-2] < inc2["D"]

# ---------- N08 : graphes d'amis ----------
COURS_POS = {"Inès": (40, 40, "n"), "Hugo": (140, 40, "n"), "Maël": (240, 40, "n"),
             "Sacha": (140, 130, "s"), "Yara": (340, 40, "n")}
COURS = [("Inès", "Hugo"), ("Hugo", "Maël"), ("Hugo", "Sacha"), ("Maël", "Yara")]
F1_POS = {"Alix": (40, 50, "n"), "Bao": (140, 50, "n"), "Chloé": (240, 50, "n"), "Diego": (340, 50, "n"),
          "Elsa": (140, 150, "s"), "Farid": (240, 150, "s")}
F1 = [("Alix", "Bao"), ("Bao", "Chloé"), ("Chloé", "Diego"), ("Bao", "Elsa"), ("Chloé", "Farid"), ("Elsa", "Farid")]
F2_POS = {"Nora": (70, 100, "o"), "Paul": (160, 40, "n"), "Lina": (160, 160, "s"), "Omar": (260, 100, "n"),
          "Tom": (360, 100, "n"), "Zoé": (460, 40, "n"), "Rose": (460, 160, "s")}
F2 = [("Nora", "Paul"), ("Nora", "Lina"), ("Paul", "Omar"), ("Lina", "Omar"), ("Omar", "Tom"),
      ("Tom", "Zoé"), ("Tom", "Rose")]


def summary(edges):
    ecc = eccentricities(edges)
    r, d = min(ecc.values()), max(ecc.values())
    return ecc, r, d, sorted(n for n, e in ecc.items() if e == r)


for label, g in (("cours", COURS), ("f1", F1), ("f2", F2)):
    ecc, r, d, centre = summary(g)
    print(f"N08 {label} : excentricités {ecc} · rayon {r} · diamètre {d} · centre {centre}")
ecc1, r1, d1, c1 = summary(F1)
assert (r1, d1, c1) == (2, 3, ["Bao", "Chloé"])
ecc2, r2, d2, c2 = summary(F2)
assert (r2, d2, c2) == (2, 4, ["Omar"])
print("N08 f1 distances depuis Alix :", distances(F1, "Alix"))
print("N08 f2 distances depuis Nora :", distances(F2, "Nora"))

if __name__ == "__main__":
    network(N03, "reseau-cours", 380, 180, RES_COURS_POS, RES_COURS)
    network(N03, "reseau-f1", 470, 220, RES_F1_POS, RES_F1)
    network(N03, "reseau-f2", 500, 240, RES_F2_POS, RES_F2)
    pages(N06, "liens-f1", 380, 200, PAGES_POS, PAGES_F1)
    pages(N06, "liens-f2", 400, 200, PAGES_F2_POS, PAGES_F2)
    friends(N08, "amis-cours", 380, 160, COURS_POS, COURS)
    friends(N08, "amis-f1", 380, 180, F1_POS, F1)
    friends(N08, "amis-f2", 500, 190, F2_POS, F2)
