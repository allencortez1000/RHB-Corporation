# Takes the walls out of the office building's floor plans (the as-built PDFs, one sheet per floor) into
# _build/building/walls.json, in metres, for the building story's render (render.mjs, scene.js).
#
# The PDFs stay on the working computer: their title block names people and must not be published.
# Needs PyMuPDF (pip install pymupdf), in a virtual environment of its own. Run it with -I, from outside the folder
# that holds the PDFs:
#
#   python -I _build/building/extract-walls.py "GROUND FLOOR.pdf" "SECOND FLOOR.pdf" "THIRD FLOOR.pdf"
#
# On these sheets the walls and columns are the solid black shapes; the storefront glass on the ground floor is light
# blue. Everything else (furniture, doors, lettering, dimensions) is drawn in lines and is left out.
# Each sheet is scaled on its own grid bubbles: grid 1 to grid 9 is 36,000 mm, as dimensioned.
# x runs from grid 1 to the right, z from grid 10 (the back) to grid 13 (the front, on the parking side).
import json, os, sys
import pymupdf

MIN_SIDE = 0.12      # metres: smaller marks are door jambs and arrowheads, not walls


def sheet(path):
    pg = pymupdf.open(path)[0]
    M = pg.rotation_matrix
    bub = {}
    for w in pg.get_text('words'):
        t = w[4]
        if t.isdigit() and 1 <= int(t) <= 14:
            bub.setdefault(int(t), []).append(pymupdf.Point((w[0] + w[2]) / 2, (w[1] + w[3]) / 2) * M)
    # the bubbles 1 to 9 stand in one row under the plan; a stray "2" elsewhere is ignored
    rows = {}
    for k in range(1, 10):
        for p in bub[k]:
            rows.setdefault(round(p.y), {})[k] = p.x
    gx = max(rows.values(), key=len)
    gy = {k: bub[k][0].y for k in (10, 11, 12, 13, 14)}
    s = 36.0 / (gx[9] - gx[1])
    m = lambda p: (round((p.x - gx[1]) * s, 3), round((p.y - gy[10]) * s, 3))
    area = pymupdf.Rect(gx[1] - 25, gy[10] - 25, gx[9] + 140, gy[13] + 25)

    def polys(d):
        out, cur = [], []
        def close():
            if len(cur) > 2: out.append(cur[:])
        for it in d['items']:
            k = it[0]
            if k == 're':
                r = it[1] * M; out.append([m(r.tl), m(r.tr), m(r.br), m(r.bl)])
            elif k == 'qu':
                q = it[1] * M; out.append([m(q.ul), m(q.ur), m(q.lr), m(q.ll)])
            elif k in ('l', 'c'):
                a, b = it[1] * M, it[-1] * M
                if cur and cur[-1] == m(a): cur.append(m(b))
                else:
                    close(); cur = [m(a), m(b)]
        close()
        return out

    def clean(pl):
        pts = []
        for p in pl:
            if not pts or p != pts[-1]: pts.append(p)
        if len(pts) > 1 and pts[0] == pts[-1]: pts.pop()
        if len(pts) < 3: return None
        xs, zs = [p[0] for p in pts], [p[1] for p in pts]
        if max(max(xs) - min(xs), max(zs) - min(zs)) < MIN_SIDE: return None
        return pts

    walls, glass = [], []
    for d in pg.get_drawings():
        f = d.get('fill')
        if d['type'] != 'fs' or not f: continue
        if not area.contains(d['rect'] * M): continue
        if max(f) < 0.05: dest = walls
        elif abs(f[0] - 0.58) < 0.03 and abs(f[2] - 1.0) < 0.03: dest = glass
        else: continue
        for pl in polys(d):
            pl = clean(pl)
            if pl: dest.append(pl)
    return {'grid': {'x': {k: round((v - gx[1]) * s, 3) for k, v in sorted(gx.items())},
                     'z': {k: round((v - gy[10]) * s, 3) for k, v in sorted(gy.items())}},
            'walls': walls, 'glass': glass}


if __name__ == '__main__':
    if len(sys.argv) != 4: sys.exit(__doc__ or 'three PDFs: ground, second, third floor')
    floors = [sheet(p) for p in sys.argv[1:]]
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'walls.json')
    data = {'note': 'Walls (solid black on the as-built plans) and ground-floor glass, in metres. '
                    'x from grid 1 to the right, z from grid 10 (back) to grid 13 (front). Made by extract-walls.py.',
            'floors': floors}
    with open(out, 'w') as f: json.dump(data, f, separators=(',', ':'))
    for name, fl in zip(('ground', 'second', 'third'), floors):
        print(name, len(fl['walls']), 'walls', len(fl['glass']), 'glass', 'grid x', fl['grid']['x'])
    print('->', out, os.path.getsize(out), 'bytes')
