"""Draws the music signs IBM Plex does not have, in its three weights. Our own drawings; nothing is traced.
Needs: pip install fonttools brotli shapely      Run: python3 make_signs.py"""
import os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import LineString, Polygon, Point
from shapely.ops import unary_union
from shapely import affinity
HERE = os.path.dirname(os.path.abspath(__file__))

def curve(p0, *segs, n=14):
    pts = [p0]
    for a, b, c in segs:
        s = pts[-1]
        for i in range(1, n + 1):
            t = i / n; u = 1 - t
            pts.append(tuple(u**3 * s[k] + 3*u*u*t * a[k] + 3*u*t*t * b[k] + t**3 * c[k] for k in (0, 1)))
    return pts
line = lambda pts, w: LineString(pts).buffer(w / 2, cap_style=2, join_style=2, mitre_limit=3)
def flat(w, x=0):
    s = 70 + w / 2 + x
    bowl = curve((s, 330), ((s + 70, 440), (s + 235, 455), (s + 235, 300)), ((s + 235, 175), (s + 100, 75), (s, 8)))
    return unary_union([line([(s, -14), (s, 790)], w), line(bowl, w * 1.05).difference(Polygon([(s - 400, -400), (s, -400), (s, 900), (s - 400, 900)]))])
def natural(w):
    a, b, t = 80 + w / 2, 300 + w / 2, w * 1.35
    return unary_union([line([(a, 790), (a, 130)], w), line([(b, 570), (b, -90)], w), line([(a, 160), (b, 220)], t), line([(a, 480), (b, 540)], t)])
def sharp(w):
    t = w * 1.15
    return unary_union([line([(160, -70), (160, 750)], w), line([(360, -50), (360, 770)], w), line([(45, 175), (475, 250)], t), line([(45, 445), (475, 520)], t)])
def cross(w, c=(250, 349), r=190): return unary_union([line([(c[0]-r, c[1]-r), (c[0]+r, c[1]+r)], w), line([(c[0]-r, c[1]+r), (c[0]+r, c[1]-r)], w)])
def note(w):
    head = affinity.rotate(affinity.scale(Point(175, 75).buffer(1, 24), 125, 92), 22); sx = 292 - w / 2
    return unary_union([head, line([(sx, 90), (sx, 740)], w), line(curve((sx, 720), ((sx + 20, 560), (sx + 215, 540), (sx + 130, 330))), w)])
def arrow(w): return unary_union([line([(60, 349), (770, 349)], w), line([(540, 130), (760, 349), (540, 568)], w)])
def updown(w):
    up = unary_union([line([(190, 20), (190, 680)], w), line([(60, 540), (190, 670), (320, 540)], w)])
    return unary_union([up, affinity.rotate(up, 180, origin=(320, 349))])
def tri(left): return Polygon([(80, 349), (560, 70), (560, 628)] if left else [(560, 349), (80, 70), (80, 628)])
def signs(w): return {
    'flat': (0x266D, flat(w), 400), 'natural': (0x266E, natural(w), 410), 'sharp': (0x266F, sharp(w), 530), 'dflat': (0x1D12B, unary_union([flat(w), flat(w, 265)]), 660),
    'dsharp': (0x1D12A, cross(w * 1.15, r=165), 500), 'note': (0x266A, note(w), 560), 'check': (0x2713, line([(60, 330), (240, 130), (560, 600)], w * 1.1), 620), 'cross': (0x2715, cross(w), 500),
    'arrow': (0x2192, arrow(w), 830), 'larrow': (0x2190, affinity.scale(arrow(w), -1, 1, origin=(415, 349)), 830), 'updown': (0x21C5, updown(w), 640), 'left': (0x25C0, tri(True), 640), 'right': (0x25B6, tri(False), 640)}
bearings = {}
for weight, w in ((300, 52), (400, 78), (500, 100)):          # stem widths beside Plex Sans Light, Text and Medium
    S = signs(w); fb = FontBuilder(1000, isTTF=True); order = ['.notdef'] + list(S); fb.setupGlyphOrder(order); fb.setupCharacterMap({v[0]: k for k, v in S.items()})
    glyphs, met = {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (500, 0)}
    for k, (_, shape, adv) in S.items():
        # the same air on both sides in every weight: a sign must never be wider than the room it asks for
        air = 60 if k in ('arrow', 'larrow', 'updown', 'left', 'right') else 42
        shape = affinity.translate(shape, air - shape.bounds[0]).simplify(0.8); adv = round(shape.bounds[2] + air); bearings[f'{k} {weight}'] = [round(shape.bounds[0]), round(adv - shape.bounds[2])]
        pen = TTGlyphPen(None)
        for p in getattr(shape, 'geoms', [shape]):
            for ring, cw in [(p.exterior, True)] + [(i, False) for i in p.interiors]:
                pts = [(round(x), round(y)) for x, y in ring.coords[:-1]]
                if ring.is_ccw == cw: pts.reverse()
                pen.moveTo(pts[0]); [pen.lineTo(q) for q in pts[1:]]; pen.closePath()
        glyphs[k] = pen.glyph(); met[k] = (adv, round(shape.bounds[0]))
    fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(met); fb.setupHorizontalHeader(ascent=1025, descent=-275)
    fb.setupNameTable({'familyName': 'Jazz Hands Signs', 'styleName': str(weight)}); fb.setupOS2(sTypoAscender=1025, sTypoDescender=-275, usWinAscent=1025, usWinDescent=275, sCapHeight=698, usWeightClass=weight); fb.setupPost()
    fb.font['head'].created = fb.font['head'].modified = 3849120000; fb.font.recalcTimestamp = False
    fb.font.flavor = 'woff2'; fb.save(os.path.join(HERE, f'jazz-hands-signs-{weight}.woff2'))
# which characters our fonts can draw, for the test that nothing on screen falls back to a stranger's font
import glob, json
from fontTools.ttLib import TTFont
cover = lambda pat: set().union(*[TTFont(f).getBestCmap() for f in glob.glob(os.path.join(HERE, pat))])
json.dump(sorted(cover('ibm-plex-mono-latin-400*') & cover('ibm-plex-sans-latin-*') | cover('jazz-hands-signs-*')), open(os.path.join(HERE, 'coverage.json'), 'w'))
json.dump(bearings, open(os.path.join(HERE, 'bearings.json'), 'w'))
