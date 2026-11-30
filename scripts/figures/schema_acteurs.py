# Schéma des acteurs de l'aménagement, du plus grand territoire au plus petit (G04)
import sys, os
OUT = sys.argv[1]
ROWS = [('Union européenne', 'FEDER (aides)'),
        ('État', 'LGV, France Services'),
        ('Région', 'lycées, TER'),
        ('Département', 'collèges, routes'),
        ('Commune', 'écoles, bus')]
W, RH, GAP = 318, 26, 4
def build(labels):
    b = []
    for i, (n, ex) in enumerate(ROWS):
        y = 4 + i * (RH + GAP)
        w = 150 - i * 16
        x = 8 + i * 8
        b.append(f'<rect x="{x}" y="{y}" width="{w}" height="{RH}" rx="5" style="fill:var(--accent);fill-opacity:{0.85 - i*0.14:.2f};stroke:none"/>')
        lab = labels[i]
        b.append(f'<text x="{x + w/2:.1f}" y="{y + 18}" text-anchor="middle" style="fill:{"#fff" if i < 3 else "#1f2937"};font-size:{16 if len(lab) <= 2 else 14}px">{lab}</text>')
        b.append(f'<text x="166" y="{y + 18}" style="font-size:14px;font-weight:400">{ex}</text>')
    yb = 4 + 5 * (RH + GAP) - GAP
    b.append(f'<line x1="2" y1="6" x2="2" y2="{yb-2}" style="stroke:#5b6475;stroke-width:1.2"/>')
    b.append(f'<polygon points="-1,{yb-8} 2,{yb-1} 5,{yb-8}" style="fill:#5b6475;stroke:none"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 0 {W} {yb + 4}">\n' + '\n'.join(b) + '\n</svg>\n'
open(os.path.join(OUT, 'schema-acteurs.svg'), 'w').write(build([r[0] for r in ROWS]))
open(os.path.join(OUT, 'schema-acteurs-vide.svg'), 'w').write(build(['1', '2', '3', '4', 'Commune']))
