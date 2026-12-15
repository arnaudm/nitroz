"""Figures de 2nde, SES : C02, C04, C06, C07.

Écrit les SVG dans le dossier figures/ de chaque chapitre :
    python3 scripts/figures/2nde_ses.py
Données : sources citées dans chapitres/2nde-2026-2027/ses.md ; le marché des fraises est un modèle inventé.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "chapitres" / "2nde-2026-2027" / "ses"

INK = "#1d2433"
MUTED = "#5b6475"
GRID = "#d5dae4"
BLUE = "#3b82c4"
RED = "#c8322f"
GREEN = "#2f8f5b"


def fmt(v):
    v = round(v, 2)
    return str(int(v)) if v == int(v) else str(v)


class Svg:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.out = [f'<rect x="0" y="0" width="{w}" height="{h}" style="fill:#fff;stroke:none"/>']

    def line(self, x1, y1, x2, y2, color=INK, width=0.8, dash=None):
        d = f";stroke-dasharray:{dash}" if dash else ""
        self.out.append(
            f'<line x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}" style="stroke:{color};stroke-width:{width}{d}"/>'
        )

    def text(self, x, y, s, size=7, anchor="start", color=INK, bold=False, italic=False):
        style = f"font-size:{size}px;fill:{color};font-weight:{700 if bold else 400}"
        if italic:
            style += ";font-style:italic"
        self.out.append(f'<text x="{fmt(x)}" y="{fmt(y)}" text-anchor="{anchor}" style="{style}">{s}</text>')

    def rect(self, x, y, w, h, fill):
        self.out.append(f'<rect x="{fmt(x)}" y="{fmt(y)}" width="{fmt(w)}" height="{fmt(h)}" style="fill:{fill};stroke:none"/>')

    def circle(self, x, y, r, fill):
        self.out.append(f'<circle cx="{fmt(x)}" cy="{fmt(y)}" r="{r}" style="fill:{fill};stroke:none"/>')

    def polyline(self, pts, color, width=2, dash=None):
        d = f";stroke-dasharray:{dash}" if dash else ""
        p = " ".join(f"{fmt(x)},{fmt(y)}" for x, y in pts)
        self.out.append(f'<polyline points="{p}" style="fill:none;stroke:{color};stroke-width:{width}{d}"/>')

    def save(self, path):
        path.parent.mkdir(parents=True, exist_ok=True)
        body = "\n".join(self.out)
        path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}">\n{body}\n</svg>\n', encoding="utf-8")
        print(path.relative_to(ROOT.parents[2]))


def repartition_entreprises():
    """C02 : part des salariés (en EQTP) selon la taille de l'entreprise, INSEE Focus n° 394, 2024."""
    data = [
        ("Microentreprises (moins de 10 personnes)", 17),
        ("PME (10 à 249 personnes)", 29),
        ("ETI (250 à 4 999 personnes)", 26),
        ("Grandes entreprises (5 000 personnes et plus)", 28),
    ]
    s = Svg(300, 118)
    s.text(4, 11, "Part des salariés selon la taille de l'entreprise, en 2024 (en %)", size=7.4, bold=True)
    x0, scale = 150, 4
    for i, (name, v) in enumerate(data):
        y = 22 + i * 20
        s.text(x0 - 5, y + 9, name, size=6.4, anchor="end")
        s.rect(x0, y + 2, v * scale, 10, BLUE)
        s.text(x0 + v * scale + 3, y + 10, f"{v} %", size=7, bold=True)
    s.line(x0, 20, x0, 104, INK, 0.8)
    s.text(296, 114, "Champ : secteurs principalement marchands, hors agriculture et finance. Source : Insee, 2026.", size=5.6, anchor="end", color=MUTED, italic=True)
    s.save(ROOT / "C02-producteurs-production" / "figures" / "repartition-entreprises.svg")


def pib_mondial():
    """C04 : PIB mondial par habitant, Maddison Project Database 2023 (dollars internationaux de 2011)."""
    pts = [(1820, 1128), (1870, 1543), (1900, 2265), (1950, 3360), (2000, 9904), (2022, 16677)]
    s = Svg(300, 172)
    s.text(4, 11, "PIB mondial par habitant, en dollars de 2011", size=7.4, bold=True)
    left, right, top, bottom = 40, 284, 22, 140
    xmin, xmax, ymax = 1800, 2030, 18000

    def X(a):
        return left + (a - xmin) / (xmax - xmin) * (right - left)

    def Y(v):
        return bottom - v / ymax * (bottom - top)

    for v in range(0, 18001, 3000):
        s.line(left, Y(v), right, Y(v), GRID, 0.5)
        s.text(left - 4, Y(v) + 2.3, f"{v:,}".replace(",", " "), size=6, anchor="end", color=MUTED)
    for a in range(1800, 2031, 50):
        s.line(X(a), bottom, X(a), bottom + 3, INK, 0.6)
        s.text(X(a), bottom + 10, str(a), size=6.2, anchor="middle", color=MUTED)
    s.line(left, bottom, right, bottom, INK, 0.8)
    s.line(left, bottom, left, top - 4, INK, 0.8)
    s.polyline([(X(a), Y(v)) for a, v in pts], BLUE, 2)
    for a, v in pts:
        s.circle(X(a), Y(v), 2.2, BLUE)
        dx, anchor = (-4, "end") if a >= 2000 else (0, "middle")
        dy = 2 if a >= 2000 else -5
        if a == 1950:
            # sous le coude, à droite : au-dessus, l'étiquette toucherait la courbe
            dx, anchor, dy = 4, "start", 9
        s.text(X(a) + dx, Y(v) + dy, f"{v:,}".replace(",", " "), size=6.4, anchor=anchor, bold=True)
    s.text(296, 166, "Source : Maddison Project Database 2023 (Bolt et van Zanden), via Our World in Data.", size=5.6, anchor="end", color=MUTED, italic=True)
    s.save(ROOT / "C04-croissance-economique" / "figures" / "pib-mondial.svg")


def marche(name, folder, curves, title, points=()):
    """Le marché des barquettes de fraises : prix de 0 à 7 €, quantités de 0 à 700 par jour."""
    s = Svg(300, 204)
    s.text(4, 10, title, size=7.4, bold=True)
    left, right, top, bottom = 44, 250, 34, 172
    pmax, qmax = 7, 700

    def X(q):
        return left + q / qmax * (right - left)

    def Y(p):
        return bottom - p / pmax * (bottom - top)

    for p in range(0, pmax + 1):
        s.line(left, Y(p), right, Y(p), GRID, 0.5)
        s.text(left - 4, Y(p) + 2.3, f"{p} €", size=6.2, anchor="end", color=MUTED)
    for q in range(0, qmax + 1, 100):
        s.line(X(q), top, X(q), bottom, GRID, 0.5)
        s.text(X(q), bottom + 9, str(q), size=6.2, anchor="middle", color=MUTED)
    s.line(left, bottom, right + 6, bottom, INK, 0.9)
    s.line(left, bottom, left, top - 8, INK, 0.9)
    s.text(left - 4, top - 11, "Prix de la barquette", size=6.4, anchor="start", color=INK)
    s.text(right + 6, bottom + 19, "Quantité (barquettes par jour)", size=6.4, anchor="end", color=INK)
    for label, f, color, dash, (lq, lp) in curves:
        pts = []
        for i in range(0, 141):
            p = i / 20
            q = f(p)
            if 0 <= q <= qmax:
                pts.append((X(q), Y(p)))
        s.polyline(pts, color, 2, dash)
        s.text(X(lq), Y(lp), label, size=7.4, anchor="start", color=color, bold=True)
    # points d'équilibre, avec leurs pointillés vers les axes pour lire prix et quantité
    for q, p, lab in points:
        s.line(X(q), Y(p), X(q), bottom, MUTED, 0.7, "2,2")
        s.line(left, Y(p), X(q), Y(p), MUTED, 0.7, "2,2")
        s.circle(X(q), Y(p), 2.6, INK)
        if lab:
            s.text(X(q) + 5, Y(p) - 4, lab, size=7.4, bold=True)
    s.text(296, 200, "Modèle : un marché imaginaire.", size=5.6, anchor="end", color=MUTED, italic=True)
    s.save(ROOT / folder / "figures" / f"{name}.svg")


def demande(p):
    return 700 - 100 * p


def offre(p):
    return 100 * p - 100


def offre_taxe(p):
    return 100 * p - 200


if __name__ == "__main__":
    repartition_entreprises()
    pib_mondial()
    d = ("Demande", demande, BLUE, None, (590, 1.6))
    o = ("Offre", offre, RED, None, (560, 5.6))
    marche("fraises-offre-demande", "C06-marche-offre-demande", [d, o], "Le marché des barquettes de fraises d'une ville")
    marche("fraises-equilibre", "C07-prix-equilibre", [d, o], "Le marché des barquettes de fraises d'une ville", points=[(300, 4, "E")])
    o_taxe = ("Offre avec la taxe", offre_taxe, GREEN, "5,2.5", (70, 6.55))
    taxe_points = [(300, 4, ""), (250, 4.5, "")]
    marche("fraises-taxe", "C07-prix-equilibre", [d, o, o_taxe], "Une taxe de 1 € par barquette, payée par les vendeurs", points=taxe_points)
