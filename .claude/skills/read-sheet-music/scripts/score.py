#!/usr/bin/env python3
"""Read a photographed one-line score. Needs: opencv-python-headless, numpy.
  score.py trace  PHOTO OUT [--clef bass|treble]   find staves, follow their curve, write labelled strips
  score.py zoom   PHOTO OUT STAFF X0 X1            one close-up (x in photo pixels)
  score.py verify PHOTO OUT READING.json           measure every notehead height against the reading
  score.py check  READING.json                     bar lengths, ties, accidentals
  score.py midi   READING.json FILE.mid [--bpm N]
OUT is a working folder; trace writes OUT/trace.json, which zoom and verify reuse."""
import sys, json, os, argparse
LET = 'CDEFGAB'; SEMI = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
TOP = dict(bass=('A', 3), treble=('F', 5))
FLATS, SHARPS = 'BEADGCF', 'FCGDAEB'
SIGN = {'natural': 0, 'sharp': 1, 'flat': -1}

def dia(p): return LET.index(p[0]) + 7 * int(p[-1])
def key_alter(key): n = int(key); s = (SHARPS[:n] if n > 0 else FLATS[:-n]); return {l: (1 if n > 0 else -1) for l in s}
def step_of(p, clef): return dia(p) - dia(''.join(map(str, TOP[clef])))          # 0 = top line, +1 per line or space upward
def name_of(step, clef): d = dia(''.join(map(str, TOP[clef]))) + step; return LET[d % 7] + str(d // 7)

# ---------- image ----------
def load(photo):
    import cv2, numpy as np
    im = cv2.imread(photo)
    if im is None: sys.exit('Cannot open ' + photo)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    bg = cv2.GaussianBlur(g, (0, 0), max(12, im.shape[1] / 50)); return im, np.clip((bg - g) / np.maximum(bg, 1), 0, 1)

def find_staves(ink):
    """A staff is five evenly spaced dark lines. Score every height and spacing over many columns, letting each column drift a little."""
    import cv2, numpy as np
    H, W = ink.shape; hl = cv2.blur(ink, (max(9, W // 30) | 1, 1)); xs = np.linspace(W * .15, W * .88, 24).astype(int)
    cols = hl[:, xs]; yy = np.arange(H, dtype=np.float32); best = None
    for s in np.arange(W * .0055, W * .0165, .25):
        at = lambda k: np.stack([np.interp(yy + k * s, yy, cols[:, i], right=0) for i in range(cols.shape[1])], 1)
        on = [at(k) for k in range(5)]; c = np.minimum.reduce(on) * 2 + sum(on) / 5 - sum(at(k + .5) for k in range(-1, 5)) / 6 * 1.6
        c = cv2.dilate(c.astype(np.float32), np.ones((int(s * 1.6) | 1, 1)))                 # tolerance for tilt and curve
        v = np.sort(c, 1)[:, 6:].mean(1)
        best = [(v, s)] if best is None else best + [(v, s)]
    V = np.stack([b[0] for b in best]); S = np.array([b[1] for b in best]); peak = V.max(1)
    order = np.argsort(-np.sort(V, 1)[:, -1]); s0 = None; score = -1
    for i in range(len(S)):                                                                    # the spacing that explains the most staves
        v = V[i].copy(); tot = 0
        for _ in range(16):
            y = int(v.argmax());
            if v[y] < .22: break
            tot += v[y]; v[max(0, y - int(8 * S[i])):y + int(8 * S[i])] = 0
        if tot > score: score, s0 = tot, i
    v = V[s0].copy(); s = S[s0]; ys = []
    while True:
        y = int(v.argmax())
        if v[y] < max(.2, .45 * V[s0].max()): break
        flat = np.where(v > v[y] - .01)[0]; flat = flat[abs(flat - y) < 3 * s]; ys.append(float(flat.mean())); v[max(0, y - int(8 * s)):y + int(8 * s)] = 0
    return sorted(ys), float(s)

def follow(ink, y0, s0):
    """Best smooth path for the staff across the page: height and spacing may change a little from column to column."""
    import cv2, numpy as np
    H, W = ink.shape; dx = max(6, W // 77); xs = np.arange(int(W * .05), int(W * .97), dx); hl = cv2.blur(ink, (max(15, W // 30) | 1, 1)); yy = np.arange(H)
    tops = np.arange(y0 - 2.6 * s0, y0 + 2.6 * s0, s0 / 25); sps = np.arange(s0 * .88, s0 * 1.12, s0 / 125); C = np.zeros((len(xs), len(tops), len(sps)), np.float32)
    for i, x in enumerate(xs):
        for k, s in enumerate(sps):
            f = lambda j: np.interp(tops + s * j, yy, hl[:, x]); C[i, :, k] = sum(f(j) for j in range(5)) - .8 * sum(f(j + .5) for j in range(-1, 5))
    n, m = C.shape[1:]; D = C[0].copy(); back = []
    for i in range(1, len(xs)):
        B = np.full((n, m), -1e9); A = np.zeros((n, m, 2), int)
        for dt in range(-4, 5):
            for ds in (-1, 0, 1):
                S = np.full((n, m), -1e9); a0, a1, c0, c1 = max(0, -dt), min(n, n - dt), max(0, -ds), min(m, m - ds)
                S[a0:a1, c0:c1] = D[a0 + dt:a1 + dt, c0 + ds:c1 + ds] - .02 * abs(dt) - .02 * abs(ds); u = S > B; B[u] = S[u]; A[u] = (dt, ds)
        back.append(A); D = B + C[i]
    p = np.unravel_index(D.argmax(), D.shape); P = [p]
    for A in back[::-1]: d = A[p]; p = (p[0] + d[0], p[1] + d[1]); P.append(p)
    P = P[::-1]; sm = lambda v: np.convolve(np.pad(v, 2, 'edge'), np.ones(5) / 5, 'valid')
    return dict(x0=int(xs[0]), dx=int(dx), top=[round(float(v), 2) for v in sm(np.array([tops[q[0]] for q in P]))], space=[round(float(v), 3) for v in sm(np.array([sps[q[1]] for q in P]))])

def at(st, x):
    import numpy as np
    xs = st['x0'] + st['dx'] * np.arange(len(st['top'])); return np.interp(x, xs, st['top']), np.interp(x, xs, st['space'])

def strip(im, st, x0, x1, clef, z, up=11, dn=6):
    """Straightened view. Every line and space is named at the left; thin blue lines mark the five staff lines."""
    import cv2, numpy as np
    s = float(np.median(st['space'])); X = np.arange(x0, x1, 1 / z); t, sp = at(st, X); px = z * s / 2; steps = np.arange(-up, 8 + dn, 1 / px)
    o = cv2.remap(im, np.repeat(X[None], len(steps), 0).astype(np.float32), (t[None] + steps[:, None] * sp[None] / 2).astype(np.float32), cv2.INTER_CUBIC)
    o = np.hstack([np.full((o.shape[0], 52, 3), 255, np.uint8), o])
    for q in range(-up, 8 + dn):
        y = int((q + up) * px); staff = q % 2 == 0 and 0 <= q <= 8; c = (190, 70, 0) if staff else (0, 0, 200)
        cv2.putText(o, name_of(-q, clef), (4, y + 5), 0, .45, c, 1, cv2.LINE_AA); cv2.line(o, (36, y), (52, y), c, 1)
        if staff: cv2.line(o, (52, y), (o.shape[1], y), (255, 150, 30), 1)
    k = 20 if (x1 - x0) > 120 else 10
    ruler = np.full((24, o.shape[1], 3), 255, np.uint8)
    for x in range(int(np.ceil(x0 / k) * k), int(x1), k): i = 52 + int((x - x0) * z); cv2.line(ruler, (i, 0), (i, 5), (90, 90, 90), 1); cv2.putText(ruler, str(x), (i - 10, 19), 0, .4, (90, 90, 90), 1, cv2.LINE_AA)
    return np.vstack([o, ruler])

def trace(a):
    import cv2
    im, ink = load(a.photo); ys, s = find_staves(ink); os.makedirs(a.out, exist_ok=True); W = im.shape[1]
    st = [follow(ink, y, s) for y in ys]; json.dump(dict(photo=os.path.basename(a.photo), clef=a.clef, staves=st), open(a.out + '/trace.json', 'w'))
    z = max(2, 900 / (W * .5)); lo, hi = int(W * .04), int(W * .97); mid = (lo + hi) // 2
    for i, t in enumerate(st, 1):
        for part, (x0, x1) in dict(left=(lo, mid + W // 40), right=(mid - W // 40, hi)).items(): cv2.imwrite(f'{a.out}/staff{i:02d}-{part}.png', strip(im, t, x0, x1, a.clef, z))
    print(f'{len(st)} staves found, line spacing about {s:.1f}px. Strips are in {a.out}/. Compare the count with the page before reading.')

def zoom(a):
    import cv2
    im, _ = load(a.photo); T = json.load(open(a.out + '/trace.json')); f = f'{a.out}/zoom-s{a.staff}-{a.x0}-{a.x1}.png'
    cv2.imwrite(f, strip(im, T['staves'][a.staff - 1], a.x0, a.x1, T['clef'], min(16, 1000 / (a.x1 - a.x0)))); print(f)

def notes(R): return [(b, i, n) for b in R['bars'] for i, n in enumerate(b['notes'], 1)]

def verify(a):
    """For each note, draw what it should look like at every height and see which matches the photo best."""
    import cv2, numpy as np
    im, ink = load(a.photo); T = json.load(open(a.out + '/trace.json')); R = json.load(open(a.reading)); clef = T['clef']; Z = 8; bad = tot = 0
    def tpl(kind, q, u):
        w, h = int(1.09 * u * Z), int(.875 * u * Z); o = np.zeros((2 * h + 1, 2 * w + 1), np.float32); k = lambda v: int(v * u / 6.4 * Z)
        for d in range(-2, 3):
            s = q + d
            if s % 2 == 0 and (-8 <= s <= 0 or 0 < s <= q or q <= s < -8): y = int(h - d * u / 2 * Z); m = 0 if -8 <= s <= 0 else k(2); cv2.line(o, (m, y), (2 * w - m, y), .7, max(1, k(1)))
        c = (w, h)
        if kind == 'w': cv2.ellipse(o, c, (k(5.2), k(3)), 0, 0, 360, 1, -1); cv2.ellipse(o, c, (k(2), k(2.4)), -25, 0, 360, 0, -1)
        else:
            cv2.ellipse(o, c, (k(4), k(2.8)), -28, 0, 360, 1, -1)
            if kind == 'h': cv2.ellipse(o, c, (k(3.1), k(1.3)), -35, 0, 360, 0, -1)
        return cv2.GaussianBlur(o, (0, 0), .09 * u * Z)
    for b, i, n in notes(R):
        if n.get('rest'): continue
        if 'x' not in n: print(f"bar {b['bar']} note {i}: no x given, not measured"); continue
        st = T['staves'][b['staff'] - 1]; u = float(np.median(st['space'])); d = n['beats'] * (1.5 if n.get('triplet') else 1); kind = 'w' if d >= 4 else 'h' if d >= 2 else 'q'; mine = step_of(n['pitch'], clef); res = {}
        for q in range(mine - 7, mine + 8):
            t = tpl(kind, q, u)
            for ddx in np.arange(-.45, .46, .09) * u:
                top, sp = at(st, n['x'] + ddx); X = n['x'] + ddx + (np.arange(t.shape[1]) - t.shape[1] // 2) / Z
                for dy in (-.12, -.06, 0, .06, .12):
                    Y = top - q * sp / 2 + dy * u + (np.arange(t.shape[0]) - t.shape[0] // 2) / Z
                    p = cv2.remap(ink, np.repeat(X[None], len(Y), 0).astype(np.float32), np.repeat(Y[:, None], len(X), 1).astype(np.float32), cv2.INTER_LINEAR)
                    if p.std() > 1e-6: res[q] = max(res.get(q, -1), float(np.corrcoef(p.ravel(), t.ravel())[0, 1]))
        tot += 1; best = max(res, key=res.get) if res else None
        if best != mine: bad += 1; print(f"bar {b['bar']} note {i}: read {n['pitch']}, photo looks like {name_of(best, clef) if best is not None else 'nothing'} (match {res.get(best, 0):.2f} against {res.get(mine, 0):.2f}). Zoom on staff {b['staff']} near x={n['x']}.")
    print(f'{tot - bad} of {tot} notehead heights agree. This checks height only: not rhythm, accidentals or missing notes.')

# ---------- music ----------
def sound(R):
    """Work out what each note sounds: key signature, then signs printed earlier in the SAME bar at the same height, then ties."""
    ka = key_alter(R['key']); out = []; prev = None; warn = []
    for b in R['bars']:
        seen = {}
        for i, n in enumerate(b['notes'], 1):
            if n.get('rest'): out.append((b, i, n, None)); prev = None; continue
            p = n['pitch']; tied = prev is not None and prev[0].get('tie')
            if tied and prev[0]['pitch'] == p and not n.get('sign'): al = prev[1]
            else:
                if tied and prev[0]['pitch'] != p: warn.append(f"bar {b['bar']} note {i}: a tie arrives here from a different pitch. Is it a slur, or is one pitch misread?")
                if n.get('sign'): seen[p] = SIGN[n['sign']]
                al = seen.get(p, ka.get(p[0], 0))
            if n.get('owner_sounds') is not None: al = n['owner_sounds']
            out.append((b, i, n, (int(p[-1]) + 1) * 12 + SEMI[p[0]] + al)); prev = (n, al)
    return out, warn

def check(a):
    R = json.load(open(a.reading)); beats = R.get('beats_per_bar', 4); bad = 0; S, warn = sound(R)
    for j, b in enumerate(R['bars'], 1):
        if b['bar'] != j: print(f"Bar numbers jump: expected {j}, found {b['bar']}"); bad += 1
        t = sum(n['beats'] for n in b['notes'])
        if abs(t - beats) > .01: print(f"bar {b['bar']}: {t:g} beats, needs {beats}. Something is misread or missing."); bad += 1
    for w in warn: print(w); bad += 1
    ka = key_alter(R['key']); last = {}
    for b, i, n, m in S:
        if m is None: continue
        p = n['pitch']; al = m - (int(p[-1]) + 1) * 12 - SEMI[p[0]]
        for (pb, pa) in [last.get(p[0], (0, None))]:
            if pa is not None and 0 < b['bar'] - pb <= 2 and pa != al and not n.get('sign') and 'owner_sounds' not in n: print(f"ASK bar {b['bar']} note {i}: {p[0]} sounded {'flat' if pa < 0 else 'sharp' if pa else 'natural'} in bar {pb}, but no sign is printed here, so by the rules it is {'flat' if al < 0 else 'sharp' if al else 'natural'}. Right, or a missing sign?")
        last[p[0]] = (b['bar'], al)
    print(f"{len(R['bars'])} bars, {len(S)} notes and rests, {bad} problem(s)."); sys.exit(1 if bad else 0)

def midi(a):
    R = json.load(open(a.reading)); S, _ = sound(R); ev = []; t = 0; hold = None
    for b, i, n, m in S:
        d = round(n['beats'] * 480)
        if m is not None:
            if hold and hold[2] == m and hold[3]: hold[1] += d; hold[3] = bool(n.get('tie'))
            else:
                if hold: ev += [(hold[0], 1, hold[2]), (hold[0] + hold[1], 0, hold[2])]
                hold = [t, d, m, bool(n.get('tie'))]
        t += d
    if hold: ev += [(hold[0], 1, hold[2]), (hold[0] + hold[1], 0, hold[2])]
    def vl(v):
        o = [v & 127]
        while v > 127: v >>= 7; o.insert(0, v & 127 | 128)
        return o
    us = round(6e7 / a.bpm); trk = [0, 255, 81, 3, *us.to_bytes(3, 'big'), 0, 255, 89, 2, int(R['key']) & 255, 0]; k = 0
    for at_, on, m in sorted(ev): trk += [*vl(at_ - k), 144 if on else 128, m, 90 if on else 0]; k = at_
    trk += [*vl(t - k), 255, 47, 0]; open(a.file, 'wb').write(b'MThd\0\0\0\6\0\0\0\1\1\xe0MTrk' + len(trk).to_bytes(4, 'big') + bytes(trk)); print(a.file)

P = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); Q = P.add_subparsers(dest='c', required=True)
def cmd(name, f, *args):
    p = Q.add_parser(name); p.set_defaults(f=f)
    for x in args: p.add_argument(x, type=int if x in ('staff', 'x0', 'x1') else str)
    return p
cmd('trace', trace, 'photo', 'out').add_argument('--clef', choices=TOP, default='treble'); cmd('zoom', zoom, 'photo', 'out', 'staff', 'x0', 'x1'); cmd('verify', verify, 'photo', 'out', 'reading'); cmd('check', check, 'reading'); cmd('midi', midi, 'reading', 'file').add_argument('--bpm', type=float, default=100)
if __name__ == '__main__': a = P.parse_args(); a.f(a)
