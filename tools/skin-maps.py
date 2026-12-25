"""Makes the maps that src/skin/ draws a 2D person from: for every turn a part map, a depth map and a list of named points.

    blender -b --factory-startup --python tools/skin-maps.py -- <folder with heads.py, kit.py and the head scripts> <head_bun> <out folder> 0,30,60 [width 1000] [look]

Runs inside Blender and only needs the head scripts of the 3D side. One head for each run of Blender. What it writes
for turn 30:  030-parts.png (each named part one flat colour, no soft edges), 030-depth.png and 030.json. With the word look at the end also 030-look.png, the 3D head
itself, only to compare. turn: 0 = the front, plus = the head looks to the picture's right (the head scripts count the other way round, this file turns the sign).
The JSON, all places in pixels of the picture, every place is [x, y, depth], depth in the same pixels, plus = nearer to us, 0 = the axis the head turns round:
    who, turn, width, height, unit (pixels for one unit of the head, about 1/150 of its height), axis [x, y] (the turning axis at the height of the eyes)
    brow: how thick the eyebrows of this head are (half, in units).   lashes: 1 = the head has lashes that run past the corner of the eye parts  { name: "#rrggbb" }  the colours of the part map.   depth  { zero, per }: depth = (256 * red + green - zero) / per
    points { name: [x, y, depth] }     lines { name: [[x, y, depth], ...] }     lines on a part have the name of the part first: "hair/3", "hair.knot/1", "collar/7"; "hair/light3" = a lighter strand
Hidden points are in the list too: a point is hidden when its depth is clearly less than the depth map says at its place. L and R are the person's own left and right."""
import json, math, os, sys, importlib, textwrap
import numpy as np
import bpy

A = sys.argv[sys.argv.index("--") + 1:]
CODE, HEAD, OUT, TURNS, WIDTH, LOOK = A[0], A[1], A[2], [float(t) for t in A[3].split(",")], int(A[4]) if len(A) > 4 else 1000, "look" in A
sys.path.insert(0, CODE); os.makedirs(OUT, exist_ok=True)
import heads as D

# ---- build the head with its own script, and remember which piece became what
PIECES, LASHES, MESHES = {}, set(), []                         # points of a mesh -> its pieces; pieces that are eyelashes; (object, name, points)
together_, paint_ = D.together, D.paint_mesh
def together(parts):
    parts = list(parts); out = together_(parts); PIECES[id(out[0])] = (out, parts); return out
def paint_mesh(name, V, Q, *more, **kw):
    o = paint_(name, V, Q, *more, **kw); MESHES.append((o, name, V)); return o
D.together, D.paint_mesh = together, paint_mesh
def pieces(V):                                                 # the pieces of a mesh, also when a piece was put together from pieces
    if id(V) not in PIECES: return [V]
    return [q for p in PIECES[id(V)][1] for q in (pieces(p[0]) if id(p[0]) in PIECES else [p[0]])]
FLOW = {}
M = importlib.import_module(HEAD)
ROUND = {"head_bun": .7}.get(HEAD, 0)                      # how far the hairline goes to one round bow over the forehead (0 = as measured, 1 = half an ellipse)
NAPE = {"head_bun": 5}.get(HEAD, 0)                        # how round the lower corner of the nape gets in a high collar, from behind (0 = as measured)
def calm_line(c):
    """The hairline as one soft curve: over the forehead, between the two temple points, it may not dip (a cord is laid over it, then it is made smooth)."""
    c = np.array(c, float); m = int(np.argmin(np.where(c[:, 0] < 75, np.abs(c[:, 0] - 62), 99))); a, z = np.concatenate([-c[m:0:-1, 0], c[:m + 1, 0]]), np.concatenate([c[m:0:-1, 1], c[:m + 1, 1]]); hull = []
    for q in sorted(zip(a, z)):
        while len(hull) > 1 and (hull[-1][0] - hull[-2][0]) * (q[1] - hull[-2][1]) >= (hull[-1][1] - hull[-2][1]) * (q[0] - hull[-2][0]): hull.pop()
        hull.append(q)
    g = np.linspace(a[0], a[-1], 241); y = np.interp(g, *zip(*hull)) + 2.4 * np.clip(1 - (g / 38) ** 2, 0, 1); w = np.hanning(41); w /= w.sum(); y = np.convolve(np.pad(y, 20, mode="reflect", reflect_type="odd"), w, "valid")
    if ROUND: e = y[0] + (y.max() - y[0]) * np.sqrt(np.clip(1 - (g / g[-1]) ** 2, 0, 1)); y += (e - y) * ROUND
    c[:m + 1, 1] = np.interp(c[:m + 1, 0], g, y); return c
if hasattr(M, "LINE"): M.LINE["curve"] = calm_line(M.LINE["curve"])
source = open(os.path.join(CODE, HEAD + ".py")).read(); main = textwrap.dedent(source.split('if __name__ == "__main__":')[1])
for n in ("lash_tips", "fringe"):                              # what stands off the lids is drawn by our own code
    if hasattr(M, n) and HEAD != "head_toddler":              # (his fringe() is the hair over his forehead)
        def spy(*a, _f=getattr(M, n), **k):
            out = _f(*a, **k)
            for p in (out if isinstance(out, list) else [out]): LASHES.add(id(p[0])); FLOW[id(p[0])] = p
            return out
        setattr(M, n, spy)
sys.argv = ["blender", "--", os.path.join(OUT, "first.png"), "0", "64"]; exec(compile(main, HEAD, "exec"), M.__dict__)
os.path.exists(sys.argv[2]) and os.remove(sys.argv[2])
H, S, F = D.FIG["H"], D.K.S, D.FRAME; shoot = getattr(M, "shoot", D.shoot); k = WIDTH / F["wide"]; HEIGHT = round(WIDTH * (F["high"] - F["low"]) / F["wide"])
if LOOK:
    for t in TURNS: shoot(os.path.join(OUT, f"{int(t):03d}-look.png"), -t, WIDTH)

# ---- the names of the parts
# the pieces of every mesh in the order they were made. 0 = a loose lock (hair.lock.N: thin, stands off the head), 1 = a big lock or layer that lies on the hair (hair.layer.N: the line round it
# is as strong as the step to what lies under it), "" = left out (hairs so thin that a line drawing only gets dirt from them). A piece that is not in the list: 1 for hair, "" for clothes
SAY = {"head_bun": {"hair0": ["hair", "hair.knot", 0, 0, 0, "", "", "", "", 0, 0, 0, 0, 0, 0, ""]},
       "head_quiff": {"hair0": ["hair"]}, "head_long": {"hair0": ["hair"]},
       "head_broad": {"hair0": ["hair.crop"], "hair1": ["hair"], "clothes0": ["hood"], "clothes1": ["top"], "clothes2": ["shirt"], "clothes4": ["string.L"], "clothes6": ["string.R"]},
       "head_headscarf": {"hair0": ["scarf"], "hair1": ["wrap"], "hair2": ["end.R"], "hair3": ["end.L"], "hair4": ["undercap"], "clothes0": ["top"]}}.get(HEAD, {"hair0": ["hair"]})      # hair.crop = hair cut very short. Not drawn of the hoodie: the rings of the strings and the seam
SAY = {"clothes0": ["top", "collar"], **SAY}
# the children: every object of their heads is one part, whatever it is made of. What is not in the list (single hairs, threads on the curls, the fine coat that makes a soft edge) is left out: from it a line drawing only gets dirt
KID = {"hair": "hair", "hair.curls": "hair", "hair.tufts": "hair", **{f"{a}.{s}": f"{b}.{s}" for a, b in (("bunch", "hair.bunch"), ("tie", "tie")) for s in "LR"}} if HEAD in ("head_six", "head_ten", "head_toddler", "head_baby") else None
DOWN = HEAD == "head_baby"                                    # the down of a baby is no thing of its own: it is the skin inside the hairline
CLOTH = HEAD == "head_headscarf"                              # hair, ears and neck are under cloth: all skin that is to be seen is the face, and there are no ears
NAMES = ["", "face", "nose", "neck", "ear.L", "ear.R", "eye.L", "eye.R"]; HAIR = []
def number(name): NAMES.append(name) if name not in NAMES else None; return NAMES.index(name)
def there(o):
    try: return bool(o.name)
    except ReferenceError: return False                        # a head may take pieces of the base out again
MESHES = [q for q in MESHES if there(q[0])]
for o, name, V in MESHES:
    n = len(o.data.vertices); part = np.zeros(n, np.float32); co = np.empty(n * 3, np.float32); o.data.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    if name == "lash" or o.hide_render: o.hide_render = True; continue
    if name == "skin": part[:] = 1
    elif name == "eye": part[:] = NAMES.index("eye.L" if o.location.x > 0 else "eye.R")
    else:
        at = 0; own = SAY.get(name, []); is_hair = name.startswith("hair")
        if KID and is_hair:
            called = "" if DOWN else KID.get(o.name.split(".", 1)[1], ""); now = co / D.U * (1, -1, 1)
            if called: part[:] = number(called); HAIR.append((called, V, now)); o.data.attributes.new("part", "FLOAT", "POINT").data.foreach_set("value", part)
            else: o.hide_render = True
            continue
        for i, p in enumerate(pieces(V)):
            to = at + len(p); what = own[i] if i < len(own) else 1 if is_hair else ""; now = co[at:to] / D.U * (1, -1, 1)      # now: where its points are in the end
            if id(p) in LASHES or what == "": co[at:to] = (0, 0, -300)      # out of the picture
            else:
                called = what if isinstance(what, str) else f"hair.{('lock', 'layer')[what]}.{len(HAIR) + 1}"; part[at:to] = number(called)
                if is_hair: HAIR.append((called, p, now))
            at = to
        o.data.vertices.foreach_set("co", co.ravel()); o.data.update()
    o.data.attributes.new("part", "FLOAT", "POINT").data.foreach_set("value", part)
for g in D.FIG["glints"]: g.hide_render = True

# ---- the forms of the face, to tell the parts of the skin apart and to lay points on it. A place is (x, f, z) as in heads.py
soft, form = D.soft, D.skin_form(H); face, neck = D.head_tables(H); E, N, L, B = H["eye"], H["nose"], H["mouth"], H["ear"]; JAW = np.array(H["jaw"], float) - (0, H["chin"]) * soft(-np.array(H["jaw"], float)[:, 1:], 45, 80)
def nose_form(q):
    a = [np.array((0, *N[n]), float) for n in ("root", "ridge", "tip", "base")]; d = D.join(D.stick(q, a[0], a[1], N["root_r"], N["bridge_r"]), D.ball(q, a[2], N["tip_r"]), 12); return D.join(D.join(d, D.ball(q, np.array(N["wing"], float), N["wing_r"]), 11), D.ball(q, a[3], N["base_r"]), 6)
if DOWN: number("hair.down")
def skin_part(p):
    """Which part of the skin a place belongs to: 1 face, 2 nose, 3 neck, 4 and 5 the ears."""
    q = np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], -1); out = np.ones(len(p), np.int32); x, f, z = q.T; jaw = np.interp(f, JAW[:, 0], JAW[:, 1])
    out[z < np.where(f < JAW[0, 0], JAW[0, 1] + (JAW[0, 0] - f) * 1.6, jaw) - 1.] = 3; out[(z < 6) & (nose_form(q) < face(q) - 1.5) & (f > 40)] = 2
    if CLOTH: return np.where(out == 3, 1, out)
    a, b, c = D.ear_place(B, q); ear = (((a - .18 * np.minimum(b, 0)) / B["half"][0] / 1.04) ** 2 + (b / B["half"][1] / 1.04) ** 2 < 1) & (c > -8 - .5 * np.maximum(a, 0)) & (x > 40); out[ear] = np.where(p[ear, 0] > 0, 4, 5)
    if DOWN: out[np.isin(out, (1, 3)) & (D.hairline_far(M.LINE, p) > 0) & (z > -60)] = NAMES.index("hair.down")
    return out
def first(way, lo, hi):                                       # way(t) = places; the largest t between lo and hi where the skin begins
    t = np.arange(hi, lo, -1.); hit = np.array([form(way(np.full(1, v))) [0] < 0 for v in t]); i = int(hit.argmax()) if hit.any() else -1
    if i < 1: return None
    a, b = t[i], t[i - 1]
    for _ in range(14): m = (a + b) / 2; a, b = (m, b) if form(way(np.full(1, m)))[0] < 0 else (a, m)
    return way(np.array([(a + b) / 2]))[0]
def on_face(x, z):                                             # the skin at (x, z), seen from the front; beside the face its edge
    for s in np.linspace(1, .5, 26):
        p = first(lambda t: np.stack([0 * t + x * s, t, 0 * t + z], -1), -30, 100)
        if p is not None: return p
def on_side(f, z): return first(lambda t: np.stack([t, 0 * t + f, 0 * t + z], -1), -1, 90)

POINTS, LINES = {}, {}; back, up, out = D.ear_axes(B); ball = np.array(E["at"], float)
for side, s in (("L", 1), ("R", -1)):
    own = lambda p: np.asarray(p, float) * (s, 1, 1); u = np.linspace(E["inner"][0], E["outer"][0], 9); _, top, low = D.lids(E, u, 0 * u); r = E["r"] + E["lid"]
    for n, v in (("top", top), ("low", low)): LINES[f"eye.{side}.{n}"] = [own(ball + (a, math.sqrt(max(r * r - a * a - b * b, 1)), b)) for a, b in zip(u, v)]
    for n, d in (("ball", (0, 0, 0)), ("front", (0, E["r"], 0)), ("out", (E["r"], 0, 0)), ("up", (0, 0, E["r"]))): POINTS[f"eye.{side}.{n}"] = own(ball + d)
    R = np.array(H["brow"]["line"], float); x = np.linspace(R[0, 0], R[-1, 0], 7); z = D.curve(R[:, 0], R[:, 1], x); LINES[f"brow.{side}"] = [on_face(a * s, b) for a, b in zip(x, z)]
    w, wr = N["wing"], N["wing_r"]; LINES[f"nose.wing.{side}"] = [on_face(s * (w[0] + wr[0] * math.cos(a) * .95), w[2] + wr[2] * math.sin(a) * .95) for a in np.radians((78, 45, 10, -28, -62))]
    h = N["hole"]; POINTS[f"nose.hole.{side}"] = on_face(s * h[0], h[2] + H["nose"]["hole_r"][2] + .3)
    a = np.radians(np.arange(0, 360, 24)); LINES[f"ear.{side}"] = [own(np.array(B["at"], float) + back * B["half"][0] * math.cos(v) + up * B["half"][1] * math.sin(v)) for v in a]
    inside = lambda P: [own(np.array(B["at"], float) + back * B["half"][0] * a + up * B["half"][1] * b + out * 1.5) for a, b in P]
    LINES[f"ear.{side}.rim"] = inside([(.66 * math.cos(v), .68 * math.sin(v)) for v in np.radians(np.linspace(172, -52, 13))]); LINES[f"ear.{side}.bowl"] = inside([(-.26 + .40 * math.cos(v), -.06 + .38 * math.sin(v)) for v in np.radians(np.linspace(98, -100, 11))]); POINTS[f"ear.{side}"] = own(B["at"]); POINTS[f"ear.{side}.out"] = own(np.array(B["at"], float) + out * 10)
    LINES[f"jaw.{side}"] = [own(p) for p in (on_side(f, z) for f, z in JAW) if p is not None]; POINTS[f"cheek.{side}"] = on_face(41 * s, -25)
x = np.linspace(-1, 1, 9) * L["corner"][0]; zm = D.mouth_z(L, x); t = np.abs(x) / L["corner"][0]; hi = L["up"] * (1 - t ** 1.6 * .8) * (1 - L["bow"] * D.hill(x / 3.4)) * soft(1 - t * t, 0, .3); lo = L["low"] * np.clip(1 - (t / .74) ** 2, 0, 1) ** .55
for n, z in (("mouth", zm), ("mouth.top", zm + hi), ("mouth.low", zm - lo)): LINES[n] = [on_face(a, b) for a, b in zip(x, z)]
LINES["nose.bridge"] = [on_face(0, z) for z in np.linspace(N["root"][1], N["tip"][1], 7)]; POINTS["nose.tip"] = on_face(0, N["tip"][1]); POINTS["nose.base"] = on_face(0, N["base"][1] - N["base_r"][2] * .7); POINTS["chin"] = on_face(0, face.z[0] + 5)
for r, z in enumerate((-2, -12, -22, -32, -42)): 
    P = np.array([on_face(x, z) for x in np.concatenate([np.linspace(-54, 54, 109)])]); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); s -= s[54]; g = np.linspace(-66, 66, 25); LINES[f"skin.{r}"] = [np.array([np.interp(v, s, P[:, c]) for c in range(3)]) for v in g]      # a small net over the cheeks and the nose, every 5.5 units along the skin, 12 = the middle: for blush and freckles
if hasattr(M, "LINE"):
    for side, s in (("L", 1), ("R", -1)): LINES[f"hairline.{side}"] = list(D.on_skull(H, M.LINE["curve"][::4], s))

# ---- the lines between the strands, taken from how the hair was made: they belong to the head and turn with it
COMB = {"head_quiff": [(20, 46, -30), (52, 44, -34), (82, 40, -44), (108, 44, -36), (128, 46, -44), (148, 40, -46), (166, 48, -40), (180, 38, -48)]}      # lines down the cap of short hair, both sides: angle round the head (0 front, 180 back), from this height to this one
def spread(P, n, start=0):                                    # n of the points P, as far from one another as they can be
    at = [start]; d = np.linalg.norm(P - P[start], axis=1)
    for _ in range(n - 1): at.append(int(d.argmax())); d = np.minimum(d, np.linalg.norm(P - P[at[-1]], axis=1))
    return P[at]
def child_lines(called, now):
    """The strands of a child's hair, from the way each head script lays them."""
    L = []; name = lambda k, light: f"light{k}" if light else str(k)
    if called.startswith("hair.bunch"):                        # 60 rings of 72 points from the tie to the tip
        G = now[:4320].reshape(60, 72, 3); return [(name(j, j % 3 == 2), G[(5, 9, 14)[j % 3]:(52, 46, 40)[j % 3]:4, j * 6]) for j in range(12)]
    if HEAD == "head_six" and called == "hair":                # combed from the parting round the head to the two ties
        for s in (1, -1):
            P = now[now[:, 0] * s > 0]; w, v = M.flow_at(P, np.full(len(P), s))
            for j, a in enumerate(range(-172, 180, 16)):
                g = np.abs((w - a + 180) % 360 - 180) * np.sin(np.clip(v / 78, .05, 3)) * 1.36 < 1.6; b = [np.nonzero(g & (np.abs(v - x) < 2.5))[0] for x in np.arange(24, 150, 6)]
                q = np.array([P[i[np.linalg.norm(P[i] - (0, -6, 22), axis=1).argmax()]] for i in b if len(i)])
                if len(q) > 4: L.append((name(len(L), j % 3 == 1), q if j % 3 == 0 else q[1:len(q) * 2 // 3] if j % 3 == 1 else q[len(q) // 4:]))
    if HEAD == "head_ten" and len(now) > 60000:                # each curl: 34 rows of 13 points, 9 of them over the top
        K = len(M.places()); G = now[:K * 34 * 13].reshape(K, 34, 13, 3)
        for k in range(K): L.append((name(len(L), k % 4 == 3), G[k, 4:31:2, 4 if k % 4 == 3 else 1 if k % 2 else 7]))
    if HEAD == "head_toddler" and len(now) > 5000 and not any(k.startswith("hair/") for k in LINES):
        P = now[M.region(now) > 7]; P = P[np.random.default_rng(1).permutation(len(P))[:6000]]; Q = spread(P, 46)
        for k, q in enumerate(M.run(Q, np.full(len(Q), 34.))): 
            if len(q) > 5: L.append((name(len(L), k % 3 == 2), q[::2]))
    return L
def strand_lines(called, V, now):
    if KID: return child_lines(called, now)
    flow = next((np.asarray(q[3]) for o, parts in PIECES.values() for q in parts if q[0] is V), None); P = np.asarray(V); L = []
    if HEAD == "head_bun" and called == "hair":
        n = len(M.STRANDS) * 2 - 2; G = P.reshape(111, n, -1, 3); L = [(str(j), G[4:104:5, j, 0]) for j in range(n)]
        for j in range(n): c = [.38, .62, .5, .3][j % 4]; t = [(26, 74), (40, 88), (18, 60)][j % 3]; L.append((f"light{j}", G[t[0]:t[1]:4, j, int(c * G.shape[2])]))
    elif HEAD == "head_bun" and called == "hair.knot":
        w = flow.reshape(96, -1, 3)[..., 2]; G = P.reshape(96, -1, 3)
        at = [[int(np.argmax((r == q) & (np.roll(r, 1) != q))) for q in range(int(w.max()) + 1)] for r in w]; m = G.shape[1]
        def run(q, x, rows): return np.array([G[i, int(at[i][q] + x * ((at[i][(q + 1) % len(at[i])] - at[i][q]) % m)) % m] for i in rows])
        for q in range(len(at[0])):
            L.append((str(q), run(q, 0, range(4, 84, 4)))); wide = (at[40][(q + 1) % len(at[0])] - at[40][q]) % m > m / 4
            if wide: L += [(f"{q}{n + 5}", run(q, x, range(a, b, 4))) for n, (x, a, b) in enumerate(((.34, 14, 78), (.67, 8, 70)))]
            L += [(f"light{q}{n}", run(q, x, range(a, b, 4))) for n, (x, a, b) in enumerate(((.17, 22, 58), (.5, 30, 66), (.84, 18, 52)) if wide else ((.5, 22, 56),))]
    elif called == "hair" and HEAD in COMB:                    # short hair combed down: from the outside table of the cap
        cap = D.Slices(M.CAP); k = 0
        for a, hi, lo in COMB[HEAD]:
            for g in (a, -a) if a < 180 else (a,): z = np.linspace(hi, lo, 16); L.append((str(k), cap.point(g + 0 * z, z))); z = np.linspace(hi - 14, lo + 26, 12); L.append((f"light{k}", cap.point(g + (8 if g > 0 else -8) + 0 * z, z))); k += 1
    elif called.startswith("hair.layer") and HEAD != "head_bun":
        if HEAD == "head_long":                                # a broad strand parts into locks: a line in every valley between them, and a lighter one down the middle of a lock
            n, m, k = M.GRIDS[len(DONE)][:3]; DONE.append(called); G = now.reshape(n, k, 3); locks = (m - 1) // 16
            for q in range(1, locks): L.append((str(q), G[14:n - 4:5, q * 16]))
            for q in range(locks): L.append((str(q + 10), G[34 + 9 * q:n - 14:5, q * 16 + 5])); L.append((f"light{q}", G[(8, 40, 26)[q % 3]:(62, 96, 84)[q % 3]:5, q * 16 + 10]))
        else:                                                  # a lock or a layer of heads.py, a leaf of head_broad.py: rows from root to tip, so a column of its points is a strand
            rows, across = (64, (14, 26)) if len(now) == 64 * 45 else (64, (15, 25)) if len(now) == 64 * 48 else (60, (20, 37)); G = now.reshape(rows, -1, 3); wide = np.linalg.norm(G[rows // 2, across[1]] - G[rows // 2, across[0]])
            L = [("0", G[6:rows - 5:4, across[0]]), ("1", G[14:rows - 9:4, across[1]])] if wide > 5 else [("0", G[8:rows - 7:4, sum(across) // 2])]
            if wide > 6: L.append(("light0", G[16:rows - 18:4, sum(across) // 2]))
    return L
def fold_lines(called, now):
    """The folds of a scarf (head_headscarf.py): the bottom of every hollow, only as far as it is deep. The rows of the nets lie along the folds, so a line stays on its place of the cloth."""
    L = []; deep = lambda T, a: M.table(T, a)
    if called == "scarf":                                      # its net: 7 rows for the rolled edge, then the rows of hood(); FOLDS says at which step a fold lies. n points round the face, the first one is under the chin
        n = 288; G = now.reshape(-1, n, 3); steps = np.concatenate([np.linspace(0, 1, 27)[1:], np.linspace(1, 7, 85)[1:], np.linspace(7, 8, 46)[1:]]); psi = np.linspace(-180, 180, n + 1)[:-1]; k = 0
        for j, (name, _) in enumerate(M.FOLDS):
            if name not in FOLD["scarf"]: continue
            row = 7 + int(np.abs(steps - 1 - j).argmin()); a, b = FOLD["scarf"][name]
            for s in (1, -1): at = np.nonzero((psi * s >= a) & (psi * s <= b))[0]; L.append((str(k), G[row, at[::s][::3]])); k += 1
        P = G[7:].reshape(-1, 3); W = P - M.MIDDLE; W = W / np.linalg.norm(W, axis=1, keepdims=True)      # and the one low at the back that runs the other way (BACK)
        for s in (1, -1): r = np.linspace(*FOLD["back"], 12); L.append((str(k), P[(W @ (M.way(deep(M.BACK[0], r), r) * (s, 1, 1)).T).argmax(0)])); k += 1
        L.append(("edge", G[4, ::4]))
    elif called == "wrap":                                     # its net: 120 rows from the hood down to the shoulders, 288 points round the neck (0 = front, plus = her left)
        G = now.reshape(-1, 288, 3); ang = np.linspace(-180, 180, 289)[:-1]
        for k, (j, a, b) in enumerate(FOLD["wrap"]): at = np.nonzero((ang >= a) & (ang <= b))[0][::4]; row = np.clip(np.rint(deep(M.CREASES[j][0], ang[at]) * 119).astype(int), 0, 119); L.append((str(k), G[row, at]))
    elif called.startswith("end."):                            # rings of 50 points: 26 over the outside, from her right to her left
        G = now.reshape(-1, 50, 3)
        for k, (v, a, b) in enumerate(FOLD["end"][called[4]]): L.append((str(k), G[a:b:3, round(v * 25)]))
    elif called == "undercap": L.append(("edge", now.reshape(13, -1, 3)[1, ::4]))
    return L
FOLD = {"scarf": {"c1": (62, 160), "c2": (74, 158), "c3": (98, 160)}, "back": (112, 150), "wrap": [(0, -178, 150), (1, -150, 60), (2, -80, 22)], "end": {"R": [(.62, 26, 84)], "L": [(.66, 26, 84)]}}      # which hollow, and from where to where: psi (0 over the forehead, 180 under the chin) or the angle round the neck; of an end: how far across, from which ring to which
DONE = []
for called, V, now in HAIR:
    if CLOTH: LINES.update({f"{called}{'.' if i == 'edge' else '/'}{i}": list(l) for i, l in fold_lines(called, now)}); continue
    for i, l in strand_lines(called, V, now): LINES[f"{called}/{i}"] = list(l)
for o, name, V in MESHES:                                      # the grooves between the ribs of a knitted collar (heads.py, sweater(): 16 rows, ten points a rib)
    q = pieces(V)
    if name.startswith("clothes") and len(q) > 1 and len(q[1]) % 160 == 0:
        G = np.asarray(q[1]).reshape(16, -1, 3)
        for j in range(0, G.shape[1], 20): LINES[f"collar/{j // 20}"] = list(G[4:16:2, j])
if isinstance(getattr(M, "HOOD", None), dict):                                  # the folds of a hood: its lines run from the front over the shoulder to the middle of the back
    for j, (n, a, b) in enumerate((("gap", 6, 38), ("crest", 14, 30), ("fold", 9, 35))): P = M.drape([M.HOOD[n], M.HOOD[n]], 22, 1)[0][0]; w = len(P); LINES[f"hood/{j}"] = list(P[round(a / 44 * w):round(b / 44 * w)])

# ---- the maps: every point of a mesh carries the number of its part, the camera is the one of the head script
m = bpy.data.materials.new("maps"); m.use_nodes = True; T = m.node_tree; X = T.nodes; X.clear(); J = T.links.new; at, cd, cc, em, oo = (X.new("ShaderNode" + n) for n in ("Attribute", "CameraData", "CombineColor", "Emission", "OutputMaterial")); at.attribute_name = "part"
J(at.outputs["Fac"], cc.inputs[0]); J(cc.outputs[0], em.inputs[0]); J(em.outputs[0], oo.inputs[0])
# the depth goes out in two colours, whole units in green and the rest in blue: this material keeps only 11 bits of a number, and in one number that was a step of 3 units. + 512, a picture has no numbers under zero
m0, m1, m2, m3 = (X.new("ShaderNodeMath") for _ in range(4)); m0.operation, m1.operation, m2.operation, m3.operation = "SUBTRACT", "DIVIDE", "FLOOR", "FRACT"; m0.inputs[0].default_value, m1.inputs[1].default_value = (D.FAR + 512) * D.U, D.U
J(cd.outputs["View Z Depth"], m0.inputs[1]); J(m0.outputs[0], m1.inputs[0]); J(m1.outputs[0], m2.inputs[0]); J(m1.outputs[0], m3.inputs[0]); J(m2.outputs[0], cc.inputs[1]); J(m3.outputs[0], cc.inputs[2])
rs = np.random.default_rng(3); COLOUR = lambda i: tuple(int(v) for v in (40 + (i * 67) % 200, 40 + (i * 113) % 200, 40 + (i * 29) % 200))
FAR = D.FAR; ZERO, PER = 32768, 64.
def png(name, a):
    im = bpy.data.images.new(name, a.shape[1], a.shape[0], alpha=True); im.colorspace_settings.name = "Non-Color"; b = np.ones((*a.shape[:2], 4), np.float32); b[..., :3] = a / 255.; im.pixels.foreach_set(b[::-1].ravel()); im.filepath_raw = os.path.join(OUT, name); im.file_format = "PNG"; im.save(); bpy.data.images.remove(im)
def calm(part, r):
    """The seams between the parts of the skin without teeth: every pixel of the skin takes the part most of its neighbours have."""
    def blur(a):
        for ax in (0, 1): c = np.cumsum(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)]), axis=ax); a = np.take(c, np.arange(2 * r + 1, c.shape[ax]), ax) - np.take(c, np.arange(0, c.shape[ax] - 2 * r - 1), ax)
        return a
    ear = blur(blur((part == 4).astype(np.float64))) , blur(blur((part == 5).astype(np.float64))); cover = np.zeros(len(NAMES), bool); cover[[i for i, n in enumerate(NAMES) if n.startswith("hair")]] = True; near = blur(blur(cover[part].astype(np.float64)))
    for i, e in zip((4, 5), ear): part[np.isin(part, (1, 3)) & (e > e.max() * .02) & (near > near.max() * .02)] = i      # no slivers of face or neck between the ear and the hair
    ids = range(1, 6); skin = np.isin(part, ids); part[skin] = np.argmax([blur(blur((part == i).astype(np.float64)))[skin] for i in ids], 0) + 1
def round_neck(part, r, side):
    """From behind the skin of the nape ends in a sharp point down in the collar: the point gets round (a disc of r is rolled round the inside), the collar takes its place."""
    if r < 2: return
    def near(a, r):                                           # everything closer than r to a
        o = np.zeros(a.shape, bool); c = np.cumsum(np.pad(a.astype(np.int32), ((r, r), (r + 1, r))), 1)
        for d in range(-r, r + 1): e = int(math.sqrt(r * r - d * d)); q = c[r + d:r + d + a.shape[0]]; o |= q[:, r + 1 + e:r + 1 + e + a.shape[1]] - q[:, r - e:r - e + a.shape[1]] > 0
        return o
    skin = np.isin(part, range(1, 6)); collar = NAMES.index("collar"); part[(part == 3) & ~near(~near(~skin, r), r) & near(part == collar, r) & ~near(part == 0, 3) & ((np.arange(WIDTH) - WIDTH / 2) * side < -WIDTH * .08)] = collar
def maps(turn):
    a = math.radians(-turn); side, fwd = np.array((math.cos(a), math.sin(a), 0)), np.array((math.sin(a), -math.cos(a), 0)); R = S.render; U = D.U; far = FAR * U; mid = (F["low"] + F["high"]) / 2 * U
    cam = bpy.data.cameras.new("cam"); cam.sensor_width = 36; cam.lens = 36 * far / (F["wide"] * U); cam.shift_y = mid / (F["wide"] * U); cam.clip_end = 200; S.camera = D.K.put("cam", cam, None, tuple(fwd * far)); D.face_to(S.camera, -fwd)
    R.engine = "BLENDER_EEVEE"; R.resolution_x, R.resolution_y, R.resolution_percentage, R.film_transparent = WIDTH, HEIGHT, 100, True; S.view_settings.view_transform = "Raw"; S.eevee.taa_render_samples = 1; S.eevee.use_raytracing = False; R.filter_size = .01; S.view_layers[0].material_override = m
    R.image_settings.file_format = "OPEN_EXR"; R.image_settings.color_mode = "RGBA"; R.image_settings.color_depth = "32"; R.filepath = os.path.join(OUT, f"one{os.getpid()}.exr"); bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(R.filepath); im.colorspace_settings.name = "Non-Color"; px = np.empty(WIDTH * HEIGHT * 4, np.float32); im.pixels.foreach_get(px); bpy.data.images.remove(im); os.remove(R.filepath); px = px.reshape(HEIGHT, WIDTH, 4)[::-1]
    on = px[..., 3] > .5; part = np.where(on, np.rint(px[..., 0]), 0).astype(np.int32); near = px[..., 1].astype(float) + px[..., 2] - 512; iy, ix = np.nonzero(part == 1); n = near[iy, ix]; z = FAR / (FAR - n)      # z: how much nearer things look bigger
    u, v = ((ix + .5) / k - F["wide"] / 2) / z, (F["high"] - (iy + .5) / k) / z; part[iy, ix] = skin_part(np.stack([u * math.cos(a) + n * math.sin(a), n * math.cos(a) - u * math.sin(a), v], -1))
    calm(part, round(1.2 * k)); t = (turn + 180) % 360 - 180; round_neck(part, round(NAPE * k * max(min((abs(t) - 95) / 20, (158 - abs(t)) / 16, 1), 0)), 1 if t > 0 else -1); tag = f"{int(turn):03d}" if turn == int(turn) else f"{turn:06.2f}"; pal = np.array([(0, 0, 0)] + [COLOUR(i) for i in range(1, len(NAMES))]); png(tag + "-parts.png", pal[part]); d = np.where(on, np.clip(np.rint(near * k * PER) + ZERO, 0, 65535), 0).astype(np.int64); png(tag + "-depth.png", np.stack([d >> 8, d & 255, 0 * d], -1))
    def place(P): x, y, n = D.project(np.asarray(P, float).reshape(-1, 3), -turn); return np.round(np.stack([(x + F["wide"] / 2) * k, (F["high"] - y) * k, n * k], -1), 2).tolist()
    seen = {n: "#%02x%02x%02x" % tuple(pal[i]) for i, n in enumerate(NAMES) if n and (part == i).any()}
    json.dump(dict(who=HEAD.replace("head_", ""), turn=turn, width=WIDTH, height=HEIGHT, unit=round(k, 4), axis=[WIDTH / 2, round(F["high"] * k, 2)], brow=max(q[2] for q in H["brow"]["line"]), lashes=int(bool(LASHES)), parts=seen, depth=dict(zero=ZERO, per=PER), points={n: place(p)[0] for n, p in POINTS.items()}, lines={n: place(p) for n, p in LINES.items()}), open(os.path.join(OUT, tag + ".json"), "w"), separators=(",", ":")); print("maps", tag, sorted(seen))
for t in TURNS: maps(t)
