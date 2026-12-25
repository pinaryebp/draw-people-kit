"""Makes the maps that src/skin/ draws a whole 2D person from: a posed 3D person in, for every turn or film frame a part map, a depth map and a list of named points and lines.
The same three files as tools/skin-maps.py (it makes them for a head alone), here with body, hands and clothes under the head.

    blender -b --factory-startup --python tools/skin-body-maps.py -- <folder with rig.py, bodies.py and the head and body scripts> <quiff.blend> <out folder> [name=value ...] [look]

    turns=0,30,60       one still person seen from these sides. 0 = the front, plus = the person looks to the picture's right
    pose=sheet          the pose for the turns: a pose stored in the .blend (sheet, rest), or a JSON file { "bends": { "UpperArm.L": { "forward": 40 } } } as for rig.pose()
    film=wave.json      a movement file (friends-3d/MOVEMENT-FILE.md) in the place of turns and pose; the camera is that of the file
    frames=0,4,8        which frames of the film, the first is 0. "12 frames" = frames=/12, twelve of them, evenly spread
    tall=1000           how many pixels the person is high, standing                above=0     degrees the camera looks down (turns only)
    near=3              how much larger the pictures of the head and of each hand are; near=0: none of them. See WHY THREE LARGER PICTURES
    look                also the 3D person itself, NNN-look.png, only to compare

Runs in Blender with the .blend that make_person.sh of the 3D side writes. One person for each run. What it writes for turn 30 or frame 30:
    030-parts.png  every named part one flat colour, no soft edges        030-depth.png  how near every pixel is        030.json  the points, the lines and all numbers
    030-head-*, 030-hand.L-*, 030-hand.R-*   the same three files again for the head and each hand alone, near times as large

THE PARTS. L and R are the person's own left and right. The same names for every person; one who has no collar has no part collar.
    face nose ear.L ear.R eye.L eye.R neck hair, hair.layer.N ... (as in skin-maps.py)     hand.L (the palm) hand.L.index hand.L.middle hand.L.ring hand.L.little hand.L.thumb
    top.body top.arm.L cuff.L top.hem top.inside (of a long top that is open below) collar hood pocket        trousers.L turnup.L (also the band that a trouser leg ends in)        shoe.L shoe.sole.L shoe.toecap.L        shirt string.L string.R        and by its own name what this list does not know
    (ankles, and of a headscarf scarf undercap wrap end.L end.R ...). A finger begins where it leaves its neighbours, not at the knuckle: so two finger parts touch only where a line between them belongs. Lashes and laces are left out; the laces are lines (shoe.L/lace0 ...).

THE JSON. A place is [x, y, depth] in pixels of this picture, plus = nearer. Hidden ones are in the list too: one is hidden when its depth is clearly less than the depth map says there.
    who, turn, width, height, unit, axis, brow, lashes, parts, depth { zero, per }, points, lines      as in skin-maps.py. turn is the turn of the HEAD to the camera, unit the pixels of one unit of the head
    body, chest   the turn of the hips and of the chest to the camera         nod, tilt   the head bowed down and leaned to the picture's right, degrees          above   degrees the camera looks down
    scale         pixels of one metre         frame   the frame of the film, or null         left, top, picture [w, h]   where this picture lies in the whole picture of the film
    of            "body", "head", "hand.L" or "hand.R"
    colours       what the clothes of the 3D person are painted with, without light: { trousers, turnup, shoes, sole, toecap, laces }, those that he wears         face   the face controls of the film in this frame that are not 0 (MOVEMENT-FILE.md), whether the 3D face follows them yet or not
    depth: 0 = the point the camera looks at (`at` of the film; for turns the middle of the person). per is not the same in every file, a larger picture needs more room
    points   all of skin-maps.py, and joint.<bone> for every bone (where it begins), joint.<bone>.end for the last bone of a finger, the toes and the top of the head
    lines    all of skin-maps.py but the collar of its bust, and
             top.hem/up /low, cuff.L/up /low, collar/up /low, turnup.L/up /low, shoe.sole.L/up    the edges of the bands, all the way round            shoe.L/cap, shoe.L/lace0 ...  the toe cap and the laces
             hood/0 ...  the folds of a hood, as in skin-maps.py         top.body/3, top.arm.L/3 ...  the ribs of a sweater that is knitted in ribs all over, every second one
             top.slit.L/edge  the edge of the slit in the side of a long top, up and down again            wrap/0 end.L/0 ...  the folds of the part of a headscarf round the neck and of its hanging ends
             trousers/crotch  the middle seam: from the belly under the crotch to the back        trousers/fly        collar/3, top.hem/3, cuff.L/3 ...  the grooves between the ribs, every second one (none where the band is only sewn)

HOW A PIXEL GETS ITS PART. One picture says which little face of the mesh every pixel shows. All else is worked out from that: the place on the face gives the exact depth, and the same place in the REST pose tells the part, by the formulas the clothes were made with
(where the rib begins, which side of the armpit). So a part stays the same piece of cloth in every pose.

WHAT THE 3D SIDE CAN GIVE, used before anything worked out here:
    part names   an attribute `part` on a mesh (points or faces): a text, or a whole number with the names in the mesh object's own property `parts`, a JSON list
    markers      an own property `markers` on a mesh object: JSON { "nose.tip": 1234, "mouth": [12, 13, 14] }, numbers of points of that mesh; one number = a point, a list = a line. The same name goes before ours
    face         shape keys with the names of the face controls of the film are moved with it. All points of the face lie on the mesh and go with them

WHY THREE LARGER PICTURES. In a person of 1000 pixels an eye is about 21 x 14 pixels and a finger 13 wide; a line of skin.js (0.95 unit of the head) is one pixel there, and skin.js takes parts under 14 square units (18 pixels) for dirt: a finger
that is half hidden often has less. The head pictures of skin-maps.py, for which skin.js was made, have 3.2 pixels for a unit; near=3 gives 3.4: an eye of 64 x 43 pixels, a finger 40 wide.
The other way is one large picture of everything: tall=3000 near=0. It takes about 1.6 times as long as 1000 pixels with the three larger pictures (11.7 s against 7.4 s on a busy computer), but nothing has to be put together, and skin.js draws the
long edges of the clothes smooth. From 1000 pixels it leaves small waves in edges that are nearly upright: those are the steps of the pixels, not the cloth."""
import ast, hashlib, importlib, inspect, json, math, os, re, sys, tempfile, time
import numpy as np
import bpy

A = sys.argv[sys.argv.index("--") + 1:]; CODE, BLEND, OUT = (os.path.abspath(a) for a in A[:3]); OPT = dict(a.split("=", 1) for a in A[3:] if "=" in a); LOOK = "look" in A[3:]
TALL, NEAR, ABOVE, FILM, POSE = int(OPT.get("tall", 1000)), float(OPT.get("near", 3)), float(OPT.get("above", 0)), OPT.get("film"), OPT.get("pose", "sheet"); HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, CODE); os.makedirs(OUT, exist_ok=True); clock = time.time()

# ------------------------------------------------ 1. the head: names, points and lines from skin-maps.py ------------------------------------------------
import bodies as Y, heads as D, rig as RIG
WHO = os.path.basename(BLEND).split(".")[0]; MAPS = os.path.join(HERE, "skin-maps.py")
def read_head():
    """The points and lines of the head and the part of every point of its hair, from skin-maps.py. That builds the head alone first (two minutes), so the result is kept beside the .blend (quiff-head.json) until one of the scripts changes."""
    keep = os.path.splitext(BLEND)[0] + "-head.json"; key = hashlib.sha256(b"".join(open(f, "rb").read() for f in (MAPS, *(os.path.join(CODE, n + ".py") for n in ("heads", "kit", "head_" + WHO))))).hexdigest()
    if os.path.exists(keep):
        t = json.load(open(keep))
        if t["key"] == key: return t
    with tempfile.TemporaryDirectory() as rough:               # it also draws the head once, very small
        G = dict(__name__="skin_maps", __file__=MAPS); was, sys.argv = sys.argv, ["blender", "--", CODE, "head_" + WHO, rough, "0", "64"]; exec(compile(open(MAPS).read(), MAPS, "exec"), G); sys.argv = was; one = json.load(open(os.path.join(rough, "000.json")))
    places = lambda T: {n: np.round(np.asarray(p, float), 4).tolist() for n, p in T.items()}; hair = {}
    for o, name, _ in G["MESHES"]:
        if name.startswith("hair") and o.data.attributes.get("part"): p = np.empty(len(o.data.vertices), np.float32); o.data.attributes["part"].data.foreach_get("value", p); p = np.rint(p).astype(int); cut = np.concatenate([[0], np.flatnonzero(np.diff(p)) + 1, [len(p)]]); hair[name] = [[G["NAMES"][p[i]], int(j - i)] for i, j in zip(cut, cut[1:])]
    t = dict(key=key, names=G["NAMES"], points=places(G["POINTS"]), lines=places(G["LINES"]), hair=hair, brow=one["brow"], lashes=one["lashes"])
    try: json.dump(t, open(keep, "w"), separators=(",", ":"))
    except OSError: pass
    return t
HEAD = read_head(); HEAD_POINTS = HEAD["points"]; HEAD_LINES = {n: l for n, l in HEAD["lines"].items() if not n.startswith(("collar/", "hood/", "wrap/", "end."))}
KID = WHO in ("six", "ten", "toddler", "baby"); HAIR_OF = {"hair": "hair", "hair.curls": "hair", "hair.tufts": "hair", **{f"{a}.{s}": f"{b}.{s}" for a, b in (("bunch", "hair.bunch"), ("tie", "tie")) for s in "LR"}} if KID and WHO != "baby" else {}      # the children: every hair object is one part, as in skin-maps.py; the down of the baby is the skin inside its hairline
def hair_names(name, m):
    """The part of every point of a hair mesh, as numbers of HEAD["names"]. The first piece, the cap, may have some points more or less than in the head alone; all other pieces have the same number. None: this mesh was made another way."""
    v = HEAD["hair"].get({"hair": "hair0"}.get(name, name)); n = len(m.rest)
    if not v: return None
    many = [k for _, k in v]; many[0] += n - sum(many)
    if many[0] <= 0: return None
    v = np.repeat([HEAD["names"].index(q) for q, _ in v], many); return v if (v[m.faces] == v[m.faces[:, :1]]).all() else None      # no face may belong to two pieces
def borrow(path, want, **have):
    """Some functions and tables of a script, without running the rest of it."""
    names = lambda q: {q.name} if isinstance(q, ast.FunctionDef) else {t.id for a in q.targets for t in ast.walk(a) if isinstance(t, ast.Name)} if isinstance(q, ast.Assign) else set(); T = ast.parse(open(path).read()); T.body = [q for q in T.body if names(q) & set(want)]; exec(compile(T, path, "exec"), have); gone = [n for n in want if n not in have]
    if gone: raise ImportError(f"{path} has no {', '.join(gone)} any more")
    return have
print(f"head read in {time.time() - clock:.0f} s: {len(HEAD_POINTS)} points, {len(HEAD_LINES)} lines"); clock = time.time()

# ------------------------------------------------ 2. the person: meshes, skeleton, and the numbers the clothes were made with ------------------------------------------------
CHAR = RIG.reopen(BLEND); ARM = CHAR["rig"]
M = importlib.import_module("body_" + CHAR["name"]); B = M.B; F = RIG.Field(M); S = F.S; PX = ARM["pixel"]; FLIP = np.array((1., -1, 1)); SIDE = (("L", 1), ("R", -1))      # PX: metres in one pixel of the body sheet; body places (x, f, z) are (x, -y, z) / PX
SKIN = borrow(MAPS, ("soft", "face", "neck", "E", "N", "L", "B", "JAW", "CLOTH", "DOWN", "nose_form", "skin_part", "calm", "COLOUR"), np=np, math=math, D=D, M=importlib.import_module("head_" + WHO), H=M.H, HEAD="head_" + WHO, NAMES=HEAD["names"]); skin_part, calm, COLOUR = (SKIN[n] for n in ("skin_part", "calm", "COLOUR"))
to_body, to_room = lambda V: np.asarray(V, float) * FLIP / PX, lambda p: np.asarray(p, float) * FLIP * PX
MADE, RING = {}, []                                            # garment -> (the numbers it was made with, its plain tubes); the edges of the collar
def spy(name, key):
    f = getattr(Y, name); sig = inspect.signature(f)
    def g(*a, **k): out = f(*a, **k); q = sig.bind(*a, **k); q.apply_defaults(); MADE[key] = (q.arguments, out["tubes"]); return out
    setattr(Y, name, g); return f
line_ = Y.collar_line
def collar_line(*a, **k): out = line_(*a, **k); RING[:] = [out]; return out
Y.collar_line = collar_line; KEEP = [(n, spy(n, k)) for n, k in (("sweater", "top"), ("jeans", "trousers"), ("sneakers", "shoe"))]; WORN = M.clothes(B, S)
Y.collar_line = line_
for n, f in KEEP: setattr(Y, n, f)

CLOTHES = {g["name"]: g for g in WORN}
def inner(garment, name, call=True):
    """Something that a garment of the 3D side works with inside its functions, by its name there; call: only a function. None: it has no such thing."""
    todo = [CLOTHES[garment][k] for k in ("paint", "form")] if garment in CLOTHES else []; seen = set()
    while todo:
        f = todo.pop(0); seen.add(id(f)); cells = {n: c.cell_contents for n, c in zip(f.__code__.co_freevars, f.__closure__ or ())} if inspect.isfunction(f) else {}
        if name in cells and callable(cells[name]) >= call: return cells[name]
        todo += [g for g in cells.values() if inspect.isfunction(g) and id(g) not in seen]
    return None

NAMES = ["", "face", "nose", "neck", "ear.L", "ear.R", "eye.L", "eye.R", "hair", "top.body", "top.arm.L", "top.arm.R", "cuff.L", "cuff.R", "top.hem", "collar", "trousers.L", "trousers.R", "turnup.L", "turnup.R", "shoe.L", "shoe.R", "shoe.sole.L", "shoe.sole.R", "shoe.toecap.L", "shoe.toecap.R"]
FINGERS = ("index", "middle", "ring", "little", "thumb"); NAMES += [n for s, _ in SIDE for n in (f"hand.{s}", *(f"hand.{s}.{f}" for f in FINGERS))]      # (the same order for everyone: then a part has the same colour in every picture)
def number(name): NAMES.append(name) if name not in NAMES else None; return NAMES.index(name)


class Mesh:
    """One object: its points at rest and as posed, its faces (four points each, a triangle has its last one twice) and where they stand in the long list of all."""
    def __init__(s, o, name):
        s.o, s.name = o, name; d = o.data; s.rest = RIG.points(o); n = np.empty(len(d.polygons), np.int32); at = n.copy(); d.polygons.foreach_get("loop_total", n); d.polygons.foreach_get("loop_start", at); L = np.empty(len(d.loops), np.int32); d.loops.foreach_get("vertex_index", L)
        if n.max() > 4: raise ValueError(f"{o.name}: faces with more than 4 points")
        s.faces = np.stack([L[at], L[at + 1], L[at + 2], L[at + np.minimum(3, n - 1)]], -1); s.tree = None
    def _tree(s):
        if s.tree is None: from mathutils.bvhtree import BVHTree; s.tree = BVHTree.FromPolygons(s.rest.tolist(), [f[:3] if f[2] == f[3] else f for f in s.faces.tolist()])
        return s.tree
    def on(s, hit):                                            # a place on the mesh as three points and how much of each
        p, _, i, _ = hit
        if i is None: return None
        q = s.faces[i]; w = shares(np.array([p]) + 0., s.rest[q][None]); t = w[0][0]; tri = q[[0, 1, 2]] if w[1][0] else q[[0, 2, 3]]; return tri + s.first, t
    def ray(s, p, way): return s.on(s._tree().ray_cast(tuple(to_room(p)), tuple(np.asarray(way, float) * FLIP)))      # from p (body place) in a direction: the first cloth it meets
    def nearest(s, p): return s.on(s._tree().find_nearest(tuple(to_room(p))))
def shares(P, T):
    """Places P on faces T (n, 4, 3): how much of each of the three points of the half face it lies in, and whether that is the first half."""
    def one(a, b, c): u, v, w = b - a, c - a, P - a; uu, uv, vv, wu, wv = ((g * h).sum(-1) for g, h in ((u, u), (u, v), (v, v), (w, u), (w, v))); k = np.maximum(uu * vv - uv * uv, 1e-30); g, h = (vv * wu - uv * wv) / k, (uu * wv - uv * wu) / k; return np.stack([1 - g - h, g, h], -1)
    a, b = one(T[:, 0], T[:, 1], T[:, 2]), one(T[:, 0], T[:, 2], T[:, 3]); b[(T[:, 2] == T[:, 3]).all(-1)] = -9; first = a.min(-1) >= b.min(-1); return np.where(first[:, None], a, b), first

MESH = {}; at_v = at_f = 0; HIDDEN = []                      # HIDDEN: what the maps leave out
for full, o in CHAR["objects"].items():
    name = full.partition(".")[2]
    if name.startswith(("lash", "mouth")) or KID and re.match("hair|bunch|tie", name) and name not in HAIR_OF: o.hide_render = True; continue
    if name.startswith("laces"): HIDDEN.append(o)
    m = MESH[name] = Mesh(o, name); m.first, m.first_face = at_v, at_f; at_v += len(m.rest); at_f += len(m.faces)
REST = np.concatenate([m.rest for m in MESH.values()]); FACES = np.concatenate([m.faces + m.first for m in MESH.values()]); OWNER = np.concatenate([np.full(len(m.faces), i) for i, m in enumerate(MESH.values())])

# ---- names that the 3D side gives itself
GIVEN = {}                                                     # mesh -> the number of the part of each point
for name, m in MESH.items():
    a = m.o.data.attributes.get("part")
    if a is None: continue
    if a.data_type == "INT" and "parts" not in m.o:            # blender/marks.py: one table for all. Its parts are taken only where the formulas below know nothing of the garment (a suit in one piece)
        if name.partition(".")[0] not in ("top", "trousers", "shoe") or {"top": "top", "trousers": "trousers", "shoe": "shoe"}[name.partition(".")[0]] in MADE or "parts" not in ARM: continue
        w = np.empty(len(a.data), np.int32); a.data.foreach_get("value", w); table = json.loads(ARM["parts"]); v = np.array([number({"hem": "top.hem"}.get(table[i], table[i])) if i in set(np.unique(w)) else 0 for i in range(len(table))])[w]; GIVEN[name] = (a.domain, v); continue
    if a.data_type == "STRING": v = np.array([number(q.value.decode() if isinstance(q.value, bytes) else q.value) for q in a.data])
    else: w = np.empty(len(a.data), np.int32); a.data.foreach_get("value", w); v = np.array([number(n) for n in json.loads(m.o["parts"])])[w]
    GIVEN[name] = (a.domain, v)

HAIR = {}                                                      # hair mesh -> the part of each point
for name, m in MESH.items():
    if name in HAIR_OF: HAIR[name] = np.full(len(m.rest), HEAD["names"].index(HAIR_OF[name])); continue
    if name.startswith("hair") and name not in GIVEN:
        v = hair_names(name, m)
        if v is None: print(f"{name}: not the hair that skin-maps.py knows, one part"); continue
        HAIR[name] = v; out = np.isin(v[m.faces[:, 0]], HEAD["names"].index("")); gone = np.unique(m.faces[out])
        if len(gone): co = np.empty(len(m.rest) * 3, np.float32); m.o.data.vertices.foreach_get("co", co); co = co.reshape(-1, 3); co[gone] = (np.linalg.inv(np.array(m.o.matrix_world)) @ (*to_room(Y.head_place(F.bald, np.zeros(3))), 1))[:3]; m.o.data.vertices.foreach_set("co", co.ravel()); m.o.data.update(); m.rest[gone] = to_room(Y.head_place(F.bald, np.zeros(3)))      # hairs that skin-maps.py leaves out: shrunk to nothing inside the head

# ------------------------------------------------ 3. which part a place belongs to: formulas in the rest pose ------------------------------------------------
HEAD_NAMES = HEAD["names"]; W_ = np.array(B["joints"]["wrist"], float); top = MADE.get("top"); legs = MADE.get("trousers"); shoe = MADE.get("shoe")
WAY = D.unit(np.array(B["joints"]["elbow"], float) - W_)       # up the forearm, in the pose of the sheet
def up_arm(p, n, s): return (S.back(p, "arm", n) - W_ * (s, 1, 1)) @ (WAY * (s, 1, 1)) - top[0]["cuff"]      # how far above the end of the sleeve
HANG, HOOD, POCKET, SLIT = inner("top", "hang"), getattr(M, "HOODED", None), inner("top", "edge"), inner("top", "slit")      # how much lower the hem hangs in front than behind; the hood; how far inside the pocket a place lies; how far beside the slit in the side of a long top (which is open below: one sees into it)
def up_hem(p): t = S.back(p); z = t[:, 2] + top[0]["sag"] * np.cos(np.arctan2(np.abs(t[:, 0]), t[:, 1] + 2)) ** 2 - top[0]["hem"]; return z + (HANG(p) - p)[:, 2] if HANG else z      # how far above the edge of the sweater, which hangs lower in front and behind
def top_parts(p):
    out = np.full(len(p), number("top.body")); t = S.back(p); arm = np.zeros(len(p), bool)
    for n, s in SIDE:
        m = p[:, 0] * s > 0
        if m.any(): a = F.arm(p[m], n)[0] > .5; q = np.where(a, number(f"top.arm.{n}"), out[m]); q[a & (up_arm(p[m], n, s) < top[0]["cuff_band"] + .4)] = number(f"cuff.{n}"); out[m] = q; arm[m] = a
    if POCKET: out[~arm & (POCKET(t) > 0)] = number("pocket")
    if top[0]["hem"]: out[~arm & (up_hem(p) < top[0]["band"] + .4)] = number("top.hem")
    if SLIT: k = np.flatnonzero(t[:, 2] < top[0]["hem"] + 12); q = t[k]; out[k[top[1]["top"](np.stack([q[:, 0], q[:, 1], np.maximum(q[:, 2], top[0]["hem"] - 1)], -1)) < -1.2]] = number("top.inside")      # the cloth is 2.4 thick
    if top[0]["collar"]:
        k = np.flatnonzero(t[:, 2] > top[0]["collar"]["height"][0][1] - 14); r = Y.ring_far(t[k], *RING[0][:2], top[0]["collar"]["thick"], top[0]["collar"]["about"])[0]; out[k[r < .35]] = number("collar")
    if HOOD: k = np.flatnonzero((t[:, 2] > 192) & (np.abs(t[:, 0]) < 37) & (np.abs(t[:, 1]) < 40)); out[k[HOOD(t[k]) < .6]] = number("hood")
    return out
ROWS = inner("trousers", "rows")                              # trousers whose legs end in a band: how far a place is over the lower edge, and over the band
def trouser_parts(p):
    left = p[:, 0] > 0; out = np.where(left, number("trousers.L"), number("trousers.R")); a = legs[0]; low = None
    if ROWS: low = ROWS(p)[1] < .2
    elif a["turn_up"]: low = np.where(left, S.back(p, "leg", "L")[:, 2], S.back(p, "leg", "R")[:, 2]) < a["low"] + a["turn_up"] + .35
    if low is not None: out[low] = np.where(left[low], number("turnup.L"), number("turnup.R"))
    return out
if shoe: SOLE, TOE = (lambda t: 0 * t + shoe[0]["sole"]), (lambda side, y: shoe[0]["cap"] + .03 * (1 - (np.minimum(side, 7) / 7) ** 2))      # by the way along the shoe (0 heel, 1 tip) how high the sole is; by the way from its middle and up where the toe cap begins
elif inner("shoes", "top"): shoe = ({}, {n: t for n, t in CLOTHES["shoes"]["tubes"].items()}); SOLE, TOE = inner("shoes", "top"), (lambda side, y: .73 + .012 * (y - 6) - .002 * side ** 1.5)      # the running shoes of body_broad.py: a sole that is higher at the heel; TOE as `toe` in their paint()
HEEL, LONG = B["foot"]["heel"], B["foot"]["length"]
def shoe_parts(p, n): t = shoe[1]["shoe" + n]; q = t.local(S.back(p, "foot", n)); a = (q[:, 2] + HEEL) / LONG; side = np.abs(q[:, 0] - np.interp(q[:, 2], t.z, t.t[6])); return np.where(q[:, 1] < SOLE(a), number(f"shoe.sole.{n}"), np.where(a > TOE(side, q[:, 1]), number(f"shoe.toecap.{n}"), number(f"shoe.{n}")))
# how thick the fingers and the wrist are: the hands of hands.py say it themselves; before 24 December 2026 the numbers stood in the body
if "fingers" in B["hand"]: THICK, WRIST = {f: B["hand"]["fingers"][f.capitalize()][2] for f in FINGERS}, B["hand"]["wrist"]
else: THICK, WRIST = {f: Y.HO.radii(B, f.capitalize()) for f in FINGERS}, Y.HO.kind(B["hand"]["kind"])["wrist"]["wide"] / Y.HO.UNIT
# where the fingers leave the palm: about a third of a bone past the knuckle, for the thumb past its second joint. The skin between thumb and palm, which stands off the thumb, stays palm
LEAVES = dict(index=("Index1", .35), middle=("Middle1", .35), ring=("Ring1", .35), little=("Little1", .35), thumb=("Thumb2", .3))
def hand_parts(p, n):
    k = B["hand"]["size"]; J = lambda b: S[f"{b}.{n}"]["start"]; far, past = [], []
    for f in FINGERS:
        C = f.capitalize(); P = [J(C + "1"), J(C + "2"), J(C + "3"), S[f"{C}3.{n}"]["end"]]; far.append(RIG.line_far(p, P, k * np.array(THICK[f]))[0]); b, t = LEAVES[f]; a, e = S[f"{b}.{n}"]["start"], S[f"{b}.{n}"]["end"]; past.append((p - a) @ (e - a) / ((e - a) @ (e - a)) > t)
    palm = np.min([RIG.line_far(p, [J("Hand"), J(f.capitalize() + "1")], [k * WRIST, k * THICK[f][0]])[0] for f in FINGERS[:4]], 0); far, past = np.array(far), np.array(past)
    far[4] = np.where(far[4] < np.minimum(palm, .15 * k), far[4], 99.); i = far.argmin(0); on = past[i, np.arange(len(p))]; return np.where(on, np.array([number(f"hand.{n}.{f}") for f in FINGERS])[i], number(f"hand.{n}"))
def parts_of(name, p, face, w, tri):
    """The part of every pixel that shows the mesh `name`: p its place at rest (body pixels), face its face in the mesh, tri and w the three points round it and how much of each. The skin and hair of the head come as numbers of skin-maps.py less 1000, see picture()."""
    kind, _, side = name.partition("."); own = MESH[name]
    if name in GIVEN:
        where, v = GIVEN[name]
        if where == "FACE": return v[face]
        q = v[tri - own.first]; votes = np.stack([(w * (q == q[:, i:i + 1])).sum(-1) for i in range(3)], -1); return q[np.arange(len(q)), votes.argmax(-1)]      # between two points the nearer name wins
    if kind in ("head", "body"): return skin_part(Y.head_back(F.bald, p)) - 1000
    if kind == "eye": return np.full(len(p), number(name))
    if name in HAIR: return HAIR[name][(tri - own.first)[np.arange(len(tri)), w.argmax(-1)]] - 1000
    if kind == "top" and top: return top_parts(p)
    if kind == "trousers" and legs: return trouser_parts(p)
    if kind in ("shoe", "laces") and shoe: return shoe_parts(p, side) if kind == "shoe" else np.full(len(p), number("shoe." + side))
    if kind == "hand": return hand_parts(p, side)
    if kind == "ankle": return np.full(len(p), number("socks." + side))
    if name == "strings": return np.where(p[:, 0] > 0, number("string.L"), number("string.R"))
    return np.full(len(p), number(name))
def painted():
    """The colours of the clothes as the 3D side painted them. Seams, creases and edges are painted darker and have many points, so the colour is taken from the lighter ones."""
    out = {}
    for what, kind, start in (("trousers", "trousers", "trousers"), ("turnup", "trousers", "turnup"), ("shoes", "shoe", "shoe"), ("sole", "shoe", "shoe.sole"), ("toecap", "shoe", "shoe.toecap"), ("laces", "laces", "")):
        C = []
        for name, m in MESH.items():
            col = m.o.data.color_attributes.get("col")
            if name.partition(".")[0] != kind or col is None: continue
            c = np.empty(len(m.rest) * 4, np.float32); col.data.foreach_get("color", c); i = np.arange(len(m.rest)); v = parts_of(name, to_body(m.rest), i * 0, np.tile((1., 0, 0), (len(i), 1)), np.repeat(i[:, None] + m.first, 3, 1)); C.append(c.reshape(-1, 4)[np.isin(v, [number(f"{start}.{n}") for n, _ in SIDE]) if start else i, :3])
        if C and sum(map(len, C)): c = np.concatenate(C); light = c @ (.3, .59, .11); c = c[(light >= np.quantile(light, .6)) & (light <= np.quantile(light, .85))].mean(0); c = np.where(c < .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055); out[what] = "#%02x%02x%02x" % tuple(np.clip(np.rint(c * 255), 0, 255).astype(int))
    return out
PAINTED = painted()

# ------------------------------------------------ 4. points and lines, tied to the mesh or to a bone ------------------------------------------------
# A tie: ("mesh", three points of the long list, how much of each, a rest of the way that turns with the bone Head), or ("bone", name, place at rest in metres), or ("eye", side, place)
TIES = {}
def tie(name, places, single=False):
    q = [p for p in places if p is not None]
    if q: TIES[name, single] = q                              # (ear.L is a point and also a line)
def mesh_ties(hits): return [None if h is None else ("mesh", *h, np.zeros(3)) for h in hits]
def move(p, bone): b = S[bone]; return (np.asarray(p, float) - b["was"]) @ b["turn"].T + b["start"]      # from the pose of the sheet to the rest pose
RIBS = not top or top[0]["ribs"] > 0                          # a band that is only sewn, not knitted, has no grooves
LIFT = S["Hips"]["start"] - S["Hips"]["was"]; ROUND = lambda n: np.radians(np.linspace(0, 360, n, endpoint=False)); TOP, LEGS = MESH.get("top"), MESH.get("trousers")
def level(m, start, way, high, want, wide=4, reach=6, outside=False):
    """The place on a cloth where high(place) is `want`, looked for from start(up) in the direction `way`: up is raised or lowered until it fits. wide: nothing nearer than this counts, in cm. outside: looked for from far outside, for a cloth that is open below and has an inside too."""
    def look(u):
        h = m.ray(start(u) + 90 * np.asarray(way, float), -np.asarray(way, float)) if outside else m.ray(start(u), way)
        if h is None: return None
        p = to_body((h[1] @ REST[h[0]])[None]); return (float(high(p)[0] - want), h) if np.linalg.norm(p[0] - start(u)) > wide else None
    U = np.arange(-reach, reach + .1, .75); G = [look(u) for u in U]; got = [(abs(g[0]), u, g[1]) for u, g in zip(U, G) if g]
    if not got: return None
    for u, v, g, k in zip(U, U[1:], G, G[1:]):                # between a place that is too low and one that is too high
        if g and k and g[0] < 0 <= k[0]:
            for _ in range(5):
                t = (u + v) / 2; q = look(t)
                if q is None: break
                got.append((abs(q[0]), t, q[1])); u, v = (t, v) if q[0] < 0 else (u, t)
    off, _, h = min(got, key=lambda g: g[0]); return h if off < 2.5 else None
def how_wide(h, start): return 4 if h is None else .8 * np.linalg.norm(to_body((h[1] @ REST[h[0]])[None])[0] - start)      # the lower edge of a band is about as wide as the upper one: what lies further in is its inside
def loop(m, middle, across, front, n=48):                      # a line round a sleeve, a leg, the trunk: rays from its middle; closed
    hits = [m.ray(middle(a), math.sin(a) * across + math.cos(a) * front) for a in ROUND(n)]; return hits + hits[:1]
def band(name, m, middle, across, front, up, ribs):            # the two edges of a ribbed band, and its grooves
    for k, h in (("up", up), ("low", .6)): tie(f"{name}/{k}", mesh_ties(loop(m, lambda a: middle(a, h), across, front)))
    for j, a in enumerate(ROUND(ribs) if RIBS else ()): tie(f"{name}/{j}", mesh_ties([m.ray(middle(a, h), math.sin(a) * across + math.cos(a) * front) for h in np.linspace(up - .5, .8, 6)]))
if top and TOP:
    a = top[0]; X, Z = np.array((1., 0, 0)), np.array((0, 1., 0))
    if a["hem"]:
        hem = lambda v, h, wide=4: level(TOP, lambda u: LIFT + (0, -2, a["hem"] + h + u), math.sin(v) * X + math.cos(v) * Z, up_hem, h, wide, outside=bool(SLIT))
        up = [hem(v, a["band"] + .4) for v in ROUND(48)]; wide = [how_wide(h, LIFT + (0, -2, a["hem"] + a["band"])) for h in up]; low = [hem(v, .6, g) or h for v, g, h in zip(ROUND(48), wide, up)]
        for k, q in (("up", up), ("low", low)): tie(f"top.hem/{k}", mesh_ties(q + q[:1]))
        for j, v in enumerate(ROUND(48) if RIBS else ()): tie(f"top.hem/{j}", mesh_ties([hem(v, h, wide[j]) for h in np.linspace(a["band"] - .1, .8, 6)]))
    if SLIT:                                                  # the two edges of the slit in each side, from the lower edge up to its end and down again
        for n, s in SIDE:
            P = []
            for g in (1, -1):
                row = []
                for h in np.linspace(.6, 11.4, 7):
                    y = np.linspace(-1.2 + 9 * g, -1.2, 120); q = np.stack([0 * y + s * 30, y, 0 * y + a["hem"] + h], -1); i = np.flatnonzero(SLIT(q) > .35); row.append(TOP.ray(LIFT + (s * 90, y[i[-1]], a["hem"] + h), (-s, 0, 0)))
                P += row if g > 0 else row[::-1]
            tie(f"top.slit.{n}/edge", mesh_ties(P))
    for n, s in SIDE:
        w, k = W_ * (s, 1, 1), WAY * (s, 1, 1); e = D.unit(np.cross(k, (1., 0, 0))); g = np.cross(e, k); bone = "Forearm." + n; turned = lambda v: move(w + v, bone) - move(w, bone)
        band(f"cuff.{n}", TOP, lambda v, h, w=w, k=k, bone=bone: move(w + k * (a["cuff"] + h), bone), turned(g), turned(e), a["cuff_band"] + .4, 13)
    if a["collar"]:
        C = a["collar"]; up, low = (np.asarray(r) + LIFT for r in RING[0][:2]); out = D.unit((up - (0, C["about"], 0)) * (1, 1, 0)); on = lambda p: TOP.nearest(p); r = C["thick"]; hi, lo = up + r * D.unit(out + (0, 0, .8)), low + r * D.unit(out - (0, 0, .8))
        tie("collar/up", mesh_ties([on(p) for p in [*hi, hi[0]]])); tie("collar/low", mesh_ties([on(p) for p in [*lo, lo[0]]])); n = len(hi)
        for j in range(30): i = j / 30 * n; q = lambda P: P[int(i)] + (P[(int(i) + 1) % n] - P[int(i)]) * (i % 1); tie(f"collar/{j}", mesh_ties([on(q(lo) + (q(hi) - q(lo)) * t) for t in np.linspace(.08, .85, 5)]))
    if HOOD:                                                  # its folds, from the front over the shoulder to the middle of the back
        for j, (k, lo, hi) in enumerate((("gap", 25, 165), ("crest", 60, 125), ("fold", 40, 150))):
            P = []
            for v in np.linspace(lo, hi, 20): r, z = (float(q[0]) for q in HOOD.at(k, np.array([v]))); P.append((r * math.sin(math.radians(v)), HOOD.about + r * math.cos(math.radians(v)), z))
            for i, s in enumerate((1, -1)): tie(f"hood/{2 * j + i}", mesh_ties([TOP.nearest(np.array(q) * (s, 1, 1) + LIFT) for q in P]))
    if all(inner("top", n, n in ("way", "wide", "mid", "deep_")) for n in ("way", "wide", "mid", "deep_", "every", "A")):                                   # knitted in ribs all over: every second valley between two of them, by the formulas of rib_knit() in body_bun.py
        way, wide, mid, deep, every, arms = (inner("top", n, n in ("way", "wide", "mid", "deep_")) for n in ("way", "wide", "mid", "deep_", "every", "A")); T_ = np.linspace(.001, math.pi - .001, 300)
        def valleys(w, d, many, off): u = way(w * np.sin(T_), d * np.cos(T_), w, d) * many / every + off; k = np.arange(math.ceil(u[0]), u[-1]); k = k[k % 2 == 0]; return {int(n): v for n, v in zip(k, np.interp(k, u, T_))}      # the angles of the valleys on one side
        rows = {}
        for z in np.linspace(a["hem"] + a["band"] + 1.5, B["joints"]["shoulder"][2] + 8, 16):
            w, y, d = (float(q(np.array([z]))[0]) for q in (wide, mid, deep))
            for n, v in valleys(w, d, 21.5, .5).items():
                for s in (1, -1): rows.setdefault((s, n), []).append(TOP.ray(LIFT + (0, y, z), (s * w * math.sin(v), d * math.cos(v), 0)))
        for j, q in enumerate(rows.values()): tie(f"top.body/{j}", mesh_ties(q))
        for n, s in SIDE:
            t, rows = arms[n], {}
            for z in np.linspace(W_[2] + a["cuff"] + a["cuff_band"] + 1.5, B["joints"]["shoulder"][2], 14):
                w, f, b, x0 = (float(np.interp(z, t.z, t.t[k])) for k in (0, 1, 2, 6)); go = lambda x, y: S.forth(np.array([(x0 + x, (f + b) / 2 + y, z)]), "arm", n)[0]
                for k, v in valleys(w, (f - b) / 2, 10.3, 0).items():
                    for g in (1, -1): rows.setdefault((g, k), []).append(TOP.ray(go(0, 0), go(g * w * math.sin(v), (f - b) / 2 * math.cos(v)) - go(0, 0)))
            for j, q in enumerate(rows.values()): tie(f"top.arm.{n}/{j}", mesh_ties(q))
if hasattr(getattr(M, "Q", None), "CREASES"):                  # wrap and ends of a headscarf lie on the shoulders: the same folds as in skin-maps.py, on the same points of the same nets
    folds = borrow(MAPS, ("fold_lines", "FOLD"), np=np, M=M.Q)["fold_lines"]
    for name, m in MESH.items():
        if name == "wrap" or name.startswith("end."):
            for i, l in folds(name, np.arange(len(m.rest) * 3).reshape(-1, 3)): tie(f"{name}/{i}", [("mesh", np.full(3, int(v[0]) // 3 + m.first), np.array((1., 0, 0)), np.zeros(3)) for v in l])
if legs and LEGS:
    a, tubes = legs; crotch = B["torso"][-1][0]
    for n, s in SIDE:
        t = tubes["leg" + n]; bone = "Shin." + n; at = lambda z: move((*np.reshape(t.middle(z), -1), z), bone); turned = lambda v: move(np.asarray(v, float), bone) - move((0., 0, 0), bone)
        if ROWS:
            go = lambda v: turned((math.sin(v), 0, 0)) + turned((0, math.cos(v), 0)); edge = lambda v, i, want, wide=4: level(LEGS, lambda u: at(a["low"] + 10 + 7 * i + u), go(v), lambda p: ROWS(p)[i], want, wide)
            up = [edge(v, 1, .2) for v in ROUND(32)]; low = [edge(v, 0, .6, how_wide(h, at(a["low"] + 14))) or h for v, h in zip(ROUND(32), up)]
            for k, q in (("up", up), ("low", low)): tie(f"turnup.{n}/{k}", mesh_ties(q + q[:1]))
        else:
            for k, h in ((("up", a["turn_up"] + .35),) if a["turn_up"] else ()) + (("low", .6),): tie(f"{'turnup' if a['turn_up'] else 'trousers'}.{n}/{k}", mesh_ties(loop(LEGS, lambda v: at(a["low"] + h), turned((1, 0, 0)), turned((0, 1, 0)), 32)))
    c = LIFT + (0, 1., crotch + 10); tie("trousers/crotch", mesh_ties([LEGS.ray(LIFT + (0, 1., z), (0, 1., 0)) for z in np.linspace(crotch + 22, crotch + 10, 6)] + [LEGS.ray(c, (0, math.cos(v), -math.sin(v))) for v in np.radians(np.linspace(8, 172, 21))] + [LEGS.ray(LIFT + (0, 1., z), (0, -1., 0)) for z in np.linspace(crotch + 10, crotch + 22, 6)]))
    tie("trousers/fly", mesh_ties([LEGS.ray(LIFT + (x, 1., z), (0, 1., 0)) for x, z in np.stack([D.curve(np.array((0, 1, 2, 3.)), np.array(v, float), np.linspace(0, 3, 13)) for v in ((3.6, 3.4, 2, 0), (crotch + 26, crotch + 13, crotch + 9, crotch + 7.5))], -1)]))
if shoe:
    tubes, length, heel = shoe[1], LONG, HEEL
    for n, s in SIDE:
        m, t = MESH.get("shoe." + n), tubes["shoe" + n]; bone = "Foot." + n
        if not m: continue
        room = lambda q: move(t.world(np.asarray(q, float)), bone); go = lambda q, v: m.ray(room(q), room(np.asarray(q, float) + v) - room(q)); mid = lambda z: float(np.interp(z, t.z, t.t[6])); z0, z1 = -heel + 5, -heel + length - 6; high = lambda z: float(SOLE((z + heel) / length))
        side = lambda k, zs: [go((mid(z), high(z), z), (k, 0, 0)) for z in zs]; end = lambda z, vs: [go((mid(z), high(z), z), (math.sin(v), 0, math.cos(v))) for v in vs]; Zs = np.linspace(z0, z1, 11)
        ring = side(1, Zs) + end(z1, np.radians(np.linspace(75, -75, 9))) + side(-1, Zs[::-1]) + end(z0, np.radians(np.linspace(-105, -255, 9))); tie(f"shoe.sole.{n}/up", mesh_ties(ring + ring[:1])); cap = []
        for v in np.radians(np.linspace(-88, 88, 13)):         # the edge of the toe cap runs a little forward in the middle: found in a few steps
            x, y = 0., 9.
            for _ in range(3):
                z = -heel + float(TOE(abs(x), y)) * length; h = go((mid(z), high(z) + .6, z), (math.sin(v), math.cos(v), 0))
                if h is not None: q = t.local(S.back(to_body(np.array([h[1] @ REST[h[0]]])), "foot", n))[0]; x, y = q[0] - mid(z), q[1]
            cap.append(h)
        tie(f"shoe.{n}/cap", mesh_ties(cap)); l = MESH.get("laces." + n)
        if l:                                                  # a lace is a rope: rings of c points, one after the other; the middle of a ring is a place on the lace
            c = int(l.faces[0].max()) - 1; ropes = len(l.rest) - len(l.faces); r = len(l.rest) // max(ropes, 1)
            if c > 2 and ropes % c == 0 and r * ropes == len(l.rest):
                for j in range(ropes // c): tie(f"shoe.{n}/lace{j}", [("ring", l.first + (j * r + i) * c + np.arange(c)) for i in range(r)])
# the head: what lies on the skin or the hair goes with the nearest point of the mesh, so that face controls move it; the rest goes with the bone
from mathutils.kdtree import KDTree
def finder(m): t = KDTree(len(m.rest)); [t.insert(v, i) for i, v in enumerate(m.rest.tolist())]; t.balance(); return t
FIND = {k: finder(MESH[k]) for k in ("head", "hair", "scarf", "undercap") if k in MESH}
def head_tie(name, q):
    p = to_room(Y.head_place(F.bald, np.asarray(q, float))); e = name.split(".")
    if name.startswith("eye.") and e[2] not in ("top", "low"): return ("eye", e[1], p)
    k = "hair" if name.startswith("hair") and not name.startswith("hairline") and "hair" in FIND else next((k for k in ("scarf", "undercap") if name.startswith(k)), "head")
    if k in FIND:
        _, i, far = FIND[k].find(p.tolist())
        if far < .012: i += MESH[k].first; return ("mesh", np.array((i, i, i)), np.array((1., 0, 0)), p - REST[i])
    return ("bone", "Head", p)
for n, p in HEAD_POINTS.items(): tie(n, [head_tie(n, p)], True)
for n, P in HEAD_LINES.items(): tie(n, [head_tie(n, p) for p in P])
for b in ARM.data.bones:                                       # the joints, not the helpers
    if b["kind"] == "helper": continue
    tie("joint." + b.name, [("bone", b.name, np.array(b.head_local))], True)
    if not any(c["kind"] != "helper" for c in b.children): tie(f"joint.{b.name}.end", [("bone", b.name, np.array(b.tail_local))], True)
for m in MESH.values():
    for n, v in json.loads(m.o.get("markers", "{}")).items(): tie(n, [("mesh", np.full(3, i + m.first), np.array((1., 0, 0)), np.zeros(3)) for i in ([v] if isinstance(v, int) else v)], isinstance(v, int))

# ------------------------------------------------ 5. one pose: where everything is ------------------------------------------------
def face_controls(values):                                     # shape keys that have the name of a control
    for m in MESH.values():
        K = m.o.data.shape_keys
        for n, v in values.items():
            if K and n in K.key_blocks: k = K.key_blocks[n]; k.slider_min, k.slider_max, k.value = -3, 3, v      # they go below 0 and past 1
def stand():
    """Everything as posed now: the points of all meshes, how each bone moved, the two eyeballs."""
    bpy.context.view_layer.update(); d = bpy.context.evaluated_depsgraph_get(); V = np.concatenate([RIG.posed(m.o, d) for m in MESH.values()]); T = {}
    for p in ARM.pose.bones: T[p.name] = np.array(ARM.matrix_world @ p.matrix @ p.bone.matrix_local.inverted())
    eyes = {}
    for n, _ in SIDE:
        m = MESH.get("eye." + n)
        if m: P, Q = m.rest, V[m.first:m.first + len(m.rest)]; a, b = P.mean(0), Q.mean(0); u, _, w = np.linalg.svd((Q - b).T @ (P - a)); R = u @ np.diag((1, 1, np.sign(np.linalg.det(u @ w)))) @ w; E = np.eye(4); E[:3, :3], E[:3, 3] = R, b - R @ a; eyes[n] = E
    return V, T, eyes
def places(now):
    """All named points and lines in metres."""
    V, T, eyes = now; go = lambda E, p: E[:3, :3] @ p + E[:3, 3]; R = T["Head"][:3, :3]
    def one(t): return V[t[1]].mean(0) if t[0] == "ring" else t[2] @ V[t[1]] + R @ t[3] if t[0] == "mesh" else go(eyes.get(t[1], T["Head"]), t[2]) if t[0] == "eye" else go(T[t[1]], t[2])
    return {n: np.array([one(t) for t in q]) for n, q in TIES.items()}


class Camera:
    """The camera of the movement files: it looks at the point `at` (metres) from `far` metres away, turned round it, and one metre there is `size` pixels. The whole picture is (w, h)."""
    def __init__(s, turn, above, at, far, size, picture):
        a, b = math.radians(turn), math.radians(above); s.at, s.far, s.size, s.picture = np.array(at, float), far, size, picture; s.to = np.array((-math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b))); s.right = np.array((math.cos(a), -math.sin(a), 0)); s.up = np.cross(s.to, s.right); s.above = above; s.flat = D.unit(s.to * (1, 1, 0))
    def see(s, P):
        """Points in metres -> x and y in the whole picture, and how much nearer than `at`, all in pixels."""
        d = np.asarray(P, float) - s.at; n = d @ s.to; k = s.size * s.far / (s.far - n); return np.stack([s.picture[0] / 2 + d @ s.right * k, s.picture[1] / 2 - d @ s.up * k, n * s.size], -1)
    def turned(s, R): f = R @ np.array((0., -1, 0)); v = round(math.degrees(math.atan2(f @ s.right, f @ s.flat)), 2); return 180. if v == -180 else v + 0.

# ------------------------------------------------ 6. the picture that says which face every pixel shows ------------------------------------------------
STEP = 128                                                     # the renderer keeps a colour to about a thousandth part of itself: so the number of a face is cut in three small numbers, red, green and blue
def ready():
    """The material that paints every face with its number."""
    if at_f + 1 >= STEP ** 3: raise ValueError(f"{at_f} faces are too many, make STEP larger")
    for m in MESH.values():
        n = np.arange(len(m.faces)) + m.first_face + 1; a = m.o.data.attributes.get("which face") or m.o.data.attributes.new("which face", "FLOAT_VECTOR", "FACE"); a.data.foreach_set("vector", np.stack([n % STEP, n // STEP % STEP, n // STEP ** 2], -1).astype(np.float32).ravel())
    m = bpy.data.materials.new("which face"); m.use_nodes = True; T = m.node_tree; X = T.nodes; X.clear(); a, e, o = (X.new("ShaderNode" + n) for n in ("Attribute", "Emission", "OutputMaterial")); a.attribute_name = "which face"; T.links.new(a.outputs["Vector"], e.inputs[0]); T.links.new(e.outputs[0], o.inputs[0]); return m
PAINT = ready()
def faces_seen(cam, box, big):
    """For every pixel of the window box = (left, top, w, h), in pixels of the whole picture times `big`, the number of the face it shows, -1 = none."""
    C = bpy.context.scene; R = C.render; x, y, w, h = box; c = bpy.data.cameras.new("maps"); c.sensor_fit, c.sensor_width, c.clip_start, c.clip_end = "HORIZONTAL", 36, .1, 100; c.lens = 36 * cam.far * cam.size * big / w; c.shift_x, c.shift_y = (x + w / 2 - cam.picture[0] * big / 2) / w, (cam.picture[1] * big / 2 - y - h / 2) / w
    o = bpy.data.objects.new("maps", c); C.collection.objects.link(o); o.location = tuple(cam.at + cam.far * cam.to); D.face_to(o, -cam.to); C.camera = o; L = C.view_layers[0]; old = L.material_override; L.material_override = PAINT
    for q in HIDDEN: q.hide_render = True
    R.engine = "BLENDER_EEVEE"; R.resolution_x, R.resolution_y, R.resolution_percentage, R.film_transparent, R.filter_size, R.use_compositing, R.use_sequencer = w, h, 100, True, .01, False, False; C.view_settings.view_transform = "Raw"; C.eevee.taa_render_samples = 1; C.eevee.use_raytracing = False
    R.image_settings.file_format = "OPEN_EXR"; R.image_settings.color_mode = "RGBA"; R.image_settings.color_depth = "32"; R.filepath = os.path.join(OUT, f"which-{os.getpid()}.exr"); bpy.ops.render.render(write_still=True); L.material_override = old
    for q in HIDDEN: q.hide_render = False
    im = bpy.data.images.load(R.filepath); im.colorspace_settings.name = "Non-Color"; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px); bpy.data.images.remove(im); os.remove(R.filepath); bpy.data.objects.remove(o); bpy.data.cameras.remove(c); px = px.reshape(h, w, 4)[::-1]
    return np.where(px[..., 3] > .5, np.rint(px[..., :3]) @ (1, STEP, STEP ** 2), 0).astype(np.int64) - 1
def png(path, a):
    im = bpy.data.images.new("out", a.shape[1], a.shape[0], alpha=False); im.colorspace_settings.name = "Non-Color"; b = np.ones((*a.shape[:2], 4), np.float32); b[..., :3] = a / 255.; im.pixels.foreach_set(b[::-1].ravel()); im.filepath_raw = path; im.file_format = "PNG"; im.save(); bpy.data.images.remove(im)

OFF = [0, 0]                                                   # pixels whose middle lies clearly outside the face they show (should be none), of all
UNIT = Y.head_real(B, CHAR["name"]) / 100                      # metres of one unit of the head
def picture(tag, of, now, spots, cam, box, big, more):
    """One window: the part map, the depth map and the JSON."""
    x0, y0, w, h = box; face = faces_seen(cam, box, big); iy, ix = np.nonzero(face >= 0); f = face[iy, ix]; V = now[0]; T = V[FACES[f]]; size = cam.size * big
    # the ray through the middle of a pixel meets the plane of its face: the exact place, without the steps a picture has
    d = ((ix + .5 + x0 - cam.picture[0] * big / 2) / size)[:, None] * cam.right - ((iy + .5 + y0 - cam.picture[1] * big / 2) / size)[:, None] * cam.up - cam.far * cam.to; eye = cam.at + cam.far * cam.to
    def meet(a, n): k = (n * d).sum(-1); return eye + d * np.where(np.abs(k) > 1e-15, ((a - eye) * n).sum(-1) / np.where(k == 0, 1, k), 1)[:, None]
    half = [(a, np.cross(b - a, c - a)) for a, b, c in ((T[:, 0], T[:, 1], T[:, 2]), (T[:, 0], T[:, 2], T[:, 3]))]; best = None      # a face of four points is two flat halves
    for i, (a, n) in enumerate(half):
        P = meet(a, n); w3, first = shares(P, np.stack([T[:, 0], T[:, 1 + i], T[:, 2 + i], T[:, 2 + i]], 1)); low = w3.min(-1); low = np.where((n * n).sum(-1) < 1e-30, -99, low)
        best = (P, w3, low, np.zeros(len(P), int)) if best is None else tuple(np.where((low > best[2]).reshape(-1, *[1] * (np.ndim(b) - 1)), v, b) for v, b in zip((P, w3, low, np.ones(len(P), int)), best))
    P, w3, low, second = best; OFF[0] += int((low < -.35).sum()); OFF[1] += len(low); w3 = np.clip(w3, 0, 1); w3 /= np.maximum(w3.sum(-1, keepdims=True), 1e-9); tri = np.where(second[:, None], FACES[f][:, (0, 2, 3)], FACES[f][:, (0, 1, 2)]); P = (w3[..., None] * V[tri]).sum(1); rest = to_body((w3[..., None] * REST[tri]).sum(1)); own = OWNER[f]; part = np.zeros((h, w), np.int32); flat = np.zeros(len(f), np.int32)
    for i, (name, m) in enumerate(MESH.items()):
        k = own == i
        if k.any(): flat[k] = parts_of(name, rest[k], f[k] - m.first_face, w3[k], tri[k])
    part[iy, ix] = flat; head = part < 0
    if head.any():                                             # skin and hair of the head: the seams made calm as in skin-maps.py, then the numbers of this file
        y, x = np.nonzero(head); r = max(1, round(1.2 * size * UNIT)); g = 8 * r; cut = np.s_[max(0, y.min() - g):y.max() + g, max(0, x.min() - g):x.max() + g]; q = np.where(head[cut], part[cut] + 1000, 0); calm(q, r); part[cut] = np.where(head[cut], np.array([number(n) for n in HEAD_NAMES])[q], part[cut])
    near = (P - cam.at) @ cam.to * size; per = 64
    while per > 1 and np.abs(near).max(initial=1) * per > 32000: per //= 2
    deep = np.zeros((h, w), np.int64); deep[iy, ix] = np.clip(np.rint(near * per) + 32768, 0, 65535); pal = np.array([(0, 0, 0)] + [COLOUR(i) for i in range(1, len(NAMES))]); path = os.path.join(OUT, tag + ("" if of == "body" else "-" + of)); png(path + "-parts.png", pal[part]); png(path + "-depth.png", np.stack([deep >> 8, deep & 255, 0 * deep], -1))
    there = np.unique(part); at = {n: np.round(cam.see(p) * big - (x0, y0, 0), 2).tolist() for n, p in spots.items()}; middle = cam.see(now[1]["Head"][:3, :3] @ to_room(Y.head_place(F.bald, np.zeros(3))) + now[1]["Head"][:3, 3]) * big - (x0, y0, 0); R = now[1]["Head"][:3, :3]; up, ahead = R @ (0, 0, 1.), R @ (0, -1., 0)
    json.dump(dict(who=CHAR["name"], of=of, turn=cam.turned(R), nod=round(math.degrees(math.asin(np.clip(-ahead[2], -1, 1))), 2) + 0., tilt=round(math.degrees(math.atan2(up @ cam.right, up[2])), 2) + 0., body=cam.turned(now[1]["Hips"][:3, :3]), chest=cam.turned(now[1]["Chest"][:3, :3]), above=cam.above, **more, scale=round(size, 3), width=w, height=h, left=x0, top=y0, picture=[round(v * big) for v in cam.picture],
        unit=round(size * UNIT, 4), axis=np.round(middle[:2], 2).tolist(), brow=HEAD["brow"], lashes=HEAD["lashes"], colours=PAINTED, parts={NAMES[i]: "#%02x%02x%02x" % tuple(pal[i]) for i in there if i}, depth=dict(zero=32768, per=per), points={n: v[0] for (n, one), v in at.items() if one}, lines={n: v for (n, one), v in at.items() if not one}), open(path + ".json", "w"), separators=(",", ":"))
    return {NAMES[i]: int((part == i).sum()) for i in there if i}

# ------------------------------------------------ 7. all turns, or all frames ------------------------------------------------
HIGH = max(m.rest[:, 2].max() for m in MESH.values()); BIG = TALL / HIGH; jobs = []; EDGE = 24      # BIG: pixels of a metre; EDGE: free room round the person
if FILM:
    MOVE = RIG.play(CHAR, FILM); c, n = MOVE["camera"], MOVE["frames"]; want = OPT.get("frames", "/12"); frames = [round(i * n / int(want[1:])) for i in range(int(want[1:]))] if want[0] == "/" else [int(i) for i in want.split(",")]; g = BIG / (c["size"][0] if isinstance(c["size"], list) else c["size"])
    for i in frames: v = {k: q[i] if k != "picture" and isinstance(q, list) and len(q) == n else q for k, q in c.items()}; jobs.append((f"{i:03d}", i, Camera(v["turn"], v["above"], v["at"], v["far"], v["size"] * g, tuple(round(q * g) for q in v["picture"]))))
else:
    if POSE.endswith(".json"): q = json.load(open(POSE)); RIG.pose(CHAR, q["bends"], q.get("hips", (0, 0, 0)))
    else: RIG.pose(CHAR, POSE)
    for t in OPT.get("turns", "0").split(","): t = float(t); jobs.append((f"{int(t):03d}" if t == int(t) else f"{t:06.2f}", None, Camera(t, ABOVE, (0, 0, HIGH / 2), 7, BIG, (0, 0))))
def pose_job(i):
    if i is None: return stand(), dict(frame=None, face={})
    bpy.context.scene.frame_set(MOVE["start"] + i); all_ = MOVE["face"] or {}; face = {k: v[i] for k, v in all_.items() if v[i]}; face_controls({**{k: 0 for k in all_}, **face}); return stand(), dict(frame=i, face=face)
def bounds(cam, P): q = cam.see(P)[:, :2] - np.array(cam.picture) / 2; return np.concatenate([q.min(0), q.max(0)])      # from the middle of the whole picture
# the windows have the same size for all pictures of a run. For a film they move along with the person; for turns the person stays in the middle
print(f"ready in {time.time() - clock:.0f} s; {len(TIES)} points and lines"); CLOSE = {"head": ("head", "hair", "body"), **{f"hand.{s}": (f"hand.{s}",) for s, _ in SIDE}} if NEAR else {}; still = None; boxes = []
for tag, i, cam in jobs:
    if i is not None or still is None: still = pose_job(i)
    V = still[0][0]; boxes.append({"body": bounds(cam, V), **{k: bounds(cam, np.concatenate([V[MESH[n].first:MESH[n].first + len(MESH[n].rest)] for n in ns if n in MESH])) for k, ns in CLOSE.items()}})
def even(v): return tuple(int(math.ceil(q / 2) * 2) for q in v)
SIZE = {k: np.max([b[k][2:] - b[k][:2] for b in boxes], 0) for k in boxes[0]}
if CLOSE: SIZE["hand.L"] = SIZE["hand.R"] = np.maximum(SIZE["hand.L"], SIZE["hand.R"])
if not FILM:
    SIZE["body"] = np.max([np.abs(b["body"].reshape(2, 2)).max(0) for b in boxes], 0) * 2
    for _, _, cam in jobs: cam.picture = even(SIZE["body"] + 2 * EDGE)
def window(j, k):
    """Where the window k lies in the whole picture of job j, that being drawn `big` times as large."""
    cam, big, (w, h) = jobs[j][2], NEAR if k != "body" else 1, even(SIZE[k] * (NEAR if k != "body" else 1) + 2 * EDGE * (2 if "hand" in k else 1)); b = boxes[j][k]; mid = (b[:2] + b[2:]) / 2 if FILM or k != "body" else np.zeros(2); x, y = (mid + np.array(cam.picture) / 2) * big; return (round(x - w / 2), round(y - h / 2), w, h), big
count = {}
times = []
for j, (tag, i, cam) in enumerate(jobs):
    t = time.time(); now, more = still if i is None else pose_job(i); spots = places(now); count[tag] = picture(tag, "body", now, spots, cam, *window(j, "body"), more); t1 = time.time()
    for k in CLOSE: count[tag + "-" + k] = picture(tag, k, now, spots, cam, *window(j, k), more)
    times.append((t1 - t, time.time() - t1)); print("maps", tag, f"{times[-1][0]:.2f} s, larger pictures {times[-1][1]:.2f} s, turn {json.load(open(os.path.join(OUT, tag + '.json')))['turn']}", flush=True)
json.dump(count, open(os.path.join(OUT, "pixels.json"), "w"))
print(f"{len(jobs)} pictures: {np.mean([a for a, _ in times]):.2f} s each, {np.mean([b for _, b in times]):.2f} s more for head and hands; pixels off their face {OFF[0]} of {OFF[1]}")
if OFF[0] > OFF[1] / 100: raise SystemExit("too many pixels do not show the face that the renderer names: the maps are wrong")
if LOOK:                                                       # last: the light of the 3D side makes the person larger
    RIG.studio(CHAR)
    for j, (tag, i, cam) in enumerate(jobs):
        x, y, w, h = window(j, "body")[0]; path = os.path.join(OUT, tag + "-look.png"); t = math.degrees(math.atan2(-cam.right[1], cam.right[0]))
        if i is not None: bpy.context.scene.frame_set(MOVE["start"] + i)
        RIG.view(CHAR, path, t, cam.above, cam.at, cam.far, cam.size, cam.picture, 24); im = bpy.data.images.load(path); W, H = im.size; px = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(px); bpy.data.images.remove(im); px = px.reshape(H, W, 4)[::-1]; o = np.zeros((h, w, 4), np.float32); a, b = max(0, x), max(0, y); c, e = min(W, x + w), min(H, y + h)
        if c > a and e > b: o[b - y:e - y, a - x:c - x] = px[b:e, a:c]
        im = bpy.data.images.new("look", w, h, alpha=True); im.pixels.foreach_set(o[::-1].ravel()); im.filepath_raw = path; im.file_format = "PNG"; im.save(); bpy.data.images.remove(im)
