# Symboles normalisés de circuits, en SVG, pour les figures de P13 et P14
INK = '#1d2433'
WHITE = 'fill:#ffffff;stroke:%s;stroke-width:1.6' % INK


class Svg:
    def __init__(self, w, h):
        self.w, self.h, self.items = w, h, []

    def add(self, s):
        self.items.append(s)

    def line(self, x1, y1, x2, y2, cls=None, style=None):
        c = f' class="{cls}"' if cls else ''
        s = f' style="{style}"' if style else ''
        self.add(f'<line x1="{x1:g}" y1="{y1:g}" x2="{x2:g}" y2="{y2:g}"{c}{s}/>')

    def text(self, x, y, t, anchor='middle', cls=None, size=None, style=None):
        c = f' class="{cls}"' if cls else ''
        st = []
        if size:
            st.append(f'font-size:{size}px')
        if style:
            st.append(style)
        s = f' style="{";".join(st)}"' if st else ''
        self.add(f'<text x="{x:g}" y="{y:g}" text-anchor="{anchor}"{c}{s}>{t}</text>')

    def dot(self, x, y, r=3):
        self.add(f'<circle cx="{x:g}" cy="{y:g}" r="{r}"/>')

    def save(self, path):
        with open(path, 'w') as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}">\n')
            f.write('\n'.join(self.items))
            f.write('\n</svg>\n')


HALF = {'lampe': 11, 'A': 11, 'V': 11, 'M': 11, 'R': 16, 'pile': 5, 'K': 13, 'Ko': 13}


def comp(s, kind, x, y, vertical=False, plus='a'):
    """Dessine un dipôle centré en (x, y) sur un fil horizontal (ou vertical)."""
    if kind in ('lampe', 'A', 'V', 'M'):
        s.add(f'<circle cx="{x:g}" cy="{y:g}" r="11" style="{WHITE}"/>')
        if kind == 'lampe':
            d = 11 * 0.707
            s.line(x - d, y - d, x + d, y + d)
            s.line(x - d, y + d, x + d, y - d)
        else:
            s.text(x, y + 4.5, kind)
    elif kind == 'R':
        if vertical:
            s.add(f'<rect x="{x-6:g}" y="{y-16:g}" width="12" height="32" style="{WHITE}"/>')
        else:
            s.add(f'<rect x="{x-16:g}" y="{y-6:g}" width="32" height="12" style="{WHITE}"/>')
    elif kind == 'pile':
        # plaque longue et fine (+), plaque courte et épaisse (−)
        sgn = -1 if plus == 'a' else 1  # 'a' : le + du côté des x (ou y) petits
        if vertical:
            s.line(x - 14, y + sgn * 4, x + 14, y + sgn * 4)
            s.line(x - 7, y - sgn * 4, x + 7, y - sgn * 4, style='stroke-width:4;stroke-linecap:butt')
            s.text(x + 9, y + sgn * 4 - 6, '+', anchor='start', size=13)
        else:
            s.line(x + sgn * 4, y - 14, x + sgn * 4, y + 14)
            s.line(x - sgn * 4, y - 7, x - sgn * 4, y + 7, style='stroke-width:4;stroke-linecap:butt')
            s.text(x + sgn * 4, y - 18, '+', size=13)
    elif kind in ('K', 'Ko'):
        if vertical:
            s.dot(x, y - 13, 2)
            s.dot(x, y + 13, 2)
            if kind == 'K':
                s.line(x, y - 13, x, y + 13)
            else:
                s.line(x, y + 13, x - 10, y - 10)
        else:
            s.dot(x - 13, y, 2)
            s.dot(x + 13, y, 2)
            if kind == 'K':
                s.line(x - 13, y, x + 13, y)
            else:
                s.line(x - 13, y, x + 10, y - 10)


def hwire(s, x1, x2, y, comps=()):
    """Fil horizontal de x1 à x2, interrompu par les dipôles (x, kind, opts)."""
    pos = x1
    for c in sorted(comps, key=lambda c: c[0]):
        x, kind = c[0], c[1]
        opts = c[2] if len(c) > 2 else {}
        h = HALF[kind]
        s.line(pos, y, x - h, y)
        comp(s, kind, x, y, False, **opts)
        pos = x + h
    s.line(pos, y, x2, y)


def vwire(s, x, y1, y2, comps=()):
    pos = y1
    for c in sorted(comps, key=lambda c: c[0]):
        y, kind = c[0], c[1]
        opts = c[2] if len(c) > 2 else {}
        h = HALF[kind]
        s.line(x, pos, x, y - h)
        comp(s, kind, x, y, True, **opts)
        pos = y + h
    s.line(x, pos, x, y2)
