// A flat drawn person laid over a 3D one: line, flat colours, one soft shadow. In go maps of the 3D head from one side, out comes SVG.
// It does not care who makes the maps (tools/skin-maps.py in Blender today, a mesh in the browser later) and it needs face.js only for the colours of the skin and for the words for a face.
//
//   Skin.read(info, partsPicture, depthPicture)   -> maps    the three files of tools/skin-maps.py, the pictures as Image or canvas
//   maps   { width, height, unit (pixels for one unit of the head), names ["", "face", "hair", ...], part Uint8Array (which name every pixel has, 0 = nothing there), depth Float32Array (pixels, plus = nearer),
//            points { name: [x, y, depth] }, lines { name: [[x, y, depth], ...] } }    The names of parts, points and lines: first lines of tools/skin-maps.py
//            and, if the maker knows them, brow: how thick the eyebrows are (half, in units of the head; 2.25 = the thin ones of LOOK.brow), lashes: 0 = no lash runs past the corner of the eye
//   Skin.draw(maps, person, { x, y, scale, id, look })  -> SVG    person = one of People.cast (its colours, freckles and lips count). id = a word of its own for every drawing on a page. look = the numbers of Skin.LOOK, to change some
//   Skin.colours(person)  -> { skin, hair, brows, iris, lips, ... }   every colour the drawing uses, by name. A person changes any of them with person.colours = { lips: "#c4705f" }; lines and shadows follow by themselves
//   Skin.features(person)  -> { lips: {...}, eyes: {...}, brows: {...}, nose: {...}, face: {...}, blush }   the shape of them as numbers. A person says person.features = { lips: "full", eyes: "almond" }; the words are in Skin.FEATURES, how far each number goes in Skin.LIMITS (both written in face.js)
//   Skin.LOOK    all sizes are units of the head (about 150 from chin to crown), so the drawing is the same at every size of the maps
const Skin = (() => {
  const LOOK = {
    outside: 1.95, inside: .95, lockLine: 1.15, hairLine: 1.05, down: .5, downSoft: 7, strand: 1.05, light: 1.9, rib: .9, fold: .95,      // thickness of the lines: round the person, inside, round a loose lock, hair on skin, between strands, the lighter strands, the ribs of a collar, the folds of a scarf
    smooth: 3,                                                                 // how far a traced edge is smoothed
    shadow: { skin: .27, hair: .3, cloth: .3, inside: .42, soft: 1.9 },        // how dark (0..1), how soft its edge is. There are five: hair or a scarf on the forehead, chin on the neck, bun on the hair, the inside of long hair behind the neck, and a headscarf on the part that goes round the neck
    eye: 1.06, open: 1, iris: .585, lash: 2.5, brow: 3.1, hide: [.72, .34, 50, 58], blush: .28, freckles: 22,      // iris: its half width, 1 = that of the eyeball. hide: the far eye. At least so much of its iris is seen (0..1) until it goes; so much is left when it is gone; it goes between these two turns (degrees)
    lips: [.74, .5],                                                           // how clear the colour of the lips is on the skin, upper and lower lip (0 = not to be seen, 1 = the full colour). The lower one is lighter
  };
  // different faces: the words for lips, eyes, brows, nose and face, and how far each number goes. They stand in face.js, because People.wrong and People.clean read the same list
  const { FEATURES, LIMITS } = Face;
  // what the colours of a person are mixed with to get lines, shadows and light. The only other colours in this file
  const MIX = { line: "#2a1a24", skinLine: "#3a1a1c", strand: "#3a1420", skinShade: "#d2704f", deepShade: "#54200f", shade: "#7a1f22", brow: "#2a1712", lash: "#1d1214", rim: "#1c2430", pupil: "#160f14", cream: "#fff3da", light: "#ffc98f", glow: "#c08a68", eyeWhite: "#fffaf4", glint: "#fff" };
  const n = v => Math.round(v * 10) / 10, n2 = v => Math.round(v * 100) / 100, lim = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => "#" + c.map(v => Math.round(lim(v, 0, 255)).toString(16).padStart(2, "0")).join(""), blend = (a, b, t) => hex(rgb(a).map((v, i) => mix(v, rgb(b)[i], t)));
  const pos = p => p.map(v => mix(...v)), at2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  // every colour of a person, one flat list by plain names. What the person does not set is worked out from what is set: brows from the hair, collar from the top.
  // person.colours = { any of these names: "#rrggbb" } goes before all the rest; after it come person.skin, person.top and person.portrait.colours (People.cast)
  function colours(person = {}, sheet = {}) {
    const own = person.colours || {}, was = (person.portrait && person.portrait.colours) || {}, get = (k, other) => own[k] || was[k] || other, worn = (k, other) => own[k] || sheet[k] || other;
    const skin = own.skin || person.skin || was.skin || "#f8d3bf", hair = get("hair", "#4a3428"), top = own.top || person.top || was.top || "#438396", scarf = own.scarf || get("cloth", top), tone = Face.tones(skin), trousers = worn("trousers", person.trousers || "#46587a"), shoes = worn("shoes", person.shoes || "#72625f"), sole = worn("sole", "#efeae8");
    return { skin, hair, sides: get("sides", blend(hair, skin, .13)), strands: get("strands", blend(hair, MIX.light, .34)), brows: get("brows", blend(hair, MIX.brow, .32)), lashes: get("lashes", blend(hair, MIX.lash, .74)), beard: get("beard", hair), iris: get("iris", "#5d8a94"), lips: get("lips", "#cf7f74"), blush: get("blush", tone.cheek), freckles: get("freckles", tone.spot),
      top, collar: get("collar", blend(top, MIX.cream, .10)), shirt: get("shirt", "#efe8da"), string: get("string", blend(top, MIX.cream, .5)), scarf, undercap: get("undercap", get("band", blend(scarf, MIX.line, .55))), band: get("band", blend(scarf, MIX.line, .55)),
      trousers, turnup: worn("turnup", blend(trousers, MIX.cream, .28)), shoes, sole, toecap: worn("toecap", sole), laces: worn("laces", sole), ties: get("ties", top), socks: worn("socks", "#f1ece4") };      // sides = hair cut very short, there the skin shines through. strands = the lighter ones in the hair. shirt and string = what shows in the neck of a hoodie. undercap = the cap under a headscarf, a strip of it shows over the forehead. The part of the scarf round the neck and its ends have the colour of the scarf
  }

  // the features of a person as numbers: { lips: { upper, lower, ... }, eyes: {...}, brows: {...}, nose: {...}, face: {...}, blush }
  function features(person = {}) {
    const own = person.features || {}, list = o => Object.keys(o).map(k => `"${k}"`).join(", "), known = (o, k, what) => { if (!Object.hasOwn(o, k)) throw Error(`${what} does not know ${JSON.stringify(k)}. There is: ${list(o)}`); }, num = (v, [a, b], what) => { if (typeof v !== "number" || !isFinite(v)) throw Error(`${what} must be a number from ${a} to ${b}. It is ${JSON.stringify(v)}`); return lim(v, a, b); }, all = {};
    if (typeof own !== "object" || Array.isArray(own)) throw Error(`features must be a list like { lips: "full" }. It is ${JSON.stringify(own)}`);
    for (const k in own) known(FEATURES, k, "features");
    for (const k in FEATURES) {
      const words = FEATURES[k], v = own[k] ?? (typeof words === "number" ? words : "usual"), at = `features.${k}`; if (typeof words === "number") { all[k] = num(v, LIMITS[k], at); continue; }
      if (typeof v !== "string" && (typeof v !== "object" || Array.isArray(v))) throw Error(`${at} must be a word or a list of numbers. It is ${JSON.stringify(v)}. The words: ${list(words)}`);
      const { like = "usual", ...numbers } = typeof v === "string" ? { like: v } : v; known(words, like, at); for (const q in numbers) { known(words.usual, q, at); numbers[q] = num(numbers[q], LIMITS[k][q], `${at}.${q}`); }
      all[k] = { ...words[like], ...numbers };
    }
    return all;
  }

  function read(info, partsPicture, depthPicture) {
    const w = info.width, h = info.height, bytes = im => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h).data; };
    const P = bytes(partsPicture), D = bytes(depthPicture), names = ["", ...Object.keys(info.parts)], of = new Map(names.slice(1).map((k, i) => [parseInt(info.parts[k].slice(1), 16), i + 1])), part = new Uint8Array(w * h), depth = new Float32Array(w * h);
    for (let i = 0, j = 0; i < part.length; i++, j += 4) { part[i] = of.get(P[j] << 16 | P[j + 1] << 8 | P[j + 2]) || 0; depth[i] = part[i] ? (D[j] * 256 + D[j + 1] - info.depth.zero) / info.depth.per : -1e6; }
    return { ...info, names, part, depth };
  }

  // ---- edges: the lines between the parts, as lists of points. Every piece runs from one meeting point of three parts to the next and knows the part on its left and on its right
  function trace(L, w, h, B = { left: 0, right: w, top: 0, low: h }) {
    // corners of pixels are the points (w + 1 across). across[i] = the edge from corner i to the right, down[i] = the one from corner i down. 1 = there is an edge, 2 = walked
    const W = w + 1, across = new Uint8Array(W * (h + 1)), down = new Uint8Array(W * (h + 1)), g = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : L[y * w + x], joints = [], loops = [];
    for (let y = B.top; y <= B.low; y++) for (let x = B.left, i = y * W + x, up = (y - 1) * w, my = y * w, l = 0, before = 0; x <= B.right; x++, i++) {      // l: the part on the left, before: the edge that comes from the left
      const a = y < h && x < w ? L[my + x] : 0, u = y && x < w ? L[up + x] : 0, right = a !== u ? 1 : 0, low = a !== l ? 1 : 0, all = right + low + before + (y ? down[i - W] : 0);
      if (right) across[i] = 1; if (low) down[i] = 1; if (all) (all > 2 ? joints : loops).push(i); l = a; before = right;
      if (!all && y && y < h) while (x + 1 < B.right && L[my + x + 1] === l && L[up + x + 1] === l) { x++; i++; }      // inside one part there is nothing to find
    }
    // d: 0 right, 1 down, 2 left, 3 up
    const step = [1, W, -1, -W], edge = (i, d) => d === 0 ? [across, i] : d === 1 ? [down, i] : d === 2 ? [across, i - 1] : [down, i - W], open = (i, d) => { if (d === 2 && !(i % W) || d === 3 && i < W) return 0; const [e, k] = edge(i, d); return e[k] === 1; };
    const isJoint = new Uint8Array(W * (h + 1)), out = []; joints.forEach(i => isJoint[i] = 1);
    const walk = (i0, d) => {
      const x0 = i0 % W, y0 = (i0 - x0) / W, sides = [[g(x0, y0 - 1), g(x0, y0)], [g(x0, y0), g(x0 - 1, y0)], [g(x0 - 1, y0), g(x0 - 1, y0 - 1)], [g(x0 - 1, y0 - 1), g(x0, y0 - 1)]][d], X = [x0], Y = [y0]; let i = i0;
      for (;;) { const [e, k] = edge(i, d); e[k] = 2; i += step[d]; const x = i % W; X.push(x); Y.push((i - x) / W); if (i === i0 || isJoint[i]) break; const c = [d, (d + 1) % 4, (d + 3) % 4].find(q => open(i, q)); if (c === undefined) break; d = c; }
      out.push({ X: Float64Array.from(X), Y: Float64Array.from(Y), left: sides[0], right: sides[1], from: isJoint[i0] ? i0 : -1, to: isJoint[i] ? i : -1, ring: i === i0 && !isJoint[i0] });
    };
    for (const i of joints) for (let d = 0; d < 4; d++) if (open(i, d)) walk(i, d);
    for (const i of loops) for (let d = 0; d < 2; d++) if (open(i, d)) walk(i, d);
    return out;
  }

  // a small piece of a loose lock, or a small hole, does not jump in or out while the head turns: the smaller it is, the more is taken off round its edge. Under a pixels it is gone, from big[its part] on it is whole
  function dwindle(L, w, h, big, a, kin = [], B = { left: 0, right: w, top: 0, low: h }, until = h) {      // until: only the rows above this one. kin: parts that lie on each other. Such a piece goes over into the one beside it, never into the background: the outside of the hair stays
    const last = w * until, been = new Uint8Array(last), all = new Int32Array(last), near = [1, -1, w, -w];
    const at = [], end = [], row = [], up = [], size = [], root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    for (let y = B.top, was = 0; y < Math.min(B.low, until); y++) { const now = at.length; let k = was; for (let i = y * w + B.left, e = y * w + B.right; i < e;) { const l = L[i]; let j = i + 1; while (j < e && L[j] === l) j++; const n = at.length; at.push(i); end.push(j); up.push(n); size.push(j - i); row.push(l === 0 && (y === B.top && y > 0 || y === B.low - 1 && B.low < h || B.left > 0 && i === y * w + B.left || B.right < w && j === e) ? 1 : 0);
        while (k < now && end[k] <= i - w) k++; for (let q = k; q < now && at[q] < j - w; q++) if (L[at[q]] === l) { const a = root(q), b = root(n); if (a !== b) { up[b] = a; size[a] += size[b]; row[a] |= row[b]; } } i = j; } was = now; }
    for (let n = 0; n < at.length; n++) {
      const i0 = at[n], o = root(n), l = L[i0], b = big[l]; if (!b || been[i0] || size[o] >= b || row[o]) continue; let N = 1; all[0] = i0; been[i0] = 1; const go = j => { if (!been[j] && L[j] === l) { been[j] = 1; all[N++] = j; } };
      for (let q = 0; q < N; q++) { const i = all[q], x = i % w; if (x) go(i - 1); if (x < w - 1) go(i + 1); if (i >= w) go(i - w); if (i + w < last) go(i + w); }
      if (N >= b) continue; const piece = Array.from(all.subarray(0, N)); let left = Math.round(piece.length * (1 - ss(a, b, piece.length))), rest = piece; const mine = kin[l] && piece.some(i => near.some(d => { const v = L[i + d]; return v !== l && kin[v]; })), other = j => j >= 0 && j < L.length && L[j] !== l && (!mine || kin[L[j]]);
      while (left > 0 && rest.length) { const off = [], stay = []; for (const i of rest) { const j = near.map(d => i + d).find(other); if (j === undefined || off.length >= left) stay.push(i); else off.push([i, L[j]]); } if (!off.length) break; for (const [i, v] of off) L[i] = v; left -= off.length; rest = stay; }
      // what is taken off can leave crumbs: they go too
      const keep = new Set(rest); while (keep.size) { const run = [keep.values().next().value]; keep.delete(run[0]); for (let q = 0; q < run.length; q++) for (const d of near) if (keep.delete(run[q] + d)) run.push(run[q] + d); if (run.length < a && run.length < rest.length) { const out = run.map(i => L[near.map(d => i + d).find(j => j >= 0 && j < L.length && L[j] !== l)]).find(v => v !== undefined); if (out !== undefined) for (const i of run) L[i] = out; } }
    }
  }

  // a row of numbers made smooth without getting shorter: three passes of an average, twice, and the difference put back. Rings go round, the ends of the others stay where they are
  function soften(A, r, ring) {
    const N = A.length; r = Math.min(r, ring ? (N >> 1) - 1 : N - 2) | 0; if (r < 1) return A.slice();
    const pass = S => { const o = new Float64Array(N), v = i => ring ? S[(i + N) % N] : i < 0 ? 2 * S[0] - S[-i] : i >= N ? 2 * S[N - 1] - S[2 * N - 2 - i] : S[i]; let s = 0; for (let i = -r; i <= r; i++) s += v(i); for (let i = 0; i < N; i++) { o[i] = s / (2 * r + 1); s += v(i + r + 1) - v(i - r); } return o; };
    const all = S => pass(pass(pass(S))), a = all(A), b = all(a); return a.map((v, i) => 2 * v - b[i]);
  }

  // pieces that go straight on through a meeting point are one line (the outside of a head runs on where the hairline ends). Then every line is made smooth as a whole
  function smoothAll(arcs, r0, more = () => 1, floor = 1e9) {
    const ends = new Map(), far = 9; arcs.forEach((a, k) => { for (const e of [0, 1]) { const j = e ? a.to : a.from; if (j < 0) continue; const N = a.X.length, i = e ? N - 1 : 0, o = e ? Math.max(0, N - 1 - far) : Math.min(N - 1, far); if (!ends.has(j)) ends.set(j, []); ends.get(j).push({ k, e, d: Math.atan2(a.Y[o] - a.Y[i], a.X[o] - a.X[i]), short: N < 4 }); } });
    const next = new Map(), key = (k, e) => k * 2 + e;
    for (const E of ends.values()) { const free = [...E]; while (free.length > 1) { let best = null; for (let i = 0; i < free.length; i++) for (let j = 0; j < i; j++) { const t = Math.abs(Math.abs(free[i].d - free[j].d) - Math.PI); if (!best || t < best[0]) best = [t, i, j]; } if (best[0] > 1.1) break; const [a, b] = [free[best[1]], free[best[2]]]; next.set(key(a.k, a.e), b); next.set(key(b.k, b.e), a); free.splice(best[1], 1); free.splice(best[2], 1); } }
    const done = new Uint8Array(arcs.length), joint = new Map();
    arcs.forEach((_, k0) => {
      if (done[k0]) return; let k = k0, e = 0, ring = arcs[k0].ring; const seen = new Set([k0]);                     // back to the beginning of the line
      while (!ring) { const p = next.get(key(k, e)); if (!p) break; if (p.k === k0 && seen.size && p.e === 1 && k !== undefined && seen.has(p.k)) { ring = true; k = k0; e = 0; break; } if (seen.has(p.k)) break; seen.add(p.k); k = p.k; e = 1 - p.e; }
      const list = []; for (;;) { if (done[k]) break; done[k] = 1; list.push({ k, back: e === 1 }); const p = next.get(key(k, 1 - e)); if (!p || arcs[k].ring) break; k = p.k; e = p.e; }
      let N = 0; for (const q of list) N += arcs[q.k].X.length - 1; if (!ring) N++; const X = new Float64Array(N), Y = new Float64Array(N); let i = 0;
      for (const q of list) { const a = arcs[q.k], M = a.X.length; q.at = i; for (let m = 0; m < M - 1; m++, i++) { const s = q.back ? M - 1 - m : m; X[i] = a.X[s]; Y[i] = a.Y[s]; } if (!ring && q === list[list.length - 1]) { X[i] = a.X[q.back ? 0 : M - 1]; Y[i] = a.Y[q.back ? 0 : M - 1]; } }
      const r = Math.round(r0 * Math.min(...list.map(q => more(arcs[q.k])))), A = soften(X, r, ring), B = soften(Y, r, ring); for (let q = 0; q < N; q++) if (Y[q] >= floor) { A[q] = X[q]; B[q] = Y[q]; }
      for (const q of list) { const a = arcs[q.k], M = a.X.length; for (let m = 0; m < M; m++) { const s = q.back ? M - 1 - m : m, f = ring ? (q.at + m) % N : q.at + m; a.X[s] = A[f]; a.Y[s] = B[f]; } a.free = [!next.has(key(q.k, 0)) && !a.ring, !next.has(key(q.k, 1)) && !a.ring]; }
      list.forEach((q, m) => { const a = arcs[q.k]; if (m || ring) { const j = q.back ? a.to : a.from; if (j >= 0) joint.set(j, [a.X[q.back ? a.X.length - 1 : 0], a.Y[q.back ? a.X.length - 1 : 0]]); } });
    });
    for (const a of arcs) for (const e of [0, 1]) { const j = e ? a.to : a.from, J = joint.get(j); if (!J || !a.free[e]) continue; const N = a.X.length, i = e ? N - 1 : 0, dx = J[0] - a.X[i], dy = J[1] - a.Y[i], R = Math.min(12, N - 1); for (let m = 0; m <= R; m++) { const s = e ? N - 1 - m : m, t = 1 - ss(0, R || 1, m); a.X[s] += dx * t; a.Y[s] += dy * t; } }
    return arcs;
  }
  // fewer points: only where the line bends. Gives the numbers of the points that stay
  function thin(X, Y, tol) {
    const N = X.length, keep = new Uint8Array(N); keep[0] = keep[N - 1] = 1; const S = [[0, N - 1]]; if (len([X[0], Y[0]], [X[N - 1], Y[N - 1]]) < 2 && N > 8) { const m = N >> 1; keep[m] = 1; S.pop(); S.push([0, m], [m, N - 1]); }
    while (S.length) { const [a, b] = S.pop(); if (b - a < 2) continue; const dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1; let far = 0, k = 0; for (let i = a + 1; i < b; i++) { const d = Math.abs((X[i] - X[a]) * dy - (Y[i] - Y[a]) * dx) / l; if (d > far) { far = d; k = i; } } if (far > tol || b - a > 60) { if (far <= tol) k = (a + b) >> 1; keep[k] = 1; S.push([a, k], [k, b]); } }
    const o = []; for (let i = 0; i < N; i++) if (keep[i]) o.push(i); return o;
  }
  // a soft line through points, as the C pieces of an SVG path
  const through = (P, closed) => { const N = P.length, g = i => closed ? P[(i + N) % N] : P[lim(i, 0, N - 1)]; let d = ""; for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), L = len(b, c) * .34, t = (p, q) => { const l = len(p, q) || 1; return [(q[0] - p[0]) / l * L, (q[1] - p[1]) / l * L]; }, u = t(a, c), v = t(b, e); d += `C${n(b[0] + u[0])} ${n(b[1] + u[1])} ${n(c[0] - v[0])} ${n(c[1] - v[1])} ${n(c[0])} ${n(c[1])}`; } return d; };
  const curve = (P, closed) => P.length < 2 ? "" : `M${n(P[0][0])} ${n(P[0][1])}` + through(P, closed) + (closed ? "Z" : "");
  // a line with a thickness that changes: wide(i, along 0..1) for every point
  function ribbon(P, wide) {
    const N = P.length; if (N < 2) return ""; const S = [0]; for (let i = 1; i < N; i++) S.push(S[i - 1] + len(P[i], P[i - 1])); const l = [], r = [];
    P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], h = Math.hypot(x, y) || 1, w = wide(i, S[i] / (S[N - 1] || 1), S[i], S[N - 1]) / 2; l.push([p[0] - y / h * w, p[1] + x / h * w]); r.push([p[0] + y / h * w, p[1] - x / h * w]); });
    r.reverse(); return `M${n(l[0][0])} ${n(l[0][1])}` + through(l) + `L${n(r[0][0])} ${n(r[0][1])}` + through(r) + "Z";
  }
  // the shape of some parts together (has[part] = one of them): their edges, end to end
  function outline(arcs, has) {
    const E = []; arcs.forEach(a => { const l = has[a.left], r = has[a.right]; if (!l !== !r) E.push(r ? { f: a.from, t: a.to, P: a.P, ring: a.ring } : { f: a.to, t: a.from, P: [...a.P].reverse(), ring: a.ring }); });
    let d = ""; const by = new Map(); E.forEach(e => { if (e.ring) d += curve(e.P) + "Z"; else by.set(e.f, [...(by.get(e.f) || []), e]); });
    for (const [f0, list] of by) while (list.length) { let e = list.pop(), q = `M${n(e.P[0][0])} ${n(e.P[0][1])}`; for (let guard = 0; guard < 999; guard++) { q += through(e.P); if (e.t === f0) break; const nx = by.get(e.t); if (!nx || !nx.length) break; e = nx.pop(); } d += q + "Z"; } return d;
  }
  const along = (P, m) => { if (P.length < 2) return []; const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + len(P[i], P[i - 1])); const T = S[S.length - 1], o = []; let k = 0; for (let i = 0; i < m; i++) { const s = T * i / (m - 1); while (k < P.length - 2 && S[k + 1] < s) k++; const t = (s - S[k]) / (S[k + 1] - S[k] || 1); o.push(P[k].map((v, q) => mix(v, P[k + 1][q], t))); } return o; };

  // other lips than those of the 3D head: a small skin of rows (from the upper edge over the line between the lips to the lower edge) and columns (from corner to corner), laid on the mouth and pushed out to the front where they are full
  function lipShape(M, F) {
    const U = M.unit, N = 33, [A0, T0, B0] = ["mouth", "mouth.top", "mouth.low"].map(k => M.lines[k]), m = A0.length - 1, C = M.points["eye.L.ball"], ax = M.points["eye.L.front"].map((v, i) => v - C[i]), al = Math.hypot(...ax), go = ax.map(v => v / al * U);      // go = one unit to the front
    const on = (P, f, c) => { if (f < 0) return P[0][c] + (P[1][c] - P[0][c]) * f; if (f > m) return P[m][c] + (P[m][c] - P[m - 1][c]) * (f - m); const i = Math.min(m - 1, Math.floor(f)), t = f - i, a = P[i][c], b = P[i + 1][c], z = i ? P[i - 1][c] : 2 * a - b, e = i < m - 1 ? P[i + 2][c] : 2 * b - a; return a + .5 * t * (b - z + t * (2 * z - 5 * a + 4 * b - e + t * (3 * (a - b) + e - z))); };
    const mid = m / 2, up = Math.max(0, F.upper - 1), low = Math.max(0, F.lower - 1), round = ss(1, 1.5, F.lower), bell = (u, w) => Math.exp(-u * u / w / w), flat = [], top = [], line = [], bottom = [];
    for (let j = 0; j < N; j++) {
      const u = j / (N - 1) * 2 - 1, f = mid + u * mid, g = mid + u * mid * F.wide, e = Math.max(0, 1 - u * u), a = [on(A0, g, 0), on(A0, f, 1) - F.corners * U * Math.abs(u) ** 2.5, on(A0, g, 2)];
      const hi = Math.max(0, on(A0, f, 1) - on(T0, f, 1)), lo = Math.max(0, .66 * (on(B0, f, 1) - on(A0, f, 1))), lo2 = .66 * (B0[mid][1] - A0[mid][1]) * Math.max(0, 1 - Math.abs(u) ** 2.3) ** .75, peak = (F.bow - 1) * U * (.8 * (bell(u - .26, .22) + bell(u + .26, .22)) - 1.1 * bell(u, .15));
      const h = Math.max(.12 * U * e, hi * (F.upper > 1 ? 1 + up * Math.max(0, 1.08 - 1.08 * Math.abs(u) ** 1.7) : F.upper) + peak * e), l = mix(lo, lo2, round) * F.lower, z = (P, k) => (on(P, f, 2) - on(A0, f, 2)) * k, push = (p, v) => p.map((q, i) => q + go[i] * v);
      const zt = [0, 1].map(i => i ? 0 : on(T0, f, 0) - on(A0, f, 0)), zb = on(B0, f, 0) - on(A0, f, 0);
      flat.push(a); line.push(push(a, .9 * (up + low) / 2 * e)); top.push(push([a[0] + zt[0], a[1] - h, a[2] + z(T0, 1)], -.9 * up * e)); bottom.push(push([a[0] + zb * .86, a[1] + l, a[2] + z(B0, .86)], -.6 * low * e));
    }
    // a place on a lip: v from 0 (its outer edge) to 1 (the line between the lips)
    const bulge = [3.6 * up, 4 * low], place = (k, j, v) => { const P = (k ? bottom : top)[j], Q = line[j], u = j / (N - 1) * 2 - 1, b = bulge[k] * Math.max(0, 1 - u * u) ** .8 * Math.sin(Math.PI * v ** (k ? .9 : .85)) ** .8; return P.map((p, i) => mix(p, Q[i], v) + go[i] * b); };
    const stamp = (L, depth, face, names) => {
      const w = M.width, h = M.height, R = 9, free = names.map(k => !/^(face|nose)/.test(k)); for (const k of [0, 1]) { const G = []; for (let r = 0; r <= R; r++) G.push(line.map((_, j) => place(k, j, r / R)));
        const tri = (a, b, c) => { const D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(D) < 1e-6) return; const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (!free[L[i]]) continue; const X = x + .5 - a[0], Y = y + .5 - a[1], s = (X * (c[1] - a[1]) - Y * (c[0] - a[0])) / D, t = (Y * (b[0] - a[0]) - X * (b[1] - a[1])) / D; if (s < -.01 || t < -.01 || s + t > 1.01) continue; const z = a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2]); if (depth[i] < z - U) { L[i] = face; depth[i] = z; } } };
        for (let r = 0; r < R; r++) for (let j = 0; j < N - 1; j++) { const a = G[r][j], b = G[r][j + 1], c = G[r + 1][j + 1], d = G[r + 1][j]; tri(a, b, c); tri(a, c, d); } }
    };
    return { flat, place, stamp, out: up + low > 0, full: [up, low] };
  }

  function draw(M, person, { x = 0, y = 0, scale = 1, id = "skin", look = {} } = {}) {
    const S = { ...LOOK, ...look, shadow: { ...LOOK.shadow, ...look.shadow } }, U = M.unit, HUE = colours(person, M.colours), MY = features(person), asIs = k => Object.keys(MY[k]).every(q => MY[k][q] === FEATURES[k].usual[q]), { skin, hair } = HUE, tone = Face.tones(skin), names = M.names, w = M.width, h = M.height;
    // ---- what every part is: the group it is painted with, its colour, the colour of its lines
    const GROUP = names.map(k => !k ? "" : /^(face|nose|eye)/.test(k) ? "face" : /^hair\.layer/.test(k) ? "hair" : k), kind = names.map(k => !k ? "" : /^hair/.test(k) ? "hair" : /^(face|nose|eye|ear|neck|hand|arm)/.test(k) ? "skin" : "cloth"), lock = names.map(k => /^hair\.lock/.test(k)), lies = names.map(k => /^hair\.(layer|crop)/.test(k)), scarf = names.map(k => /^(scarf|undercap|wrap|end)\b/.test(k)), worn = scarf.map((q, i) => !names[i] || !scarf.includes(true) ? 0 : !q ? 1 : /^undercap/.test(names[i]) ? 2 : 3);      // lies: hair that lies on hair, the line between the two is as strong as the step. scarf: all pieces of a headscarf. worn: the scarf (3) lies on the cap (2), and both lie on the skin and the clothes (1), from every side: so the lines between them never change their colour while the head turns
    const kindOf = G => kind[GROUP.indexOf(G)];      // the kind of a group
    const luma = v => rgb(v).reduce((a, q, i) => a + q * [.3, .59, .11][i], 0), black = luma(hair) < 50;      // in black hair a darker line is not to be seen: there the lines between the strands are lighter than the hair
    const INK = { hair: blend(hair, MIX.line, .62), skin: blend(blend(skin, tone.edge, .7), MIX.skinLine, .34) }, soft = black ? blend(hair, MIX.glow, .3) : blend(hair, MIX.strand, .42), inHair = black ? soft : INK.hair;
    const colour = k => kindOf(k) === "skin" ? skin : kindOf(k) === "hair" || /^hair/.test(k) ? (/^hair\.crop/.test(k) ? HUE.sides : hair) : HUE[/^(wrap|end)\b/.test(k) ? "scarf" : /^tie\b/.test(k) ? "ties" : k.split(".")[0]] || HUE.top, inkOf = i => INK[kind[i]] || blend(colour(names[i]), MIX.line, .6);
    // ---- a whole person: body.js draws all that is not the head, on the same edges. The lines of the head get the thickness that fits a person of that size
    const below = typeof SkinBody !== "undefined" && SkinBody.whole(M) ? SkinBody.start(M, { n, n2, lim, mix, ss, rgb, blend, len, trace, thin, curve, through, ribbon, along, soften, outline, MIX, id, skinInk: INK.skin, skinDark: blend(skin, blend(MIX.skinShade, MIX.deepShade, tone.deep), S.shadow.skin * (1 + .5 * tone.deep)), headInk: k => INK[kind[names.indexOf(k)]] }, HUE, look.body, scale) : null, Z = below ? U * below.S.face : U;
    if (below) { for (const k of ["outside", "inside", "fold"]) S[k] = below.wide(below.S[k]) / U; for (const k of ["lockLine", "hairLine", "strand", "light", "lash", "brow"]) S[k] *= below.S.face; }
    // ---- the edges. The eyes are part of the face here: they are drawn by hand further down
    const face = names.indexOf("face"), flat = names.map((k, i) => /^eye/.test(k) ? face : i), L = new Uint8Array(w * h), many = new Uint32Array(names.length), box = M.box || { left: 0, right: w, top: 0, low: h }, part = M.part; for (let y = box.top; y < box.low; y++) for (let i = y * w + box.left, e = y * w + box.right, j; i < e; i = j) { const p = part[i], l = flat[p]; for (j = i + 1; j < e && part[j] === p;) j++; if (l) L.fill(l, i, j); many[l] += j - i; }
    const LIPS = face > 0 && M.lines.mouth && !asIs("lips") ? lipShape(M, MY.lips) : null; if (LIPS && LIPS.out) { M = { ...M, depth: M.depth.slice() }; LIPS.stamp(L, M.depth, face, names); }      // full lips stand out at the edge of the face: they are added to the map, so the line round the face runs round them by itself
    if (below) below.clean(L); const speck = many.map((v, i) => i && v && v < (lock[i] ? 2 : 14) * U * U && !lies[i] ? 1 : 0); if (speck.includes(1)) for (let y = box.top; y < box.low; y++) for (let i = Math.max(1, y * w + box.left), e = y * w + box.right, l = L[i - 1]; i < e; i++) if (L[i] !== l) { if (speck[L[i]]) L[i] = l; else l = L[i]; }
    dwindle(L, w, h, names.map((_, i) => (lock[i] ? 85 : lies[i] || scarf[i] && worn[i] !== 2 ? 45 : worn[i] === 2 ? 6.5 : i ? 0 : 18) * U * U), 6 * U * U, names.map((_, i) => kind[i] === "hair" && !lock[i] || scarf[i]), box, below ? below.neck(L) : h);
    const round = Math.max(1, Math.round(S.smooth * U * .62)), arcs = smoothAll(trace(L, w, h, box), round, a => { const l = kind[a.left], r = kind[a.right], own = below && below.soft(a); if (own) return own / round; return l === "skin" && r === "skin" ? 3.5 : (l === "hair" && r === "skin" || l === "skin" && r === "hair") && !lock[a.left] && !lock[a.right] ? 2.2 : lies[a.left] && lies[a.right] ? 1.8 : Math.max(worn[a.left], worn[a.right]) > 1 ? (a.left && a.right ? 1.6 : 3.2) : 1; }, h), lab = (X, Y) => L[lim(Y | 0, 0, h - 1) * w + lim(X | 0, 0, w - 1)], dep = (X, Y) => M.depth[lim(Y | 0, 0, h - 1) * w + lim(X | 0, 0, w - 1)];
    for (const a of arcs) { a.i = thin(a.X, a.Y, .14); a.P = a.i.map(i => [a.X[i], a.Y[i]]); }
    // ---- the shape of a group: its edges, end to end
    const shapes = {}, shape = G => shapes[G] ??= outline(arcs, GROUP.map(g => g === G));
    const there = new Uint8Array(names.length); for (let y = box.top; y < box.low; y++) for (let i = y * w + box.left, e = y * w + box.right, l = -1; i < e; i++) if (L[i] !== l) there[l = L[i]] = 1;
    const groups = [...new Set(GROUP)].filter(G => G && GROUP.some((g, i) => g === G && there[i])), fill = (d, col, more = "") => d ? `<path d="${d}" fill="${col}"${more}/>` : "", body = G => fill(shape(G), colour(G), ` stroke="${colour(G)}" stroke-width="${n((kindOf(G) === "skin" ? .9 : .5) * U)}" stroke-linejoin="round"`);
    let defs = "", k = 0; const blurry = v => `filter="url(#${id}b${v})"`, clip = (d, inside) => { const q = `${id}c${k++}`; defs += `<clipPath id="${q}"><path d="${d}"/></clipPath>`; return `<g clip-path="url(#${q})">${inside}</g>`; };
    defs += [["1", S.shadow.soft], ["2", .8], ["3", .42], ["4", S.downSoft]].map(([q, v]) => `<filter id="${id}b${q}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${n(v * U)}"/></filter>`).join("");
    const dark = G => { const q = kindOf(G); if (q === "cloth") return blend(colour(G), luma(colour(G)) > 60 ? MIX.line : "#0e0a10", S.shadow.cloth); return q === "skin" ? blend(skin, blend(MIX.skinShade, MIX.deepShade, tone.deep), S.shadow.skin * (1 + .5 * tone.deep)) : blend(colour(G), MIX.shade, S.shadow.hair); };      // a shadow is the colour of the part, warmer and a little darker
    const cast = (G, on, dx, dy, a = 1) => shape(G) ? `<path d="${shape(G)}" transform="translate(${n(dx * U)} ${n(dy * U)})" fill="${dark(on)}" opacity="${a}" ${blurry(1)}/>` : "", turned = Math.abs(M.turn);
    // ---- is a point of the head seen from here, and not behind something
    const seen = (p, r = 1.5, deep = 3.2) => { const X = lim(p[0], 0, w - 1), Y = lim(p[1], 0, h - 1); let d = dep(X, Y); if (d < -1e5) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) d = Math.max(d, dep(X + a * U, Y + b * U)); return d > -1e5 && p[2] > d - deep * U; };
    // the same as a number from 0 to 1, for what may not switch on and off: it goes down while the edge that will hide the place comes closer: from 3 units before it to `past` units after it
    const clear = (p, past = 3) => { const ok = d => { const v = dep(p[0] + d, p[1]); return v > -1e5 && v - p[2] < 3.2 * U + 3 * Math.abs(d); }, on = ok(0), R = 3 * U; let d = 1; while (d < R && ok(d) === on && ok(-d) === on) d++; return ss(-past * U, R, on ? d : -d); };

    // ---- the features, drawn by hand on the named points
    const ln = (q) => M.lines[q], pt = q => M.points[q], byHand = () => {
      let o = "", net = [0, 1, 2, 3, 4].map(r => ln(`skin.${r}`)).filter(Boolean); const on = (r, u) => { const a = net[Math.floor(r)], b = net[Math.min(net.length - 1, Math.floor(r) + 1)], i = lim(Math.floor(u), 0, a.length - 2), t = u - i, v = r - Math.floor(r), p = [0, 1, 2].map(q => mix(mix(a[i][q], a[i + 1][q], t), mix(b[i][q], b[i + 1][q], t), v)); return p; };
      const turn = turned * Math.PI / 180;
      const vis = p => { const X = lim(p[0], 0, w - 1), Y = lim(p[1], 0, h - 1); return ss(8 * U, 4 * U, dep(X, Y) - p[2]) * (dep(X, Y) > -1e5); };      // 1 = seen, 0 = hidden, soft in between: nothing pops while the head turns
      for (const s of ["L", "R"]) {                                                                                               // blush: an oval that gets narrow with the cheek
        const C = pt(`cheek.${s}`); if (!C) continue; const u = s === "L" ? 19 : 5, m = on(2.1, u), see = vis(m), a = on(1, u - 1.6), b = on(1, u + 1.6), wide = Math.max(4 * U, len(a, b) * 1.05); if (see < .05) continue; defs += `<radialGradient id="${id}r${s}"><stop offset="0" stop-color="${HUE.blush}" stop-opacity="${n2(S.blush * MY.blush * see)}"/><stop offset=".55" stop-color="${HUE.blush}" stop-opacity="${n2(S.blush * MY.blush * .55 * see)}"/><stop offset="1" stop-color="${HUE.blush}" stop-opacity="0"/></radialGradient>`;
        o += `<ellipse cx="${n(m[0])}" cy="${n(m[1])}" rx="${n(wide * 1.15)}" ry="${n(12 * U)}" fill="url(#${id}r${s})"/>`;
      }
      if (person.freckles || (person.portrait && person.portrait.freckles)) { let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < S.freckles * 2; i++) { const s = i % 2 ? 1 : -1, u = 12 + s * (.5 + 5.6 * ((i >> 1) + .15 + .7 * rnd()) / S.freckles), r = .35 + 1.8 * ((i * .618) % 1) + .5 * Math.sin((u - 12) * s * .5), z = .45 + rnd() * .4, a = vis(on(r, u)), p = on(r, u), f = len(on(r, u - .3), on(r, u + .3)) / (3.3 * U); if (a > .05) o += `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="${n(z * U * lim(f, .4, 1))}" ry="${n(z * U)}" fill="${HUE.freckles}" opacity="${n2(.36 * a * ss(.1, .4, f))}"/>`; } }
      // the nose: a soft patch beside and under the tip, two nostrils, a hint of the wings. From the side its line is the edge of the face
      const tip = pt("nose.tip"), base = pt("nose.base"), hl = pt("nose.hole.L"), hr = pt("nose.hole.R"), nose = [];
      for (const [q, s] of [[hl, 1], [hr, -1]]) if (q && clear(q, 0) > .05) { const f = Math.max(.35, Math.abs(Math.cos(turn - s * .5))); nose.push(`<path d="${ribbon([[q[0] - 2.1 * U * f, q[1] + .5 * U], [q[0], q[1] - .45 * U], [q[0] + 2.1 * U * f, q[1] + .5 * U]], (i) => [.3, 1.25, .3][i] * U)}" fill="${INK.skin}" opacity="${n2(.8 * clear(q, 0))}"/>`); }
      const wl = ln("nose.wing.L")[2], wr = ln("nose.wing.R")[2], shade = (clear(base) + clear(M.turn > 0 ? wr : wl)) / 2; if (shade > .05) { const a = pos(base.map((v, i) => [v, wr[i], clear(wr)])), b = pos(base.map((v, i) => [v, wl[i], clear(wl)])); o += fill(curve([[a[0], a[1] + 1.5 * U], [tip[0], base[1] - 1.5 * U], [b[0], b[1] + 1 * U], [mix(base[0], b[0], .4), base[1] + 3.4 * U], [mix(base[0], a[0], .5), base[1] + 2.6 * U]], true), tone.shade, ` opacity="${n2(.26 * shade)}" ${blurry(2)}`); }
      for (const s of ["L", "R"]) { const W = ln(`nose.wing.${s}`), there = ss(.25, .8, W.reduce((v, p) => v + clear(p, 0) / W.length, 0)), side = ss(44, 62, turned), H = s === "L" ? hl : hr, Q = W.slice(1).map(p => [p[0], p[1]]); if (side && H) { const z = Q[Q.length - 1]; Q.push([mix(z[0], mix(z[0], H[0], .55), side), mix(z[1], z[1] + 1.1 * U, side)]); }      // from the side the wing is the only line of the nose inside the face: clearer there, and it turns in under the nostril
        if (there > .05) o += `<path d="${ribbon(Q, (i, t) => (.75 + .4 * side) * U * Math.sin(Math.PI * lim(t * .9 + .08, 0, 1)))}" fill="${INK.skin}" opacity="${n2((.55 + .25 * side) * there)}"/>`; }
      o += nose.join("");
      // the mouth: the line between the lips, and a little colour on them
      const mo = ln("mouth"), mt = ln("mouth.top"), ml = ln("mouth.low"), sight = mo.map(p => vis(p) > .4), i0 = sight.indexOf(true), i1 = sight.lastIndexOf(true);
      if (LIPS) o += mouth(vis); else if (i1 > i0) { const cutm = A => A.slice(i0, i1 + 1), lip = HUE.lips, A = cutm(mo), T = cutm(mt), B = cutm(ml), much = ss(1.5 * U, 7 * U, A.reduce((v, p, i) => i ? v + len(p, A[i - 1]) : 0, 0)); o += `<g opacity="${n2(much)}"><g ${blurry(3)}>` + fill(curve([...T.map(p => [p[0], p[1]]), ...[...A].reverse().map(p => [p[0], p[1]])], true), lip, ` opacity="${S.lips[0]}"`) + fill(curve([...A.map(p => [p[0], p[1]]), ...B.map((p, i) => [mix(A[i][0], p[0], .86), mix(A[i][1], p[1], .66)]).reverse()], true), lip, ` opacity="${S.lips[1]}"`) + "</g>";
        o += `<path d="${ribbon(along(A, 13), (i, t) => { const r = i0 ? 0 : 1, q = i1 < 8 ? 0 : 1; return U * (.35 + .95 * Math.sin(Math.PI * lim(t, .02, .98)) ** .6); })}" fill="${blend(INK.skin, lip, .22)}"/></g>`; }
      // the eyes
      for (const s of ["L", "R"]) o += eye(s);
      const heavy = ((M.brow || 2.25) / 2.25) ** .8, thick = heavy * (1 + (MY.brows.thick - 1) / heavy ** 1.5), blunt = Math.max(1, MY.brows.thick) ** 2;                                                                              // heavy brows in the 3D head are heavy here too, a little less. Made thicker or thinner, a heavy brow changes less than a light one
      for (const s of ["L", "R"]) { const B = browLine(s); let v = B.filter(p => seen(p, .6)); if (v.length < 3) continue; const near = (s === "L") !== M.turn > 0, much = near ? ss(7 * U, 15 * U, len(v[0], v[v.length - 1])) : ss(2.5 * U, 8 * U, len(v[0], v[v.length - 1])) * (1 - ss(50, 57, turned)) * (shown[s] ?? 0); if (much < .03) continue; const inner = v[0] === B[0]; v = along(v.map(p => [p[0], p[1]]), Math.round(9 * thick ** 1.4)); o += `<path d="${ribbon(v, (i, t) => S.brow * thick * U * much * (inner ? mix(.8, .2, t) * ss(-.09 / thick / blunt, .2 / thick ** 1.6, t) * 1.25 * mix(1, ss(-.05, .4, t), ss(60, 85, turned)) : mix(1, .3, t) * mix(.3, 1, ss(0, .35, t))))}" fill="${HUE.brows}"${MY.brows.clear < 1 ? ` opacity="${n2(MY.brows.clear)}"` : ""}/>`; }
      return o;
    };
    // the middle line of an eyebrow, from the nose outwards. Another shape: the points of the 3D head, moved up and down (and along the brow for its length)
    function browLine(s) {
      const B = ln(`brow.${s}`), F = MY.brows, off = MY.eyes.apart; if (asIs("brows") && !off) return B; const m = B.length - 1, C = pt(`eye.${s}.ball`), out = pt(`eye.${s}.out`).map((v, i) => v - C[i]), ol = Math.hypot(...out), a = B[0], b = B[m], N = 13, span = 32 * U;
      return Array.from({ length: N }, (_, j) => { const t = j / (N - 1), f = t * m, g = f * F.long, i = Math.min(m - 1, Math.floor(f)), i2 = Math.min(m - 1, Math.floor(g)), y = mix(B[i][1], B[i + 1][1], f - i), base = mix(a[1], b[1], t), lift = F.arch < 1 ? (y - base) * F.arch - (b[1] - a[1]) * (t - .5) * .75 * (1 - F.arch) : y - base - (F.arch - 1) * 2.1 * U * Math.sin(Math.PI * t ** 1.35);
        return [mix(B[i2][0], B[i2 + 1][0], g - i2) + out[0] / ol * off * U, base + lift - F.high * U - Math.tan(F.tilt * Math.PI / 180) * (t - .5) * span, mix(B[i2][2], B[i2 + 1][2], g - i2) + out[2] / ol * off * U]; });
    }
    // lips of another shape: the same line between them and the same colours, on the rows of lipShape. Full ones get a soft edge and a little light on the lower lip
    function mouth(vis) {
      const { flat, place, full } = LIPS, sight = flat.map(p => vis(p) > .4); let i0 = sight.indexOf(true), i1 = sight.lastIndexOf(true); if (i1 <= i0) return "";
      const u = M.turn > 0 ? 1 : -1, far = u > 0 ? 1 : -1, E = p => [p[0], p[1]], lip = HUE.lips;
      // a row from the near corner to where it goes round the far side
      const row = (k, v) => { const P = []; for (let j = i0; j <= i1; j++) P.push(place(k, j, v)); if (turned < 1) return P.map(E); let best = 0; P.forEach((p, i) => { if (p[0] * far > P[best][0] * far) best = i; }); return (far > 0 ? P.slice(0, best + 1) : P.slice(best)).map(E); };
      const end = P => far > 0 ? P[P.length - 1] : P[0], A = row(0, 1), much = ss(1.5 * U, 7 * U, A.reduce((v, p, i) => i ? v + len(p, A[i - 1]) : 0, 0)), few = P => P.length > 13 ? along(P, 13) : P;
      const area = k => { const T = row(k, 0), side = turned < 1 ? [] : [.2, .4, .6, .8].map(v => { const p = end(row(k, v)); return [p[0] + far * 1.2 * U * ss(20, 60, turned), p[1]]; }), a = few(T), b = few(A); return far > 0 ? [...a, ...side, ...[...b].reverse()] : [...a, ...[...b].reverse(), ...[...side].reverse()]; };
      const k = full.map(v => ss(0, .7, v)), up = area(0), low = area(1), edge = blend(lip, INK.skin, .45), e = end(A), over = [e[0] + far * .9 * U * ss(20, 60, turned), e[1]], long = far > 0 ? [...A, over] : [over, ...A], shine = row(1, .42);
      let o = `<g opacity="${n2(much)}"><g ${blurry(3)}>` + fill(curve(up, true), lip, ` opacity="${n2(mix(S.lips[0], .84, k[0]))}"`) + fill(curve(low, true), lip, ` opacity="${n2(mix(S.lips[1], .7, k[1]))}"`);
      [[0, k[0]], [1, k[1]]].forEach(([q, a]) => { if (a > .05) o += `<path d="${ribbon(few(row(q, 0)), (i, t) => .75 * U * Math.sin(Math.PI * lim(t, .02, .98)) ** .5)}" fill="${edge}" opacity="${n2(.5 * a)}"/>`; }); o += "</g>";
      if (k[1] > .05 && shine.length > 6) { const P = along(shine, 21).slice(6, 15); o += `<path d="${ribbon(P, (i, t) => 2.2 * U * k[1] * Math.sin(Math.PI * lim(t, .02, .98)))}" fill="${blend(lip, MIX.cream, mix(.6, .3, tone.deep))}" opacity=".5" ${blurry(2)}/>`; }
      return o + `<path d="${ribbon(along(long, 13), (i, t) => U * (.35 + .95 * Math.sin(Math.PI * lim(t, .02, .98)) ** .6))}" fill="${blend(INK.skin, lip, .22)}"/></g>`;
    }
    // The eye is drawn on the eyeball itself: every place on it is a direction (a outward, b up, the rest to the front), so its shape is right from every side and moves with the head
    const shown = {};
    // where the own line of the nose may be seen beside the far eye (0..1)
    var bared;
    function eye(s) {
      const F = MY.eyes, big = S.eye * F.size, C0 = pt(`eye.${s}.ball`), axes = ["out", "up", "front"].map(k => pt(`eye.${s}.${k}`).map((v, i) => v - C0[i])), C = C0.map((v, i) => v + axes[0][i] * F.apart * U / Math.hypot(...axes[0]) - axes[2][i] * S.eye * (F.size - 1)), r = Math.hypot(...axes[2]) * big, sgn = axes[2][0] < 0 ? -1 : 1, away = Math.acos(lim(axes[2][2] * big / r, -1, 1)), w = ss(.8, 1.5, away), far = (s === "L") === M.turn > 0;
      const at = (a, b) => { const c = Math.sqrt(Math.max(0, 1 - a * a - b * b)); return [0, 1, 2].map(i => C[i] + (axes[0][i] * a + axes[1][i] * b + axes[2][i] * c) * big); };
      // a lid is a hill between the two corners (A = across, B = up): higher = more open, a sharper foot = pointed corners, and a hood takes something off its outer half
      const lean = Math.tan(F.tilt * Math.PI / 180) * .825, A0 = -.79 * F.wide, A1 = F.wide === 1 ? .86 + .1 * w : mix(.86 * F.wide, .96 * Math.min(1, F.wide), w), B0 = -.2 - lean, B1 = .03 + lean, M1 = 32, foot = 2 ** (F.pointed * .55), low = .43 * mix(1, F.open, F.open > 1 ? .2 : .6), hill = t => .52 * S.open * F.open * (1 - F.hood * mix(.12, .55, ss(.25, .95, t))) * Math.sin(Math.PI * lim(t, 0, 1) ** .94) ** (.78 * foot), lid = (t, up) => at(mix(A0, A1, t), mix(B0, B1, t) + (up ? hill(t) : -low * Math.sin(Math.PI * lim(t, 0, 1) ** 1.04) ** (.82 * foot)));
      // the part of a lid that is seen: from the corner to where it goes round the edge of the eyeball
      const seenPart = up => { const o = []; let last = null; for (let i = 0; i <= M1; i++) { const p = lid(i / M1, up), d = p[2] - C[2]; if (last && (d > 0) !== (last[1] > 0)) { const t = last[1] / (last[1] - d); o.push(last[0].map((v, k) => mix(v, p[k], t))); } if (d > 0) o.push(p); last = [p, d]; } return o; };
      const T = seenPart(1), B = seenPart(0); if (T.length < 4 || B.length < 4) return ""; const inner = lid(0, 1)[2] > C[2], outer = lid(1, 1)[2] > C[2], ang = p => Math.atan2(p[1] - C[1], p[0] - C[0]), arc = (p, q) => { const a = ang(p); let d = ang(q) - a; d -= Math.round(d / 2 / Math.PI) * 2 * Math.PI; return [1, 2, 3, 4, 5].map(i => [C[0] + r * Math.cos(a + d * i / 6), C[1] + r * Math.sin(a + d * i / 6)]); };
      const E = p => [p[0], p[1]], ring = [...T.map(E), ...(outer ? [] : arc(T[T.length - 1], B[B.length - 1])), ...B.map(E).reverse(), ...(inner ? [] : arc(B[0], T[0]))], q = curve(ring) + "Z", xs = ring.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
      // the far eye. The bridge of the nose hides a part of it. Up to S.hide[2] degrees most of the iris is always seen: where the bridge of the 3D head hides more, the eye gives way a little (`way`): the bridge gets lower beside it, the eye narrower, and it moves out. After that it goes behind the nose, until so little is left that it would be no eye any more: then it is gone. The last bit fades within 2 degrees (one frame of a normal turn), so that nothing blinks
      let show = 1, slide = 0, slim = 1, hide = "", ridge = "", beside = null; shown[s] = 0; let nb = ln("nose.bridge"); const some = far && nb ? ss(35, 42, turned) : 0, u = M.turn > 0 ? 1 : -1, end = u > 0 ? x1 : x0, full = 1.66 * r * F.wide, R = S.iris, m = at(0, R - .535), flat = Math.sqrt(Math.cos(away) ** 2 + (.42 * Math.sin(away)) ** 2), k = Math.sqrt(1 - R * R), cx = mix(C[0] + (m[0] - C[0]) * k, C[0] + (m[0] - C[0]) * .86, w), cy = m[1], half = R * r;
      if (far && nb) { const b0 = nb[0], late = lim((turned - S.hide[2]) / (S.hide[3] - S.hide[2]), 0, 1); if (late === 1) return "";
        if (b0[1] > C[1] - r * .9) nb = [[b0[0] - u * r * .5, C[1] - r * 1.5, b0[2]], [b0[0] - u * r * .2, mix(C[1] - r * 1.5, b0[1], .55), b0[2]], ...nb];      // up to the brow the bridge gets wider
        const line = some ? along(nb, 40) : nb; let way = 0, room = 0; const low = p => { const d = (p[1] - C[1]) / r; return d < 0 || way < 0 ? 1 - ss(.7, 1.9, Math.abs(d)) : 1 - ss(0, .8, d); }, nose = arcs.filter(a => a.left && a.right && (names[a.left] === "nose") !== (names[a.right] === "nose")), reach = p => { let d = 3.2, best = 5; for (const a of nose) for (let i = 0; i < a.X.length; i++) { const q = (a.X[i] - p[0]) * u / U; if (Math.abs(q) < best && Math.abs(a.Y[i] - p[1]) < .8 && dep(a.X[i] - u * 3 * U, a.Y[i]) - dep(a.X[i] + u * 3 * U, a.Y[i]) > 10 * U) best = Math.abs(d = q); } return d; }, own0 = some ? [...soften(line.map(reach), 3, false)] : [], from = new Map(own0.map((v, i) => [line[i], mix(3.2, v, some)])), pulled = p => way > 0 ? 2.2 * way * low(p) : 0, edge = p => p[0] + u * ((from.get(p) ?? 3.2) - pulled(p) - (way < 0 ? 5 * way * low(p) : 0)) * U, place = v => { way = v; slim = Math.round(1e3 - 200 * Math.max(0, way)) / 1e3; slide = u * (way > 0 ? Math.min(1.2 * way * U, Math.max(0, room)) : 8 * way * U) + u * Math.min(0, room) * some; };
        beside = y => { let i = 1; while (i < line.length - 1 && line[i][1] < y) i++; const a = line[i - 1], b = line[i]; return mix(edge(a), edge(b), lim((y - a[1]) / (b[1] - a[1] || 1), 0, 1)); };      // the edge of the bridge at this height
        if (some) { const lidAt = P => P.reduce((a, p) => Math.abs(p[0] - cx) < Math.abs(a[0] - cx) ? p : a)[1], t0 = Math.max(cy - half * .95, lidAt(T)), t1 = Math.min(cy + half * .95, lidAt(B)), rows = [.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5].map(j => { const y = mix(t0, t1, j / 7), h = half * flat * Math.sqrt(Math.max(0, 1 - ((y - cy) / half) ** 2)); return [y, Math.max(u > 0 ? x0 : -x1, u * cx - h), Math.min(u * end, u * cx + h)]; }), whole = rows.reduce((v, q) => v + q[2] - q[1], 0), rim = arcs.filter(a => (GROUP[a.left] === "face") !== (GROUP[a.right] === "face"));
          room = rows.reduce((v, [y]) => { let d = 9 * U; for (const a of rim) for (let i = 0; i < a.X.length; i++) if (Math.abs(a.Y[i] - y) < .8 && Math.abs(a.X[i] - end) < Math.abs(d)) d = (a.X[i] - end) * u; return v + d / rows.length; }, 0) - U;      // from the eye out to the edge of the face: the eye stays inside it
          const share = v => { place(v); return rows.reduce((o, [y, a, b]) => { const go = q => u * end + (q - u * end) * slim + u * slide; return o + Math.max(0, go(b) - Math.max(go(a), u * beside(y))); }, 0) / whole / slim; }, find = (want, a, b) => { for (let i = 0; i < 14; i++) { const c = (a + b) / 2; share(c) < want ? a = c : b = c; } return (a + b) / 2; };      // the part of the iris that is seen
          const here = share(0) >= S.hide[0] ? 0 : find(S.hide[0], 0, 2); place(late ? find(mix(share(here), S.hide[1], late), -3, 2) : here); if (late) { show = lim((share(way) - S.hide[1]) / .09, 0, 1); if (show < .02) { bared = (x, y) => Math.abs(x - beside(y)) < 9 * U ? 0 : 1; return ""; } } }
        const start = end + ((u > 0 ? x0 : x1) - end) * slim + slide, cutAt = Math.max(...line.filter(p => p[1] < C[1] + r * .5).map(p => edge(p) * u)) * u; hide = `M${n(edge(line[0]))} 0` + line.map(p => `L${n(edge(p))} ${n(p[1])}`).join("") + `V${M.height}H${u > 0 ? M.width : 0}V0Z`;
        const lash = (T.find(p => (end + (p[0] - end) * slim + slide - beside(p[1])) * u > 0) || T[0])[1], cut = ss(.1, .28, (cutAt - start) * u / full), E = along((some ? line : nb).map(p => [edge(p), p[1]]), 40).filter(p => p[1] > mix(C[1] - r * .5, lash - 1.2 * U, some) && p[1] < C[1] + r * .8), own = E.findIndex(p => [1, 3, 5].some(d => names[lab(p[0] - u * d * U, p[1])] === "nose") && dep(p[0] - u * 3 * U, p[1]) - dep(p[0] + u * 5 * U, p[1]) > 10 * U); if (own >= 0) E.length = Math.min(E.length, Math.max(own + Math.round(4 * some), E.findLastIndex(p => pulled(p) > .3) + 3)); if (cut > .03 && E.length > 4) ridge = `<path d="${ribbon(E, (i, t) => .95 * U * cut * Math.sin(Math.PI * lim(t, .02, .98)) ** .8)}" fill="${INK.skin}" opacity=".7"/>`;
        if (some) bared = (x, y) => Math.abs(x - beside(y)) < 9 * U ? 1 - ss(.1, .5, pulled([0, y])) : 1; }      // the bridge of the nose in front of it: a thin line, there only while it cuts the eye, and only down to where the edge of the nose has its own line. Where the bridge is pulled back that own line would run over the eye: there it stays away
      else { const go = ss(94, 110, turned); show = 1 - ss(106, 110, turned); if (show < .02) return ""; if (go > 0) { slide = Math.sign(M.turn) * go * (x1 - x0) * .85; hide = `M0 0H${M.width}V${M.height}H0Z`; } }      // the near eye goes over the edge of the face: it slides out of sight there
      shown[s] = show; const ink = HUE.lashes, iris = HUE.iris, rim = blend(iris, MIX.rim, .42), disc = (z, dx = 0, dy = 0, thin = 1) => `<ellipse rx="${n(half * flat * z * thin)}" ry="${n(half * z)}" cx="${n(cx + dx * half * flat)}" cy="${n(cy + dy * half)}"`;
      defs += `<linearGradient id="${id}i${s}" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="${blend(iris, MIX.rim, .36)}"/><stop offset=".5" stop-color="${iris}"/><stop offset="1" stop-color="${blend(iris, MIX.cream, .34)}"/></linearGradient>`;
      const free = some ? ((end + (beside(cy - .3 * half) - slide - end) / slim) - cx) / (half * flat) * u : -9, spot = free > -.7 ? mix(-.27, u * Math.min(.55, Math.max(-.27 * u, free + .43)), some) : -.27;      // the light in the eye stays beside the bridge, it is not cut in halves
      const g = fill(q, MIX.eyeWhite) + `${disc(1)} fill="${rim}"/>${disc(.88)} fill="url(#${id}i${s})"/>${disc(.45, 0, -.02)} fill="${blend(iris, MIX.pupil, .86)}"/>${disc(.22, spot, -.3, free > -.7 ? 1 - .4 * ss(-.7, .3, free) : 1)} fill="${MIX.glint}"/>${disc(.1, .3, .34)} fill="${MIX.glint}" opacity=".8"/>`;
      let o = clip(q, g);
      // the lashes: one dark line, thick in the middle, thin at both ends. It runs a little past the outer corner, and from the side it stands out in front
      const long1 = M.lashes === 0 ? 0 : 1, L1 = T.map(p => [p[0], p[1] - .25 * U]); if (outer && long1) for (const [a, b] of [[.07, .05], [.13, .115]]) { const p = at(A1 + a * (1 - .5 * w), B1 + b + lean * 2.4 * a); L1.push([p[0], p[1] - .25 * U]); }
      const front = p => { const z = ss(.75, 1.4, away); return z > .02 ? [p[0] + sgn * (1.2 + 2.2 * long1) * U * z, p[1] - (.3 + .8 * long1) * U * z] : null; }; if (!outer) { const f = front(L1[L1.length - 1]); f && L1.push(f); } if (!inner) { const f = front(L1[0]); f && L1.unshift(f); }
      // beside the nose the lines of the lids begin where the eye comes out from behind it, thin, as at a corner of the eye
      const freed = P => { const q = some; if (!q || P.length < 2) return P; const out = p => (end + (p[0] - end) * slim + slide - beside(p[1])) * u, i = P.findIndex(p => out(p) > 0); if (i < 1) return i ? [] : P; const a = out(P[i - 1]), t = (i - 1 + a / (a - out(P[i]))) * q, j = Math.floor(t); return [P[j].map((v, k) => mix(v, P[j + 1][k], t - j)), ...P.slice(j + 1)]; };
      const L2 = along(freed(L1), 24), run = [0, 1].map(k => soften(L2.map(p => p[k]), 2, false)), long = lim(L2.reduce((a, p, i) => i ? a + len(p, L2[i - 1]) : 0, 0) / (20 * U), .5, 1); o += `<path d="${ribbon(L2.map((_, i) => [run[0][i], run[1][i]]), (i, t) => S.lash * (.8 + .2 * long1) * U * long * (.12 + .88 * Math.sin(Math.PI * lim(t ** (outer && inner ? 1.12 : 1), .01, .99)) ** .75))}" fill="${ink}"/>`;
      o += `<path d="${ribbon(along(freed(B), 12), (i, t) => .55 * U * Math.sin(Math.PI * lim(t, .02, .98)))}" fill="${INK.skin}" opacity=".38"/>`;
      const K = []; for (let i = 3; i <= 29; i++) { const t = i / 32, y = .2 + .5 * Math.sin(Math.PI * t) ** .8 + .52 * (F.open - 1) * Math.sin(Math.PI * t), p = at(mix(A0, A1, t), mix(B0, B1, t) + (F.hood ? mix(y, hill(t) + .165, F.hood * ss(-.4, .35, t)) : y)); if (p[2] > C[2] + .1 * r) K.push(p); } if (F.fold && K.length > 6 && w < .97) o += `<path d="${ribbon(along(freed(K), 12), (i, t) => .62 * U * (1 + .5 * F.hood) * Math.sin(Math.PI * lim(t, .03, .97)))}" fill="${INK.skin}" opacity="${n2(.42 * F.fold * (1 - w))}"/>`;
      if (hide) o = clip(hide, slim < 1 ? `<g transform="translate(${n(end * (1 - slim) + slide)} 0) scale(${slim} 1)">${o}</g>` : slide ? `<g transform="translate(${n(slide)} 0)">${o}</g>` : o); return show < 1 ? `<g opacity="${n2(show)}">${o + ridge}</g>` : o + ridge;
    }

    // long hair seen from the inside, behind the neck: the layers that lie deeper than the neck, from the height of the mouth down. They are in the shadow of the head
    const inside = () => {
      if (!lies.some((v, i) => v && many[i]) || !L.includes(names.indexOf("neck")) || turned > 110) return ""; const y0 = Math.round(ln("nose.bridge")[6][1]), H = h - y0, back = new Uint8Array(w * H); let N = 0;
      for (let i = y0 * w, j = 0; j < back.length; i++, j++) if (lies[L[i]] && M.depth[i] < -20 * U) { back[j] = 1; N++; }
      if (N < 60 * U * U) return ""; const d = trace(back, w, H).filter(a => a.X.length > 12 * U).map(a => curve(thin(a.X, a.Y, .6).map(i => [a.X[i], a.Y[i] + y0])) + "Z").join("");
      return clip(shape("hair"), `<path d="${d}" fill="${blend(hair, MIX.line, S.shadow.inside)}" ${blurry(2)}/>`);
    };

    // ---- paint, from the back to the front
    const mine = names.map((k, i) => !below || below.head[i]), all = groups.filter(G => (!below || mine[GROUP.indexOf(G)]) && shape(G)), skins = all.filter(G => kindOf(G) === "skin"), hairs = all.filter(G => kindOf(G) === "hair"), cloth = all.filter(G => kindOf(G) === "cloth"), big = hairs.filter(G => !/lock|down/.test(G)), over = [...big, ...cloth.filter(G => /^(scarf|band|undercap)/.test(G))]; let o = "";
    for (const G of skins) o += body(G);
    if (all.includes("neck")) { const J = ["R", "L"].map(s => ln(`jaw.${s}`)), front = 1 - ss(88, 106, turned); if (J[0] && front > .02) { const P = along([...J[0], ...[...J[1]].reverse()], 25).map(p => [p[0], p[1] + 2 * U]); o += clip(shape("neck"), `<path d="${ribbon(P, (i, t) => 21 * U * Math.sin(Math.PI * t) ** 1.3)}" fill="${dark("neck")}" opacity="${n2(front)}" ${blurry(1)}/>`); } }      // the chin on the neck: broad under the chin, gone at the ears
    if (all.includes("face")) o += clip(shape("face"), over.map(G => cast(G, "face", .4, 3, .8)).join("") + byHand());
    const behind = ss(97.9, 100, turned) * (1 - ss(160, 172, turned));      // the near ear from behind: the map's edge runs on over the cheek there, so the ear is its own ring of named points, one narrow oval that is strongest on the side of the face
    if (behind > .03) { const G = M.turn > 0 ? "ear.R" : "ear.L", q = ln(G); if (q && all.includes(G)) { const u = Math.sign(M.turn), P = along([...q, q[0]], 49).slice(0, -1).map(p => [p[0], p[1]]), top = P.reduce((b, p, i) => p[1] < P[b][1] ? i : b, 0), R = [...P.slice(top), ...P.slice(0, top), P[top]], C = pt(G), low = R.map(p => ss(-14 * U, 12 * U, p[1] - C[1])), first = R[12][0] * u > R[36][0] * u, A = R.map((p, i) => { const t = i / 48, side = first === t < .5, v = Math.sin(Math.PI * (t < .5 ? t : 1 - t) * 2); return [p[0] + u * U * (side ? 5.5 : -2.4) * v ** .7, p[1]]; });      // the rim of the ear has a thickness: the oval is wider than the flat ring
      const crease = R.map((p, i) => [p, i / 48]).filter(([, t]) => first !== t < .5).map(([p]) => [p[0] - u * 2.4 * U, p[1]]);      // the hollow between the ear and the head: that makes it an ear seen from behind
      o += clip(skins.map(shape).join(""), `<path d="${ribbon(crease.map(p => [p[0] - u * 1.6 * U, p[1]]), (i, t) => 7 * U * Math.sin(Math.PI * t) ** .8)}" fill="${dark("face")}" opacity="${n2(behind)}" ${blurry(2)}/>`);
      o += clip(skins.map(shape).join(""), `<path d="${ribbon(A, (i, t) => S.inside * U * 1.15 * behind * Math.max(first === t < .5 ? 1 : .35, low[i]) * ss(0, .06, t) * ss(1, .94, t))}" fill="${INK.skin}" opacity=".85"/>`);
      const fold = A.filter((_, i) => first === i / 48 < .5).map(p => [mix(p[0], C[0], .42), mix(p[1], C[1], .16)]);      // the back of the rim: one light line along it
      o += clip(skins.map(shape).join(""), `<path d="${ribbon(fold, (i, t) => S.inside * U * .8 * behind * ss(118, 132, turned) * Math.sin(Math.PI * lim(t, .02, .98)) ** .8)}" fill="${INK.skin}" opacity=".5"/>`); } }
    for (const G of skins.filter(q => /^ear/.test(q))) { const look = ss(2.5 * U, 7 * U, pt(G + ".out")[2] - pt(G)[2]); if (look > .03) o += clip(shape(G), ["rim", "bowl"].map((k, j) => ln(`${G}.${k}`) ? `<path d="${ribbon(along(ln(`${G}.${k}`), 16), (i, t) => S.inside * U * look * [1.15, 1][j] * Math.sin(Math.PI * lim(t, .03, .97)) ** .7)}" fill="${INK.skin}" opacity="${[.75, .6][j]}"/>` : "").join("")); }
    for (const G of cloth) o += body(G); if (shape("wrap") && shape("scarf")) o += clip(shape("wrap"), cast("scarf", "wrap", 0, 5));
    for (const G of hairs) o += /down/.test(G) ? fill(shape(G), skin, ` stroke="${skin}" stroke-width="${n(.9 * U)}"`) + clip([...skins.filter(q => !/^ear/.test(q)), G].map(shape).join(""), fill(shape(G), hair, ` opacity="${S.down}" ${blurry(4)}`)) : body(G); o += inside(); if (all.includes("hair") && all.includes("hair.knot")) o += clip(shape("hair"), cast("hair.knot", "hair", .6, 3.6, .8));
    // ---- the lines that lie on a part: between the locks of the 3D hair, a few lighter strands, the ribs of a collar. They belong to the 3D head and turn with it
    const strands = (light) => { for (const [q, P] of Object.entries(M.lines)) { const m = q.match(/^([^/]+)\/(light)?(\d+)$/); if (!m || !m[2] === light) continue; const G = names.indexOf(m[1]); if (below && !mine[G]) continue; const fold = /^(scarf|wrap|end)/.test(m[1]), rib = kind[G] === "cloth" && !fold; if (G < 0) continue; const run = []; let r = [];
      for (const p of along(P, rib ? 12 : fold ? 60 : 40)) { const ok = lab(p[0], p[1]) === G && p[2] > dep(p[0], p[1]) - 7 * U; if (ok) r.push(p); else if (r.length) { run.push(r); r = []; } } if (r.length) run.push(r);
      for (const R of run) { let T = 0; for (let i = 1; i < R.length; i++) T += len(R[i], R[i - 1]); const much = rib ? ss(1.5 * U, 6 * U, T) : ss(9 * U, 30 * U, T); if (R.length < 3 || much < .05) continue; const Q = along(R, Math.max(6, Math.round(T / (7 * U)))); if (fold) { o += `<path d="${ribbon(Q, (i, t) => S.fold * U * much * Math.sin(Math.PI * lim(mix(.02, .98, t), 0, 1)) ** .7)}" fill="${inkOf(G)}"/>`; continue; } o += `<path d="${ribbon(Q, (i, t) => U * much * (rib ? S.rib : light ? S.light : S.strand) * Math.sin(Math.PI * lim(mix(.04, .97, t), 0, 1)) ** (light ? 1.1 : .8))}" fill="${rib ? blend(colour(m[1]), MIX.line, .4) : light ? HUE.strands : soft}" opacity="${light ? .6 : .85}"/>`; } } };
    strands(true); strands(false);
    const flatOnes = o; o = "";
    // ---- the lines on the edges
    // is the ear the one in front, in the middle of this edge
    const dep0 = (l, r, a) => { let t = 0; for (let i = 3; i < a.X.length - 3; i += 5) { const tx = a.X[i + 3] - a.X[i - 3], ty = a.Y[i + 3] - a.Y[i - 3], H = Math.hypot(tx, ty) || 1; t += Math.sign(dep(a.X[i] - ty / H * U, a.Y[i] + tx / H * U) - dep(a.X[i] + ty / H * U, a.Y[i] - tx / H * U)); } return /^ear/.test(names[r]) ? t > 0 : t < 0; };
    // the line of the jaw: full under the chin, thinner towards the ear, gone just under it. From behind there is none
    const jaws = ["L", "R"].map(s => ln(`jaw.${s}`)).filter(Boolean).map(P => along(P, 24)), jawLine = (X, Y) => { let best = 1e9, u = 0; for (const P of jaws) P.forEach((p, i) => { const d = (p[0] - X) ** 2 + (p[1] - Y) ** 2 - p[2] * U * .5; if (d < best) { best = d; u = i / 23; } }); let gap = 1; while (gap < 9 && lab(X, Y + gap * U)) gap++; return ss(.1, .6, u) * (1 - ss(92, 104, turned)) * mix(1, ss(2.5, 8, gap), ss(40, 60, turned)); };      // close over the edge of the chin it goes: two lines side by side look like dirt
    // from behind only the edge of the ear on the side of the face is drawn, the rest runs on into the head
    const earBack = (X, Y, both) => { const C = pt(both.match(/ear\.[LR]/)[0]), t = ss(95, 118, turned); return mix(1, ss(-3 * U, 3 * U, (X - C[0]) * Math.sign(M.turn || 1)), t) * (1 - ss(97.9, 100, turned) * (1 - ss(166, 174, turned))); };
    const same0 = (l, r) => kind[l] === "skin" && kind[r] === "skin";
    // a line between two layers that shows only for a moment is a crumb: under a length (in units) it gets thin, so that no dirt is left in the hair. ends = is this end of the line its real end, or does it go on in the next piece
    const crumbs = (W, P, ends, least) => { for (let i = 0; i < W.length; i++) { if (W[i] < .12) continue; let j = i, T = 0; while (j + 1 < W.length && W[j + 1] >= .12) { j++; T += len(P[j], P[j - 1]); } const k = i === 0 && !ends[0] || j === W.length - 1 && !ends[1] ? 1 : ss(least * U * .45, least * U, T); if (k < 1) for (let q = i; q <= j; q++) W[q] *= k; i = j; } };
    const caps = new Map(), jobs = [], rim = new Float64Array(names.length); for (const a of arcs) for (const i of [a.left, a.right]) rim[i] += a.X.length; const slim = i => lim(2 * many[i] / (rim[i] || 1) / (2.4 * U), .3, 1);      // slim: a lock that is only just seen gets a thinner line, so that it does not pop up as a dark spot
    for (const a of arcs) {
      const N = a.X.length, l = a.left, r = a.right, out = !l || !r, me = out ? l || r : 0; if (below && (l && !mine[l] || r && !mine[r])) continue; const skinHair = !out && kind[l] !== kind[r] && (kind[l] === "hair" || kind[r] === "hair"); if (N < (out || skinHair || scarf[l] || scarf[r] ? 2 : 6)) continue;
      if (out && a.Y.every(v => v > h - 3 * U) || GROUP[l] === GROUP[r] && !/nose/.test(names[l] + names[r]) && !lies[l] && !lies[r]) continue;
      if (bared && !out && /nose/.test(names[l] + names[r])) { a.i = [...new Set([...a.i, ...a.X.map((_, i) => i).filter(i => i % 5 === 0)])].sort((p, q) => p - q); a.P = a.i.map(i => [a.X[i], a.Y[i]]); }      // more points: the line of the nose must be able to stop right beside the far eye
      // which of the two lies in front, and how far: that part gives the colour, the step gives the thickness
      const m = a.i.length, W = new Float64Array(m); let front = 0, P = a.P; const both = names[l] + names[r], STEP = /nose/.test(both) ? [8 * U, 16 * U] : /ear/.test(both) && dep0(l, r, a) ? [.8 * U, 3 * U] : same0(l, r) ? [4 * U, 10 * U] : lies[l] || lies[r] ? [.7 * U, 3.6 * U] : [1.2 * U, 5 * U]; const isLock = lock[l] || lock[r], same = kind[l] === kind[r], jaw = /neck/.test(both) && /face/.test(both);
      a.i.forEach((i, j) => { const p = Math.max(0, i - 3), q = Math.min(N - 1, i + 3), tx = a.X[q] - a.X[p], ty = a.Y[q] - a.Y[p], H = Math.hypot(tx, ty) || 1, d = 1 * U, L1 = dep(a.X[i] + ty / H * d, a.Y[i] - tx / H * d), R1 = dep(a.X[i] - ty / H * d, a.Y[i] + tx / H * d); front += Math.sign(R1 - L1); W[j] = out ? 1 : jaw ? jawLine(a.X[i], a.Y[i]) : /ear/.test(both) && same ? ss(...STEP, Math.abs(L1 - R1)) * earBack(a.X[i], a.Y[i], both) : ss(...STEP, Math.abs(L1 - R1)) * (/nose/.test(both) ? (1 - ss(46, 57, turned)) * (bared ? bared(a.X[i], a.Y[i]) : 1) : 1); });
      const ahead = skinHair && /^hair\.layer|\bhair\.layer/.test(names[l] + " " + names[r]) && (kind[l] === "skin") === front < 0 && (kind[l] === "skin" || kind[r] === "skin");      // hair hangs behind the face or the neck: then the line is that of the skin
      const f = out ? me : ahead ? (kind[l] === "skin" ? l : r) : kind[l] === "hair" && kind[r] !== "hair" ? l : kind[r] === "hair" && kind[l] !== "hair" ? r : /nose/.test(names[l] + names[r]) ? face : worn[l] && worn[r] && worn[l] !== worn[r] ? (worn[l] > worn[r] ? l : r) : front > 0 ? r : l, K = kind[f]; let wide = out ? S.outside : S.inside, ink = inkOf(f);
      if (!out && kind[l] !== kind[r] && /down/.test(both)) continue; if (!out && kind[l] !== kind[r] && (K === "hair")) { wide = S.hairLine; W.fill(1); ink = blend(INK.hair, hair, .25); } if (!out && K === "hair" && same) { ink = inHair; if (!lies[l] && !lies[r]) W.fill(1); } if (isLock) { wide = (out ? S.lockLine : S.lockLine * .85) * slim(lock[l] ? l : r); if (!out && same) continue; W.fill(1); } if (!out && K === "cloth") W.fill(1);
      const Ws = m > 4 ? soften(W, 2, false) : W; if (!out && same && K !== "cloth") crumbs(Ws, P, a.free || [1, 1], lies[l] || lies[r] ? 12 : /ear/.test(both) && /face/.test(both) ? 9 : 0); if (Math.max(...Ws) < .08) continue; const F = scarf[l] || scarf[r] ? [0, 0] : a.free || [0, 0], T = 7 * U;
      const floor = p => p[1] > h - 1.2, runs = []; let R = []; P.forEach((p, i) => { if (floor(p) && (!i || floor(P[i - 1])) && (i === m - 1 || floor(P[i + 1]))) { if (R.length) runs.push(R); R = []; } else R.push(i); }); if (R.length) runs.push(R);      // no line along the bottom of the picture
      if (out || skinHair) for (const e of [0, 1]) { const j = e ? a.to : a.from, p = P[e ? m - 1 : 0]; if (j >= 0 && !floor(p)) { const q = caps.get(j), v = { p, w: wide * lim(Ws[e ? m - 1 : 0], 0, 1), ink, K }; if (!q || v.w < q.w || v.w === q.w && K === "hair") caps.set(j, v); } }
      jobs.push({ a, P, Ws, wide, ink, runs, m, F, T, out, meet: out || skinHair });
    }
    for (const { a, P, Ws, wide, ink, runs, m, F, T, out, meet } of jobs) {
      const least = e => { const q = meet && caps.get(e ? a.to : a.from); return q ? Math.min(1, q.w / wide) : 1; }, g0 = least(0), g1 = least(1);      // where a thick line meets a thin one it gets as thin, over a short way
      for (const q of runs) { const d = ribbon(q.map(i => P[i]), (i, t, s, all) => { const e = Math.min(all * .45, T), k0 = F[0] && !out && !q[0] ? ss(-.25 * e, e, s) : q[0] ? 1 : mix(g0, 1, ss(0, e, s)), k1 = q[q.length - 1] !== m - 1 ? 1 : F[1] && !out ? ss(-.25 * e, e, all - s) : mix(g1, 1, ss(0, e, all - s)); return wide * U * lim(Ws[q[i]], 0, 1) * k0 * k1; }); if (d) o += `<path d="${d}" fill="${ink}"/>`; }
    }
    // a lock that grows out of the hair under the bun cuts the line of the bun in two: a line across its root closes the gap
    const knots = arcs.filter(a => /knot/.test(names[a.left] + names[a.right]) && kind[a.left] === "hair" && kind[a.right] === "hair" && !lock[a.left] && !lock[a.right] && a.P.length > 1), tips = knots.flatMap(a => [[a.from, a.P[0]], [a.to, a.P[a.P.length - 1]]]).filter(([j]) => j >= 0);
    tips.forEach(([j, p], i) => { let best = null; tips.forEach(([k, q], e) => { if (e > i && k !== j) { const d = len(p, q); if (d < 16 * U && (!best || d < best[0])) best = [d, q]; } }); if (best) o += `<path d="${ribbon(along([p, best[1]], 4), () => S.inside * U)}" fill="${INK.hair}"/>`; });
    for (const { p, w, ink } of caps.values()) o += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n2(w * U / 2)}" fill="${ink}"/>`;      // where two lines of the outside meet: a round joint, no step
    if (below) { const under = below.under(arcs), over = below.lines(); return `<g transform="translate(${n(x)} ${n(y)}) scale(${scale})"><defs>${defs}${below.defs}</defs>${under}${flatOnes}${o}${over}</g>`; }
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${scale})"><defs>${defs}</defs>${flatOnes}${o}</g>`;
  }
  return { read, draw, colours, features, FEATURES, LIMITS, LOOK, trace, smoothAll };
})();
if (typeof module !== "undefined") module.exports = Skin;
