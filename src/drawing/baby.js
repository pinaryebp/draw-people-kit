// A baby (newborn to about 9 months) and a toddler (about 1 to 2 years) for the flat people of flat.js: soft, round and always dressed.
// Everything is vector drawing, there are no pictures inside. Load face.js (for its colours) first, then this file. All settings in plain words: docs/baby.md, a page to copy: examples/babies.html
// STILL POSES ONLY: they do not move by themselves yet. A grown-up can hold one: the pose "carried", and film 24 in friends-3d/arm-moves.js.
//   Baby.draw({ age: 0..18 months, wear: "suit" | "set" | "dungarees", feet: "bare" | "sock" | "shoe", skin, style, hair, top, trousers }, pose, { x, y, size, turn, tip, id }).svg
//     pose = sit, crawl, lie, tummy, hold (standing with help), stand, steps, carried (Baby.POSES). See sheets/baby-body.html
// The idea of a baby with its own proportions and moods came from a newborn that another helper made for this kit on 23 December 2026; the drawing here is new.
//   Baby.head(look, face, { x, y, unit, line, turned, id }).svg     turned = Baby.M.y(35), or Baby.M.mul(Baby.M.y(turn), Baby.M.x(nod)). See sheets/baby-heads.html
const Baby = (() => {
  const R = Math.PI / 180, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const n = v => { const r = Math.round(v * 100) / 100; return Object.is(r, -0) ? 0 : r; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => "#" + c.map(v => Math.round(lim(v, 0, 255)).toString(16).padStart(2, "0")).join(""), blend = (a, b, t) => hex(rgb(a).map((v, i) => mix(v, rgb(b)[i], t)));
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map(v => v * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + (a.length > 2 ? a[2] * b[2] : 0), len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(v => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mid = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  // a turned box: three columns, where its own x (to its left hand), y (up) and z (out of its front) look
  const M = { one: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], of: (m, p) => [0, 1, 2].map(i => m[0][i] * p[0] + m[1][i] * p[1] + m[2][i] * p[2]), back: (m, p) => m.map(c => dot(c, p)), mul: (a, b) => b.map(c => M.of(a, c)),
    x: d => { const c = Math.cos(d * R), s = Math.sin(d * R); return [[1, 0, 0], [0, c, s], [0, -s, c]]; }, y: d => { const c = Math.cos(d * R), s = Math.sin(d * R); return [[c, 0, -s], [0, 1, 0], [s, 0, c]]; }, z: d => { const c = Math.cos(d * R), s = Math.sin(d * R); return [[c, s, 0], [-s, c, 0], [0, 0, 1]]; } };

  // ---- lines and shapes. Points are [x, y] in the picture (y down)
  const soft = (P, closed = true) => { // a soft line through the middles of the points
    const N = P.length, half = (a, b) => n((a[0] + b[0]) / 2) + " " + n((a[1] + b[1]) / 2);
    if (N < 3) return P.length ? "M" + P.map(p => n(p[0]) + " " + n(p[1])).join("L") : "";
    if (closed) { let d = "M" + half(P[N - 1], P[0]); for (let i = 0; i < N; i++) d += "Q" + n(P[i][0]) + " " + n(P[i][1]) + " " + half(P[i], P[(i + 1) % N]); return d + "Z"; }
    let d = "M" + n(P[0][0]) + " " + n(P[0][1]) + "L" + half(P[0], P[1]);
    for (let i = 1; i < N - 1; i++) d += "Q" + n(P[i][0]) + " " + n(P[i][1]) + " " + half(P[i], P[i + 1]);
    return d + "L" + n(P[N - 1][0]) + " " + n(P[N - 1][1]);
  };
  const poly = P => "M" + P.map(p => n(p[0]) + " " + n(p[1])).join("L") + "Z";
  const through = (K, N = 8, closed = false) => { // more points on a round line right through the points of K
    const out = [], L = K.length, at = i => closed ? K[(i + L) % L] : K[lim(i, 0, L - 1)];
    for (let i = 0; i < (closed ? L : L - 1); i++) for (let j = 0; j < N; j++) { const t = j / N, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); }
    if (!closed) out.push(K[L - 1]); return out;
  };
  const fill = (d, c, q = 1) => q < .01 || !d ? "" : `<path d="${d}" fill="${c}"${q < 1 ? ` opacity="${n(q)}"` : ""}/>`;
  const line = (d, c, w, q = 1) => q < .01 || w < .01 || !d ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${q < 1 ? ` opacity="${n(q)}"` : ""}/>`;
  // a pen stroke that starts and ends thin. w = its full width, a = where it is thickest (0..1)
  const brush = (P, w, a = .5) => {
    const l = [], r = [], N = P.length - 1;
    P.forEach((p, i) => { const u = P[Math.max(0, i - 1)], v = P[Math.min(N, i + 1)], x = v[0] - u[0], y = v[1] - u[1], h = Math.hypot(x, y) || 1, t = i / N, k = t < a ? t / a : (1 - t) / (1 - a), e = w * .5 * (.16 + .84 * Math.sin(lim(k) * Math.PI / 2)); l.push([p[0] - y / h * e, p[1] + x / h * e]); r.push([p[0] + y / h * e, p[1] - x / h * e]); });
    return soft([...l, ...r.reverse()]);
  };

  // an even line with thin ends: end = how much of its length gets thin (0..0.5)
  const pen = (P, w, end = .12) => { const l = [], r = [], N = P.length - 1; P.forEach((p, i) => { const u = P[Math.max(0, i - 1)], v = P[Math.min(N, i + 1)], x = v[0] - u[0], y = v[1] - u[1], h = Math.hypot(x, y) || 1, e = w * .5 * (.12 + .88 * ss(0, end, Math.min(i, N - i) / N)); l.push([p[0] - y / h * e, p[1] + x / h * e]); r.push([p[0] + y / h * e, p[1] - x / h * e]); }); return soft([...l, ...r.reverse()]); };

  // ---- the head: one closed round form, every number is a share of the head's height, (0, 0) = its middle, y up. Three lines were drawn by hand: from the front, the profile and the back of the head
  // (sizes: a baby's head is .80 wide and .96 deep, eyes at .59 from the top, mouth at .82). In between, the form goes from one to the other, so a head can turn, nod and lie down without a jump
  const radius = K => { // a line [out, y] as "how far out in this direction", from straight up (90) to straight down (-90)
    const A = K.map(([o, y]) => [Math.atan2(y, o), Math.hypot(o, y)]).reverse(), h = [], s = [], m = [];
    for (let i = 0; i < A.length - 1; i++) { h[i] = A[i + 1][0] - A[i][0]; s[i] = (A[i + 1][1] - A[i][1]) / h[i]; }
    for (let i = 0; i < A.length; i++) m[i] = i === 0 || i === A.length - 1 ? 0 : (s[i - 1] * h[i] + s[i] * h[i - 1]) / (h[i - 1] + h[i]);
    const N = 180, T = Array.from({ length: N + 2 }, (_, q) => { const b = -Math.PI / 2 + Math.PI * Math.min(q, N) / N; let i = 0; while (i < A.length - 2 && b > A[i + 1][0]) i++; const t = lim((b - A[i][0]) / h[i]), t2 = t * t, t3 = t2 * t; return A[i][1] * (2 * t3 - 3 * t2 + 1) + A[i + 1][1] * (3 * t2 - 2 * t3) + h[i] * (m[i] * (t3 - 2 * t2 + t) + m[i + 1] * (t3 - t2)); });
    return b => { const q = (b / Math.PI + .5) * N, i = Math.floor(q); return mix(T[i], T[i + 1], q - i); };
  };
  const FORM = {
    baby: { front: [[0, .5], [.14, .478], [.265, .405], [.352, .285], [.392, .14], [.397, .02], [.401, -.09], [.404, -.18], [.384, -.275], [.330, -.358], [.238, -.420], [.12, -.447], [0, -.445]],
      profile: [[0, .5], [.16, .482], [.31, .405], [.425, .275], [.474, .14], [.470, .03], [.446, -.06], [.424, -.15], [.412, -.23], [.408, -.30], [.396, -.365], [.360, -.428], [.29, -.472], [.19, -.489], [.10, -.475], [0, -.445]],
      back: [[0, .5], [.16, .480], [.31, .405], [.43, .275], [.496, .11], [.482, -.05], [.415, -.18], [.315, -.28], [.18, -.37], [0, -.445]] },
  };
  for (const F of Object.values(FORM)) for (const k in F) F[k] = radius(F[k]);
  const NOSE = [0, -.165];
  // the form of one head: how far out it goes in the direction d. f = the face of this moment (an open mouth takes the chin down, a smile pushes the cheeks up)
  const headForm = (look, f) => {
    const F = FORM.baby, jaw = f.jaw * .055, up = f.cheek * .035, fat = .036 * look.cheeks + .012 * f.cheek, noseOut = .057 * look.nose;
    return d => {
      const [x, y, z] = d, b = Math.asin(lim(y, -1, 1)), h = x * x + z * z || 1e-9, c2 = z * z / h, A = z >= 0 ? F.profile(b) : F.back(b), S = F.front(b);
      let r = 1 / Math.sqrt(c2 / (A * A) + (1 - c2) / (S * S));
      if (z > 0) {
        const g = (X, Y, sx, sy) => Math.exp(-((X / sx) ** 2) - ((Y / sy) ** 2)), front = ss(0, .35, z);
        // a small button, rounder than a bell curve and turned up a little, under a hollow bridge; and full cheeks beside the mouth
        const ny = y + .335; r += front * noseOut * Math.exp(-Math.pow(Math.hypot(x / .134, ny / .118), 2.5));
        // only in the middle of the face, or the far cheek would get waves at three quarters: the bridge, the upper lip a little in front, the lower lip, the hollow under it and the small chin
        r += front * (-.024 * g(x, y + .14, .17, .11) + .021 * g(x, y + .555, .17, .062) + .012 * g(x, y + .672, .15, .036) - .012 * g(x, y + .735, .17, .045) + .008 * g(x, y + .81, .17, .06));
        r += front * .014 * look.cheeks * (g(x - .36, y + .60 - up, .20, .20) + g(x + .36, y + .60 - up, .20, .20));
        r += front * fat * (g(x - .50, y + .46 - up, .30, .26) + g(x + .50, y + .46 - up, .30, .26));
      }
      if (jaw && y < 0) r += jaw * ss(-.35, -.95, y) * (z > 0 ? 1 : 1 - ss(0, .5, -z));
      return r;
    };
  };
  // the head as it is seen: turned = its box. Gives its outline and a way to lay every spot of the face on it
  function seen(form, turned) {
    const N = 132, edge = [], own = (a, t) => { const c = Math.cos(t), v = [Math.cos(a) * c, Math.sin(a) * c, Math.sin(t)]; return M.back(turned, v); };
    for (let i = 0; i < N; i++) {
      const a = i / N * 2 * Math.PI, far = t => form(own(a, t)) * Math.cos(t), K = 26, lo = -65 * R, st = 130 * R / K; let best = 0, at = 0;
      for (let j = 0; j <= K; j++) { const v = far(lo + j * st); if (v > best) { best = v; at = j; } }
      let t = lo + at * st; const p = far(t - st), q = far(t + st), k = (p - q) / (2 * (p - 2 * best + q) || 1); if (Math.abs(k) < 1) { const v = far(t + k * st); if (v > best) { best = v; t += k * st; } }
      edge.push([best, t]);
    }
    const rim = a => { const q = ((a / (2 * Math.PI)) % 1 + 1) % 1 * N, i = Math.floor(q); return [0, 1].map(k => mix(edge[i % N][k], edge[(i + 1) % N][k], q - i)); };
    const place = (p, lift = 0) => { // a spot of the head -> [x, y (up), how much it looks at us 0..1, hidden?]. What lies behind the edge stays on the edge
      const v = M.of(turned, p), h = Math.hypot(v[0], v[1]), a = Math.atan2(v[1], v[0]), [r, t0] = rim(a), t = Math.atan2(v[2], h);
      return t < t0 && !lift ? [Math.cos(a) * r, Math.sin(a) * r, 0, true] : [v[0], v[1], lim((t - t0) / (Math.PI / 2 - t0)), false];
    };
    // the spot of the face that is at (x, y) when we look at it from the front
    const face = (x, y) => { let z = .4; for (let i = 0; i < 5; i++) { const l = Math.hypot(x, y, z), r = form([x / l, y / l, z / l]); z = Math.sqrt(Math.max(.0025, r * r - x * x - y * y)); } return [x, y, z]; };
    const at = (x, y) => place(face(x, y));
    // the part of the head we see where test(direction, its own spot) > 0, as closed lines
    const grid = [], RINGS = 16;
    for (let i = 0; i < N; i += 2) { const a = i / N * 2 * Math.PI, [r, t0] = edge[i], row = []; for (let j = 1; j <= RINGS; j++) { const t = Math.PI / 2 - (Math.PI / 2 - t0) * j / RINGS, d = own(a, t), q = j === RINGS ? r : form(d) * Math.cos(t); row.push({ d, p: [Math.cos(a) * q, Math.sin(a) * q] }); } grid.push(row); }
    const top = { d: M.back(turned, [0, 0, 1]), p: [0, 0] };
    const region = (test, grow = 1.12) => {
      const val = grid.map(row => { const v = row.map(q => test(q.d)); return [...v, -1]; }), pts = grid.map(row => [...row.map(q => q.p), mul(row[RINGS - 1].p, grow)]), v0 = test(top.d), C = grid.length, segs = new Map(), key = (a, b) => a < b ? a + "_" + b : b + "_" + a, spots = {};
      const cutAt = (ka, va, pa, kb, vb, pb) => { const k = key(ka, kb); spots[k] ??= mid(pa, pb, va / (va - vb)); return k; };
      const tri = (A, B, D) => { const T = [A, B, D], on = T.map(q => q[1] > 0), c = on.filter(Boolean).length; if (!c || c === 3) return; const i = on.findIndex(v => v === (c === 1)), P = T[i], Q = T[(i + 1) % 3], S = T[(i + 2) % 3], u = cutAt(...P, ...Q), v = cutAt(...P, ...S); c === 1 ? segs.set(u, v) : segs.set(v, u); };
      const V = (i, j) => { i %= C; return j < 0 ? ["o", v0, top.p] : [i + "." + j, val[i][j], pts[i][j]]; };
      for (let i = 0; i < C; i++) { tri(V(i, -1), V(i, 0), V(i + 1, 0)); for (let j = 0; j < RINGS; j++) { tri(V(i, j), V(i, j + 1), V(i + 1, j + 1)); tri(V(i, j), V(i + 1, j + 1), V(i + 1, j)); } }
      const loops = []; while (segs.size) { const k0 = segs.keys().next().value; let k = k0; const L = []; while (segs.has(k)) { L.push(spots[k]); const q = segs.get(k); segs.delete(k); k = q; } if (L.length > 4) loops.push(L); }
      return loops;
    };
    return { N, edge, rim, place, face, at, region, outline: edge.map(([r], i) => [Math.cos(i / N * 2 * Math.PI) * r, Math.sin(i / N * 2 * Math.PI) * r]), turned };
  }
  // ---- one head as a drawing
  //   look  { skin, hair (colour), style "none" | "fuzz" | "tuft" | "short" | "curls" | "bunches", iris, cap null | { colour, kind "hat" | "ears" }, band, cheeks, nose }
  //   face  { eyes 0..1 (or [its left, its right]), gaze [x, y], smile -1..1, open 0..1 (the mouth), round 0..1, cry 0..1, squint 0..1, brow -1..1 (up), inner -1..1 (the inner ends up), cheek 0..1, red 0..1, suck 0..1 (narrower lips), tear 0..1 }
  //   o     { x, y = the middle of the head in the picture, unit = its height in pixels, line = the pen in pixels, turned = its box, id }
  const FACE = { eyes: 1, gaze: [0, 0], smile: 0, open: 0, round: 0, cry: 0, squint: 0, brow: 0, inner: 0, cheek: 0, red: 0, suck: 0, tear: 0 };
  function head(look, face, o) {
    const f = { ...FACE, ...face }, U = o.unit, W = o.line / U, turned = o.turned || M.one, id = o.id || "b"; let count = 0, defs = "";
    f.jaw = lim(f.open * (1 + .1 * f.cry), 0, 1.1); f.cheek = Math.max(f.cheek, .9 * Math.max(0, f.smile), .7 * f.cry);
    const L = { cheeks: 1, nose: 1, toddler: 0, style: "fuzz", hair: "#5a4132", iris: "#3a2618", ...look }, tone = Face.tones(L.skin), deep = tone.deep;
    const skin = f.red ? blend(L.skin, blend("#ee6f5c", "#a83c30", deep), .17 * f.red) : L.skin, red = t => blend(skin, tone.shade, t), INK = blend(blend(L.skin, tone.edge, .62), "#3a1a1c", .42), dark = blend("#3a2420", "#1a0f10", deep), hairC = L.hair;
    const form = headForm(L, f), s = seen(form, turned), P = p => [o.x + p[0] * U, o.y - p[1] * U], at = (x, y) => s.at(x, y), pt = (x, y) => P(at(x, y));
    const sh = P2 => soft(P2.map(P)), ln = P2 => soft(P2.map(P), false), w = v => v * U;
    const glow = (x, y, rx, ry, c, q) => { // a soft round spot that lies on the face
      const a = at(x, y), v = ss(0, .22, a[2]); if (a[3] || q * v < .01) return ""; const e = .03, b = at(x + (x > 0 ? -e : e), y), u = at(x, y + e), g = x > 0 ? -1 : 1, k = id + "g" + count++;
      defs += `<radialGradient id="${k}"><stop offset="0" stop-color="${c}" stop-opacity="${n(q)}"/><stop offset=".45" stop-color="${c}" stop-opacity="${n(q * .62)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
      const m = [(b[0] - a[0]) / e * g * rx * U, -(b[1] - a[1]) / e * g * rx * U, (u[0] - a[0]) / e * ry * U, -(u[1] - a[1]) / e * ry * U, ...P(a)].map(n); return `<circle r="1" transform="matrix(${m.join(" ")})" fill="url(#${k})"${v < 1 ? ` opacity="${n(v)}"` : ""}/>`;
    };
    const cut = (d, inner) => { const k = id + "c" + count++; defs += `<clipPath id="${k}"><path d="${d}"/></clipPath>`; return `<g clip-path="url(#${k})">${inner}</g>`; };
    const edgeD = sh(s.outline);
    // one soft shadow on the side away from the light (the light comes from the left above), as on the other people: three wide lines, one over the other
    const shade = (d, c, wide, q = 1) => cut(d, `<g transform="translate(${n(-wide * .30)} ${n(-wide * .26)})">` + [[1, .055], [.8, .06], [.62, .07], [.45, .08], [.3, .08]].map(([k, v]) => line(d, c, wide * 2 * k * .8, v * q)).join("") + "</g>");
    // ---- ears: a flat round shell beside the head, its front edge grows out of the cheek
    const side = e => M.of(turned, [e, 0, 0])[2], EAR = [[-.012, .040], [.008, .088], [.052, .112], [.100, .092], [.122, .040], [.108, -.020], [.074, -.066], [.040, -.098], [.006, -.092], [-.008, -.050]];
    const ear = e => {
      const y0 = -.150, z0 = -.055, l = Math.hypot(.4, y0, z0), x0 = form([.4 / l, y0 / l, z0 / l]) * .4 / l - .016, bk = M.of(turned, [0, 0, 1])[2], t = (30 + 45 * ss(-.48, -.66, bk) * (1 - .8 * ss(-.80, -1, bk))) * R, U3 = [e * Math.sin(t), 0, -Math.cos(t)], V3 = unit([e * .10, 1, -.16]);
      const spot = (u, v) => { const p = M.of(turned, add(add([e * x0, y0, z0], U3, u), V3, v)); return P([p[0], p[1]]); }, shape = EAR.map(p => spot(...p)), d = soft(shape), facing = M.of(turned, cross(U3, V3))[2] * e, inner = ss(.04, .30, facing), back = ss(.04, .30, -facing);
      const open = through(EAR, 4, true).slice(3, 34).map(p => spot(...p)), C = [[.018, .062], [.050, .086], [.086, .066], [.096, .026], [.082, -.018], [.058, -.046]].map(p => spot(...p)), Y = [[.040, .034], [.058, .010], [.046, -.022], [.022, -.034]].map(p => spot(...p));
      const art = fill(d, skin) + cut(d, fill(d, tone.cheek, .16) + fill(soft([[.030, .050], [.070, .050], [.078, .010], [.052, -.040], [.018, -.040], [.016, .010]].map(p => spot(...p))), red(.42), .55 * inner) + fill(d, red(.35), .35 * back)) + line(soft(C, false), INK, w(W * .5), .5 * inner) + line(soft(Y, false), INK, w(W * .5), .45 * inner);
      return { behind: line(d, INK, w(2 * W)) + art, front: art + fill(pen(open, w(W * 1.05), .16), INK) };
    };
    const ears = [-1, 1].map(e => ({ e, on: ss(.10, .30, side(e)), ...ear(e) }));
    // ---- the hair: a thin cap over the skull. grows(d) > 0 where there is hair
    const long = L.toddler, line0 = d => { const c = d[2] / (Math.hypot(d[0], d[2]) || 1), f = ss(.12, .80, c); return mix(-.06, mix(.72, .60, long), f) - .40 * ss(.0, -.6, c); };
    const grows = d => d[1] - line0(d) + .02 * Math.sin(9 * d[0] + 3 * d[2]);
    let behind = "", onTop = "", hairShell = null;
    // black hair needs more light in its light lines than fair hair, or nothing in it can be read. RIM = the thin lighter edge of a bun, a curl or a lock that lies on hair of its own colour
    const night = 1 - ss(.12, .50, (v => (v[0] * .3 + v[1] * .59 + v[2] * .11) / 255)(rgb(hairC))), HD = blend(hairC, "#1f1015", .42), HL = blend(hairC, "#fff0d6", .20 + .10 * night), RIM = blend(hairC, "#ffe6c8", .34 + .06 * night), HINK = blend(hairC, "#241016", .62);
    const shell = (thick, test, soften = .22) => { const F = d => { const h = test(d); return form(d) + (h > 0 ? thick * ss(0, soften, h) : 0); }; return seen(F, turned); };
    const strand = (K, t = 0) => { const q = K.map(p => s.place(mul(p, form(p) + t))); return q; };
    const hairLine = (S, K, wide, c, q = 1, a = .5) => { const pts = through(K, 5).map(v => { const d = unit(v), p = S.form(d); return S.place(mul(d, p)); }), see = pts.filter(p => !p[3]); return see.length < 4 ? "" : fill(brush(see.map(P), w(wide), a), c, q); };
    if (!L.cap && L.style !== "none") {
      const kind = L.style;
      if (kind === "fuzz" || kind === "tuft") {
        // many thin layers, each a little further back: thin baby hair without an edge
        const q = kind === "fuzz" ? .050 : .058, thin = blend(hairC, skin, .22 + .14 * night * (1 - deep)); onTop += cut(edgeD, Array.from({ length: 24 }, (_, i) => fill(s.region(d => grows(d) + .09 - .029 * i).map(sh).join(""), thin, q * .60)).join(""));
        s.form = form; const top = [0, .97, -.25];
        for (let i = 0; i < 9; i++) { const a = (i - 4) * .36, d = [Math.sin(a), .0, Math.cos(a)]; onTop += hairLine(s, [unit(add(top, d, .06)), unit(add(add(top, d, .30), [.06, 0, 0])), unit(add(add(top, d, .62), [.16, 0, 0]))], W * .9, HD, .22, .3); }
      } else {
        const T = kind === "curls" ? .035 : .030, S = shell(T, grows, kind === "short" ? .12 : .22), calm1 = L2 => kind === "curls" ? L2 : L2.map((p, i) => mid(p, mid(L2[(i + L2.length - 1) % L2.length], L2[(i + 1) % L2.length], .5), .5)); S.form = d => form(d) + T; hairShell = S;
        const loops = S.region(grows, 1).map(calm1).map(calm1).map(sh).join("");
        if (kind !== "curls") onTop += line(loops, HINK, w(2 * W)) + fill(loops, hairC) + cut(loops, line(loops, HD, w(.075), .22) + line(loops, HD, w(.04), .25));
        if (kind === "short") {
          // locks from the crown over the forehead, all brushed the same way
          const top = [-.10, .97, -.22]; for (const [x, z, k] of [[-.75, .35, .5], [-.35, .65, .5], [.10, .72, .45], [.5, .55, .5], [.8, .1, .5], [-.8, -.4, .45], [.6, -.7, .45], [-.2, -.95, .4]]) onTop += hairLine(S, [unit(add(top, [x, 0, z], .16)), unit(add(add(top, [x, 0, z], .5), [.08, 0, 0])), unit(add(add(top, [x, 0, z], 1.0), [.22, -.18, 0]))], .016, k > .46 ? HD : HL, .45, .35);
          const edge = [[-.60, .50, .60], [-.42, .47, .80], [-.20, .46, .90], [.04, .46, .92], [.28, .47, .84], [.50, .50, .68]];
          for (const [x, y0, z] of edge) { const y = y0 + .15 * (1 - long), a = unit([x - .10, y + .34, z - .18]), b = unit([x - .02, y + .13, z]), c = unit([x + .13, y - .02, z + .02]), pts = through([a, b, c], 5).map((v, i) => { const d = unit(v); return S.place(mul(d, form(d) + T * .8 * (1 - i / 10))); }); if (pts.filter(p => p[3]).length < 3) { const l = pts.map(P), wd = w(.13); const br = []; const b2 = []; l.forEach((p, i) => { const u = l[Math.max(0, i - 1)], v = l[Math.min(l.length - 1, i + 1)], X = v[0] - u[0], Y = v[1] - u[1], h = Math.hypot(X, Y) || 1, t = i / (l.length - 1), e = wd * .5 * Math.pow(1 - t, .55) * ss(-.12, .4, t); br.push([p[0] - Y / h * e, p[1] + X / h * e]); b2.push([p[0] + Y / h * e, p[1] - X / h * e]); }); const d = soft([...br, ...b2.reverse()], false); onTop += cut(sh(S.outline), fill(d, hairC) + line(soft(b2.slice(0, 7), false), HINK, w(W * .7), .8) + line(soft(br.slice(-6), false), HINK, w(W * .7), .8) + cut(d, line(sh(S.outline), HINK, w(2 * W)))); } }
        }
        if (kind === "bunches") {
          const part = [[0, .60, .80], [0, .85, .52], [0, .99, .1], [0, .9, -.45], [0, .55, -.83], [0, .1, -1]].map(unit); let combed = hairLine(S, part, W * 1.6, blend(skin, hairC, .35), .9);
          for (const e of [-1, 1]) for (const [a, b] of [[[.20, .68, .70], [.55, .72, .42]], [[.42, .60, .68], [.66, .68, .32]], [[.16, .92, .35], [.55, .80, .22]], [[.70, .45, .40], [.74, .64, .10]], [[.25, .72, -.64], [.60, .72, -.20]], [[.5, .3, -.8], [.72, .62, -.2]]]) combed += hairLine(S, [a, mul(add(a, b), .52), b].map(p => unit([p[0] * e, p[1], p[2]])), W * 1.5, night > .5 ? HL : HD, .5, .6);
          onTop += cut(loops, combed);
        }
        if (kind === "curls") {
          // round curls, one beside the other over the whole cap: first their ink, then their colour, then a little hook in each
          const C = []; for (let i = 0; i < 150; i++) { const y = 1 - 2 * (i + .5) / 150, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = [Math.cos(a) * r, y, Math.sin(a) * r]; if (grows(d) > .05) { const p = M.of(turned, mul(d, form(d) + T)); C.push({ p, i }); } }
          C.sort((a, b) => a.p[2] - b.p[2]); const r = .072, dot2 = (p, k) => { const [x, y] = P(p), q = w(k); return `M${n(x - q)} ${n(y)}a${n(q)} ${n(q)} 0 1 0 ${n(2 * q)} 0a${n(q)} ${n(q)} 0 1 0 ${n(-2 * q)} 0Z`; };
          const far = C.filter(c => c.p[2] < 0), near = C.filter(c => c.p[2] >= -.02); behind += line(far.map(c => dot2(c.p, r)).join(""), HINK, w(2 * W)) + fill(far.map(c => dot2(c.p, r)).join(""), hairC);
          const all = near.map(c => dot2(c.p, r)).join(""); onTop += line(all, HINK, w(2 * W)) + fill(all, hairC) + fill(S.region(d => grows(d) - .06, 1).map(sh).join(""), hairC);
          for (const { p, i } of near) { const a0 = i * 1.7, c = Array.from({ length: 8 }, (_, k) => { const a = a0 + k * .62, q = r * (.70 - .055 * k); return P([p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q]); }); onTop += line(soft(c, false), i % 3 ? HD : HL, w(W * .75), .6 * ss(0, .16, p[2])); }
        }
      }
    }
    // ---- a soft little hat over the ears, with a turned-up edge
    if (L.cap) {
      const C = typeof L.cap === "string" ? { colour: L.cap } : L.cap, col = C.colour || "#8fb7ad", kind = C.kind || "hat", low = d => { const c = d[2] / (Math.hypot(d[0], d[2]) || 1); return d[1] - mix(-.46, .50, ss(-.35, .92, c)); }, T = .038, S = shell(T, low, .16), CI = blend(col, "#2a1a24", .66), CD = blend(col, "#3a2140", .30), CL = blend(col, "#fff3da", .28); S.form = d => form(d) + T; hairShell = S;
      const calmer = L2 => { for (let z = 0; z < 2; z++) L2 = L2.map((p, i) => mid(p, mid(L2[(i + L2.length - 1) % L2.length], L2[(i + 1) % L2.length], .5), .5)); return L2; }, all = S.region(low, 1).map(calmer).map(sh).join(""), top = S.region(d => low(d) - .23, 1).map(calmer).map(sh).join(""), up = M.of(turned, [0, 1, -.08]), pole = M.of(turned, mul(unit([0, 1, -.08]), .5 + T));
      const ball = (p, rr, c) => { const [x, y] = P(p); return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(w(rr))}" fill="${c}" stroke="${CI}" stroke-width="${n(w(W))}"/>`; };
      let extra = "", under = "";
      if (kind === "pom") { const q = ball(add(pole, up, .045), .075, CL) + line(soft([-.03, 0, .035].map((x, i) => P(add(add(pole, up, .05 + .02 * (i % 2)), [x, -.02, 0]))), false), CD, w(W * .7), .5); if (up[2] > -.1) extra = q; else under = q; }
      if (kind === "ears") for (const e of [-1, 1]) { const d = unit([e * .66, .78, -.10]), p = M.of(turned, mul(d, form(d) + T + .015)), q = ball(p, .082, col) + (M.of(turned, [0, 0, 1])[2] > 0 ? ball(p, .044, CL).replace(/ stroke="[^"]*" stroke-width="[^"]*"/, "") : ""); if (p[2] > .06) extra += q; else under += q; }
      onTop += under + line(all, CI, w(2 * W)) + fill(all, col) + shade(all, CD, w(.10), 1.1);
      // the turned-up edge: everything of the hat that is not its top
      const band = fill(all, CL) + shade(all, CD, w(.10), .9), ribs = Array.from({ length: 44 }, (_, i) => { const a = i / 44 * 2 * Math.PI, K = [0, .5, 1].map(t => { let lo = -1.2, hi = 1.5; const c = Math.cos(a), si = Math.sin(a), dd = y => unit([si, y, c]); for (let q = 0; q < 16; q++) { const m = (lo + hi) / 2; low(dd(m)) > .012 + .20 * t ? hi = m : lo = m; } const d = dd(lo); return S.place(mul(d, form(d) + T)); }); return K.some(p => p[3]) ? "" : line(soft(K.map(P), false), CD, w(W * .6), .5); }).join("");
      const k = id + "c" + count++; defs += `<mask id="${k}"><path d="${all}" fill="#fff" stroke="#fff" stroke-width="${n(w(W))}"/><path d="${top}" fill="#000"/></mask>`;
      onTop += `<g mask="url(#${k})">${band}${ribs}</g>` + line(top, CI, w(W * .8), .9) + extra;
    }
    // the tuft on the crown, the two bunches
    const crown = d => { const p = M.of(turned, mul(d, form(d))); return p; };
    if (!L.cap && L.style === "tuft") {
      const o3 = [0, .49, .06], lock = K => through(K.map(k => { const p = M.of(turned, add(o3, k)); return P(p); }), 6);
      const T = [[[-.018, -.02, .02], [-.040, .035, .03], [-.040, .070, .05], [-.018, .090, .07]], [[.022, -.02, -.01], [.045, .030, .0], [.078, .048, .02], [.105, .040, .03]], [[.0, -.02, .0], [.002, .050, .0], [.024, .092, .02], [.066, .100, .04], [.088, .076, .04]]];
      const art = T.map(K => { const d = brush(lock(K), w(.030), .22); return line(d, HINK, w(1.1 * W)) + fill(d, hairC); }).join(""); if (M.of(turned, [0, 1, 0])[2] > .1 || M.of(turned, [0, 0, 1])[2] > -.2) onTop += art; else behind += art;
    }
    if (!L.cap && L.style === "bunches") for (const e of [-1, 1]) {
      const d = unit([e * .74, .66, -.05]), p0 = mul(d, form(d) + .025), out = unit([e * .80, .58, -.05]), q = k => M.of(turned, add(p0, out, k)), a = q(-.01), b = q(.106), r = .088, side3 = unit(cross(out, [0, 0, 1])), up3 = cross(side3, out);
      // a round ball of hair on a short neck with its band, as it really stands on the head: seen from its end the ball covers the band, seen from behind the band covers the ball
      const d2 = blob([[[...P(b), w(r)]]], w(.012)).map(l => soft(l)).join(""), neck = blob([[[...P(a), w(.036)], [...P(q(.030)), w(.038)]]], w(.010)).map(l => soft(l)).join(""), axis = M.of(turned, out), t0 = q(.010), tie = (([x, y]) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w(.017 + .035 * Math.abs(axis[2])))}" ry="${n(w(.052))}" transform="rotate(${n(Math.atan2(-axis[1], axis[0]) / R)} ${n(x)} ${n(y)})" fill="${L.band || "#e0736b"}" stroke="${blend(L.band || "#e0736b", "#2a1a24", .6)}" stroke-width="${n(w(W * .8))}"/>`)(P(t0));
      // the combed hairs run round the ball from the band to its tip, a little twisted
      const c3 = add(p0, out, .106), hairs = Array.from({ length: 7 }, (_, i) => { const L2 = []; for (let j = 0; j <= 8; j++) { const t = (22 + 142 * j / 8) * R, f2 = (i * 360 / 7 + 60 * j / 8) * R, p = M.of(turned, add(add(add(c3, out, -Math.cos(t) * r * .98), side3, Math.sin(t) * Math.cos(f2) * r * .98), up3, Math.sin(t) * Math.sin(f2) * r * .98)); if (p[2] - b[2] > .012) L2.push(P(p)); } return L2.length < 4 ? "" : fill(brush(L2, w(W * 1.1), .45), i % 2 ? HD : HL, .7); }).join("");
      // its own thin lighter edge, strong on the side of the light and only a breath on the other (the same all round looks like a metal button), and one soft light spot
      const arc = (k, from, to) => Array.from({ length: 9 }, (_, i) => { const t = mix(from, to, i / 8) * R; return P([b[0] + Math.cos(t) * r * k, b[1] + Math.sin(t) * r * k]); });
      const ball = line(d2, HINK, w(1.6 * W)) + fill(d2, blend(hairC, RIM, .13)) + cut(d2, shade(d2, HD, w(.05), 1.3) + hairs + line(d2, RIM, w(1.1 * W), .45)) + fill(brush(arc(.95, 20, 235), w(W * 1.0), .5), RIM) + fill(brush(arc(.58, 95, 165), w(.020), .5), blend(RIM, "#fff6e6", .15), .8);
      const root = line(neck, HINK, w(2 * W)) + fill(neck, hairC), art = axis[2] > 0 ? root + tie + ball : ball + root + tie;
      if (a[2] > -.02) onTop += art; else behind += art;
    }
    // ---- the eyes
    const EX = .163, EY = -.092, two = (v, e) => Array.isArray(v) ? v[e > 0 ? 0 : 1] : v; let eyes = "";
    for (const e of [-1, 1]) {
      const c = at(e * EX, EY), v = ss(.095, .15, c[2]); if (c[3] && v < .01 && at(e * EX - e * .06, EY)[3]) continue;
      const open = lim(two(f.eyes, e) * (1 - .95 * f.cry), 0, 1.25), sq = lim(f.squint, 0, 1), cl = 1 - ss(0, .22, open), hw = .078, K = 16, g = (a, b) => s.at(e * (EX + a), EY + b), tilt = a => .005 * a / hw;
      const bow = a => Math.pow(1 - Math.pow(Math.abs(a / hw), 2.3), .72) || 0, flat = a => 1 - (a / hw) ** 2;
      const closed = a => tilt(a) + mix(-.012 - .026 * flat(a), -.030 + .040 * flat(a), Math.max(sq, 0)) * (1 - f.cry) + f.cry * (-.012 + .007 * flat(a) - .017 * a / hw);
      // half open (sleepy): the lid stays a round arch that hangs a little at its outer end; a flat lid looks cross
      const half2 = lim(open), hang = 4 * half2 * (1 - half2) * (1 - f.cry), up = a => mix(closed(a), tilt(a) + (mix(.004, .060, half2) + .010 * Math.max(0, open - 1) * 5) * bow(a), ss(0, .42, half2)) - .009 * hang * a / hw, lo = a => Math.min(up(a), mix(closed(a), tilt(a) - .042 * bow(a) + sq * .032 * bow(a), ss(0, .4, open)));
      const X = Array.from({ length: K + 1 }, (_, i) => -hw + 2 * hw * i / K), top = X.map(a => g(a, up(a))), bot = X.map(a => g(a, lo(a))), hole = sh([...top, ...bot.slice(1, -1).reverse()]);
      let q = "";
      if (open > .06) {
        const look2 = [e * two(f.gaze[0], e) * .024 - .002, f.gaze[1] * .016 + .002], disc = (r, dx = 0, dy = 0) => soft(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * Math.PI; return P(g(look2[0] + e * dx + r * Math.cos(a), look2[1] + dy + r * Math.sin(a))); }));
        const iris = blend(L.iris, "#120b0c", .10), ring = blend(L.iris, "#120b0c", .62), shine = [-.017, Math.min(.021, up(-.017) - .024 - look2[1])];
        q += cut(hole, fill(hole, "#fffaf4") + fill(disc(.0610), ring) + fill(disc(.0545), iris) + fill(disc(.040, .004, -.016), blend(L.iris, "#ffe2b8", .26), .55) + fill(disc(.0300), "#140c0e") + line(soft(top.map(P), false), blend("#8a6a68", "#5b4040", deep), w(.026), .32)
          + fill(soft(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * Math.PI; return P(g(look2[0] + e * shine[0] + .0145 * Math.cos(a), look2[1] + shine[1] + .0155 * Math.sin(a))); })), "#fff") + fill(soft(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * Math.PI; return P(g(look2[0] - e * shine[0] * .9 + .0065 * Math.cos(a), look2[1] - .022 + .0065 * Math.sin(a))); })), "#fff", .75));
        q += line(soft(bot.slice(2, -2).map(P), false), red(.62), w(W * .55), .7);
      }
      const lid = [...top.map(P)]; if (!f.cry) lid.push(P(g(hw + .010, tilt(hw) + mix(-.022, .006, 1 - cl) + sq * cl * -.004)));
      q += fill(brush(lid, w(mix(.019, .0165, cl)), .70), dark);
      // two short lashes at the outer end, a soft fold over the lid
      for (const [a, l, m] of [[.80, .015, .6]]) { const x = hw * a, y = up(x), dn = mix(1, -1, cl * (1 - sq)); q += fill(brush([P(g(x, y)), P(g(x + l * .55, y + dn * l * .35 * m)), P(g(x + l, y + dn * l * m))], w(.0085), .2), dark, .9 * (1 - f.cry)); }
      q += fill(brush(X.slice(2, -1).map(a => P(g(a * .98, Math.max(up(a), closed(a)) + mix(.022, .030, cl) * (1 - .25 * Math.abs(a / hw))))), w(W * .75)), red(.62), .55 * (1 - .4 * cl) * (1 - f.cry));
      if (sq > .1 || f.cry) q += fill(brush([-.6, -.2, .2, .6].map(a => P(g(a * hw, closed(a * hw) - .034 - .010 * flat(a * hw)))), w(W * .8)), red(.7), .6 * Math.max(sq * .8, f.cry));
      if (f.cry) q += [[.004, .018], [-.004, -.004], [-.012, -.026]].map(([y0, y1]) => fill(brush([P(g(hw * .92, y0 * .7 - .008)), P(g(hw + .014, y0 + (y1 - y0) * .5 - .008)), P(g(hw + .030, y1 - .008))], w(W * .8), .2), red(.85), .6 * f.cry)).join("");
      // the brow: a soft light stroke
      const by = .108 + .022 * f.brow - .026 * f.cry, bi = .020 * f.inner + .012 * f.cry, bx = [-.052, -.020, .018, .056], bo = [0, .013, .015, -.004].map(v => v * (1 - .7 * f.cry));
      q += fill(brush(through(bx.map((x, i) => g(x - .012 * f.cry, by + bo[i] + bi * (1 - i / 1.5))), 4).map(P), w(mix(.017, .020, long)), .4), blend(hairC, skin, mix(.42, .25, long)), .85);
      eyes += v < .99 ? `<g opacity="${n(v)}">${q}</g>` : q;
    }
    // ---- the nose: a button. Its far side folds over the cheek as soon as the head turns: that line is measured on the form. Near the side the outline itself draws the nose, so the fold goes away
    let nose = ""; { const g = M.of(turned, [0, 0, 1])[0] >= 0 ? 1 : -1, F = []; for (let i = 0; i <= 12; i++) { const y = -.095 - .118 * i / 12; let best = -9, bx = 0, low = 9, X = []; for (let j = 0; j <= 18; j++) { const x = g * (-.01 + .13 * j / 18), p = M.of(turned, s.face(x, y)); X.push([p[0] * g, x]); } let m = 0; while (m < 18 && X[m + 1][0] >= X[m][0]) m++; best = X[m][0]; for (let j = m; j <= 18; j++) low = Math.min(low, X[j][0]); const deepFold = best - low; if (deepFold > .0008 && m < 18) F.push([...at(X[m][1], y), deepFold]); }
      const face3 = ss(.05, .35, M.of(turned, [0, 0, 1])[2]);
      if (F.length > 3) { const k = ss(.002, .02, Math.max(...F.map(p => p[4]))) * ss(.56, .74, M.of(turned, [0, 0, 1])[2]); nose += fill(brush(F.map(P), w(W * 1.0), .75), red(.95), .85 * k * face3); }
      const under = [[-.034, -.196], [-.022, -.207], [-.008, -.204], [0, -.207], [.008, -.204], [.022, -.207], [.034, -.196]].map(p => at(...p)), wing = e => [[.050, -.165], [.060, -.182], [.048, -.200]].map(p => at(e * p[0], p[1]));
      nose += fill(brush(under.map(P), w(W * (1.15 + .5 * deep))), blend(red(1), dark, .6 * deep), mix(.75, .95, deep) * ss(0, .08, at(0, -.2)[2])); for (const e of [-1, 1]) nose += fill(brush(wing(e).map(P), w(W * (.9 + .4 * deep))), blend(red(.9), dark, .6 * deep), mix(.5, .8, deep) * ss(.10, .32, at(e * .055, -.182)[2])); }
    nose = glow(0, -.160, .085, .065, tone.cheek, .22) + nose + glow(-.014, -.146, .024, .020, "#ffffff", mix(.55, .22, deep));
    // ---- the mouth. In profile it reaches a little further round the cheek, or its corner would be lost behind the lips
    let mouth = ""; {
      // on dark skin the lips are a little lighter and the line between them darker, or a small face loses its mouth
      const lips = blend(blend("#dd8478", "#a8584e", deep), skin, .18), lineC = blend(lips, blend("#6a2226", "#1f0a0c", deep), mix(.58, .85, deep)), sm = f.smile, op = lim(f.open, 0, 1), rd = f.round, hw = (.070 * (1 + .30 * Math.max(0, sm) - .06 * Math.max(0, -sm)) + (.022 + .032 * f.cry) * op) * (1 - .42 * rd) * (1 - .18 * f.suck) * (1 + 2.3 * ss(.45, .02, Math.abs(M.of(turned, [0, 0, 1])[2]))), y0 = -.322 - .010 * op + .004 * f.suck, K = 14, X = Array.from({ length: K + 1 }, (_, i) => -1 + 2 * i / K);
      // crying: wide, the corners pulled down and out, the lower lip nearly straight (a tall round hole would be a yawn)
      const cr = f.cry, side1 = ss(.45, .02, Math.abs(M.of(turned, [0, 0, 1])[2])), corner = a => (sm < 0 ? sm : sm * (1 + .9 * side1) + .8 * side1) * .032 * (Math.pow(Math.abs(a), 2 + 2 * side1) - .35 + .2 * side1) * (1 - cr) - cr * (.012 + .046 * op) * Math.pow(Math.abs(a), 2.3), over = a => y0 + corner(a) + op * (.020 + .012 * cr + .014 * rd - .012 * Math.max(0, sm)) * (1 - Math.pow(Math.abs(a), 2.6)), D = mix(.118, .098, cr) * op * (1 + .10 * rd), below = a => mix(y0 + corner(a) - D * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.4)), .62), y0 + corner(1) - (D - .046 * op) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 4)), .5) + .010 * op * (1 - a * a), cr);
      const T = X.map(a => at(a * hw, over(a))), B = X.map(a => at(a * hw, below(a))), v = ss(0, .10, Math.max(at(-hw * .8, y0)[2], at(hw * .8, y0)[2]));
      const lipUp = X.map(a => at(a * hw * .96, over(a) + (.017 - .004 * op) * (1 - .10 * sm) * (1 + .4 * rd) * Math.pow(Math.max(0, 1 - a * a), .8) * (1 - .30 * Math.exp(-((a / .20) ** 2))))), lipLow = X.map(a => at(a * hw * .86, below(a) - (.026 - .006 * op) * (1 - .22 * Math.max(0, sm)) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.2)), .7)));
      mouth += glow(0, y0 - D - .055, .050, .018, tone.shade, .30 * (1 - .4 * op));
      mouth += fill(sh([...lipUp, ...T.slice(1, -1).reverse()]), lips) + fill(sh([...B, ...lipLow.slice(1, -1).reverse()]), lips);
      if (op > .02) { const hole = sh([...T, ...B.slice(1, -1).reverse()]); let inside = fill(hole, blend("#7d2c35", "#5a1d26", deep));
        const ty = below(0) + .012, tw = hw * .72, tg = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI; return at(Math.cos(a) * tw, ty + Math.sin(a) * D * .50); }); inside += fill(sh(tg), "#e98f8b") + line(ln([at(0, ty + D * .38), at(0, ty)]), "#c96a6c", w(W * .8), .6);
        if (long && op > .15) inside += [-1, 1].map(e => fill(sh([[.003, 0], [.024, 0], [.0235, .020], [.0045, .021]].map(([x, y]) => at(e * x, over(e * x / hw) - y + .004))), "#fffaf2")).join("");
        mouth += cut(hole, inside) + line(hole, lineC, w(W * .8)); }
      else mouth += fill(brush(T.map(P), w(W * (1.05 + .35 * deep))), lineC);
      // from the side the full cheek hangs a little over the corner of the mouth: a short round dimple (a long line from the nose down would make it old)
      if (side1 > 0) for (const e of [-1, 1]) { const x = hw * 1.02, y = over(1), q = side1 * ss(0, .1, at(e * x, y)[2]); if (q > .01) mouth += fill(brush([[-.006, .026], [.010, .010], [.012, -.010], [-.004, -.028]].map(([a, b]) => P(at(e * (x + a), y + b))), w(W * 1.1), .5), red(.85), .6 * q); }
      if (sm * (1 - side1) > .05) for (const e of [-1, 1]) { const x = hw + .010, y = over(1); mouth += fill(brush([at(e * (x - .004), y + .016), at(e * (x + .006), y + .002), at(e * (x + .001), y - .014)].map(P), w(W * .9)), red(.8), .7 * (sm * (1 - side1) - .05) * ss(0, .1, at(e * x, y)[2])); }
      if (v < .99) mouth = `<g opacity="${n(v)}">${mouth}</g>`;
    }
    if (f.tear) for (const e of [-1, 1]) { const c = at(e * (EX + .045), EY - .07), v = ss(.03, .14, c[2]) * f.tear, D = [[0, .034], [.016, .004], [.013, -.018], [0, -.027], [-.013, -.018], [-.016, .004]].map(([x, y]) => at(e * (EX + .050) + x, EY - .085 + y)); eyes += fill(sh(D), "#bfe3f2", .95 * v) + line(sh(D), "#6fa9c4", w(W * .5), .8 * v) + fill(sh([[-.006, -.008], [-.002, -.002], [-.004, -.016]].map(([x, y]) => at(e * (EX + .050) + x, EY - .085 + y))), "#fff", v); }
    const cheeks = [-1, 1].map(e => glow(e * .245, -.225 + .02 * f.cheek, .115, .092, tone.cheek, .42 + .15 * f.red)).join("");
    // the pen is lighter under the skull and under the chin, where the neck begins
    const N2 = s.outline.length, rim2 = soft(s.outline.map((p, i) => { const a = s.outline[(i + N2 - 1) % N2], b = s.outline[(i + 1) % N2], x = b[0] - a[0], y = b[1] - a[1], h = Math.hypot(x, y) || 1, t = s.edge[i][1], d = M.back(turned, [p[0] / (Math.hypot(...p) || 1) * Math.cos(t), p[1] / (Math.hypot(...p) || 1) * Math.cos(t), Math.sin(t)]), e = W * (.94 - .44 * ss(-.30, -.72, d[1]) - .12 * ss(.1, -.5, d[1]) * ss(.3, -.4, d[2])); return P([p[0] + y / h * e, p[1] - x / h * e]); }));
    const front = fill(rim2, INK) + fill(edgeD, skin) + shade(edgeD, tone.shade, w(.085)) + cut(edgeD, cheeks + nose + mouth + eyes);
    const earBack = ears.map(q => q.on < .99 ? q.behind : "").join(""), earTop = ears.map(q => q.on > .01 ? `<g${q.on < .99 ? ` opacity="${n(q.on)}"` : ""}>${q.front}</g>` : "").join("");
    const showEars = !L.cap;
    const svg = behind + (showEars ? earBack : "") + front + onTop + (showEars ? earTop : "");
    return { svg: (defs ? `<defs>${defs}</defs>` : "") + svg, seen: s, form, P, INK };
  }

  // ---- the body: a small hidden skeleton in centimetres, with round soft parts around it.
  // The room: x to the child's own left hand, y up from the floor, z out of its front. [0, 0, 0] = the floor under its middle
  // head = height of the head, back = from the hips to the neck, wide = half way between the shoulders, fat and belly = how round
  const SIZES = [[0, { head: 13.6, back: 15.2, neck: 1.1, wide: 4.2, hip: 3.1, arm: 7.6, fore: 6.6, hand: 5.3, thigh: 8.4, shin: 7.6, foot: 7.2, fat: .80, belly: .84 }], [8, { head: 18, back: 18.5, neck: 1.6, wide: 5.1, hip: 4, arm: 9.6, fore: 8.6, hand: 6.6, thigh: 10.8, shin: 9.8, foot: 8.8, fat: 1, belly: 1 }], [18, { head: 20.4, back: 22.5, neck: 2, wide: 6.1, hip: 4.5, arm: 11.4, fore: 10, hand: 7.6, thigh: 12.8, shin: 11.6, foot: 10.6, fat: 1.06, belly: 1.08 }]];
  const sizes = age => { let i = 1; while (i < SIZES.length - 1 && age > SIZES[i][0]) i++; const [a, A] = SIZES[i - 1], [b, B] = SIZES[i], t = lim((age - a) / (b - a)); return Object.fromEntries(Object.keys(A).map(k => [k, mix(A[k], B[k], t)])); };
  // two bones: where the elbow or the knee is when the end has to be at q. pole = the way it points
  const bend = (a, q, l1, l2, pole) => { const v = sub(q, a), D = lim(len(v), Math.abs(l1 - l2) + .35 * Math.min(l1, l2), (l1 + l2) * .985), d = unit(v), t = (l1 * l1 - l2 * l2 + D * D) / (2 * D), side = unit(sub(pole, mul(d, dot(pole, d)))); return [add(add(a, d, t), side, Math.sqrt(Math.max(0, l1 * l1 - t * t))), add(a, d, D)]; };
  // where a hand or a foot points: f = to the finger tips or the toes, u = the way the palm or the top of the foot looks
  const frame = (f, u) => { const F = unit(f); return [F, unit(sub(u, mul(F, dot(u, F))))]; };
  // a pose p (see POSES) as joints in the room
  function bones(p, S) {
    const root = p.root || M.one, J = { S }, t01 = t => lim(t), box = t => M.mul(root, M.mul(M.z(-(p.side || 0) * t01(t)), M.mul(M.x(p.curl * Math.pow(t01(t), .8)), M.y((p.twist || 0) * t01(t)))));
    const spine = t => { if (t <= 0) return add(p.at, root[1], t * S.back); let q = p.at; for (let i = 0; i < 12; i++) q = add(q, box(t * (i + .5) / 12)[1], S.back * t / 12); return q; };
    J.box = box; J.spine = spine; J.chest = box(.92); const h = p.head, own = M.mul(M.y(h.turn || 0), M.mul(M.x(h.nod || 0), M.z(h.tilt || 0)));
    J.headBox = h.rel ? M.mul(box(1), own) : own; // rel: turned from the chest, otherwise turned in the room
    J.neck = add(spine(1), unit(add(box(1)[1], J.headBox[1])), S.neck); J.head = add(J.neck, M.of(J.headBox, [0, .425, .075]), S.head); J.mouth = add(J.head, M.of(J.headBox, [0, -.325, .43]), S.head);
    for (const s of ["L", "R"]) {
      const g = s === "L" ? 1 : -1, a = p.arm[s], l = p.leg[s], sh = add(spine(.88), M.of(J.chest, [g * S.wide, (a.up || 0) * 1.6, 0])), hp = add(p.at, M.of(root, [g * S.hip, -.4, 0]));
      const spot = (q, from) => typeof q === "function" ? q(from, S, J) : q, [el, wr] = bend(sh, spot(a.to, sh), S.arm, S.fore, a.pole), [kn, an] = bend(hp, spot(l.to, hp), S.thigh, S.shin, l.pole);
      J["arm" + s] = [sh, el, wr]; J["hand" + s] = { at: wr, box: frame(a.fingers, a.palm), g, curl: a.curl ?? .25, thumb: a.thumb ?? .25, spread: a.spread ?? .6 };
      J["leg" + s] = [hp, kn, an]; J["foot" + s] = { at: an, box: frame(l.toes, l.top), g };
    }
    return J;
  }
  const calm = (L, times = 2) => { for (let z = 0; z < times; z++) L = L.map((p, i) => mid(p, mid(L[(i + L.length - 1) % L.length], L[(i + 1) % L.length], .5), .5)); return L; };
  // the closed line around rows of round pieces: [[x, y, r], ...]. k = how softly the rows flow into each other
  function blob(rows, step, k = 0) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, r] of rows.flat()) { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); }
    x0 -= step * 2; y0 -= step * 2; const nx = Math.ceil((x1 - x0) / step) + 3, ny = Math.ceil((y1 - y0) / step) + 3;
    const S = rows.map(row => (row.length < 2 ? [[row[0], [row[0][0] + .001, row[0][1], row[0][2]]]] : row.slice(1).map((b, i) => [row[i], b])).map(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return [a[0], a[1], a[2], dx, dy, b[2] - a[2], 1 / (dx * dx + dy * dy || 1)]; }));
    const dist = (Q, x, y) => { let m = 1e9; for (const [ax, ay, ar, dx, dy, dr, il] of Q) { const px = x - ax, py = y - ay, t = lim((px * dx + py * dy) * il), ex = px - dx * t, ey = py - dy * t, d = Math.sqrt(ex * ex + ey * ey) - ar - dr * t; if (d < m) m = d; } return m; };
    const V = new Float64Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * step, y = y0 + j * step; let d = dist(S[0], x, y); for (let q = 1; q < S.length; q++) { const e = dist(S[q], x, y), h = k ? Math.max(0, k - Math.abs(d - e)) / k : 0; d = Math.min(d, e) - h * h * k * .25; } V[j * nx + i] = d; }
    const next = new Map(), spot = new Map(), N = nx * ny, cutAt = (a, b) => { const id = a < b ? a * N + b : b * N + a; if (!spot.has(id)) { const t = V[a] / (V[a] - V[b]); spot.set(id, [x0 + step * mix(a % nx, b % nx, t), y0 + step * mix(a / nx | 0, b / nx | 0, t)]); } return id; };
    const tri = (...T) => { const on = T.map(q => V[q] < 0), m = on[0] + on[1] + on[2]; if (!m || m === 3) return; const i = on.findIndex(v => v === (m === 1)), u = cutAt(T[i], T[(i + 1) % 3]), v = cutAt(T[i], T[(i + 2) % 3]); m === 1 ? next.set(u, v) : next.set(v, u); };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1, m = (V[a] < 0) + (V[b] < 0) + (V[c] < 0) + (V[d] < 0); if (m && m < 4) { tri(a, b, d); tri(a, d, c); } }
    const loops = []; while (next.size) { let q = next.keys().next().value; const L = []; while (next.has(q)) { L.push(spot.get(q)); const u = next.get(q); next.delete(q); q = u; } if (L.length > 10) loops.push(calm(L.filter((_, i) => i % 2 === 0))); }
    return loops;
  }

  // ---- the whole little person, always dressed
  //   wear "suit" (a sleepsuit with feet) | "set" (a jumper and trousers) | "dungarees";  feet "sock" | "shoe" | "bare" (not with the suit);  print "none" | "dots" | "stripes"
  const WHO = { age: 8, skin: "#f3c3a0", hair: "#54382a", style: "fuzz", iris: "#5a3a26", cap: null, band: "#e0736b", wear: "suit", top: "#9cc3b4", trousers: "#6f86a6", accent: null, feet: "sock", socks: "#f4efe6", shoes: "#d9835f", print: "none", cheeks: 1, nose: 1 };
  //   o = { x, y (the spot on the floor under its middle), size (pixels for one metre), turn (90 = it looks to our right), tip (how many degrees the camera looks down), view (instead of turn and tip: three directions on the picture, [right, up, near] of its left side, its head and its front: for a baby that lies in somebody's arms), id, face, between (a drawing that lies between the body and the hands: the table it holds on to) }
  function draw(who, p, o) {
    who = { ...WHO, ...who }; const S = sizes(who.age); if (typeof p === "string") p = POSES[p](S); if (typeof p === "function") p = p(S);
    const K = o.size / 100, id = o.id || "baby", V = o.view || M.mul(M.x(o.tip || 0), M.y(o.turn || 0)), J = bones(p, S), W = o.line ? o.line / K : .30, w = v => v * K, E = q => M.of(V, q), P = q => [o.x + q[0] * K, o.y - q[1] * K], on = q => P(E(q)); let count = 0, defs = "";
    const old = ss(9, 15, who.age), suit = who.wear === "suit", fat = S.fat, tone = Face.tones(who.skin), INK = blend(blend(who.skin, tone.edge, .62), "#3a1a1c", .42), cloth = c => ({ fill: c, ink: blend(c, "#2a1a24", .62), dark: blend(c, "#3a2140", .30) });
    const SKIN = { fill: who.skin, ink: INK, dark: tone.shade }, TOP = cloth(who.top), LEGS = suit ? TOP : cloth(who.trousers), ACC = cloth(who.accent || blend(who.top, "#fff6e6", .58));
    const cut = (d, inner) => { const k = id + "k" + count++; defs += `<clipPath id="${k}"><path d="${d}"/></clipPath>`; return inner ? `<g clip-path="url(#${k})">${inner}</g>` : ""; };
    // arcs = only along these open lines (lists of points); without it all the way round
    const shade = (d, c, wide, q = 1, arcs) => cut(d, `<g transform="translate(${n(-wide * .34)} ${n(-wide * .30)})">` + [[1, .055], [.8, .06], [.62, .07], [.45, .08], [.3, .08]].map(([k, v], i) => arcs ? arcs.map(A => { const off = Math.min(Math.round((5 - i) * wide * .22 / (len(sub(A[1], A[0])) || 1)), (A.length >> 1) - 2); return off < 0 ? "" : line(soft(A.slice(off, A.length - off), false), c, wide * 2 * k * .8, v * q); }).join("") : line(d, c, wide * 2 * k * .8, v * q)).join("") + "</g>");
    // the smallest closed line round a set of points
    const hull = pts => { const P = pts.map(p => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), turnOf = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const H = []; for (const p of L) { while (H.length > 1 && turnOf(H.at(-2), H.at(-1), p) <= 0) H.pop(); H.push(p); } H.pop(); return H; }; return [...half(P), ...half([...P].reverse())]; };
    // a round disc across a limb, as we see it
    const disc = (q, axis, r, N = 24) => { const d = E(unit(axis)), h = Math.hypot(d[0], d[1]), ux = h > 1e-4 ? d[0] / h : 1, uy = h > 1e-4 ? -d[1] / h : 0, [x, y] = on(q), a = w(r), b = a * Math.max(.02, Math.abs(d[2])); return Array.from({ length: N }, (_, i) => { const t = i / N * 2 * Math.PI, u = Math.cos(t) * b, v = Math.sin(t) * a; return [x + ux * u - uy * v, y + uy * u + ux * v]; }); };
    // a hand that comes towards us comes out of the opening of its sleeve: nothing of it lies on the outside of the cuff
    // (all = round pieces that always show whole: the fingers and the thumb)
    const outOf = (p, q, r, hand, svg, all) => { const ax = sub(q, p), e = E(unit(ax)), z = e[2], flat = Math.hypot(e[0], e[1]); if (z < .08) return svg; const c = on(q), v = sub(on(hand), c), u = unit(add(mul(unit(v), 1 - ss(.25, .6, flat)), [e[0], -e[1]], ss(.25, .6, flat) / (flat || 1))), s = [-u[1], u[0]], far = w(30), k = add(c, u, w(r) * (1 - Math.abs(z)) * -.1); return cut(poly(hull(disc(q, ax, r * .97))) + (len(v) > w(.4) ? poly(hull([add(k, s, far), add(k, s, -far), add(add(k, s, far), u, far), add(add(k, s, -far), u, far)])) : "") + (all ? all.map(row => poly(hull(row.flatMap(([x, y, r]) => Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * 30 * R) * (r * 1.04 + w(2 * W)), y + Math.sin(i * 30 * R) * (r * 1.04 + w(2 * W))]))))).join("") : ""), svg); };
    // the turned-up end of a sleeve or a trouser leg: a short band from p to q; its opening shows when it comes towards us
    // when it goes away from us, the cloth in front of it (base) covers its near end
    const cuffOf = (p, q, r1, r2, col, base) => { const ax = sub(q, p), A = disc(p, ax, r1), B = disc(q, ax, r2), H = hull([...A, ...disc(mid(p, q, .5), ax, Math.max(r1, r2) * 1.03), ...B]), d = soft(H), z = E(unit(ax))[2], b = soft(B); return line(d, col.ink, w(2 * W * .9)) + fill(d, col.fill) + shade(d, col.dark, w(.9), .9) + (z > .08 ? fill(b, blend(col.fill, col.dark, .75)) + line(b, col.ink, w(W * .7), .8) : z < -.08 ? fill(soft(A.map(([x, y]) => add(mul(on(p), .06), [x, y], .94))), base.fill) + line(soft(A.slice(8, 17), false), base.fill, w(W * 2.4)) + line(soft([...A.slice(18), ...A.slice(0, 7)], false), col.ink, w(W * .7), .8) : ""); };

    // ---- the trunk: seventeen round slices along the back, seen as one soft outline
    const PROFILE = [[-.10, 5.0, 4.6, -.5], [.06, 7.2, 6.7, -.4], [.34, 7.3, 6.8, .9], [.64, 6.6, 5.8, .4], [.86, 5.9, 4.7, 0], [.97, 4.2, 3.8, 0]];
    const slices = Array.from({ length: 17 }, (_, i) => { const t = -.10 + 1.06 * i / 16; let j = 1; while (j < PROFILE.length - 1 && t > PROFILE[j][0]) j++; const A = PROFILE[j - 1], B = PROFILE[j], u = ss(A[0], B[0], t), [, wx, dz, fz] = A.map((v, k) => mix(v, B[k], u)), box = J.box(t); return { t, box, c: add(J.spine(t), box[2], fz * S.belly), r: [wx * mix(S.belly, S.wide / 5.8, ss(.4, .9, t)), 3.4 * fat * mix(1, .2, ss(.70, .96, t)), dz * S.belly] }; });
    const trunk = (() => { // the farthest edge of all slices in every direction from the middle
      const c = E(slices[8].c), N = 96, Q = slices.map(q => { const B = M.mul(V, q.box), m = E(q.c), G = [0, 1].map(i => [0, 1, 2].map(j => B[j][i] * q.r[j])), a = dot(G[0], G[0]), b = dot(G[0], G[1]), d = dot(G[1], G[1]), D = a * d - b * b; return [m[0] - c[0], m[1] - c[1], d / D, -b / D, a / D]; });
      const L = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a); let best = .5; for (const [mx, my, A, B, C] of Q) { const qa = A * x * x + 2 * B * x * y + C * y * y, qb = A * x * mx + B * (x * my + y * mx) + C * y * my, qc = A * mx * mx + 2 * B * mx * my + C * my * my - 1, d = qb * qb - qa * qc; if (d >= 0) best = Math.max(best, (qb + Math.sqrt(d)) / qa); } return best; });
      for (let z = 0; z < 3; z++) { const q = L.slice(); for (let i = 0; i < N; i++) L[i] = q[i] / 2 + (q[(i + 1) % N] + q[(i + N - 1) % N]) / 4; }
      return { pts: L.map((r, i) => P([c[0] + Math.cos(i / N * 2 * Math.PI) * r, c[1] + Math.sin(i / N * 2 * Math.PI) * r])), has: (X, Y, m = .1) => { const [cx, cy] = P(c), dx = (X - cx) / K, dy = -(Y - cy) / K, q = ((Math.atan2(dy, dx) / (2 * Math.PI)) % 1 + 1) % 1 * N, i = Math.floor(q); return Math.hypot(dx, dy) < mix(L[i % N], L[(i + 1) % N], q - i) - m; } };
    })(), trunkD = soft(trunk.pts), depth = t => E(J.spine(t))[2];
    // a spot on the trunk: t = how far up, a = degrees round (0 = the middle of the belly, 90 = its left side). [x, y, how much it looks at us]
    const onTrunk = (t, a, out = 0) => { const q = (t + .10) / 1.06 * 16, i = lim(Math.floor(q), 0, 15), A = slices[i], B = slices[i + 1], x = Math.sin(a * R), z = Math.cos(a * R), spot = Q => add(add(Q.c, Q.box[0], x * (Q.r[0] + out)), Q.box[2], z * (Q.r[2] + out)), v = unit([x / A.r[0], 0, z / A.r[2]]); return [...on(mid(spot(A), spot(B), lim(q - i))), E(M.of(A.box, v))[2]]; };
    // a whole ring round the trunk, also a little past its two ends
    const onRing = t => { const u = lim(t, -.10, .96), far = mul(sub(J.spine(t), J.spine(u)), 1), e = E(far); return Array.from({ length: 90 }, (_, i) => { const q = onTrunk(u, i * 4); return [q[0] + e[0] * K, q[1] - e[1] * K]; }); };
    // the part of a ring round the trunk that we see, as one open line
    const ring = t => { const L = Array.from({ length: 60 }, (_, i) => onTrunk(t, i * 6)), i0 = L.findIndex((q, i) => q[2] > 0 && L[(i + 59) % 60][2] <= 0), out = []; if (i0 >= 0) for (let i = i0; L[i % 60][2] > 0 && out.length < 60; i++) out.push(L[i % 60]); return out; };

    // ---- one soft part. open(x, y) = true where it grows out of another part: no ink there
    const edge = (loops, open, c, lw) => { let ink = ""; const arcs = []; for (const L0 of loops) { const M0 = L0.length, L = L0.flatMap((p, i) => { const a = mid(L0[(i + M0 - 1) % M0], p, .5), b = mid(p, L0[(i + 1) % M0], .5); return [0, .25, .5, .75].map(t => mid(mid(a, p, t), mid(p, b, t), t)); }), N = L.length, free = L.map(q => !open(q[0], q[1])); if (free.every(Boolean)) { ink += line(soft(L), c, 2 * lw); arcs.push([...L, L[0]]); continue; } for (let i = 0; i < N; i++) if (free[i] && !free[(i + N - 1) % N]) { const Q = []; for (let j = i; free[j % N] && Q.length < N; j++) Q.push(L[j % N]); if (Q.length > 9) { ink += fill(pen(Q, 2 * lw, Math.min(.25, 10 / Q.length)), c); arcs.push(Q); } } } return { ink, arcs }; };
    const part = (rows, col, m = {}) => {
      const small = Math.min(...rows.flat().map(q => q[2])), loops = blob(rows, Math.max(small / 3.2, w(.11)), m.k || 0), d = loops.map(L => soft(L)).join(""), lw = w(W * (m.pen || 1)), e = m.open ? edge(loops, m.open, col.ink, lw) : { ink: line(d, col.ink, 2 * lw) };
      return { d, svg: e.ink + fill(d, col.fill) + (m.flat ? "" : shade(d, col.dark, w(m.shade || 1.7), m.q || 1, e.arcs)) + (m.art ? cut(d, m.art) : "") };
    };
    const row = (pts, N = 5) => through(pts, N).map(([x, y, z, r]) => { const q = E([x, y, z]); return [...P(q), w(r), q[2]]; }), zOf = r => r.reduce((a, q) => a + q[3], 0) / r.length, near = (q, r) => { const [x, y] = on(q); return (X, Y) => Math.hypot(X - x, Y - y) < w(r); };
    const inRows = (rows, k = .96) => (X, Y) => rows.some(r => r.some(([x, y, q]) => Math.hypot(X - x, Y - y) < q * k));

    // ---- a small round hand: a cushion of a palm, four short fingers and a thumb. F = to the finger tips, N = the way the palm looks, T = to the thumb
    const handOf = h => {
      const [F, N] = h.box, H = S.hand, T = mul(cross(N, F), h.g), at = (f, t, d = 0) => add(add(add(h.at, F, f * H), T, t * H), N, d * H), c = lim(h.curl), sp = h.spread, items = [];
      const palm = [row([[...at(.0, 0), .20 * H], [...at(.20, .01), .235 * H], [...at(.40, 0), .225 * H]], 4), row([[...at(.43, .14), .135 * H], [...at(.41, -.14), .125 * H]], 4)];
      [[.195, .32, .086], [.068, .38, .088], [-.066, .345, .084], [-.185, .27, .074]].forEach(([t, l, r], i) => {
        const a = sp * (t * 80 - (i === 3 ? 6 : 0)) * R, f0 = add(mul(F, Math.cos(a)), T, Math.sin(a)), side = add(mul(T, Math.cos(a)), F, -Math.sin(a)); let q = at(.51 - (i === 3 ? .06 : i ? 0 : .02), t * .95), A = 0; const pts = [[...add(q, F, -.12 * H), r * H], [...q, r * H * 1.03]];
        for (const [k, g] of [[.42, 70], [.33, 85], [.25, 55]]) { A += g * c * (1 + .08 * (i - 1.5)) * R; q = add(add(q, f0, Math.cos(A) * l * k * H), N, Math.sin(A) * l * k * H); pts.push([...q, r * H * (k < .3 ? .88 : 1)]); } items.push({ r: row(pts, 3), side }); });
      { const u = lim(h.thumb, -1, 1), b = at(.13, .13, .03), d1 = unit(add(add(mul(F, .75), T, mix(.85, .40, u)), N, .10 + .5 * u)), d2 = unit(add(add(mul(F, 1), T, mix(.45, -.45, u)), N, .05 + .5 * u)), q1 = add(b, d1, .22 * H), q2 = add(q1, d2, .19 * H); items.push({ r: row([[...b, .115 * H], [...q1, .098 * H], [...q2, .080 * H]], 4), thumb: 1 }); }
      const pz = zOf(palm[0]), faces = E(N)[2], tip = q => zOf(q.r.slice(-5)), order = [...items].sort((a, b) => tip(a) - tip(b)), back = order.filter(q => tip(q) < pz - .03 * H), front = order.filter(q => !back.includes(q)), inPalm = inRows(palm, .97), red = blend(who.skin, tone.shade, .85);
      // the thumb keeps its line where it lies over the palm, only its root melts into it
      // in a loose fist a finger that points at us shows its round tip
      const finger = (q, o2) => { const [bx, by, br, bz] = q.r[0], [tx, ty, tr, tz0] = q.r.at(-1), tz = !q.thumb && c > .4 && tz0 - bz > .30 * H; return part([q.r], SKIN, { pen: .78, shade: .5, q: .7, open: !o2 ? null : q.thumb ? (X, Y) => inPalm(X, Y) && Math.hypot(X - bx, Y - by) < br * 1.25 : (X, Y) => inPalm(X, Y) && !(tz && Math.hypot(X - tx, Y - ty) < tr * 1.12) }).svg; }, base = part(palm, SKIN, { k: w(.6), pen: .92, shade: 1.1, q: .9 }).svg;
      // a finger that goes away from us still grows out of the palm without a line, when we see it from the side of the back of the hand
      const joinT = back.filter(q => Math.hypot(q.r.at(-1)[0] - q.r[0][0], q.r.at(-1)[1] - q.r[0][1]) > .16 * w(H)).map(q => fill(part([q.r.slice(0, 5).map(([x, y, r]) => [x, y, r * .84])], SKIN, { flat: 1 }).d, who.skin)).join("");
      let art = ""; if (faces < -.35) for (const q of items.slice(0, 4)) { const [x, y] = q.r[3]; art += line(`M${n(x - w(.13))} ${n(y)}q${n(w(.13))} ${n(w(.13))} ${n(w(.26))} 0`, red, w(W * .5), .16 * ss(-.35, -.7, faces)); }
      if (faces > .35) art += line(soft([at(.12, .02, .2), at(.24, .03, .22), at(.36, .13, .2)].map(on), false), red, w(W * .6), .5 * ss(.35, .7, faces));
      return { z: pz, rows: items.map(q => q.r), svg: back.map(q => finger(q)).join("") + base + joinT + front.map(q => finger(q, true)).join("") + art };
    };
    // ---- a foot: short, fat, hardly any arch. F = to the toes, U = the way its top looks, T = to the big toe
    const footOf = (f, kind, col, extra, open) => {
      const [F, U] = f.box, T = mul(cross(U, F), -f.g), L = S.foot, at = (l, t, u) => add(add(add(f.at, F, (l - .24) * L), T, t * L), U, u * L), sole = E(U)[2], fr = kind === "shoe" ? 1.12 : kind === "bare" ? 1 : 1.03;
      const heel = row([[...at(.24, 0, .06), .185 * L * fr], [...at(.17, 0, -.10), .165 * L * fr], [...at(.40, 0, -.08), .175 * L * fr], [...at(.62, .02, -.115), .160 * L * fr]], 4), ball = row([[...at(.66, .09, -.125), .140 * L * fr], [...at(.62, -.10, -.14), .125 * L * fr]], 3), rows = [heel, ball, ...extra];
      const oval = (l, a, b, t = 0) => soft(Array.from({ length: 16 }, (_, i) => { const q = i / 16 * 2 * Math.PI; return on(at(l + a * Math.cos(q), t + (b + .02 * Math.cos(q)) * Math.sin(q), -.25)); }));
      if (kind !== "bare") {
        rows.push(row([[...at(.66, .03, -.11), .155 * L * fr], [...at(.83, .03, -.11), .130 * L * fr]], 4)); const under = ss(-.2, -.6, sole);
        const art = kind === "shoe" ? fill(oval(.50, .47, .20), "#f3ebdf", under) + (sole > -.2 ? line(soft([[.0, -.24], [.3, -.235], [.6, -.24], [1.02, -.20]].map(([l, u]) => on(at(l, 0, u))), false), "#f6f0e6", w(1.0), 1) : "") : fill(oval(.50, .38, .13), blend(col.fill, "#fff6e6", .55), .8 * under);
        return { rows, z: zOf(heel), svg: part(rows, col, { k: w(.9), shade: 1.3, art, open }).svg };
      }
      const tipUp = .10 * ss(.75, .95, E(F)[2]) * ss(0, -.5, E(U)[1]), apart = L2 => { const kept = []; for (const q of [...L2].reverse()) if (!kept.some(k => Math.hypot(k.at(-1)[0] - q.at(-1)[0], k.at(-1)[1] - q.at(-1)[1]) < .7 * k.at(-1)[2])) kept.push(q); return kept.reverse(); }; // toes of a foot with its sole up that point at us fill the front of the foot; toes in one line behind each other show only as far as they come out
      const toes = [[.125, .90, .080], [.030, .90, .058], [-.040, .87, .054], [-.098, .825, .050], [-.150, .775, .047]].map(([t, l, r]) => row([[...at(l - .10, t * .95, r - .255 + tipUp), r * L], [...at(l - .02, t, r - .25 + tipUp), r * L * (1 + tipUp)]], 3)), order = [...toes].sort((a, b) => zOf(a) - zOf(b)), inFoot = inRows(rows, .96), main = part(zOf(toes[0]) < zOf(heel) - .15 * L ? rows : [...rows, ...toes], col, { k: w(.6), shade: 1.3, open }).svg;
      const pads = sole < -.2 ? fill(oval(.64, .10, .16), tone.cheek, .22 * ss(-.2, -.6, sole)) + fill(oval(.13, .09, .09), tone.cheek, .22 * ss(-.2, -.6, sole)) : "", far = zOf(toes[0]) < zOf(heel) - .15 * L, big = inRows([toes[0]], 1), tq = apart(order.filter((q, i) => far || q === toes[0] || i > order.indexOf(toes[0]) || !big(...q.at(-1)))).map(q => part([q], col, { pen: .66, shade: .5, q: .7, open: far ? null : (X, Y) => inFoot(X, Y) && Math.hypot(X - q.at(-1)[0], Y - q.at(-1)[1]) > q.at(-1)[2] * 1.12 }).svg).join(""); // only the round tip has a line where a toe lies over the foot
      return { rows: [...rows, ...toes], z: zOf(heel), svg: far ? tq + main + pads : main + pads + tq };
    };
    // a short fold in the cloth on the inner side of a bent elbow or knee
    const fold = (a, b, c, r, col) => { const [A, B, C] = [a, b, c].map(on), u = unit(sub(A, B)), v = unit(sub(C, B)), co = dot(u, v), m = unit(add(u, v)); if (co < -.55 || co > .8) return ""; const flat = Math.min(len(sub(A, B)) / w(len(sub(a, b))), len(sub(C, B)) / w(len(sub(c, b)))), q = ss(-.55, -.1, co) * ss(.8, .5, co) * ss(.55, .8, flat), k = Math.sqrt((1 - co) / 2), s = w(r) / Math.max(.45, k); return fill(brush([add(B, m, s * 1.5), add(B, m, s * 1.1), add(add(B, m, s * .65), [m[1], -m[0]], w(.15)), add(B, m, s * .25)], w(W * 1.5), .3), col.ink, .75 * q); };

    const limbs = [];
    for (const s of ["L", "R"]) {
      { // the arm: a sleeve, its cuff and the hand
        const [a, b, c] = J["arm" + s], round = mid(mid(mid(b, a, .3), mid(b, c, .3), .5), b, .5), hand = handOf(J["hand" + s]), z = E(a)[2] * .3 + E(b)[2] * .4 + E(c)[2] * .3, behind = z < mix(depth(.62), depth(.88), .5) - .8 - 2.6 * ss(.3, .7, E(J.chest[1])[2]) + 5 * ss(.78, .92, -E(J.chest[1])[2]);
        const rows = [row([[...mid(a, J.spine(.84), .10), 2.6 * fat], [...mid(a, b, .42), 2.5 * fat], [...round, 2.45 * fat], [...mid(b, c, .45), 2.5 * fat], [...mid(b, c, .72), 2.15 * fat]])], root = near(a, 4.6 * fat), cuff = cuffOf(mid(b, c, .78), mid(b, c, .98), 2.12 * fat, 1.95 * fat, ACC, TOP);
        const cloths = part(rows, TOP, { shade: 1.9, art: fold(a, b, c, 2.5 * fat, TOP), open: behind ? null : (X, Y) => root(X, Y) && trunk.has(X, Y) }).svg, over = E(sub(c, b))[2] > .08 * S.fore, sleeve = E(sub(c, b))[2] < -.6 * S.fore ? cuff + cloths : cloths + cuff;
        limbs.push({ name: "arm" + s, arm: 1, z, behind, over, root: a, far: [c, add(c, J["hand" + s].box[0], .6 * S.hand)], high: E(c)[1] > E(J.spine(.7))[1], on: p.arm[s].on, limb: sleeve, end: outOf(mid(b, c, .78), mid(b, c, .98), 1.95 * fat, add(c, J["hand" + s].box[0], .5 * S.hand), hand.svg, hand.rows), endZ: hand.z }); }
      { // the leg: a trouser leg (or the suit), then the foot
        const g2 = s === "L" ? 1 : -1, [a, b, c] = J["leg" + s], round = mid(mid(mid(b, a, .3), mid(b, c, .3), .5), b, .6), f = J["foot" + s], z = E(a)[2] * .3 + E(b)[2] * .4 + E(c)[2] * .3, behind = z < depth(.1) - .8 || E(J.box(.1)[1])[2] > .5, sole = E(f.box[1])[2], over = suit ? E(add(f.at, f.box[0], .3 * S.foot))[2] > E(mid(b, c, .6))[2] : sole < -.35 || E(sub(c, b))[2] > .08 * S.shin, kind = suit ? "suit" : who.feet, axis = J.box(.1)[1], hangs = dot(unit(sub(b, a)), axis) < -.5 && Math.abs(E(axis)[2]) < .85;
        // a leg it stands on begins higher, along the edge of the trunk itself: so the two lines meet without a notch at the hip
        const hip0 = hangs && b[1] < a[1] - .6 * S.thigh ? [[...add(add(J.spine(.10), J.box(.10)[0], g2 * (7.25 * S.belly - 2.2 * fat)), J.box(.10)[2], .3), 2.2 * fat]] : [], n0 = hip0.length * 5;
        const rows = [row([...hip0, [...mid(a, J.spine(.10), .2), 4.7 * fat], [...mid(a, b, .45), (hangs ? 4.1 : 4.35) * fat], [...round, 3.5 * fat], [...mid(b, c, .40), 3.2 * fat], [...mid(b, c, suit ? .95 : .70), (suit ? 2.15 : 2.6) * fat]])], root = near(mid(a, b, .12), 6.4 * fat), ankle = near(c, 2.9 * fat), joined = suit && sole > -.25 && E(sub(c, b))[2] < .8 * S.shin; // the foot of the suit melts into the leg, but not when it points at us
        const col = kind === "suit" ? LEGS : kind === "bare" ? SKIN : cloth(kind === "shoe" ? who.shoes : who.socks), shin = suit || over ? [] : [row([[...mid(b, c, .72), 1.9 * fat], [...c, 1.8 * fat]], 3)], inLeg = inRows(rows), toUs = E(sub(c, b))[2] > .3 * S.shin || dot(unit(sub(c, b)), unit(sub(b, a))) < .5, inShin = inRows([rows[0].slice(n0 + 12)], 1.04);
        const foot = footOf(f, kind, col, shin, joined && over ? (X, Y) => ankle(X, Y) && inLeg(X, Y) : null), inFoot = inRows(foot.rows), hem = suit ? "" : cuffOf(mid(b, c, .76), mid(b, c, .97), 2.62 * fat, 2.5 * fat, cloth(blend(who.trousers, "#fff6e6", .25)), LEGS), far = E(sub(c, b))[2] < -.6 * S.shin, up = !behind && !far && (hangs && dot(unit(sub(c, b)), unit(sub(b, a))) < .3 || c[1] - b[1] > .3 * S.shin), leg = (far ? hem : "") + part(rows, LEGS, { shade: 2.2, art: up ? "" : fold(a, b, c, 3.3 * fat, LEGS), open: (X, Y) => (!behind && (hangs || root(X, Y)) && trunk.has(X, Y) && !(toUs && !up && inShin(X, Y))) || (joined && !over && ankle(X, Y) && inFoot(X, Y)) }).svg + (up ? part([row([[...mid(b, c, .10), 3.2 * fat], [...mid(b, c, .40), 3.2 * fat], [...mid(b, c, suit ? .95 : .70), (suit ? 2.15 : 2.6) * fat]])], LEGS, { shade: 1.6, open: (X, Y) => near(b, 3.9 * fat)(X, Y) || (joined && ankle(X, Y) && inFoot(X, Y)) }).svg : "") + (far ? "" : hem); // a shin that goes up in the air lies in front of its own thigh
        limbs.push({ name: "leg" + s, z, behind, over, hip: [mid(a, b, .12), 6.4 * fat], stands: n0 > 0, hangs, thigh: rows[0].slice(n0 ? 0 : 1, n0 + 11), limb: leg, end: foot.svg, endZ: foot.z }); }
    }
    // on: "leg" = this hand rests on top of its own leg, so it always lies over it
    for (const q of limbs) if (q.on) q.z = Math.max(q.z, limbs.find(l => l.name === q.on + q.name.slice(-1)).z + .01);

    // ---- the clothes on the trunk
    let art = "", print = ""; const light = blend(who.top, "#fff6e6", .62), waist = who.wear === "dungarees" ? .58 : .24;
    if (who.print === "dots") for (let i = 0; i < 6; i++) for (let k = 0; k < 14; k++) { const q = onTrunk(.08 + .15 * i, (k + (i % 2) * .5) * 360 / 14); if (q[2] > .1) print += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(w(.42) * Math.sqrt(q[2]))}" ry="${n(w(.42))}" fill="${light}"/>`; }
    // a stripe is a band between two rings round the tummy, so it gets narrow where the tummy turns away
    if (who.print === "stripes") for (let i = 0; i < 9; i++) { const longer = r => r.length > 59 ? r : [add(r[0], unit(sub(r[0], r[1])), w(.5)), ...r, add(r.at(-1), unit(sub(r.at(-1), r.at(-2))), w(.5))], [a, b] = [ring(.02 + .105 * i), ring(.07 + .105 * i)]; if (a.length < 4 || b.length < 4) continue; print += fill(a.length > 59 && b.length > 59 ? poly(a) + poly([...b].reverse()) : poly([...longer(a), ...longer(b).reverse()]), light, .9); }
    let low = null, high = null, strip = null, belt = ""; // low = the part of the picture under the waist, where the trunk wears the trousers
    const chestNear = E(J.box(waist)[1])[2] > 0; // the half of the trunk that is nearer to us lies over the other half
    if (!suit && E(J.box(waist)[1])[2] < .8) {
      const slab = t => { const A = onRing(t), m = A.reduce((a, q) => add(a, q, 1 / A.length), [0, 0]); const e = E(J.box(t)[1]), h = Math.hypot(e[0], e[1]), s = h > .05 ? [e[1] / h, e[0] / h] : [1, 0]; return A.map(q => { const v = sub(q, m); return t < -.3 || t > 1.2 ? add(m, v, 1.5) : add(q, s, dot(v, s) * mix(t === waist ? (chestNear ? .15 : 0) : .5, Math.min(.5, .03 + 1.6 * Math.abs(t - waist)), ss(.1, .4, Math.abs(e[2])))); }); }, region = steps => { const D = [waist, ...steps].map(slab); return D.slice(1).map((q, i) => poly(hull([...D[i], ...q]))).join(""); };
      low = region([waist - .02, .36, .24, .12, 0, -.10, -.7].filter(t => t < waist)); high = region([waist + .02, .5, .62, .74, .86, 1.0, 1.4].filter(t => t > waist)); strip = region([waist - .02, waist - .09]);
      const L2 = ring(waist - .07); if (who.wear === "set" && L2.length > 4) belt += line(soft(L2, false), LEGS.dark, w(W * .7), .6);
    }
    // the braces: in front buttoned on the bib, behind they come out of the waistband
    let braces = "", overArm = ""; const strap = Q => { const see = Q.filter(q => q[2] > .05); return see.length > 2 ? line(soft(see, false), LEGS.ink, w(1.7 + 2 * W * .8)) + line(soft(see, false), LEGS.fill, w(1.7)) : ""; };
    if (who.wear === "dungarees") for (const g of [-1, 1]) { const L = [.56, .66, .76, .86, .95].map((t, i) => onTrunk(t, g * [28, 26, 24, 24, 28][i], .2)), B = [.50, .66, .76, .86, .95].map((t, i) => onTrunk(t, g * [168, 164, 160, 155, 148][i], .3)), down2 = E(J.chest[2]); braces += strap(B); if (down2[2] < -.3 && high) overArm += cut(trunkD, strap(B.slice(1)).replaceAll('linecap="round"', 'linecap="butt"'));
      if (down2[1] < -.6 && Math.abs(down2[2]) < .35) continue; art += strap(L);
      const button = L[0][2] > .1 ? `<circle cx="${n(L[0][0])}" cy="${n(L[0][1])}" r="${n(w(.6))}" fill="${ACC.fill}" stroke="${ACC.ink}" stroke-width="${n(w(W * .7))}"/>` : ""; art += button;
      // the strap lies over the top of the sleeve, unless an arm or a hand is in front of it
      const free = limbs.filter(q => q.arm && !q.behind).every(q => [J[q.name][1], mid(J[q.name][1], J[q.name][2], .5), ...q.far].every(v => { const [x, y] = on(v); return L.every(l => Math.hypot(l[0] - x, l[1] - y) > w(3.6 * fat)); })); if (down2[2] > .6 && free) overArm += cut(trunkD, strap(L) + button); }
    if (suit) { const L = [.93, .79, .65, .51, .37, .26].map(t => onTrunk(t, 0)), see = L.filter(q => q[2] > .1); if (see.length > 1) art += line(soft(see, false), TOP.ink, w(W * .7), .55) + L.slice(0, 5).filter(q => q[2] > .1).map(q => `<circle cx="${n(q[0] - w(.85) * q[2])}" cy="${n(q[1])}" r="${n(w(.45))}" fill="${ACC.fill}" stroke="${TOP.ink}" stroke-width="${n(w(W * .6))}"/>`).join(""); }
    if (high) braces = cut(trunkD, cut(high, braces)); else braces = cut(trunkD, braces);
    // ---- the neck: short and soft, in the round edge of the cloth
    const B1 = J.box(1), collar = Array.from({ length: 32 }, (_, i) => { const a = i / 32 * 2 * Math.PI, d = M.of(B1, [Math.sin(a) * 4.0 * fat, -.8 * Math.cos(a), Math.cos(a) * 3.7 * fat]); return { p: on(add(J.spine(.97), d)), z: E(d)[2] }; }), c2 = collar.findIndex((q, i) => q.z > 0 && collar[(i + 31) % 32].z <= 0), front = []; if (c2 >= 0 && E(B1[1])[2] > -.85) for (let i = c2; collar[i % 32].z > 0 && front.length < 32; i++) front.push(collar[i % 32].p);
    // the near half of the collar lies in front of the throat. Its ends are cut straight, so they flow into the far half that is drawn already
    // (the colour goes a hair further than the ink, and again over the far half: no thin line is left where they meet)
    const nearBand = () => { if (!looksUp || front.length < 4) return band(front, false); const d = soft(front, false), ends = [[front[0], front[1]], [front.at(-1), front.at(-2)]].map(([p, q]) => { const u = unit(sub(p, q)); return line(poly([add(p, u, -w(.12)), add(p, u, w(.12))]).replace("Z", ""), ACC.fill, w(1.16)); }).join("").replaceAll('linecap="round"', 'linecap="butt"'); return band(front, false).replaceAll('linecap="round"', 'linecap="butt"') + ends; };
    const band = (pts, closed) => { const d = soft(pts, closed); return line(d, ACC.ink, w(1.2 + 2 * W * .9)) + line(d, ACC.fill, w(1.2)); }, throat = part([row([[...J.spine(.93), 3.4 * fat], [...J.spine(1), 3.2 * fat], [...add(J.neck, M.of(J.headBox, [0, .10, -.01]), S.head), 3.0 * fat]], 4)], SKIN, { flat: 1 }), looksUp = E(M.of(B1, unit([0, 3.7, .8 / fat])))[2] > .02, throatS = throat.svg + fill(throat.d, tone.shade, .30);
    // we look into the collar: the throat stands inside the ring. Otherwise the cloth lies over the throat
    // the skin of the throat shows inside the ring and on the head's side of it, never on the cloth
    const C2 = collar.map(q => q.p), headSide = () => { if (front.length < 3) return ""; const a = front[0], b = front.at(-1), u = unit(sub(b, a)), ua = E(B1[1]); let v = [-u[1], u[0]]; if (dot(v, [ua[0], -ua[1]]) < 0) v = mul(v, -1); const A = add(a, u, -w(20)), B = add(b, u, w(20)); return poly(hull([A, B, add(B, v, w(30)), add(A, v, w(30))])); };
    // the throat fills the hole of the ring (every point of the ring moved in by half the band) and goes from there to the head
    const upThroat = () => { const m = mul(C2.reduce((s, q) => add(s, q), [0, 0]), 1 / 32), r = w(.6 + W * .45), n = on(add(J.neck, M.of(J.headBox, [0, .10, -.01]), S.head)), hole = C2.map((q, i) => { const t = unit(sub(C2[(i + 1) % 32], C2[(i + 31) % 32])); let v = [-t[1], t[0]]; const deep = dot(v, sub(m, q)); if (deep < 0) v = mul(v, -1); return add(q, v, Math.min(r, Math.abs(deep))); }); return poly(hull([...hole, ...Array.from({ length: 24 }, (_, i) => add(n, [Math.cos(i * Math.PI / 12), Math.sin(i * Math.PI / 12)], w(3.0 * fat)))])); };
    const neck = looksUp ? (d => fill(soft(C2), blend(who.skin, tone.shade, .45)) + band(C2, true) + fill(d, blend(who.skin, tone.shade, .30)) + cut(headSide(), line(d, SKIN.ink, w(W * .9))))(upThroat()) : (E(B1[1])[1] < .5 && Math.abs(E(B1[1])[2]) < .7 ? band(C2, true) + fill(soft(C2), blend(who.skin, tone.shade, .30)) : "") + throatS;
    const hq = E(J.head), H = head({ ...who, toddler: old }, { ...p.face, ...o.face }, { x: P(hq)[0], y: P(hq)[1], unit: w(S.head), line: w(W), turned: M.mul(V, J.headBox), id: id + "h" }).svg;
    // from behind the arms grow out of the back: no line across the shoulder there
    const roots = limbs.filter(q => q.arm && q.behind && Math.abs(E(J.chest[0])[2]) < .62 && E(J.chest[1])[2] > -.78).map(q => near(q.root, 3.3 * fat)), thighs = limbs.filter(q => q.hangs).map(q => q.thigh), inThigh = inRows(thighs, .93);
    // a leg it stands on goes on out of the trunk: no line across it, or it looks like underpants over the trousers
    if (thighs.length) roots.push(inThigh);
    // between two legs it stands on: a small round arch, not the flat underside of the trunk
    const arch = (() => {
      if (thighs.length < 2) return ""; const [A, B] = [...thighs].sort((a, b) => a.at(-1)[0] - b.at(-1)[0]), under = Math.max(...trunk.pts.filter(q => Math.abs(q[0] - (A[0][0] + B[0][0]) / 2) < w(1.5)).map(q => q[1]));
      const inner = (T, g) => T.slice(1, -1).map((p, i) => { const u = unit(sub(T[i + 2].slice(0, 2), T[i].slice(0, 2))); return add([p[0], p[1]], [u[1] * g, -u[0] * g], p[2]); }), at = (L, y) => { const i = L.findIndex((q, j) => j && L[j - 1][1] <= y && q[1] > y); return i < 0 ? null : mid(L[i - 1], L[i], (y - L[i - 1][1]) / (L[i][1] - L[i - 1][1])); };
      const [[a, a1], [b, b1]] = [inner(A, 1), inner(B, -1)].map(L => [at(L, under + w(2)), at(L, under + w(.2))]); if (!a || !b || !a1 || !b1 || b[0] - a[0] < w(.4) || b1[0] - a1[0] < w(-1.5)) return "";
      const Q = Array.from({ length: 21 }, (_, i) => { const t = i / 20, s = 1 - t; return [0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * a1[k] + 3 * s * t * t * b1[k] + t * t * t * b[k]); });
      return fill(poly([...Q, [b[0] + w(.08), b[1] - w(.1)], [b1[0] + w(.15), under - w(.25)], [a1[0] - w(.15), under - w(.25)], [a[0] - w(.08), a[1] - w(.1)]]), LEGS.fill) + fill(pen(Q.map(q => [q[0], q[1] + w(W * .5)]), w(W), .06), LEGS.ink);
    })(), lastLeg = limbs.filter(q => q.hip && !q.behind).sort((a, b) => a.z - b.z).at(-1); if (lastLeg) lastLeg.limb += arch;
    const openAt = roots.length ? (X, Y) => roots.some(f => f(X, Y)) : null;
    const layer = c => { const e = openAt ? edge([trunk.pts], openAt, c.ink, w(W)) : { ink: line(trunkD, c.ink, w(2 * W)) }; return e.ink + fill(trunkD, c.fill) + (c === TOP && print ? cut(trunkD, print) : "") + shade(trunkD, c.dark, w(3), 1, arch ? e.arcs.filter(A => len(sub(A[0], A.at(-1))) > w(5)) : e.arcs); }; // the print belongs to the jumper, never to the trousers
    // where a trouser leg grows out of the trunk, the jumper and the waistband lie over it
    // (the print of a suit goes on over the top of a leg it stands on, or half of the lowest stripes is gone)
    const waistOver = q => { if (suit && print && q.hangs && !q.behind) return cut(trunkD, print + art); if (!low || !q.hip || q.behind || (!chestNear && !q.stands)) return ""; const [x, y] = on(q.hip[0]), r = w(q.hip[1] * 1.15); const disc = k => soft(Array.from({ length: 24 }, (_, i) => [x + Math.cos(i * 15 * R) * r * k, y + Math.sin(i * 15 * R) * r * k])); if (!chestNear) return cut(disc(1.04), cut(trunkD, cut(high, layer(TOP) + (who.wear === "dungarees" ? braces : "") + seam(strip)) + cut(strip, layer(LEGS)) + belt)); return cut(disc(1), cut(trunkD, belt) + seam(high)) + cut(disc(1.04), cut(trunkD, cut(high, layer(TOP) + (who.wear === "dungarees" ? art : "")))); };
    // the line of the waistband is the edge of the part that lies on top, so line and colour always meet
    const seam = d => cut(trunkD, line(d, LEGS.ink, w(W * 1.8)));
    const body = (!low ? layer(TOP) + braces : chestNear ? cut(low, layer(LEGS)) + cut(trunkD, belt) + seam(high) + cut(high, layer(TOP)) + braces : cut(high, layer(TOP)) + braces + seam(low) + cut(low, layer(LEGS) + cut(trunkD, belt))) + cut(trunkD, art) + cut(trunkD, fill(soft(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * Math.PI; return [P(hq)[0] + Math.cos(a) * w(S.head * .40), P(hq)[1] + w(1.6) + Math.sin(a) * w(S.head * .47)]; })), TOP.dark, .28 * ss(-2, 3, hq[2] - depth(.8) + 2))) + (lastLeg ? "" : arch);

    // ---- the soft stool it holds on to (table: { top, z, wide, deep, color })
    let stool = "", stoolFar = false;
    if (p.table) {
      const t = p.table, c = cloth(t.color || "#d8c3a5"), at = (y, k = 1) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 2 * Math.PI, f = v => Math.sign(v) * Math.pow(Math.abs(v), .38); return on([f(Math.cos(a)) * t.wide / 2 * k, y, t.z + f(Math.sin(a)) * t.deep / 2 * k]); });
      const d = soft(hull([...at(t.top - .9), ...at(t.top, .97), ...at(0)])), lid = soft(at(t.top, .97)); stoolFar = E([0, 0, t.z])[2] < E([0, 0, 0])[2] - 1;
      stool = line(d, c.ink, w(2 * W)) + fill(d, blend(c.fill, c.dark, .35)) + shade(d, c.dark, w(4)) + fill(lid, blend(c.fill, "#fff6e6", .35)) + line(lid, c.ink, w(W * .7), .5);
    }
    const between = (o.between || "") + (stoolFar ? "" : stool);
    // ---- what lies in front of what
    const G = (name, svg) => svg ? `<g id="${id}-${name}">${svg}</g>` : "", byZ = (a, b) => a.z - b.z, whole = q => G(q.name, q.over ? q.limb + waistOver(q) + q.end : q.end + q.limb + waistOver(q)), back = limbs.filter(q => q.behind).sort(byZ), fore = limbs.filter(q => !q.behind).sort(byZ), headLow = hq[2] < depth(.75) - .30 * S.head;
    const top = fore.filter(q => q.arm && q.endZ > hq[2] + .36 * S.head && q.high && q.far.some(v => { const [x, y] = on(v), [X, Y] = P(hq); return Math.hypot(x - X, y - Y) < w(S.head * .5 + S.hand * .6); })), onIt = between ? fore.filter(q => q.arm && !top.includes(q)) : [], rest = fore.filter(q => !top.includes(q) && !onIt.includes(q)), mine = back.map(whole).join(""), nk = G("neck", neck), hd = G("head", H), cl = front.length > 2 ? G("collar", nearBand()) : "";
    // arms that hang down: the collar lies over the top of the sleeves
    // (on all fours, seen a little from behind, the shoulder is nearer than the end of the collar)
    const hang = (looksUp || E(B1[1])[1] > .5 || Math.abs(E(B1[1])[2]) < .2) && ["L", "R"].every(s => dot(unit(sub(J["arm" + s][1], J["arm" + s][0])), J.chest[1]) < .25);
    const svg = (stoolFar ? stool : "") + (headLow ? mine + nk + hd + G("body", body) + cl + rest.map(whole).join("") + top.map(whole).join("") : mine + (looksUp ? G("body", body) + (hang ? "" : nk + cl) : nk + G("body", body) + (hang ? "" : cl)) + rest.map(whole).join("") + (hang ? overArm : "") + between + onIt.map(whole).join("") + (hang ? (looksUp ? nk : E(B1[1])[1] < .5 ? cut(headSide(), throatS) : "") + cl : "") + hd + top.map(whole).join(""));
    return { svg: `<g id="${id}">${defs ? `<defs>${defs}</defs>` : ""}${svg}</g>`, joints: J, sizes: S, on, spots: Object.fromEntries([["head", J.head], ["mouth", J.mouth], ["hips", p.at], ["chest", J.spine(.7)], ["handL", J.handL.at], ["handR", J.handR.at], ["footL", J.footL.at], ["footR", J.footR.at]].map(([k, q]) => [k, on(q)])) };
  }

  // ---- poses a real child of that age can do. Every number is a place or a direction in the room, in centimetres of its own size
  const both = f => ({ L: f(1), R: f(-1) });
  const POSES = {
    // from about 7 months: the legs open and flat, the back one round curve, the hands on its legs
    sit: S => { const l = S.thigh + S.shin; return { at: [0, 5.3 * S.belly, 0], root: M.x(-15), curl: 38, head: { nod: 2 }, face: { smile: .6 },
      arm: both(g => ({ on: "leg", to: [g * (S.hip + l * .20), 5.3 + S.thigh * .52, l * .40], pole: [g * .22, -.5, -1], fingers: [-g * .25, -.45, 1], palm: [-g * .15, -1, -.4], curl: .3, thumb: 0 })),
      leg: both(g => ({ to: [g * (S.hip + l * .46), 2.6 * S.fat, l * .76], pole: [g * .8, 1, 0], toes: [g * .40, 1, .25], top: [-g * .1, .22, -1] })) }; },
    // from about 8 months: on its hands and knees, the hand of one side goes forward together with the knee of the other side
    crawl: S => { const y = S.thigh + 3.0 * S.fat; return { at: [0, y, -S.back * .5], root: M.x(76), curl: -6, head: { nod: -4 }, face: { smile: .7 },
      arm: both(g => ({ to: sh => [g * (S.wide + 2.2), .26 * S.hand, sh[2] + g * 2.6 - .4], pole: [g * .5, .2, -1], fingers: [g * .10, -.10, 1], palm: [g * .22, -1, -.10], curl: .12, spread: 1.15, thumb: -.3 })),
      leg: both(g => ({ to: h => [g * (S.hip + .8), 3.2 * S.fat, h[2] - g * 2.6 - S.shin + 1], pole: [g * .15, -.6, 1], toes: [g * .05, -.46, -1], top: [0, -1, .1] })) }; },
    // from birth: on its back, the arms open beside the head, kicking. Best seen from above (tip 30 to 60)
    lie: S => ({ at: [0, 4.5 * S.fat, S.back * .35], root: M.x(-90), curl: 14, head: { rel: 1, nod: 2, turn: 0 }, face: { smile: .7 },
      arm: both(g => ({ to: sh => [g * (S.wide + S.arm * .92), 3.8 * S.fat, sh[2] - S.fore * .62], pole: [g, -.8, .8], fingers: [g * .25, .25, -1], palm: [-g * .3, 1, .2], curl: .55, thumb: .4 })),
      leg: { L: { to: h => [S.hip + 3.2, S.thigh * .95 + 2, h[2] + S.thigh * .75], pole: [.5, 1, -.7], toes: [.25, 1, .15], top: [0, .2, -1] }, R: { to: h => [-S.hip - 3.6, 5.2, h[2] + (S.thigh + S.shin) * .84], pole: [-.7, 1, 0], toes: [-.35, 1, .35], top: [0, .3, -1] } } }),
    // from about 4 months: on its tummy, the chest up on the lower arms, one foot in the air
    tummy: S => ({ at: [0, 4.9 * S.fat, -S.back * .35], root: M.x(86), curl: -42, head: { nod: -2 }, face: { smile: .6 },
      arm: both(g => ({ to: sh => [g * (S.wide + .3), .27 * S.hand, sh[2] + S.arm * .35 + S.fore * .80], pole: [g * .35, -1, -.3], fingers: [-g * .15, -.04, 1], palm: [0, -1, -.05], curl: .1, thumb: 0, spread: .8 })),
      // the raised shin goes up only half way, with a bent foot: then its sole looks back, so the leg can be read from behind too
      leg: { L: { to: h => [S.hip + 5.4, 3.0 * S.fat, h[2] - (S.thigh + S.shin) * .90], pole: [1, -.15, .2], toes: [.75, -.28, -1], top: [0, -1, .1] }, R: { to: h => [-S.hip - 4.4, 3.2 * S.fat + S.shin * .80, h[2] - S.thigh * .95 - S.shin * .50], pole: [-.4, -1, 0], toes: [-.12, -.30, -.90], top: [0, -.9, .30] } } }),
    // from about 9 months: on its feet, holding on to something low. The seat sticks out behind, the knees are bent
    hold: S => { const l = S.thigh + S.shin, y = l * .90 + 2.2 * S.fat, z = S.back * .62; return { at: [0, y, -l * .22], root: M.x(26), curl: -10, head: { nod: 0 }, face: { smile: .7 }, table: { top: y + S.back * .30, z: z + 9, wide: 46, deep: 20 },
      arm: both(g => ({ to: [g * (S.wide + 2.4), y + S.back * .30 + .27 * S.hand, z], pole: [g * .8, -1, -.5], fingers: [g * .1, -.05, 1], palm: [0, -1, -.05], curl: .12, thumb: .1, spread: .8 })),
      leg: both(g => ({ to: [g * (S.hip + 3), .28 * S.foot, -l * .10 + g * 2.2], pole: [g * .35, 0, 1], toes: [g * .35, -.03, 1], top: [0, 1, 0] })) }; },
    // from about 12 months: standing alone, the feet wide apart, the tummy in front, the arms out for balance
    stand: S => { const l = S.thigh + S.shin; return { at: [0, l * .90 + .28 * S.foot, -1], root: M.x(6), curl: -6, head: { nod: 0 }, face: { smile: .7 },
      arm: both(g => ({ to: sh => [g * (S.wide + S.arm * 1.12), sh[1] - S.arm * .42, sh[2] + S.fore * .42], pole: [g * .5, -1, -.6], fingers: [g * 1, .22, .30], palm: [g * .15, -.62, 1], curl: .15, thumb: -.2, spread: 1 })),
      leg: both(g => ({ to: [g * (S.hip + 5.2), .28 * S.foot, g * 2.2], pole: [g * .4, 0, 1], toes: [g * .40, -.03, 1], top: [0, 1, 0] })) }; },
    // the first steps, about 13 months: the hands up, the body over the standing foot, the other foot leaves the floor heel first
    steps: S => { const l = S.thigh + S.shin; return { at: [2.6, l * .93 + .28 * S.foot, 0], root: M.mul(M.z(-6), M.x(5)), curl: -4, side: -4, head: { nod: 2 }, face: { smile: 1 },
      arm: both(g => ({ to: sh => [sh[0] + g * S.arm * .74, sh[1] - S.fore * (.52 + g * .06), sh[2] + S.fore * (.96 + g * .24)], pole: [g * .8, -1, -.3], fingers: [g * .35, 1, .55], palm: [-g * .25, -.2, 1], curl: .15, thumb: 0, spread: .9 })),
      leg: { L: { to: [S.hip + 2.4, .28 * S.foot, l * .16], pole: [.3, 0, 1], toes: [.3, -.03, 1], top: [0, 1, 0] }, R: { to: [-S.hip - 3.2, .28 * S.foot + 2.6, -l * .30], pole: [-.35, 0, 1], toes: [-.3, -.55, 1], top: [0, 1, .5] } } }; },
    // from birth: asleep in somebody's arms. Here the baby itself is the room: y to its head, z out of its front, [0, 0, 0] = its hips. Say with view how it lies. The back is one soft curve, the hands lie on the chest, the legs are drawn up
    carried: S => ({ at: [0, 0, 0], root: M.one, curl: 24, head: { rel: 1, nod: 6, turn: 0, tilt: 0 }, face: { eyes: 0, smile: .35 },
      arm: { L: { to: sh => [1.6, sh[1] - S.arm * .62, sh[2] + S.arm * .66 + 2.2], pole: [1, -1, -.1], fingers: [-.75, .5, .15], palm: [-.2, -.1, -1], curl: .55, thumb: .4 }, R: { to: sh => [-2.4, sh[1] - S.arm * .22, sh[2] + S.arm * .62 + 2.4], pole: [-1, -1, -.1], fingers: [.55, .75, .1], palm: [.2, 0, -1], curl: .6, thumb: .4 } },
      leg: { L: { to: h => [h[0] + 1.4, h[1] - S.shin * .86, h[2] + S.thigh * .74], pole: [.45, .5, 1], toes: [-.1, -.7, .7], top: [0, .7, .7] }, R: { to: h => [h[0] - 1.0, h[1] - S.shin * .70, h[2] + S.thigh * .86], pole: [-.45, .6, 1], toes: [.1, -.6, .8], top: [0, .8, .6] } } }),
  };
  return { draw, bones, sizes, SIZES, WHO, POSES, both, blob, head, FACE, M, FORM, headForm, seen, soft, poly, through, fill, line, brush, blend, mix, lim, ss, n, add, sub, mul, dot, len, unit, cross, mid, R };
})();
if (typeof module !== "undefined") module.exports = Baby;
