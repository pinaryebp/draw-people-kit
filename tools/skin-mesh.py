"""Makes one small file of a 3D head for the browser: src/skin/live.js draws the maps for src/skin/skin.js from it, for any turn, without Blender.

    blender -b --factory-startup --python tools/skin-mesh.py -- <folder with heads.py, kit.py and the head scripts> <head_bun> <out.js> [err=0.6] [fine=0.2] [locks=thin] [keep=file.npz]

Runs inside Blender, one head for each run (about 3 minutes, most of it is the building of the head). The names of the parts, the points and the lines are those of
tools/skin-maps.py: that file is run here too, so a part or a point that is added there is in this file as well. What happens:
  1. the head is built as skin-maps.py builds it: about 800,000 four-sided pieces
  2. the skin is cut along the edges between face, nose, neck and ears, so every triangle belongs to one part
  3. what can not be seen from any side is left out (the skull under the hair, the neck in the collar)
  4. points are taken away, one by one, as long as the surface and the edges of the parts stay where they were: err = how far they may move, in units of the head
     (one unit is 3.2 pixels in a picture 1000 wide), fine = the same where two things meet, such as hair and neck
  5. everything is written as whole numbers of 16 bits. The format: first lines of src/skin/live.js
locks=thin: for hair that is made of thousands of small locks (head_toddler: 7,000). A lock can not get fewer points than its shape needs, so a larger err does not help; of the hair only
     what can be seen stays, without the hidden rest beside it. A file holds at most 65,535 points.
keep=: the half finished head is saved there, and read from there the next time (to try other numbers for step 3 to 5 quickly)."""
import base64, heapq, json, math, os, re, sys, tempfile, shutil, time
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

A = sys.argv[sys.argv.index("--") + 1:]; MORE = dict(a.split("=") for a in A[3:]); CODE, HEAD, OUT, KEEP, ERRS = A[0], A[1], A[2], MORE.get("keep"), [float(e) for e in MORE.get("err", ".6").split(",")]; OUTS = [OUT] if len(ERRS) == 1 else [OUT.replace(".js", f"-{e}.js") for e in ERRS]; T0 = time.time()
say = lambda *a: print("mesh", f"{time.time() - T0:5.0f} s ", *a, flush=True)


# ------------------------------------------------ 1 and 2. the whole head, cut into its parts ------------------------------------------------
def tidy(V, T, L):                                            # only the points that are used
    used, new = np.unique(T, return_inverse=True); return V[used], new.reshape(-1, 3), L
def cut(V, T, part):
    """Cuts triangles along the edge between two parts. part(points) = the number of the part of each point. Gives points, triangles and the part of each triangle."""
    own = part(V); E = np.sort(np.concatenate([T[:, (0, 1)], T[:, (1, 2)], T[:, (2, 0)]]), 1); key = E[:, 0].astype(np.int64) * len(V) + E[:, 1]; _, first, back = np.unique(key, return_index=True, return_inverse=True); E = E[first]; side = back.reshape(3, -1).T
    c = np.nonzero(own[E[:, 0]] != own[E[:, 1]])[0]; a, b = V[E[c, 0]], V[E[c, 1]]; lo, hi = np.zeros(len(c)), np.ones(len(c))
    for _ in range(18): m = (lo + hi) / 2; here = part(a + (b - a) * m[:, None]) == own[E[c, 0]]; lo, hi = np.where(here, m, lo), np.where(here, hi, m)
    at = np.full(len(E), -1); at[c] = len(V) + np.arange(len(c)); V = np.concatenate([V, a + (b - a) * np.clip((lo + hi) / 2, .02, .98)[:, None]]); P = at[side]; own3 = own[T]; many = (P >= 0).sum(1); out, lab = [T[many == 0]], [own3[many == 0, 0]]
    for k in range(3):                                        # two parts: point k is alone, a small triangle and a four-sided rest
        m = (many == 2) & (own3[:, (k + 1) % 3] == own3[:, (k + 2) % 3]); t, p = T[m], P[m]; i, j, l = t[:, k], t[:, (k + 1) % 3], t[:, (k + 2) % 3]; u, v = p[:, k], p[:, (k + 2) % 3]
        out += [np.stack(q, 1) for q in ((i, u, v), (u, j, l), (u, l, v))]; lab += [own3[m, k], own3[m, (k + 1) % 3], own3[m, (k + 1) % 3]]
    m = many == 3; t, p = T[m], P[m]; mid = len(V) + np.arange(len(t)); V = np.concatenate([V, V[p].mean(1)]) if len(t) else V      # three parts meet
    for k in range(3): out += [np.stack(q, 1) for q in ((t[:, k], p[:, k], mid), (t[:, k], mid, p[:, (k + 2) % 3]))]; lab += [own3[m, k]] * 2
    return V, np.concatenate(out), np.concatenate(lab)
def whole():
    """The head of skin-maps.py: points (in units, x f z), triangles, the part of each triangle, and what the file says beside the mesh."""
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "skin-maps.py"); tmp = tempfile.mkdtemp(); old = sys.argv; sys.argv = ["blender", "--", CODE, HEAD, tmp, "0", "100"]; G = {"__name__": "maps", "__file__": here}
    exec(compile(open(here).read(), here, "exec"), G); say("built")
    info = json.load(open(os.path.join(tmp, "000.json"))); shutil.rmtree(tmp); sys.argv = old; names, U, F = G["NAMES"], G["D"].U, G["F"]; Vs, Ts, Ls, n = [], [], [], 0
    for o, name, _ in G["MESHES"]:
        if o.hide_render: continue
        q = len(o.data.polygons); K = max(.02, min(1, 60000 / q)); m = o.modifiers.new("less", "DECIMATE"); m.ratio = K; me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.remove(m)      # Blender takes away the first nine tenths: quick, and still far finer than what is wanted in the end
        me.calc_loop_triangles(); V, T, p = np.empty(len(me.vertices) * 3), np.empty(len(me.loop_triangles) * 3, np.int64), np.empty(len(me.vertices)); me.vertices.foreach_get("co", V); me.loop_triangles.foreach_get("vertices", T); me.attributes["part"].data.foreach_get("value", p)
        V = (V.reshape(-1, 3) + np.array(o.location)) / U * (1, -1, 1); T = T.reshape(-1, 3); p = np.rint(p).astype(int); T = T[(V[T][..., 2] > -250).all(1)]; L = p[T[:, 0]]
        if name == "skin": V, T, L = cut(V, T, G["skin_part"])
        V, T, L = tidy(V, T, L); Vs.append(V); Ts.append(T + n); Ls.append(L); n += len(V); say(name, q, "pieces ->", len(T), "triangles", {names[i]: int((L == i).sum()) for i in np.unique(L)})
    flat = lambda q: {k: np.asarray(v, float).reshape(-1, 3).tolist() for k, v in q.items()}      # points and lines apart: "ear.L" is the name of one of each
    return np.concatenate(Vs), np.concatenate(Ts), np.concatenate(Ls), dict(names=names, points=flat(G["POINTS"]), lines=flat(G["LINES"]), frame={k: float(F[k]) for k in ("low", "high", "wide")}, far=float(G["FAR"]), who=info["who"], brow=info["brow"], lashes=info["lashes"], nape=G.get("NAPE", 0))


# ------------------------------------------------ 3. what is never seen ------------------------------------------------
def looks():                                                  # from where: all round, and from below and above
    return np.array([(math.sin(t) * math.cos(b), math.cos(t) * math.cos(b), math.sin(b)) for b in np.radians((0, 18, -18, 38, -38, 60)) for t in np.radians(np.arange(0, 360, 15 if abs(b) < .9 else 30) + (7.5 if b else 0))])
def together(job, n, hands=10):
    """job(numbers) for the numbers 0 to n, by ten copies of this program at once: hair of many thin locks takes half an hour with one."""
    parts = [range(k, n, hands * 4) for k in range(hands * 4)]; out = np.zeros(n, int); todo = list(enumerate(parts)); lines = []
    for h in range(hands):
        r, w = os.pipe(); me = os.fork()
        if not me:
            try:
                os.close(r)
                with os.fdopen(w, "wb") as f:
                    for k, I in todo[h::hands]: f.write(np.asarray(job(I), np.uint8).tobytes())
            finally: os._exit(0)
        os.close(w); lines.append((me, r, h))
    for me, r, h in lines:
        with os.fdopen(r, "rb") as f: q = np.frombuffer(f.read(), np.uint8)
        os.waitpid(me, 0); mine = todo[h::hands]
        if len(q) != sum(len(I) for _, I in mine): raise RuntimeError("one of the copies stopped before it was done")
        for _, I in mine: out[list(I)] = q[:len(I)]; q = q[len(I):]
    return out
def never_seen(V, T, margin=4, floor=True):
    """For each triangle: 2 = to be seen from somewhere, 1 = hidden, but less than `margin` units from what is seen, 0 = hidden and not needed."""
    z = V[:, 2].min() + (.5 if floor else -99); n = len(V); B = BVHTree.FromPolygons(V.tolist() + [(-999, -999, z), (999, -999, z), (999, 999, z), (-999, 999, z)], T.tolist() + [(n, n + 1, n + 2), (n, n + 2, n + 3)], all_triangles=True)      # and a floor where the bust is cut off: nobody looks in from below (a whole person, tools/skin-body-mesh.py: the floor is far under the shoes)
    W = looks(); P = V[T]; C = P.mean(1); N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12); D = N @ W.T; way = np.argsort(-np.abs(D), 1); ray = [Vector(w) for w in W]; seen = np.zeros(len(T), bool); cast = B.ray_cast
    def free(I): return [any(cast(Vector(C[i]) + ray[k] * .03, ray[k], 500)[0] is None for k in way[i]) for i in I]
    seen[:] = together(free, len(T)); keep = seen * 2; S = BVHTree.FromPolygons(V.tolist(), T[seen].tolist(), all_triangles=True); far = np.nonzero(~seen)[0]
    keep[far] = together(lambda I: [int(S.find_nearest(Vector(C[far[i]]), margin)[0] is not None) for i in I], len(far)); return keep


SCARF = re.compile("scarf|undercap|wrap|end\\.")              # every piece of a headscarf is a thing of its own
def under(V, T, L, names, keep, margin=22):
    """The lower part of a headscarf goes on inside the wrap: a head that nods or looks round may not pull it out."""
    own = np.array([n == "scarf" for n in names])[L]
    if own.any(): C = V[T].mean(1); S = BVHTree.FromPolygons(V.tolist(), T[(keep == 2) & own].tolist(), all_triangles=True); at = np.nonzero(own & (keep == 0) & (C[:, 2] < -70))[0]; keep[at] = [int(S.find_nearest(Vector(c), margin)[0] is not None) for c in C[at].tolist()]
    return keep


def small_locks(V, T, L, names, keep, thin=1.2, thicker=.8, reach=14, share=.55):
    """locks=thin. Hair in thousands of small locks, as in 3D, is not hair in a drawing yet: skin shows between the locks as specks, and a hair thinner than a line is only dirt.
    1. skin that has hair all round and above it (that many of the rays that go up from it meet a lock) becomes hair. 2. single hairs get thicker, so a tuft is one form with a few points. 3. hidden locks go, but the smooth cap under them stays whole: without it you look through the head between two locks."""
    is_hair = np.array([n.startswith("hair") for n in names])[L]; own = np.arange(len(V)); H = T[is_hair]
    while True:                                               # which pieces hang together: every point takes the lowest number of its neighbours
        low = own[H].min(1); new = own.copy(); [np.minimum.at(new, H[:, k], low) for k in range(3)]; new = new[new]
        if (new == own).all(): break
        own = new
    P = V[H]; N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); area = np.bincount(own[H[:, 0]], np.linalg.norm(N, axis=1) / 2, len(V)); n = np.zeros_like(V); [np.add.at(n, H[:, k], N) for k in range(3)]; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    used = np.unique(H); lo, hi = np.full((len(V), 3), 1e9), np.full((len(V), 3), -1e9); np.minimum.at(lo, own[used], V[used]); np.maximum.at(hi, own[used], V[used]); wide = area / 2 / np.maximum(np.linalg.norm(hi - lo, axis=1), 1e-9); one = used[wide[own[used]] < thin]
    B = BVHTree.FromPolygons(V.tolist(), H.tolist(), all_triangles=True); skin = np.nonzero(np.isin(L, [i for i, k in enumerate(names) if k in ("face", "neck")]) & (keep > 0))[0]; P = V[T[skin]]; C = P.mean(1); N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    a = np.cross(N, (.3, .5, .81)); a /= np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-9); b = np.cross(N, a); hit = np.zeros(len(skin))
    for tilt in (35, 62):
        for t in range(0, 360, 30):
            D = N * math.cos(math.radians(tilt)) + (a * math.cos(math.radians(t)) + b * math.sin(math.radians(t))) * math.sin(math.radians(tilt)); hit += [B.ray_cast(Vector(c), Vector(d), reach)[0] is not None for c, d in zip(C.tolist(), D.tolist())]
    V, L, keep = V.copy(), L.copy(), keep.copy(); many = np.bincount(own[H[:, 0]], minlength=len(V))[own[T[:, 0]]]; keep[is_hair & (keep == 1) & (many < 2000)] = 0; keep[is_hair & (many >= 2000)] = 2; under = skin[hit / 24 >= share]; L[under] = names.index("hair"); V[one] += n[one] * thicker; say("small locks:", len(np.unique(own[used])), "pieces,", len(np.unique(own[one])), "of them single hairs,", len(under), "pieces of skin are hair now"); return V, L, keep


# ------------------------------------------------ 4. fewer points ------------------------------------------------
def planes(n, d, w=1.):                                       # "how far from this plane, squared" as ten numbers
    a, b, c = n.T; return np.stack([a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d], 1) * (w if np.isscalar(w) else w[:, None])
def meeting(V, T, L, names, reach=1.5):
    """The points of one thing (skin, hair, an eye, clothes) that lie closer than `reach` to another thing. Where hair runs flat into the neck, a tiny step in or out moves its edge in the picture a lot."""
    kind = np.array([names[i].split(".")[0] if names[i].startswith("hair") else names[i] if names[i].startswith("eye") else "clothes" if names[i] in ("top", "collar", "string", "shirt") or names[i].startswith("hood") else names[i] if SCARF.match(names[i]) else "skin" for i in L]); out = np.zeros(len(V), bool)
    for k in np.unique(kind):
        B = BVHTree.FromPolygons(V.tolist(), T[kind != k].tolist(), all_triangles=True); own = np.unique(T[kind == k]); out[own] = [B.find_nearest(Vector(p), reach)[0] is not None for p in V[own].tolist()]
    return out
def lighter(V, T, L, hard, err, fine):
    """Takes away one point after the other, always the one that is missed least. Every point remembers the planes of all triangles it stands for, and at an edge between two parts also a plane that
    stands upright on that edge: so the parts keep their edges. Points in `fine` count (err / FINE) squared: they may move only FINE units. Stops when the next step would move something by more than err. hard: open edges that are to be seen (sorted pairs), the others may slip."""
    n = len(V); P = V[T]; N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); size = np.linalg.norm(N, axis=1, keepdims=True); ok = size[:, 0] > 1e-9; N = N / np.maximum(size, 1e-12); q = planes(N, -(N * P[:, 0]).sum(1), ok * 1.); Q = np.zeros((n, 10))
    for k in range(3): np.add.at(Q, T[:, k], q)
    E = np.concatenate([T[:, (0, 1)], T[:, (1, 2)], T[:, (2, 0)]]); f = np.tile(np.arange(len(T)), 3); s = np.sort(E, 1); key = s[:, 0].astype(np.int64) * n + s[:, 1]; o = np.argsort(key, kind="stable"); _, start, count = np.unique(key[o], return_index=True, return_counts=True); rim = np.zeros(n, bool)
    one = o[start[count == 1]]; two = count == 2; x, y = o[start[two]], o[start[two] + 1]; edge = L[f[x]] != L[f[y]]; is_hard = np.isin(key[one], hard)
    for e, w in ((one, np.where(is_hard, 1., .2)), (x[edge], 1.), (y[edge], 1.)):
        a, b = V[E[e, 0]], V[E[e, 1]]; m = np.cross(b - a, N[f[e]]); m /= np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-12); q = planes(m, -(m * a).sum(1), w if np.isscalar(w) else w)
        for k in (0, 1): np.add.at(Q, E[e, k], q); rim[E[e, k]] = True
    Q[fine] *= max(1, err / FINE) ** 2; V, Q, T, L, rim = V.tolist(), [tuple(q) for q in Q.tolist()], T.tolist(), L.tolist(), rim.tolist(); of = [set() for _ in V]; alive = [True] * n; stamp = [0] * n; left = len(T)
    for i, t in enumerate(T):
        for k in t: of[k].add(i)
    eps = 2e-3
    def best(a, b):                                           # the best place for one point in place of two, and what it costs
        p, q = Q[a], Q[b]; q0, q1, q2, q3, q4, q5, q6, q7, q8, q9 = [i + j for i, j in zip(p, q)]; (ax, ay, az), (bx, by, bz) = V[a], V[b]; mx, my, mz = (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2
        u, v, w = q0 + eps, q4 + eps, q7 + eps; r, s, t = eps * mx - q3, eps * my - q6, eps * mz - q8; c0, c1, c2 = v * w - q5 * q5, q2 * q5 - q1 * w, q1 * q5 - v * q2; det = u * c0 + q1 * c1 + q2 * c2
        x = (c0 * r + c1 * s + c2 * t) / det; y = (c1 * r + (u * w - q2 * q2) * s + (q1 * q2 - u * q5) * t) / det; z = (c2 * r + (q1 * q2 - u * q5) * s + (u * v - q1 * q1) * t) / det
        cost = q0 * x * x + q4 * y * y + q7 * z * z + 2 * (q1 * x * y + q2 * x * z + q5 * y * z + q3 * x + q6 * y + q8 * z) + q9; return (cost if cost > 0 else 0) + 1e-6 * ((ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2), x, y, z
    limit = err * err; heap = []
    for a, b in {(min(i, j), max(i, j)) for t in T for i, j in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))}:
        c = best(a, b)
        if c[0] < limit: heap.append((c[0], a, b, 0, 0, c[1], c[2], c[3]))
    heapq.heapify(heap)
    while heap:
        cost, a, b, i, j, x, y, z = heapq.heappop(heap)
        if not (alive[a] and alive[b]) or stamp[a] != i or stamp[b] != j: continue
        fa, fb = of[a], of[b]; both = fa & fb
        if not both: continue
        if rim[a] and rim[b] and len(both) == 2 and len({L[k] for k in both}) == 1: continue      # both on an edge, but not on the same one: this would pinch the part
        na, nb = {k for t in fa for k in T[t]}, {k for t in fb for k in T[t]}
        if len(na & nb) - 2 != len(both): continue
        bad = False
        for own, here in ((a, fa), (b, fb)):
            for t in here:
                if t in both: continue
                i, j, k = T[t]; i, j = (j, k) if i == own else (k, i) if j == own else (i, j); (px, py, pz), (qx, qy, qz), (ox, oy, oz) = V[i], V[j], V[own]
                ex, ey, ez = qx - px, qy - py, qz - pz; gx, gy, gz = ox - px, oy - py, oz - pz; hx, hy, hz = x - px, y - py, z - pz
                ux, uy, uz = ey * gz - ez * gy, ez * gx - ex * gz, ex * gy - ey * gx; vx, vy, vz = ey * hz - ez * hy, ez * hx - ex * hz, ex * hy - ey * hx; uu, vv, uv = ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, ux * vx + uy * vy + uz * vz
                if uu > 1e-10 and (uv <= 0 or uv * uv < .06 * uu * vv or vv < 1e-8): bad = True; break
            if bad: break
        if bad: continue
        V[a] = (x, y, z); Q[a] = tuple([p + q for p, q in zip(Q[a], Q[b])]); alive[b] = False; rim[a] = rim[a] or rim[b]; stamp[a] += 1
        for t in both:
            for k in T[t]: of[k].discard(t)
            T[t] = None; left -= 1
        for t in fb:
            T[t] = [a if k == b else k for k in T[t]]; fa.add(t)
        of[b] = set()
        for k in {k for t in fa for k in T[t]}:
            if k == a: continue
            c = best(a, k)
            if c[0] < limit: p, q = (a, k) if a < k else (k, a); heapq.heappush(heap, (c[0], p, q, stamp[p], stamp[q], c[1], c[2], c[3]))
    keep = [i for i, t in enumerate(T) if t]; return tidy(np.array(V), np.array([T[i] for i in keep]), np.array([L[i] for i in keep]))


# ------------------------------------------------ 5. the file ------------------------------------------------
def write(V, T, L, I, OUT):
    order = np.argsort(L, kind="stable"); T, L = T[order], L[order]; _, first = np.unique(T.ravel(), return_index=True); go = T.ravel()[np.sort(first)]; new = np.empty(len(V), np.int64); new[go] = np.arange(len(go)); V, T = V[go], new[T]      # the triangles part by part, the points in the order in which they are first needed
    points, lines, places, at = {}, {}, [V], len(V)
    for k, v in I["points"].items(): points[k] = at; at += 1; places.append(np.array(v))
    for k, v in I["lines"].items(): lines[k] = [at, len(v)]; at += len(v); places.append(np.array(v))
    X = np.concatenate(places); lo = X.min(0); step = float((X.max(0) - lo).max() / 65535); W = np.rint((X - lo) / step).astype("<u2"); assert len(V) < 65536, f"{len(V)} points, a file holds 65,535: take a larger err=, or locks=thin for hair in small locks"; pack = lambda a: base64.b64encode(a.tobytes()).decode()
    ids, many = np.unique(L, return_counts=True); d = dict(format=1, who=I["who"], frame=I["frame"], far=I["far"], brow=I["brow"], lashes=I["lashes"], nape=I["nape"], from_=[round(float(v), 4) for v in lo], step=round(step, 9), parts=[[I["names"][i], int(m)] for i, m in zip(ids, many)], mesh=len(V), points=points, lines=lines, places=pack(W), corners=pack(T.astype("<u2"))); d["from"] = d.pop("from_")
    d = {k: d[k] for k in ("format", "who", "frame", "far", "brow", "lashes", "nape", "from", "step", "parts", "mesh", "points", "lines", "places", "corners")}; os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
    with open(OUT, "w") as f: f.write("// The 3D head for src/skin/live.js. Made by tools/skin-mesh.py, do not edit\nSkinLive.add(" + json.dumps(d, separators=(",", ":")) + ");\n")
    say("wrote", OUT, os.path.getsize(OUT) // 1024, "KB,", len(V), "points,", len(T), "triangles", dict((k, m) for k, m in d["parts"]))
def miss(V, T, V1, T1, seen):                                 # how far the light mesh lies from the whole one, at every point that was seen
    B = BVHTree.FromPolygons(V1.tolist(), T1.tolist(), all_triangles=True); d = np.array([B.find_nearest(Vector(p))[3] for p in V[seen].tolist()]); return "distance to the whole head: mean %.3f, 99 of 100 under %.3f, largest %.3f units" % (d.mean(), np.percentile(d, 99), d.max())


if KEEP and os.path.exists(KEEP): Z = np.load(KEEP); V, T, L, keep, I = Z["V"], Z["T"], Z["L"], Z["keep"], json.loads(str(Z["I"]))
else:
    V, T, L, I = whole(); say(len(T), "triangles in all"); keep = under(V, T, L, I["names"], never_seen(V, T)); say("to be seen from somewhere:", int((keep == 2).sum()), "and a rim of", int((keep == 1).sum()))
    if KEEP: np.savez(KEEP, V=V, T=T, L=L, keep=keep, I=json.dumps(I))
def open_edges(T, n): E = np.sort(np.concatenate([T[:, (0, 1)], T[:, (1, 2)], T[:, (2, 0)]]), 1); k, c = np.unique(E[:, 0].astype(np.int64) * n + E[:, 1], return_counts=True); return k[c == 1]
if MORE.get("locks") == "thin": V, L, keep = small_locks(V, T, L, I["names"], keep)
was = open_edges(T, len(V)); T2, L2 = T[keep > 0], L[keep > 0]; FINE = float(MORE.get("fine", ".2")); fine = meeting(V, T2, L2, I["names"]); say("points where two things meet:", int(fine.sum()), "of", len(np.unique(T2)))
for e, out in zip(ERRS, OUTS): V1, T1, L1 = lighter(V, T2, L2, was, e, fine); say("made light, err", e); say(miss(V, T, V1, T1, np.unique(T[keep == 2]))); write(V1, T1, L1, I, out)
