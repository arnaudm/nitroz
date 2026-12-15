"""Figures de M08 (Vecteurs), parcours 2nde 2026-2027.

python3 scripts/figures/2nde_maths_vecteurs.py
écrit les SVG dans chapitres/2nde-2026-2027/maths/M08-vecteurs/figures/.
Les coordonnées sont en carreaux, l'axe vertical vers le haut : les réponses des
feuilles se vérifient sur les listes POINTS et VECTEURS de chaque figure.
"""

import math
import os

OUT = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..",
    "..",
    "chapitres",
    "2nde-2026-2027",
    "maths",
    "M08-vecteurs",
    "figures",
)

STEP = 20  # px par carreau
GRID = "stroke:#d3d8e2;stroke-width:0.8"
INK = "var(--ink,#1d2433)"
ACC = "var(--m,#2459c9)"
HALO = "paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round"


class Fig:
    def __init__(self, cols, rows, pad=6, origin=(0, 0)):
        self.cols, self.rows, self.pad = cols, rows, pad
        # origin : le carreau où se place le point (0 ; 0) des listes de points
        self.ox, self.oy = origin
        self.items = []

    def x(self, gx):
        return (gx + self.ox) * STEP

    def y(self, gy):
        return (self.rows - gy - self.oy) * STEP

    def grid(self):
        w, h = self.cols * STEP, self.rows * STEP
        for i in range(self.cols + 1):
            self.items.append(f'<line style="{GRID}" x1="{i * STEP}" y1="0" x2="{i * STEP}" y2="{h}"/>')
        for j in range(self.rows + 1):
            self.items.append(f'<line style="{GRID}" x1="0" y1="{j * STEP}" x2="{w}" y2="{j * STEP}"/>')

    def point(self, name, gx, gy, dx=-9, dy=-5):
        px, py = self.x(gx), self.y(gy)
        self.items.append(f'<circle style="fill:{INK}" cx="{px}" cy="{py}" r="3"/>')
        self.items.append(
            f'<text style="{HALO}" text-anchor="middle" x="{px + dx}" y="{py + dy}">{name}</text>'
        )

    def arrow(self, a, b, acc=False):
        """Un vecteur de a vers b (en carreaux) : un segment et une pointe pleine."""
        x1, y1 = self.x(a[0]), self.y(a[1])
        x2, y2 = self.x(b[0]), self.y(b[1])
        ang = math.atan2(y2 - y1, x2 - x1)
        head, half = 10, 4.5
        # le segment s'arrête sous la pointe
        sx, sy = x2 - head * 0.8 * math.cos(ang), y2 - head * 0.8 * math.sin(ang)
        color = ACC if acc else INK
        cls = ' class="acc"' if acc else ""
        width = 2.4 if acc else 1.8
        self.items.append(
            f'<line{cls} style="stroke:{color};stroke-width:{width}" '
            f'x1="{x1:.1f}" y1="{y1:.1f}" x2="{sx:.1f}" y2="{sy:.1f}"/>'
        )
        bx, by = x2 - head * math.cos(ang), y2 - head * math.sin(ang)
        p1 = (bx + half * math.sin(ang), by - half * math.cos(ang))
        p2 = (bx - half * math.sin(ang), by + half * math.cos(ang))
        self.items.append(
            f'<polygon style="fill:{color};stroke:none" '
            f'points="{x2:.1f},{y2:.1f} {p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"/>'
        )

    def vec_label(self, text, gx, gy, acc=False):
        """Le nom d'un vecteur (« u », « 2u », « −u ») surmonté d'une petite flèche."""
        px, py = self.x(gx), self.y(gy)
        color = ACC if acc else INK
        self.items.append(
            f'<text style="{HALO};font-style:italic;fill:{color}" text-anchor="middle" '
            f'x="{px:.1f}" y="{py:.1f}">{text}</text>'
        )
        # la flèche au-dessus de la dernière lettre
        letter_w = 7
        right = px + len(text) * letter_w / 2 - 0.5
        left = right - letter_w
        top = py - 13
        self.items.append(
            f'<line style="stroke:{color};stroke-width:1.1" x1="{left:.1f}" y1="{top:.1f}" '
            f'x2="{right:.1f}" y2="{top:.1f}"/>'
        )
        self.items.append(
            f'<polygon style="fill:{color};stroke:none" points="{right + 1.5:.1f},{top:.1f} '
            f'{right - 2.5:.1f},{top - 2.2:.1f} {right - 2.5:.1f},{top + 2.2:.1f}"/>'
        )

    def write(self, name):
        p = self.pad
        w, h = self.cols * STEP, self.rows * STEP
        svg = [
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-p} {-p - 4} {w + 2 * p} {h + 2 * p + 4}">'
        ]
        svg += self.items
        svg.append("</svg>")
        os.makedirs(OUT, exist_ok=True)
        with open(os.path.join(OUT, f"{name}.svg"), "w", encoding="utf-8") as f:
            f.write("\n".join(svg) + "\n")


def vec(p, q):
    return (q[0] - p[0], q[1] - p[1])


def chasles():
    """Cours : AB + BC = AC."""
    f = Fig(7, 4)
    f.grid()
    A, B, C = (0.5, 0.5), (3.5, 3.5), (6.5, 1.5)
    f.arrow(A, B)
    f.arrow(B, C)
    f.arrow(A, C, acc=True)
    f.point("A", *A, dx=-4, dy=14)
    f.point("B", *B, dx=0, dy=-8)
    f.point("C", *C, dx=9, dy=-4)
    f.write("chasles")


def produit():
    """Cours : u, 2u et −u."""
    f = Fig(10, 3)
    f.grid()
    f.arrow((0.5, 0.5), (2.5, 1.5))
    f.vec_label("u", 1.2, 1.7)
    f.arrow((3.5, 0.5), (7.5, 2.5), acc=True)
    f.vec_label("2u", 5.2, 2.1, acc=True)
    f.arrow((9.5, 1.5), (7.5, 0.5))
    f.vec_label("−u", 8.9, 1.8)
    f.write("produit")


# Feuille 1, exercices 1 et 2 : des points sur un quadrillage
F1_POINTS = {
    "A": (0, 0),
    "B": (3, 1),
    "C": (1, 3),
    "D": (4, 4),
    "E": (5, 0),
    "F": (8, 1),
    "G": (6, 3),
}


def f1_points():
    f = Fig(10, 6, origin=(1, 1))
    f.grid()
    offsets = {"A": (-9, -5), "B": (8, 14), "C": (-9, -5), "D": (9, -5), "E": (-9, -5), "F": (9, -5), "G": (9, -5)}
    for name, (gx, gy) in F1_POINTS.items():
        f.point(name, gx, gy, *offsets[name])
    f.write("f1-points")


# Feuille 1, exercice 4 : u et des vecteurs à comparer
F1_VECTEURS = {
    "u": ((0, 1), (2, 2)),
    "v": ((3, 0), (9, 3)),
    "w": ((6, 5), (2, 3)),
    "t": ((10, 1), (11, 1.5)),
    "s": ((10, 3), (11, 5)),
}


def f1_colineaires():
    f = Fig(12, 5)
    f.grid()
    labels = {"u": (0.8, 2.0), "v": (5.6, 2.3), "w": (4.4, 4.8), "t": (10.4, 1.7), "s": (10.0, 4.4)}
    for name, (a, b) in F1_VECTEURS.items():
        f.arrow(a, b, acc=(name == "u"))
        f.vec_label(name, *labels[name], acc=(name == "u"))
    f.write("f1-colineaires")


# Feuille 2, exercice 3 : un réseau de parallélogrammes
F2_POINTS = {
    "A": (0, 0),
    "B": (3, 0),
    "C": (6, 0),
    "D": (1, 2),
    "E": (4, 2),
    "F": (7, 2),
    "G": (2, 4),
    "H": (5, 4),
    "I": (8, 4),
}


def f2_reseau():
    f = Fig(8, 4, pad=14)
    # pas de quadrillage : seules les lignes du réseau
    rows = [["A", "B", "C"], ["D", "E", "F"], ["G", "H", "I"]]
    for row in rows:
        a, b = F2_POINTS[row[0]], F2_POINTS[row[-1]]
        f.items.append(
            f'<line style="stroke:#c3cad8;stroke-width:1" x1="{f.x(a[0])}" y1="{f.y(a[1])}" '
            f'x2="{f.x(b[0])}" y2="{f.y(b[1])}"/>'
        )
    for col in range(3):
        a, b = F2_POINTS[rows[0][col]], F2_POINTS[rows[2][col]]
        f.items.append(
            f'<line style="stroke:#c3cad8;stroke-width:1" x1="{f.x(a[0])}" y1="{f.y(a[1])}" '
            f'x2="{f.x(b[0])}" y2="{f.y(b[1])}"/>'
        )
    for name, (gx, gy) in F2_POINTS.items():
        dy = 15 if gy == 0 else -6
        dx = -9 if gy != 0 else 0
        f.point(name, gx, gy, dx, dy)
    f.write("f2-reseau")


def check():
    """Les réponses attendues, recalculées sur les figures."""
    P = F1_POINTS
    t = lambda p, v: (p[0] + v[0], p[1] + v[1])
    name_of = {v: k for k, v in P.items()}
    assert vec(P["A"], P["C"]) == vec(P["B"], P["D"])  # exemple
    assert vec(P["A"], P["B"]) == vec(P["C"], P["D"])  # ex1-a oui
    assert vec(P["A"], P["B"]) != vec(P["F"], P["E"])  # ex1-b non
    assert vec(P["C"], P["A"]) != vec(P["B"], P["D"])  # ex1-c non
    assert vec(P["A"], P["E"]) == vec(P["B"], P["F"])  # ex1-d oui
    assert name_of[t(P["A"], vec(P["A"], P["B"]))] == "B"  # exemple
    assert name_of[t(P["C"], vec(P["A"], P["B"]))] == "D"  # ex2-a
    assert name_of[t(P["E"], vec(P["A"], P["C"]))] == "G"  # ex2-b
    assert name_of[t(P["F"], vec(P["B"], P["A"]))] == "E"  # ex2-c
    assert name_of[t(P["A"], vec(P["E"], P["F"]))] == "B"  # ex2-d
    V = {k: vec(a, b) for k, (a, b) in F1_VECTEURS.items()}
    u = V["u"]
    assert V["v"] == (3 * u[0], 3 * u[1])
    assert V["w"] == (-2 * u[0], -2 * u[1])
    assert V["t"] == (0.5 * u[0], 0.5 * u[1])
    assert V["s"][0] * u[1] - V["s"][1] * u[0] != 0  # s non colinéaire à u
    Q = F2_POINTS
    nq = {v: k for k, v in Q.items()}
    add = lambda *vs: (sum(v[0] for v in vs), sum(v[1] for v in vs))
    AB, AD = vec(Q["A"], Q["B"]), vec(Q["A"], Q["D"])
    assert nq[t(Q["A"], add(AB, AB))] == "C"  # exemple : AM = 2 AB
    assert nq[t(Q["G"], AB)] == "H"  # ex3-a
    assert nq[t(Q["A"], add(AB, AD))] == "E"  # ex3-b
    assert nq[t(Q["C"], add(AD, AD))] == "I"  # ex3-c
    assert nq[t(Q["E"], (-AD[0], -AD[1]))] == "B"  # ex3-d
    IG = vec(Q["I"], Q["G"])
    assert IG == (-2 * AB[0], -2 * AB[1])  # f2 ex4-a : k = −2
    AG = vec(Q["A"], Q["G"])
    EH = vec(Q["E"], Q["H"])
    assert EH == (0.5 * AG[0], 0.5 * AG[1])  # f2 ex4-b : k = 0,5
    assert vec(Q["G"], Q["I"]) == (2 * AB[0], 2 * AB[1])  # f2 ex4, exemple : k = 2


if __name__ == "__main__":
    check()
    chasles()
    produit()
    f1_points()
    f1_colineaires()
    f2_reseau()
    print("Figures écrites dans", os.path.normpath(OUT))
