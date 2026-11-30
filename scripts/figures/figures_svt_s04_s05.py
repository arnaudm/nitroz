# Figures de S04 (coupe d'un séisme) et S05 (mix électrique 2025, RTE)
import sys, os
OUT4, OUT5 = sys.argv[1], sys.argv[2]

def T(x, y, s, size=12, anchor='start', color=None, weight=700, italic=False):
    st = [f'font-size:{size}px', f'font-weight:{weight}']
    if color: st.append(f'fill:{color}')
    if italic: st.append('font-style:italic')
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{x:.1f}" y="{y:.1f}"{a} style="{";".join(st)}">{s}</text>'

def save(d, name, w, h, b):
    open(os.path.join(d, name + '.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">\n' + '\n'.join(b) + '\n</svg>\n')

# Coupe d'un séisme
def seisme(lab):
    b = ['<defs><clipPath id="sol"><rect x="0" y="44" width="320" height="140"/></clipPath></defs>',
         '<rect x="0" y="0" width="320" height="44" style="fill:#eef5fb;stroke:none"/>',
         '<rect x="0" y="44" width="320" height="140" style="fill:#e6d3b3;stroke:none"/>',
         '<line x1="0" y1="44" x2="320" y2="44" style="stroke:#5b6475;stroke-width:1.6"/>']
    for x in (40, 230, 262):  # maisons
        b.append(f'<polygon points="{x},44 {x},32 {x+9},24 {x+18},32 {x+18},44" style="fill:#fff;stroke:#5b6475;stroke-width:1.2"/>')
    fx, fy = 150, 128
    b.append('<g clip-path="url(#sol)">')
    for r in (26, 50, 76, 102):
        b.append(f'<circle cx="{fx}" cy="{fy}" r="{r}" style="fill:none;stroke:var(--accent);stroke-width:1.4;stroke-dasharray:5 4"/>')
    b.append('</g>')
    b.append('<line x1="205" y1="44" x2="108" y2="184" style="stroke:#1d2433;stroke-width:2.6"/>')
    b.append(f'<polygon points="{fx},{fy-9} {fx+3},{fy-3} {fx+9},{fy-2} {fx+4},{fy+2} {fx+6},{fy+9} {fx},{fy+5} {fx-6},{fy+9} {fx-4},{fy+2} {fx-9},{fy-2} {fx-3},{fy-3}" style="fill:#c8322f;stroke:#fff;stroke-width:0.8"/>')
    b.append(f'<line x1="{fx}" y1="{fy-10}" x2="{fx}" y2="46" style="stroke:#5b6475;stroke-width:1;stroke-dasharray:2 3"/>')
    b.append(f'<circle cx="{fx}" cy="44" r="4.5" style="fill:#c8322f;stroke:#fff;stroke-width:1"/>')
    b.append(T(8, 16, lab['sol'], 11, weight=400, italic=True, color='#5b6475'))
    b.append('<line x1="80" y1="20" x2="80" y2="42" style="stroke:#5b6475;stroke-width:0.8"/>')
    for key, (x, y, an) in {'epi': (fx + 8, 20, 'start'), 'foyer': (fx + 14, fy + 5, 'start'),
                             'faille': (106, 176, 'end'), 'ondes': (314, 152, 'end')}.items():
        s = lab[key]
        b.append(T(x, y, s, 15 if len(s) <= 2 else 12, an))
    b.append('<line x1="262" y1="156" x2="244" y2="166" style="stroke:#5b6475;stroke-width:0.8"/>' if len(lab['ondes']) > 2 else '<line x1="300" y1="156" x2="246" y2="166" style="stroke:#5b6475;stroke-width:0.8"/>')
    if len(lab['epi']) > 2:
        b.append(f'<line x1="{fx+6}" y1="22" x2="{fx+2}" y2="38" style="stroke:#5b6475;stroke-width:0.8"/>')
    return b
full = {'sol': 'surface du sol', 'epi': 'épicentre', 'foyer': 'foyer', 'faille': 'faille', 'ondes': 'ondes sismiques'}
save(OUT4, 'seisme', 320, 184, seisme(full))
save(OUT4, 'seisme-vide', 320, 184, seisme({'sol': 'surface du sol', 'epi': '3', 'foyer': '2', 'faille': '1', 'ondes': '4'}))

# Mix électrique 2025 (RTE, Bilan électrique 2025)
DATA = [('Nucléaire', 68.1), ('Hydraulique', 11.4), ('Éolien', 9.1), ('Solaire', 6.0),
        ('Gaz, fioul, charbon', 3.4), ('Bioénergies et déchets', 2.0)]
b = []
x0, y0, bw = 150, 8, 2.2
for i, (n, v) in enumerate(DATA):
    y = y0 + i * 24
    col = '#5b6475' if n.startswith('Gaz') else ('#c2410c' if n == 'Nucléaire' else 'var(--accent)')
    b.append(T(x0 - 8, y + 13, n, 11.5, 'end', weight=400))
    b.append(f'<rect x="{x0}" y="{y}" width="{v*bw:.1f}" height="17" style="fill:{col};stroke:none"/>')
    b.append(T(x0 + v * bw + 5, y + 13, f'{v:.1f}'.replace('.', ',') + ' %', 11.5))
save(OUT5, 'mix-electrique', 360, y0 + 6 * 24, b)
