"""Figures de 2nde, maths : M07 (généralités sur les fonctions) et M09 (variations).

Écrit les SVG dans le dossier figures/ de chaque chapitre :
    python3 scripts/figures/2nde_maths_fonctions.py
Style des repères de 3ème (M10) : quadrillage clair, axes fléchés, courbe en .acc.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "chapitres" / "2nde-2026-2027" / "maths"
M07 = ROOT / "M07-generalites-fonctions" / "figures"
M09 = ROOT / "M09-variations-extremums" / "figures"

GRID = "stroke:#c3cad8;stroke-width:0.8"
AXIS = "stroke:#1d2433;stroke-width:1.5"
RED = "#c8322f"
BLUE = "#2459c9"
HALO = "paint-order:stroke;stroke:#fff;stroke-width:2.5px;stroke-linejoin:round"


def fmt(v):
    v = round(v, 2)
    return str(int(v)) if v == int(v) else str(v)


def label(n):
    return fmt(n).replace("-", "−")


class Repere:
    def __init__(self, xmin, xmax, ymin, ymax, ux, uy, ystep=1, ylabel=1, xlabel=1, margin=(26, 12, 14, 22)):
        self.xmin, self.xmax, self.ymin, self.ymax = xmin, xmax, ymin, ymax
        self.ux, self.uy = ux, uy
        self.ystep, self.ylabel, self.xlabel = ystep, ylabel, xlabel
        left, right, top, bottom = margin
        self.ox = left - xmin * ux
        self.oy = top + ymax * uy
        self.w = left + (xmax - xmin) * ux + right
        self.h = top + (ymax - ymin) * uy + bottom
        self.out = []

    def X(self, x):
        return round(self.ox + x * self.ux, 2)

    def Y(self, y):
        return round(self.oy - y * self.uy, 2)

    def line(self, x1, y1, x2, y2, style):
        self.out.append(f'<line style="{style}" x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}"/>')

    def text(self, x, y, s, anchor="middle", cls="mesure", extra=""):
        self.out.append(f'<text class="{cls}" style="{HALO}{extra}" x="{fmt(x)}" y="{fmt(y)}" text-anchor="{anchor}">{s}</text>')

    def frame(self):
        x0, x1 = self.X(self.xmin), self.X(self.xmax)
        y0, y1 = self.Y(self.ymin), self.Y(self.ymax)
        x = self.xmin
        while x <= self.xmax + 1e-9:
            self.line(self.X(x), y0, self.X(x), y1, GRID)
            x += 1
        y = self.ymin
        while y <= self.ymax + 1e-9:
            self.line(x0, self.Y(y), x1, self.Y(y), GRID)
            y += self.ystep
        ax, ay = self.X(0), self.Y(0)
        self.line(x0, ay, x1 + 10, ay, AXIS)
        self.line(ax, y0, ax, y1 - 10, AXIS)
        e, t = x1 + 15, y1 - 15
        self.out.append(f'<polygon style="fill:#1d2433;stroke:none" points="{fmt(e)},{fmt(ay)} {fmt(e - 7)},{fmt(ay - 3.5)} {fmt(e - 7)},{fmt(ay + 3.5)}"/>')
        self.out.append(f'<polygon style="fill:#1d2433;stroke:none" points="{fmt(ax)},{fmt(t)} {fmt(ax - 3.5)},{fmt(t + 7)} {fmt(ax + 3.5)},{fmt(t + 7)}"/>')
        x = self.xmin
        while x <= self.xmax + 1e-9:
            if abs(x) > 1e-9 and abs(round(x / self.xlabel) * self.xlabel - x) < 1e-9:
                self.line(self.X(x), ay - 2.5, self.X(x), ay + 2.5, AXIS)
                self.text(self.X(x) + (3.5 if x < 0 else 0), ay + 13, label(x), "end" if x < 0 else "middle")
            x += 1
        y = self.ymin
        while y <= self.ymax + 1e-9:
            if abs(y) > 1e-9 and abs(round(y / self.ylabel) * self.ylabel - y) < 1e-9:
                self.line(ax - 2.5, self.Y(y), ax + 2.5, self.Y(y), AXIS)
                self.text(ax - 5, self.Y(y) + 4, label(y), "end")
            y += self.ystep
        self.text(ax - 4, ay + 13, "0", "end")

    def curve(self, f, a, b, cls="acc", n=160):
        pts = []
        for i in range(n + 1):
            x = a + (b - a) * i / n
            pts.append(f"{fmt(self.X(x))},{fmt(self.Y(f(x)))}")
        c = f' class="{cls}"' if cls else ""
        self.out.append(f'<polyline{c} points="{" ".join(pts)}"/>')

    def name(self, x, y, s):
        self.text(self.X(x), self.Y(y), s, "middle", "", f";font-style:italic;fill:{BLUE}")

    def dashed(self, x1, y1, x2, y2):
        self.line(self.X(x1), self.Y(y1), self.X(x2), self.Y(y2), f"stroke:{RED};stroke-width:1.4;stroke-dasharray:5 3")

    def point(self, x, y, color=RED):
        self.out.append(f'<circle style="fill:{color}" cx="{fmt(self.X(x))}" cy="{fmt(self.Y(y))}" r="3"/>')

    def save(self, path):
        path.parent.mkdir(parents=True, exist_ok=True)
        body = "\n".join(self.out)
        path.write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(self.w)} {fmt(self.h)}">\n{body}\n</svg>\n',
            encoding="utf-8",
        )


def hermite(points):
    """Courbe lisse par des points (x, y) : pente nulle aux extremums intérieurs,
    pente 1,5 fois la sécante aux bouts ; chaque morceau reste monotone."""
    n = len(points)
    slopes = []
    for i, (x, y) in enumerate(points):
        if i == 0:
            (x1, y1) = points[1]
            slopes.append(1.5 * (y1 - y) / (x1 - x))
        elif i == n - 1:
            (x0, y0) = points[i - 1]
            slopes.append(1.5 * (y - y0) / (x - x0))
        else:
            slopes.append(0.0)

    def f(x):
        for i in range(n - 1):
            (xa, ya), (xb, yb) = points[i], points[i + 1]
            if xa - 1e-9 <= x <= xb + 1e-9:
                h = xb - xa
                t = (x - xa) / h
                h00 = 2 * t**3 - 3 * t**2 + 1
                h10 = t**3 - 2 * t**2 + t
                h01 = -2 * t**3 + 3 * t**2
                h11 = t**3 - t**2
                return h00 * ya + h10 * h * slopes[i] + h01 * yb + h11 * h * slopes[i + 1]
        raise ValueError(x)

    return f


def m07():
    # cours : f(x) = x² − 2x − 1 sur [−2 ; 4], la droite y = 2
    f = lambda x: x * x - 2 * x - 1
    r = Repere(-2, 4, -2, 7, 20, 18)
    r.frame()
    r.curve(f, -2, 4)
    r.dashed(-2, 2, 4, 2)
    r.dashed(-1, 2, -1, 0)
    r.dashed(3, 2, 3, 0)
    r.line(r.X(-1), r.Y(0), r.X(3), r.Y(0), f"stroke:{RED};stroke-width:3.2")
    r.point(-1, 2)
    r.point(3, 2)
    r.text(r.X(4) - 2, r.Y(2) - 4, "y = 2", "end", "", f";fill:{RED};font-size:11px")
    r.name(2.7, 6, "C")
    r.save(M07 / "courbe-cours.svg")

    # feuille 1 : f(x) = −x² + 2x + 3 sur [−2 ; 4]
    f = lambda x: -x * x + 2 * x + 3
    r = Repere(-2, 4, -5, 5, 20, 18)
    r.frame()
    r.curve(f, -2, 4)
    r.name(2.85, 3.0, "C")
    r.save(M07 / "courbe-f1.svg")

    # feuille 2 : f(x) = x² − 4 et g(x) = x − 2 sur [−3 ; 3]
    f = lambda x: x * x - 4
    g = lambda x: x - 2
    r = Repere(-3, 3, -5, 5, 20, 18)
    r.frame()
    r.curve(f, -3, 3)
    r.curve(g, -3, 3, cls="")
    r.name(-2.45, 4.0, "C<tspan baseline-shift=\"sub\" font-size=\"9\">f</tspan>")
    r.text(r.X(-1.55), r.Y(-4.7), "C<tspan baseline-shift=\"sub\" font-size=\"9\">g</tspan>", "middle", "", ";font-style:italic")
    r.save(M07 / "courbes-f2.svg")


M09_COURS = [(-3, -1), (-1, 3), (2, -2), (4, 2)]
M09_F1 = [(-4, 1), (-2, -3), (1, 2), (3, 0)]
M09_F2 = [(-3, -2), (-1, 2), (2, -1), (3, 1)]


def m09():
    f = hermite(M09_COURS)
    r = Repere(-3, 4, -3, 4, 20, 18)
    r.frame()
    r.curve(f, -3, 4)
    r.point(-1, 3)
    r.point(2, -2)
    r.name(3.55, 2.9, "C")
    r.save(M09 / "variations-cours.svg")

    f = hermite(M09_F1)
    r = Repere(-4, 3, -4, 3, 20, 18)
    r.frame()
    r.curve(f, -4, 3)
    r.name(-3.55, 2.2, "C")
    r.save(M09 / "variations-f1.svg")

    f = hermite(M09_F2)
    r = Repere(-3, 3, -3, 3, 20, 20)
    r.frame()
    r.curve(f, -3, 3)
    r.name(2.45, 1.75, "C")
    r.save(M09 / "variations-f2.svg")

    # feuille 2 : aire A(x) = x(10 − x) d'un rectangle de périmètre 20 cm
    a = lambda x: x * (10 - x)
    r = Repere(0, 10, 0, 26, 15, 5.4, ystep=2, ylabel=4, xlabel=1, margin=(26, 12, 22, 30))
    r.frame()
    r.curve(a, 0, 10)
    r.point(5, 25, BLUE)
    r.text(r.X(10) + 8, r.Y(0) + 26, "x (cm)", "end")
    r.text(r.X(0) + 9, r.Y(26) - 10, "aire (cm²)", "start")
    r.save(M09 / "aire-f2.svg")


if __name__ == "__main__":
    m07()
    m09()
