"""Figures de 2nde, maths : M01 (droite graduée) et M02 (intervalles).

Écrit les SVG dans le dossier figures/ de chaque chapitre :
    python3 scripts/figures/2nde_maths_nombres.py
Même style que les repères de 3ème : axe #1d2433, intervalle en .acc.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "chapitres" / "2nde-2026-2027" / "maths"
M01 = ROOT / "M01-nombres-reels" / "figures"
M02 = ROOT / "M02-intervalles-valeur-absolue" / "figures"

AXIS = "stroke:#1d2433;stroke-width:1.5"
THIN = "stroke:#1d2433;stroke-width:1"
RED = "#c8322f"
HALO = "paint-order:stroke;stroke:#fff;stroke-width:2.5px;stroke-linejoin:round"


def fmt(v):
    v = round(v, 2)
    return str(int(v)) if v == int(v) else str(v)


def label(n):
    return fmt(n).replace("-", "−").replace(".", ",")


class Droite:
    """Une droite graduée de xmin à xmax, à la hauteur y, u pixels par unité."""

    def __init__(self, out, xmin, xmax, u, y, left=14, sub=1):
        self.out, self.xmin, self.xmax, self.u, self.y = out, xmin, xmax, u, y
        self.left, self.sub = left, sub

    def X(self, x):
        return self.left + (x - self.xmin) * self.u

    def draw(self):
        y, x0, x1 = self.y, self.X(self.xmin) - 8, self.X(self.xmax) + 8
        self.out.append(f'<line style="{AXIS}" x1="{fmt(x0)}" y1="{y}" x2="{fmt(x1)}" y2="{y}"/>')
        self.out.append(f'<polygon style="fill:#1d2433;stroke:none" points="{fmt(x1 + 6)},{y} {fmt(x1 - 1)},{y - 3.5} {fmt(x1 - 1)},{y + 3.5}"/>')
        steps = round((self.xmax - self.xmin) * self.sub)
        for i in range(steps + 1):
            x = self.xmin + i / self.sub
            whole = abs(x - round(x)) < 1e-9
            h = 4 if whole else 2.5
            self.out.append(f'<line style="{AXIS if whole else THIN}" x1="{fmt(self.X(x))}" y1="{y - h}" x2="{fmt(self.X(x))}" y2="{y + h}"/>')
            if whole:
                self.out.append(f'<text class="mesure" style="{HALO}" x="{fmt(self.X(x))}" y="{y + 22}" text-anchor="middle">{label(x)}</text>')

    def point(self, x, name):
        X = self.X(x)
        self.out.append(f'<line style="stroke:{RED};stroke-width:2" x1="{fmt(X)}" y1="{self.y - 6}" x2="{fmt(X)}" y2="{self.y + 6}"/>')
        self.out.append(f'<text style="{HALO};fill:{RED}" x="{fmt(X)}" y="{self.y - 10}" text-anchor="middle">{name}</text>')

    def bracket(self, x, facing):
        """Un crochet : facing=+1 ouvert vers la droite « [ », -1 vers la gauche « ] »."""
        X, y, d = self.X(x), self.y, 5 * facing
        self.out.append(f'<polyline class="acc" points="{fmt(X + d)},{y - 8} {fmt(X)},{y - 8} {fmt(X)},{y + 8} {fmt(X + d)},{y + 8}"/>')

    def interval(self, a, b, left, right):
        """left, right : '[' ou ']' ; a=None pour −∞, b=None pour +∞."""
        xa = self.X(self.xmin) - 6 if a is None else self.X(a)
        xb = self.X(self.xmax) + 6 if b is None else self.X(b)
        self.out.append(f'<line class="acc" x1="{fmt(xa)}" y1="{self.y}" x2="{fmt(xb)}" y2="{self.y}"/>')
        if a is not None:
            self.bracket(a, 1 if left == "[" else -1)
        if b is not None:
            self.bracket(b, -1 if right == "]" else 1)


def svg(path, w, h, out):
    path.parent.mkdir(parents=True, exist_ok=True)
    body = "\n".join(out)
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(w)} {fmt(h)}">\n{body}\n</svg>\n', encoding="utf-8")


def tag(out, x, y, s):
    out.append(f'<text style="{HALO}" x="{x}" y="{y}" text-anchor="start">{s}</text>')


def droite_m01():
    out = []
    d = Droite(out, -1, 2, 80, 26, left=14, sub=4)
    d.draw()
    for x, name in [(-0.75, "A"), (0.5, "B"), (1.5, "C"), (1.75, "E")]:
        d.point(x, name)
    svg(M01 / "droite-f1.svg", d.X(2) + 26, 54, out)


def intervalles_cours():
    out = []
    for i, (a, b, l, r, name) in enumerate([(-1, 3, "[", "[", "[−1 ; 3["), (1, None, "]", "[", "]1 ; +∞[")]):
        d = Droite(out, -3, 5, 26, 24 + 44 * i, left=14)
        d.draw()
        d.interval(a, b, l, r)
        tag(out, d.X(5) + 22, d.y + 4, name)
    svg(M02 / "intervalles-cours.svg", 14 + 8 * 26 + 112, 24 + 44 + 30, out)


def intervalles_f1():
    out = []
    lines = [(-3, 1, "]", "]"), (-1, 4, "[", "["), (2, None, "[", "[")]
    for i, (a, b, l, r) in enumerate(lines):
        y = 24 + 44 * i
        tag(out, 0, y + 4, f"{i + 1}.")
        d = Droite(out, -4, 5, 26, y, left=30)
        d.draw()
        d.interval(a, b, l, r)
    svg(M02 / "intervalles-f1.svg", 30 + 9 * 26 + 22, 24 + 88 + 30, out)


if __name__ == "__main__":
    droite_m01()
    intervalles_cours()
    intervalles_f1()
