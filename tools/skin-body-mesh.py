"""Makes one small file of a 3D body for the browser: src/skin/live.js draws whole people from it, in any pose and from any side, without Blender.

    blender -b --factory-startup --python tools/skin-body-mesh.py -- <folder with rig.py, bodies.py and the head and body scripts> <quiff.blend> <out.js> [heads=src/skin/heads] [err=0.5] [fine=0.2] [keep=file.npz]

Runs inside Blender, one person for each run, a few minutes. The head is not in this file: it is the one of tools/skin-mesh.py (heads=, the folder with quiff.js), and it must be there first, because this file also says how the points of its
neck and of its hanging hair follow the body. If the head file is made again, make the body file again too (live.js says so if they do not fit). Everything else comes from the .blend, with the names, points and lines of
tools/skin-body-maps.py: the first half of that file is run here too, so a part or a line that is added there is in this file as well. What happens:
  1. every garment, the hands and the stump of the neck are taken as they are in the rest pose and cut along the edges between their parts, so every triangle belongs to one part, and stays the same piece of cloth in every pose
  2. what lies deep inside other things is left out (the trousers high up under the sweater, the hand in the sleeve). `hidden` units from what is seen it stays, for a bent body shows more
  3. points are taken away as long as the surface and the edges of the parts stay where they were: err = how far they may move, in units of the head (about 2 mm), fine = the same where two things meet, and on the hands
  4. every point that is left asks the whole mesh, at the place where it lies, which bones it follows and how much of each: the four strongest are kept
  5. everything is written as whole numbers. The format: first lines of src/skin/live.js
keep=: the person after step 2 is saved there, and read from there the next time (to try other numbers for step 3 to 5 quickly)."""
import ast, base64, heapq, json, math, os, re, sys, time
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ARGS = sys.argv[sys.argv.index("--") + 1:]; MORE = dict(a.split("=") for a in ARGS[3:]); HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.abspath(ARGS[2]); KEEP = MORE.get("keep"); HEADS = MORE.get("heads", os.path.join(HERE, "../src/skin/heads")); ERR, FINE, HIDDEN_ = (float(MORE.get(k, v)) for k, v in (("err", .5), ("fine", .2), ("hidden", 20))); T0 = time.time()
say = lambda *a: print("body", f"{time.time() - T0:5.0f} s ", *a, flush=True)
# the first half of skin-body-maps.py: the person, the formulas for the parts, and the points and lines with the triangle they lie on
MAPS = os.path.join(HERE, "skin-body-maps.py"); text = open(MAPS).read(); half = "# ------------------------------------------------ 5. one pose"; assert half in text; G = dict(__name__="maps", __file__=MAPS); was, sys.argv = sys.argv, ["blender", "--", ARGS[0], ARGS[1], os.path.dirname(OUT) or "."]; exec(compile(text[:text.index(half)], MAPS, "exec"), G); sys.argv = was
MESH, REST, NAMES, ARM, UNIT, HIGH = G["MESH"], G["REST"], G["NAMES"], G["ARM"], G["Y"].head_real(G["B"], G["CHAR"]["name"]) / 100, max(m.rest[:, 2].max() for m in G["MESH"].values())      # UNIT: metres of one unit of the head
S = G["borrow"](os.path.join(HERE, "skin-mesh.py"), ("tidy", "cut", "looks", "together", "never_seen", "planes", "lighter", "miss", "open_edges"), np=np, math=math, os=os, heapq=heapq, Vector=Vector, BVHTree=BVHTree, FINE=FINE); tidy, cut, never_seen, lighter, miss, open_edges = (S[n] for n in ("tidy", "cut", "never_seen", "lighter", "miss", "open_edges"))
say(G["CHAR"]["name"], "read,", len(MESH), "meshes")

# the head file: its places in units of the head, and where it lies in the body
who = G["CHAR"]["name"]; H = json.loads(re.search(r"SkinLive\.add\((.*)\);", open(os.path.join(HEADS, who + ".js")).read()).group(1)); read = lambda t: np.frombuffer(base64.b64decode(t), "<u2").reshape(-1, 3).astype(float)
Q = np.array(H["from"]) + H["step"] * read(H["places"]); corner = read(H["corners"]).astype(int); zero, one_ = (G["to_room"](G["Y"].head_place(G["F"].bald, np.array(v, float))) for v in ((0, 0, 0), (0, 0, 1))); scale = float(one_[2] - zero[2]); assert abs(scale - UNIT) < 1e-7; QM = zero + Q * (1, -1, 1) * scale
# the head file was made with the neck of the bust. Under LOW its neck is left out, and the neck of the figure is in this file, from a little higher, so that the two lie on each other there
# (a head whose neck is all under a scarf has none in its file, and then there is no skin of neck and chest here either: the part of the scarf round the neck is in this file and hides it)
# LOW is a little under the edge of the collar: a child has a short neck, and the neck of the bust widens to the shoulders before it reaches the collar at the back. The head of the baby is also cut from its body higher up
EDGE = float(G["to_room"](np.asarray(G["RING"][0][0]) + G["LIFT"])[:, 2].max() - zero[2]) / UNIT if G["RING"] else -99
LOW, BARE = round(max(-95, float((MESH["head"].rest[:, 2].min() - zero[2]) / UNIT) + 6, EDGE - 3)), "neck" in dict(H["parts"]); print("the neck of the head file ends at", LOW)
if BARE: t = sum(m for _, m in H["parts"][:[n for n, _ in H["parts"]].index("neck")]); C = Q[corner[t:t + dict(H["parts"])["neck"]], 2]; UPTO = zero[2] / UNIT + C[C.min(1) < LOW].max() + 1.5

# ------------------------------------------------ 1 and 2. the surfaces, cut into parts, without what is never seen ------------------------------------------------
OWN = [n for n in MESH if not re.match("head|hair|bunch|tie|eye|laces|undercap|scarf" + "|body" * (not BARE), n)] + ["head"] * BARE      # the rest is in the file of the head, and of the mesh "head" only the lower neck is taken. The laces are lines
def surface(name):
    """The mesh in units of the head: points, triangles, the part of each triangle."""
    m = MESH[name]; F = m.faces; V = m.rest / UNIT; T = np.concatenate([F[:, :3], F[F[:, 2] != F[:, 3]][:, (0, 2, 3)]]); of = np.concatenate([np.arange(len(F)), np.flatnonzero(F[:, 2] != F[:, 3])])
    if name == "body": return V, T, np.full(len(T), NAMES.index("neck"))
    if name == "head":                                        # number 3 of the skin is the neck. What lies farther forward than the front of the neck is the underside of the chin: it belongs to the head file, there it moves along with another face
        low = V[T, 2].min(1) < UPTO; T = T[low]; T = T[(G["parts_of"](name, G["to_body"](V[T].reshape(-1, 3) * UNIT), None, None, None) == 3 - 1000).reshape(-1, 3).any(1)]
        f, z = zero[1] / UNIT - V[T, 1], V[T, 2] - zero[2] / UNIT; T = T[f.max(1) < f[(z < LOW) & (z > LOW - 6)].max() + 4]; return V, T, np.full(len(T), NAMES.index("neck"))
    if name in G["GIVEN"]:                                    # the 3D side names the parts itself: whole faces, or of three points the part that most have
        where, v = G["GIVEN"][name]; q = v[of][:, None] if where == "FACE" else v[T]; return V, T, q[:, 0] if q.shape[1] == 1 else np.where(q[:, 1] == q[:, 2], q[:, 1], q[:, 0])
    return cut(V, T, lambda v: G["parts_of"](name, G["to_body"](v * UNIT), np.zeros(len(v), int), np.tile((1., 0, 0), (len(v), 1)), np.zeros((len(v), 3), int) + m.first))
if KEEP and os.path.exists(KEEP): Z = np.load(KEEP); V, T, L, O, seen = (Z[k] for k in "VTLOs"); NAMES[:] = [str(n) for n in Z["names"]]
else:
    Vs, Ts, Ls, Os, n = [], [], [], [], 0
    for i, name in enumerate(OWN): v, t, l = tidy(*surface(name)); Vs.append(v); Ts.append(t + n); Ls.append(l); Os.append(np.full(len(t), i)); n += len(v); say(name, len(t), "triangles", {NAMES[k]: int((l == k).sum()) for k in np.unique(l)})
    V, T, L, O = (np.concatenate(q) for q in (Vs, Ts, Ls, Os)); seen = never_seen(V, T, HIDDEN_, False); say("to be seen from somewhere:", int((seen == 2).sum()), "and a rim of", int((seen == 1).sum()), "of", len(T))
    if KEEP: np.savez(KEEP, V=V, T=T, L=L, O=O, s=seen, names=np.array(NAMES))

# ------------------------------------------------ 3. fewer points ------------------------------------------------
rims = open_edges(T, len(V)); T2, L2, O2 = T[seen > 0], L[seen > 0], O[seen > 0]; fine = np.zeros(len(V), bool)
for i, name in enumerate(OWN):                                # where two things meet, and the hands
    mine = np.unique(T2[O2 == i]); other = T2[O2 != i]; B = BVHTree.FromPolygons(V.tolist(), other.tolist(), all_triangles=True); fine[mine] = name.startswith("hand") or [B.find_nearest(Vector(p), 1.5)[0] is not None for p in V[mine].tolist()]
PAIR = L2 * 100 + O2                                          # a part of one mesh: two meshes never share a point, so nothing is joined that was apart
V1, T1, L1 = lighter(V, T2, PAIR, rims, ERR, fine); say("made light:", len(V1), "points,", len(T1), "triangles;", miss(V, T, V1, T1, np.unique(T[seen == 2])))

# ------------------------------------------------ 4. which bones a point follows ------------------------------------------------
BONES = [b for b in ARM.data.bones if not b.name.startswith("aim_")]; NUM = {b.name: i for i, b in enumerate(BONES)}; TURNS = G["RIG"].TURNS
def follows(m):
    """For every point of a mesh the share of each bone, and how much the turns (1) or the places (0) of the bones are blended (last column)."""
    W = np.zeros((len(m.rest), len(BONES) + 1), np.float32); g = [NUM.get(q.name, -1 if q.name == TURNS else None) for q in m.o.vertex_groups]; W[:, -1] = 0. if -1 in g else 1.
    for i, v in enumerate(m.o.data.vertices):
        for e in v.groups:
            k = g[e.group]
            if k is not None: W[i, k] = e.weight
    W[:, :-1] /= np.maximum(W[:, :-1].sum(1, keepdims=True), 1e-9); return W
SHARE = {n: follows(MESH[n]) for n in MESH if not n.startswith(("eye", "undercap"))}
def ask(P, names):
    """Places in metres -> the shares, from the nearest place on these meshes."""
    out = np.zeros((len(P), len(BONES) + 1)); best = np.full(len(P), 1e9)
    for n in names:
        m = MESH[n]; tree = m._tree()
        for i, p in enumerate(P.tolist()):
            q, _, f, d = tree.find_nearest(p, best[i])
            if q is not None and d < best[i]: tri, w = m.on((q, None, f, d)); best[i] = d; out[i] = w @ SHARE[n][tri - m.first]
    return out
def few(W):
    """The four strongest bones, their shares as whole numbers that make 255 together, and how much the turns are blended (0 to 255)."""
    k = np.argsort(-W[:, :-1], 1, kind="stable")[:, :4]; w = np.take_along_axis(W[:, :-1], k, 1); lost = 1 - w.sum(1); w = w / w.sum(1, keepdims=True) * 255; a = np.floor(w).astype(int); r = np.argsort(-(w - a), 1, kind="stable")
    for i in range(4): a[np.arange(len(a)), r[:, i]] += (a.sum(1) < 255)
    return np.where(a > 0, k, 0).astype(np.uint8), a.astype(np.uint8), np.rint(W[:, -1] * 255).astype(np.uint8), lost
own = np.zeros(len(V1), int); own[T1.ravel()] = np.repeat(L1 % 100, 3); L1 = L1 // 100; W1 = np.zeros((len(V1), len(BONES) + 1))
for i, name in enumerate(OWN): W1[own == i] = ask(V1[own == i] * UNIT, [name])
HEADS_ = {"head", *G["HEAD_POINTS"], *G["HEAD_LINES"]}; points, lines = {}, {}; P, W = [V1 * UNIT], [W1]; at = len(V1); start = {n: m.first for n, m in MESH.items()}
OF = np.concatenate([np.full(len(m.rest), i) for i, m in enumerate(MESH.values())]); LIST = list(MESH)
def tied(t):
    """A named place that lies on a mesh, or in the middle of a ring of points: where it is at rest, and what it follows."""
    k = np.asarray(t[1]); n = LIST[OF[k[0]]]; w = t[2] if t[0] == "mesh" else np.full(len(k), 1 / len(k)); return w @ REST[k] + (t[3] if t[0] == "mesh" else 0), w @ SHARE[n][k - start[n]]
for (name, one), ties in G["TIES"].items():
    if name in HEADS_ or ties[0][0] not in ("mesh", "ring"): continue
    q = [tied(t) for t in ties]; P.append(np.array([a for a, _ in q])); W.append(np.array([b for _, b in q])); (points if one else lines)[name] = at if one else [at, len(q)]; at += len(q)
P, W = np.concatenate(P), np.concatenate(W); say(len(points), "points and", len(lines), "lines on the body")

# the head file: its neck, and hair that lies on the clothes, go with the body
kind = np.array([""] * len(Q), dtype="U5"); t = 0
def sort(name): return "eye" if name.startswith(("eye", "undercap")) else "hair" if name.startswith(("hair", "tie.")) and not name.startswith("hairline") else "scarf" if name.startswith("scarf") else "" if re.match("top|collar|shirt|hood|string|wrap|end", name) else "skin"
for name, many in H["parts"]: kind[corner[t:t + many].ravel()] = sort(name); t += many
for name, i in H["points"].items(): kind[i] = sort(name)
for name, (i, m) in H["lines"].items(): kind[i:i + m] = sort(name)
HW = np.zeros((len(Q), len(BONES) + 1)); HW[:, NUM["Head"]] = HW[:, -1] = 1
for k, on in (("skin", ("head", "body")), ("hair", [n for n in MESH if n.startswith(("hair", "bunch"))]), ("scarf", ("scarf",))):
    on = [n for n in on if n in MESH]; i = np.flatnonzero(kind == k)
    if on and len(i) and not all((SHARE[n][:, NUM["Head"]] > .999).all() for n in on): HW[i] = ask(QM[i], on)
bends = np.flatnonzero(HW[:, NUM["Head"]] < .998); say(len(bends), "of", len(Q), "points of the head do not simply follow the head")

# ------------------------------------------------ 5. the file ------------------------------------------------
order = np.argsort(L1, kind="stable"); T1, L1 = T1[order], L1[order]; _, first = np.unique(T1.ravel(), return_index=True); go = T1.ravel()[np.sort(first)]; new = np.empty(len(V1), np.int64); new[go] = np.arange(len(go)); T1 = new[T1]; P[:len(go)], W[:len(go)] = P[go], W[go]      # the triangles part by part, the points in the order in which they are first needed
low = P.min(0); step = float((P.max(0) - low).max() / 65535); assert len(P) < 65536 and len(BONES) < 256; pack = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode(); r = lambda v, n=5: [round(float(a), n) for a in v]
k, a, turns, lost = few(W); hk, ha, ht, hlost = few(HW[bends]); say("share of the bones after the first four, at most:", round(float(max(lost.max(), hlost.max(initial=0))), 3), "and at", int((lost > .02).sum()), "points more than 0.02"); ids, many = np.unique(L1, return_counts=True); pose = json.loads(ARM["poses"])["sheet"]
D = {"format": 1, "who": who, "high": round(float(HIGH), 5), "far": 7, "unit": round(UNIT, 9), "names": NAMES[1:], "colours": G["PAINTED"], "bones": [[b.name, b.parent.name if b.parent else "", r(b.head_local), r(b.tail_local), int(b["kind"] == "helper")] for b in ARM.data.bones], "follow": [b.name for b in BONES],
     "pose": {"q": pose["turns"], "hips": pose["hips"]}, "head": {"points": len(Q), "low": LOW, "zero": r(zero, 6), "who": pack(bends.astype("<u2")), "bones": pack(hk), "shares": pack(ha), "turns": pack(ht)}, "from": r(low, 6), "step": round(step, 12), "parts": [[NAMES[i], int(m)] for i, m in zip(ids, many)], "mesh": len(go), "points": points, "lines": lines,
     "places": pack(np.rint((P - low) / step).astype("<u2")), "corners": pack(T1.astype("<u2")), "shares": {"bones": pack(k), "shares": pack(a), "turns": pack(turns)}}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w") as f: f.write("// The 3D body for src/skin/live.js. Made by tools/skin-body-mesh.py, do not edit\nSkinLive.add(" + json.dumps(D, separators=(",", ":")) + ");\n")
say("wrote", OUT, os.path.getsize(OUT) // 1024, "KB,", len(P), "points,", len(T1), "triangles", dict((n, m) for n, m in D["parts"]))
