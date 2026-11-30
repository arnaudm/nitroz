import os
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from circ import Svg
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))

OUT = os.path.join(ROOT, 'chapitres/3eme-2026-2027/physique-chimie/P16-rayonnement/figures')
os.makedirs(OUT, exist_ok=True)
ORANGE = '#d97706'


def arrow(s, x1, y1, x2, y2, cls=None, color=None, dash=False):
    st = []
    if color:
        st.append(f'stroke:{color};stroke-width:2.4')
    if dash:
        st.append('stroke-dasharray:6 4')
    s.line(x1, y1, x2, y2, cls=cls, style=';'.join(st) or None)
    a = math.atan2(y2 - y1, x2 - x1)
    L, W = 10, 5
    bx, by = x2 - L * math.cos(a), y2 - L * math.sin(a)
    px, py = -math.sin(a) * W, math.cos(a) * W
    fill = color or ('var(--accent, #c2410c)' if cls == 'acc' else '#1d2433')
    s.add(f'<polygon points="{x2+2*math.cos(a):.1f},{y2+2*math.sin(a):.1f} {bx+px:.1f},{by+py:.1f} {bx-px:.1f},{by-py:.1f}" '
          f'style="fill:{fill};stroke:none"/>')


def scene(numbers):
    s = Svg(380, 196)
    s.add('<rect x="0" y="62" width="380" height="30" style="fill:#e0ecf8;stroke:none"/>')
    s.add('<rect x="0" y="166" width="380" height="26" style="fill:#d9c7a3;stroke:none"/>')
    s.add('<circle cx="30" cy="26" r="18" style="fill:#facc15;stroke:#b45309;stroke-width:1"/>')
    arrow(s, 46, 40, 100, 162, color=ORANGE)
    arrow(s, 175, 166, 205, 94, color='#c2410c')
    arrow(s, 215, 94, 245, 162, color='#c2410c', dash=True)
    arrow(s, 300, 166, 345, 12, color='#c2410c')
    if numbers:
        s.text(60, 108, '①', size=16)
        s.text(172, 128, '②', size=16)
        s.text(140, 83, '③', size=16)
        s.text(362, 32, '④', size=16)
        s.text(190, 186, 'sol', cls='mesure')
    else:
        s.text(72, 128, 'lumière', cls='mesure', anchor='end', size=11)
        s.text(72, 141, 'du Soleil', cls='mesure', anchor='end', size=11)
        s.text(180, 128, 'infrarouges', cls='mesure', anchor='end', size=11)
        s.text(181, 141, 'émis par le sol', cls='mesure', anchor='end', size=11)
        s.text(250, 120, 'renvoyés', cls='mesure', anchor='start', size=11)
        s.text(250, 133, 'vers le sol', cls='mesure', anchor='start', size=11)
        s.text(331, 30, 'vers', cls='mesure', anchor='end', size=11)
        s.text(331, 43, "l'espace", cls='mesure', anchor='end', size=11)
        s.text(4, 75, 'gaz à effet', cls='mesure', anchor='start', size=11)
        s.text(4, 87, 'de serre', cls='mesure', anchor='start', size=11)
        s.text(190, 186, 'sol : il absorbe la lumière et se réchauffe', cls='mesure', size=11)
    return s


scene(False).save(f'{OUT}/effet-de-serre.svg')
scene(True).save(f'{OUT}/serre-reperes.svg')

# Image d'une caméra thermique (couleurs : du froid, bleu, au chaud, jaune)
s = Svg(330, 220)
s.add('<rect x="0" y="0" width="330" height="220" style="fill:#1e1b4b;stroke:none"/>')
s.add('<polygon points="40,92 165,28 290,92" style="fill:#3b4cc0;stroke:none"/>')
s.add('<rect x="60" y="92" width="210" height="112" style="fill:#7b3fa8;stroke:none"/>')
s.add('<rect x="88" y="116" width="62" height="48" style="fill:#f5c518;stroke:none"/>')
s.add('<rect x="196" y="132" width="44" height="72" style="fill:#e4572e;stroke:none"/>')
lab = 'style="font-size:16px;fill:#ffffff;stroke:#1d2433;stroke-width:3;paint-order:stroke"'
for x, y, t in [(165, 80, 'toit : 3 °C'), (165, 111, 'mur : 6 °C'), (119, 138, 'fenêtre'),
                (119, 156, '12 °C'), (218, 168, 'porte'), (218, 186, '9 °C')]:
    s.add(f'<text x="{x}" y="{y}" text-anchor="middle" {lab}>{t}</text>')
s.save(f'{OUT}/thermographie.svg')
print('ok')
