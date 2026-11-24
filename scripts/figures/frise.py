"""Génère une frise chronologique SVG (classes CSS des fiches : acc, fin, mesure)."""
import sys, json

W, AXE, X0, X1 = 680, 78, 30, 650


def frise(debut, fin, evenements, periodes, pas=1):
    x = lambda a: X0 + (a - debut) * (X1 - X0) / (fin - debut)
    out = ['SVG_OPEN']
    ymax = AXE + 22
    out.append(f'<line x1="{X0 - 10}" y1="{AXE}" x2="{X1 + 12}" y2="{AXE}"/>')
    out.append(f'<polyline points="{X1 + 6},{AXE - 5} {X1 + 14},{AXE} {X1 + 6},{AXE + 5}"/>')
    for a, b, label in periodes:
        out.append(f'<line class="acc" x1="{x(a):.0f}" y1="{AXE}" x2="{x(b):.0f}" y2="{AXE}" style="stroke-width:7"/>')
        if label:
            out.append(f'<text class="acc-t" x="{(x(a) + x(b)) / 2:.0f}" y="{AXE - 7}" text-anchor="middle">{label}</text>')
    an = debut
    while an <= fin:
        out.append(f'<line class="fin" x1="{x(an):.0f}" y1="{AXE - 4}" x2="{x(an):.0f}" y2="{AXE + 4}"/>')
        out.append(f'<text x="{x(an):.0f}" y="{AXE + 17}" text-anchor="middle" style="font-size:11px">{an}</text>')
        an += pas
    for annee, cote, niveau, date, texte in evenements:
        cx = x(annee)
        if cote == 'haut':
            y = AXE - 22 - niveau * 26
            out.append(f'<line class="pointille" x1="{cx:.0f}" y1="{AXE - 3}" x2="{cx:.0f}" y2="{y + 4}"/>')
            yd, yt = y - 12, y
        else:
            y = AXE + 34 + niveau * 26
            out.append(f'<line class="pointille" x1="{cx:.0f}" y1="{AXE + 22}" x2="{cx:.0f}" y2="{y - 11}"/>')
            yd, yt = y, y + 12
        out.append(f'<circle cx="{cx:.0f}" cy="{AXE}" r="3"/>')
        out.append(f'<text x="{cx:.0f}" y="{yd}" text-anchor="middle" style="font-size:11px">{date}</text>')
        out.append(f'<text class="mesure" x="{cx:.0f}" y="{yt}" text-anchor="middle" style="font-size:11px">{texte}</text>')
        ymax = max(ymax, yt + 5)
    out[0] = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {ymax}">'
    out.append('</svg>')
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    spec = json.load(open(sys.argv[1]))
    open(sys.argv[2], 'w').write(frise(spec['debut'], spec['fin'], spec['evenements'], spec['periodes'], spec.get('pas', 1)))
