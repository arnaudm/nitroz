"""Figures et vérifications de SNT, parcours 2nde 2026-2027, chapitres N11 à N17 : graphes
routiers pondérés (N13), mosaïque de Bayer (N16) ; sommes de contrôle des trames NMEA (N12).

python3 scripts/figures/2nde_snt_n11_n17.py
écrit les SVG dans le dossier figures/ de N13 et N16 et affiche les réponses des feuilles qui se
calculent (plus courts chemins, sommes de contrôle, coordonnées décodées) ; les assert les vérifient.
"""

import heapq
import math
import os

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "chapitres", "2nde-2026-2027", "snt")
N13 = f"{BASE}/N13-itineraire-graphe/figures"
N16 = f"{BASE}/N16-photo-numerique/figures"

INK = "var(--ink,#1d2433)"
ACC = "var(--m,#2459c9)"
SOFT = "#eef2fb"
HALO = "paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round"


def write(folder, name, w, h, body, fs=15):
    os.makedirs(folder, exist_ok=True)
    with open(f"{folder}/{name}.svg", "w", encoding="utf-8") as f:
        f.write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" style="font-size:{fs}px">\n'
            f"{body}\n</svg>\n"
        )


# ---------- N13 : plus courts chemins ----------
def neighbours(edges):
    nxt = {}
    for a, b, w in edges:
        nxt.setdefault(a, []).append((b, w))
        nxt.setdefault(b, []).append((a, w))
    return nxt


def dijkstra(edges, start):
    nxt = neighbours(edges)
    dist = {start: 0}
    todo = [(0, start)]
    done = set()
    while todo:
        d, u = heapq.heappop(todo)
        if u in done:
            continue
        done.add(u)
        for v, w in nxt[u]:
            if d + w < dist.get(v, math.inf):
                dist[v] = d + w
                heapq.heappush(todo, (d + w, v))
    return dist


def all_paths(edges, a, b):
    """Tous les chemins simples de a à b, avec leur longueur."""
    nxt = neighbours(edges)
    out = []

    def walk(path, length):
        u = path[-1]
        if u == b:
            out.append((length, path))
            return
        for v, w in nxt[u]:
            if v not in path:
                walk(path + [v], length + w)

    walk([a], 0)
    return sorted(out)


def length(edges, path):
    w = {frozenset((a, b)): c for a, b, c in edges}
    return sum(w[frozenset(p)] for p in zip(path, path[1:]))


def without_edge(edges, a, b):
    return [e for e in edges if {e[0], e[1]} != {a, b}]


def shortest(edges, a, b):
    paths = all_paths(edges, a, b)
    best = paths[0][0]
    winners = [p for d, p in paths if d == best]
    assert dijkstra(edges, a)[b] == best
    return best, winners


ROUTE_COURS_POS = {"S": (35, 95), "A": (165, 30), "B": (165, 160), "C": (300, 160), "T": (300, 30)}
ROUTE_COURS = [("S", "A", 4), ("S", "B", 2), ("A", "B", 1), ("A", "T", 5), ("B", "C", 8), ("C", "T", 3)]

ROUTE_F1_POS = {"A": (35, 110), "B": (150, 35), "C": (150, 185), "D": (290, 35), "E": (290, 185), "F": (405, 110)}
ROUTE_F1 = [
    ("A", "B", 6), ("A", "C", 3), ("B", "C", 2), ("B", "D", 5), ("C", "D", 10),
    ("C", "E", 7), ("D", "F", 4), ("E", "F", 7), ("D", "E", 2),
]

ROUTE_F2_POS = {"M": (35, 110), "A": (140, 35), "B": (140, 185), "C": (270, 110), "D": (390, 185), "L": (450, 50)}
ROUTE_F2 = [
    ("M", "A", 5), ("M", "B", 8), ("A", "B", 2), ("A", "C", 10), ("B", "C", 6),
    ("B", "D", 12), ("C", "D", 3), ("C", "L", 9), ("D", "L", 4),
]

best, win = shortest(ROUTE_COURS, "S", "T")
print("N13 cours :", best, win, "· S-A-T :", length(ROUTE_COURS, "SAT"), "· Dijkstra :", dijkstra(ROUTE_COURS, "S"))
assert (best, win) == (8, [["S", "B", "A", "T"]])
assert length(ROUTE_COURS, "SAT") == 9

best, win = shortest(ROUTE_F1, "A", "F")
print("N13 f1 :", best, win, "· A-B-D-F :", length(ROUTE_F1, "ABDF"), "· A-C-E-F :", length(ROUTE_F1, "ACEF"))
assert (best, win) == (14, [["A", "C", "B", "D", "F"]])
assert length(ROUTE_F1, "ABDF") == 15 and length(ROUTE_F1, "ACEF") == 17
best, win = shortest(without_edge(ROUTE_F1, "B", "D"), "A", "F")
print("N13 f1 sans B-D :", best, win)
assert (best, win) == (16, [["A", "C", "E", "D", "F"]])

best, win = shortest(ROUTE_F2, "M", "L")
print("N13 f2 :", best, win, "· M-B-D-L :", length(ROUTE_F2, "MBDL"), "· M-A-C-L :", length(ROUTE_F2, "MACL"))
assert (best, win) == (20, [["M", "A", "B", "C", "D", "L"]])
assert length(ROUTE_F2, "MBDL") == 24 and length(ROUTE_F2, "MACL") == 24
best, win = shortest(without_edge(ROUTE_F2, "C", "D"), "M", "L")
print("N13 f2 sans C-D :", best, win, "· Dijkstra depuis M :", dijkstra(ROUTE_F2, "M"))
assert (best, win) == (22, [["M", "A", "B", "C", "L"]])


def road_map(folder, name, w, h, pos, edges, unit, start, end):
    p = []
    for a, b, c in edges:
        (x1, y1), (x2, y2) = pos[a], pos[b]
        p.append(f'<line style="stroke:{INK};stroke-width:2.5" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>')
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        p.append(
            f'<text x="{mx:.1f}" y="{my + 5:.1f}" text-anchor="middle" style="font-weight:bold;fill:{ACC};{HALO}">{c}</text>'
        )
    for n, (x, y) in pos.items():
        strong = n in (start, end)
        fill = ACC if strong else SOFT
        col = "#fff" if strong else INK
        p.append(f'<circle cx="{x}" cy="{y}" r="17" style="fill:{fill};stroke:{ACC};stroke-width:2"/>')
        p.append(f'<text x="{x}" y="{y + 5}" text-anchor="middle" style="font-weight:bold;fill:{col}">{n}</text>')
    p.append(f'<text x="6" y="{h + 12}" style="font-size:13px">longueurs en {unit}</text>')
    write(folder, name, w, h + 18, "\n".join(p))


# ---------- N12 : sommes de contrôle NMEA ----------
def checksum(body):
    """XOR de tous les caractères entre $ et *, écrit en deux chiffres hexadécimaux."""
    x = 0
    for ch in body:
        x ^= ord(ch)
    return f"{x:02X}"


def frame(body):
    return f"${body}*{checksum(body)}"


NMEA = {
    "cours": "GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,",
    "f1": "GPGGA,094512,4550.412,N,00652.380,E,1,07,1.1,1035.2,M,48.1,M,,",
    "f2": "GPGGA,152030,2154.600,S,04312.300,W,1,09,0.8,12.5,M,-5.2,M,,",
    "f2-erreur": "GPGGA,071405,4312.600,N,00122.800,W,1,05,1.4,8.0,M,49.5,M,,",
}
assert checksum(NMEA["cours"]) == "47"  # l'exemple classique du protocole, avec sa somme connue


def decode(body):
    f = body.split(",")
    lat = int(f[2][:2]) + float(f[2][2:]) / 60
    lon = int(f[4][:3]) + float(f[4][3:]) / 60
    return (-lat if f[3] == "S" else lat), (-lon if f[5] == "W" else lon), f


for k, body in NMEA.items():
    lat, lon, f = decode(body)
    print(f"N12 {k} : {frame(body)} · lat {lat:.4f} · lon {lon:.4f} · champs {list(enumerate(f))}")


# ---------- N16 : mosaïque de Bayer ----------
def bayer(folder, name):
    colours = {"R": ("#f6c9c4", "#a5221a"), "V": ("#cfeccd", "#1d6b25"), "B": ("#c9d8f6", "#1f3f99")}
    rows = ["VRVR", "BVBV", "VRVR", "BVBV"]
    s, x0, y0 = 44, 10, 10
    p = []
    for i, row in enumerate(rows):
        for j, c in enumerate(row):
            fill, ink = colours[c]
            x, y = x0 + j * s, y0 + i * s
            p.append(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" style="fill:{fill};stroke:{INK};stroke-width:1.5"/>')
            p.append(f'<text x="{x + s / 2}" y="{y + s / 2 + 6}" text-anchor="middle" style="font-weight:bold;fill:{ink}">{c}</text>')
    p.append(
        f'<rect x="{x0}" y="{y0}" width="{2 * s}" height="{2 * s}" style="fill:none;stroke:{ACC};stroke-width:4"/>'
    )
    write(folder, name, x0 * 2 + 4 * s, y0 * 2 + 4 * s, "\n".join(p), fs=17)


if __name__ == "__main__":
    road_map(N13, "route-cours", 335, 190, ROUTE_COURS_POS, ROUTE_COURS, "km", "S", "T")
    road_map(N13, "route-f1", 440, 220, ROUTE_F1_POS, ROUTE_F1, "km", "A", "F")
    road_map(N13, "route-f2", 485, 220, ROUTE_F2_POS, ROUTE_F2, "minutes", "M", "L")
    bayer(N16, "bayer")
