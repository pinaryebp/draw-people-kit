// The things a person of the new look holds or sits on: a book, a cup, a phone, a table, a chair, a ball, and the baby. They are drawn flat, with the same ink line, and every place of them knows how near it is:
// so a finger lies on the book, the book on the sweater, and the other hand behind it. Where the things are in every frame says the movement file (friends-3d/everyday.js). Load skin.js, body.js, live.js first, and drawing/baby.js for a baby.
//
//   const cam = SkinThings.camera({ turn, above, far, c, k });       the camera of SkinLive for places in metres. c = the place it looks at, k = pixels for a metre there. In the axes of the person: turn, c and the things all count from him
//       cam.spot([x, y, z]) -> [pixels right and down from the middle of the picture, how near it is, pixels for a metre there]
//   await SkinThings.draw(ctx, { list, frame, cam, x, y, person: { c, M, x0, y0, skin }, tall, sharp })
//       paints the things that are behind the person, the person, and what is in front.   list = the things   x, y = the middle of the picture on ctx   c = the person drawn on a canvas of its own (Skin.draw of the maps M), x0, y0 = where that canvas lies on ctx
//       tall, sharp: the person is tall * sharp pixels high; sharp = how much larger than the final picture we draw.   gives { near }: how near the things are, for every pixel of ctx
//   A thing:
//   { form: "box" | "round" | "ball", size: [wide, deep, high] in metres ("round" = like a glass, narrow = how wide it is below, 1 = the same; "ball": narrow = the same for its right end), colour, top = the colour of its upper side, round = metres of round corners, lines, ink = how thick its lines are (1; a sheet of paper .4), order = what is painted later (below 0 = furniture: there the place says it), at: [middle, its left, its back, its up] for every frame, or one for all }
//   { form: "baby", who, pose, big } = the baby of src/drawing/baby.js. Its middle is its hips, its up is where its head is; big = 1.2: a fifth larger than a real one, next to these people with their big heads
const SkinThings = (() => {
  const INK = "#21161a", sheetOf = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const picture = async (svg) => { const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })), img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(Error("a picture did not load")); img.src = url; }); URL.revokeObjectURL(url); return img; };
  function camera({ turn, above = 0, far, c, k }) {
    const R = Math.PI / 180, a = turn * R, b = above * R;
    const spot = ([X, Y, Z]) => { X -= c[0]; Y -= c[1]; const f = -Y, z = Z - c[2], side = X * Math.cos(a) + f * Math.sin(a), front = f * Math.cos(a) - X * Math.sin(a), near = front * Math.cos(b) + z * Math.sin(b), up = z * Math.cos(b) - front * Math.sin(b), m = far / (far - near) * k; return [side * m, -up * m, near, m]; };
    const eye = [-Math.sin(a) * Math.cos(b), -Math.cos(a) * Math.cos(b), Math.sin(b)].map((v, i) => v * far + c[i]); // where it stands
    const see = ([X, Y, Z]) => { const f = -Y, side = X * Math.cos(a) + f * Math.sin(a), front = f * Math.cos(a) - X * Math.sin(a); return [side, Z * Math.cos(b) - front * Math.sin(b), front * Math.cos(b) + Z * Math.sin(b)]; }; // a direction: right, up, to us
    return { spot, eye, see };
  }
  const FORMS = {
    box: ({ size: [w, d, h], round = 0 }) => { const c = round ? [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b], q) => [0, 1, 2, 3, 4].map((i) => { const v = (q + i / 4) * Math.PI / 2; return [a * (w / 2 - round) + round * Math.cos(v), b * (d / 2 - round) + round * Math.sin(v)]; })) : [[w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2], [w / 2, -d / 2]]; return pillar(c, c, h, !round); },
    round: ({ size: [w, d, h], narrow = 1 }) => { const c = (k) => Array.from({ length: 28 }, (_, i) => [w / 2 * k * Math.cos(i * Math.PI / 14), d / 2 * k * Math.sin(i * Math.PI / 14)]); return pillar(c(narrow), c(1), h, false); },
    ball: ({ size: [w, d, h], narrow = 1 }) => { const N = 48, V = 16, P = [], F = []; for (let j = 0; j <= V; j++) for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, b = (j / V - .5) * Math.PI; const u = Math.cos(a) * Math.cos(b), k = narrow + (1 - narrow) * (u + 1) / 2; P.push([w / 2 * u, d / 2 * k * Math.sin(a) * Math.cos(b), h / 2 * k * Math.sin(b)]); } for (let j = 0; j < V; j++) for (let i = 0; i < N; i++) F.push({ is: [j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i] }); return { P, F }; },
  };
  const pillar = (low, high, h, edges) => { const n = low.length, P = [...low.map((q) => [...q, -h / 2]), ...high.map((q) => [...q, h / 2])], I = low.map((_, i) => i); return { P, F: [...I.map((i) => ({ is: [i, (i + 1) % n, n + (i + 1) % n, n + i], line: edges })), { is: I, line: true }, { is: I.map((i) => n + i), line: true, top: true }] }; };
  const hull = (Q) => { const s = [...Q].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (l) => { const o = []; for (const p of l) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...half(s), ...half(s.reverse())]; };
  // what is painted first. Two things of which one is furniture (order below 0): look for a flat side of one of them that has the other thing whole behind it; the thing on the side of the camera comes later.
  // That is right from every side, the middles of the things are not (a chair seat is large, a table leg thin). Things in a hand keep their order, and so do two that go into each other
  const TOUCH = .008; // metres: a leg goes a little into its table
  function inOrder(all, eye) {
    const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], less = (u, v) => u.map((n, i) => n - v[i]);
    for (const a of all) { a.pts = a.f.P.map(a.put); a.on = a.pts.map(a.flat); a.box = [0, 1].flatMap((i) => [Math.min(...a.on.map((q) => q[i])), Math.max(...a.on.map((q) => q[i]))]); }
    const later = (a, b) => { // 1: a hides b, -1: b hides a, 0: neither, or nobody can say
      if (a.box[1] < b.box[0] || b.box[1] < a.box[0] || a.box[3] < b.box[2] || b.box[3] < a.box[2]) return 0; let best = -TOUCH, says = 0;
      for (const [p, q, side] of [[a, b, 1], [b, a, -1]]) for (const n of p.axes) { const along = (o) => { const v = o.pts.map((w) => dot(less(w, p.o), n)); return [Math.min(...v), Math.max(...v)]; }, P = along(p), Q = along(q), e = dot(less(eye, p.o), n);
        for (const [gap, middle, up] of [[Q[0] - P[1], (Q[0] + P[1]) / 2, 1], [P[0] - Q[1], (P[0] + Q[1]) / 2, -1]]) if (gap > best) { best = gap; says = (e - middle) * up > 0 ? -side : side; } }
      return says; };
    const n = all.length, waits = all.map(() => new Set()); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if ((all[i].t.order || 0) < 0 || (all[j].t.order || 0) < 0) { const l = later(all[i], all[j]); if (l > 0) waits[i].add(j); else if (l < 0) waits[j].add(i); }
    const left = all.map((_, i) => i), out = []; while (left.length) { const k = Math.max(0, left.findIndex((i) => !left.some((j) => waits[i].has(j)))), [i] = left.splice(k, 1); out.push(all[i]); } return out;
  }
  // all things of one frame on a canvas of w x h pixels, the middle of the picture at (x, y), and how near they are at every pixel
  function things(list, frame, cam, w, h, x, y, line) {
    const c = sheetOf(w, h), k = c.getContext("2d"), near = new Float32Array(w * h).fill(-1e9), { eye, spot } = cam;
    const flat = ([X, Y, Z]) => { const q = spot([X, Y, Z]); return [x + q[0], y + q[1], q[2]]; }, trace = (Q, close = true) => { k.beginPath(); Q.forEach((q, i) => i ? k.lineTo(q[0], q[1]) : k.moveTo(q[0], q[1])); if (close) k.closePath(); }, cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], less = (u, v) => u.map((n, i) => n - v[i]), dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const all = list.filter((t) => t.form !== "baby").map((t) => { const at = Array.isArray(t.at[0][0]) ? t.at[frame] : t.at; if (!at) return; const [o, X, Y, Z] = at, big = t.grow ? t.grow[frame] : 1; if (big < .02) return; const put = (v) => o.map((n, i) => n + (X[i] * v[0] + Y[i] * v[1] + Z[i] * v[2]) * big); return { t, o, put, flat, axes: [X, Y, Z], f: FORMS[t.form](t), near: flat(o)[2] }; }).filter(Boolean).sort((q, r) => (q.t.order || 0) - (r.t.order || 0) || q.near - r.near);
    k.lineJoin = k.lineCap = "round"; k.strokeStyle = INK;
    for (const { t, o, put, f } of inOrder(all, eye)) {
      const P = f.P.map(put), Q = P.map(flat), seen = f.F.filter(({ is }) => { const m = is.reduce((v, i) => v.map((n, j) => n + P[i][j] / is.length), [0, 0, 0]); let n = [0, 0, 0]; for (let i = 1; i < is.length - 1; i++) n = n.map((v, j) => v + cross(less(P[is[i]], P[is[0]]), less(P[is[i + 1]], P[is[0]]))[j]); if (dot(n, less(m, o)) < 0) n = n.map((v) => -v); return dot(n, less(eye, m)) > 0; });
      const ink = line * (t.ink || 1); trace(hull(Q)); k.fillStyle = t.colour; k.fill(); k.lineWidth = ink; k.stroke();
      for (const { is, line: edge, top } of seen) if (edge) { trace(is.map((i) => Q[i])); if (top && t.top) { k.fillStyle = t.top; k.fill(); } k.lineWidth = ink * .8; k.stroke(); }
      for (const L of t.lines || []) { const W = L.map(put); let on = []; const end = () => { if (on.length > 1) { trace(on, false); k.lineWidth = ink * .7; k.stroke(); } on = []; }; for (const v of W) if (t.form !== "ball" || dot(less(v, o), less(eye, v)) > 0) on.push(flat(v)); else end(); end(); }
      for (const { is } of seen) for (let i = 1; i < is.length - 1; i++) { const [A, C, D] = [Q[is[0]], Q[is[i]], Q[is[i + 1]]], e = (C[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (C[1] - A[1]); if (Math.abs(e) < 1e-6) continue; const x0 = Math.max(0, Math.floor(Math.min(A[0], C[0], D[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(A[0], C[0], D[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], C[1], D[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(A[1], C[1], D[1])));
        for (let v = y0; v <= y1; v++) for (let u = x0; u <= x1; u++) { const s = ((u - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (v - A[1])) / e, r = ((C[0] - A[0]) * (v - A[1]) - (u - A[0]) * (C[1] - A[1])) / e; if (s >= -.01 && r >= -.01 && s + r <= 1.01) near[v * w + u] = A[2] + s * (C[2] - A[2]) + r * (D[2] - A[2]); } }
    }
    return { c, near };
  }
  // the baby, on top of the other things. It is a drawing, so how near each of its places is comes from round balls inside it: the head, the trunk, the arms and the legs
  async function baby(t, frame, cam, T, x, y, line) {
    const [o, X, Y, Z] = Array.isArray(t.at[0][0]) ? t.at[frame] : t.at, w = T.c.width, h = T.c.height, { spot, see } = cam, m = spot(o), big = t.big || 1.2, back = Y.map((n) => -n);
    const V = [X, Z, back].map(see), size = m[3] * big;
    const q = Baby.draw(t.who, t.pose || "carried", { x: x + m[0], y: y + m[1], size, view: V, line, id: "baby" }), { joints: J, sizes: S } = q, k = T.c.getContext("2d"), own = sheetOf(w, h), d = own.getContext("2d"); d.drawImage(await picture(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${q.svg}</svg>`), 0, 0); k.drawImage(own, 0, 0);
    const balls = [], ball = (p, r) => { const v = Baby.M.of(V, p); balls.push([x + m[0] + v[0] * size / 100, y + m[1] - v[1] * size / 100, m[2] + v[2] * big / 100, r * size / 100, r * big / 100]); }, row = (p, q, r) => { for (let i = 0; i <= 4; i++) ball(p.map((n, j) => n + (q[j] - n) * i / 4), r); };
    ball(J.head, S.head * .52); for (let i = 0; i <= 6; i++) ball(J.spine(i / 6), (i < 5 ? 6.4 : 5) * S.belly); for (const s of ["L", "R"]) { const [A, B, C] = J["arm" + s], [D, E, F] = J["leg" + s]; row(A, B, 2.6); row(B, C, 2.2); row(D, E, 3.6); row(E, F, 2.8); }
    const pic = d.getImageData(0, 0, w, h).data; for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) if (pic[(v * w + u) * 4 + 3]) { let on = -1e9, by = 1e9, at = -1e9; for (const [X, Y, n, r, deep] of balls) { const e = ((u - X) ** 2 + (v - Y) ** 2) / (r * r); if (e < 1) on = Math.max(on, n + deep * Math.sqrt(1 - e)); else if (e < by) { by = e; at = n; } } T.near[v * w + u] = on > -1e9 ? on : at; }
  }
  // where the things of one frame lie, in pixels from the middle of the picture: [left, top, right, low]
  function box(list, frame, cam) {
    const b = [1e9, 1e9, -1e9, -1e9], put = (p) => { const [x, y] = cam.spot(p); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); };
    for (const t of list) { const at = Array.isArray(t.at[0][0]) ? t.at[frame] : t.at; if (!at) continue; const [o, ...A] = at, s = t.form === "baby" ? [1.2, 1.2, 1.2].map((v) => v * (t.big || 1.2)) : t.size; for (const i of [-.5, .5]) for (const j of [-.5, .5]) for (const k of [-.5, .5]) put(o.map((n, q) => n + A[0][q] * s[0] * i + A[1][q] * s[1] * j + A[2][q] * s[2] * k)); for (const v of (t.lines || []).flat()) put(o.map((n, q) => n + A[0][q] * v[0] + A[1][q] * v[1] + A[2][q] * v[2])); }
    return b;
  }
  async function draw(on, { list, frame, cam, x, y, person: { c, M, x0, y0, skin: skinColour }, tall, sharp }) {
    const W = on.canvas.width, H = on.canvas.height;
    const T = things(list, frame, cam, W, H, x, y, 1.7 * sharp * Math.max(.75, Math.min(1.6, tall / 660)));
    for (const t of list) if (t.form === "baby") await baby(t, frame, cam, T, x, y, 1.15 * sharp * Math.max(.75, Math.min(1.6, tall / 660)));
    on.drawImage(T.c, 0, 0); on.drawImage(c, x0, y0);
    // over the person only where the thing is nearer. Both count a little wider than they are, so the ink line of a hand in front of a thing stays whole, and that of a thing in front of a sleeve too
    const r = Math.max(1, Math.round(tall * sharp / 800)), ring = [[0, 0], ...[r, r / 2].flatMap((q) => [[q, 0], [-q, 0], [0, q], [0, -q], ...(r > 1 ? [[q, q], [q, -q], [-q, q], [-q, -q]].map((o) => o.map((n) => n * .7)) : [])])].map((o) => o.map(Math.round));
    const edge = [], t2 = T.c.getContext("2d"), d = t2.getImageData(0, 0, W, H), wide = (get) => (u, v) => { let m = -1e9; for (const [i, j] of ring) m = Math.max(m, get(u + i, v + j)); return m; }, his = wide((u, v) => { u -= x0; v -= y0; if (u < 0 || v < 0 || u >= M.width || v >= M.height) return -1e9; const o = v * M.width + u; return M.part[o] ? M.depth[o] / M.scale : -1e9; }), its = wide((u, v) => u < 0 || v < 0 || u >= W || v >= H ? -1e9 : T.near[v * W + u]);
    // the baby is soft: where a hand and the baby press on each other, the edge between them is one calm line (what most places round it say), not every bump of the two
    let over = new Uint8Array(W * H); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) if (d.data[(v * W + u) * 4 + 3] && his(u, v) + .003 > its(u, v)) over[v * W + u] = 1;
    const soft = list.some((t) => t.form === "baby"); if (soft) { const R = Math.round(tall * sharp / 130), old = over, sum = new Int32Array((W + 1) * (H + 1)), all = new Int32Array((W + 1) * (H + 1)); for (let v = 0; v < H; v++) for (let u = 0, a = 0, b = 0; u < W; u++) { a += old[v * W + u]; b += d.data[(v * W + u) * 4 + 3] ? 1 : 0; const i = (v + 1) * (W + 1) + u + 1; sum[i] = sum[i - W - 1] + a; all[i] = all[i - W - 1] + b; } const box = (S, u, v) => { const a = Math.max(0, u - R), b = Math.min(W, u + R + 1), c = Math.max(0, v - R) * (W + 1), e = Math.min(H, v + R + 1) * (W + 1); return S[e + b] - S[e + a] - S[c + b] + S[c + a]; }; over = old.map((q, i) => { const u = i % W, v = (i - u) / W; if (!d.data[i * 4 + 3] || his(u, v) < -1e8) return q; return 2 * box(sum, u, v) > box(all, u, v) ? 1 : 0; }); }
    for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const o = (v * W + u) * 4 + 3; if (over[v * W + u]) { d.data[o] = 0; if (/^hand/.test(M.names[M.part[(v - y0) * M.width + u - x0]])) edge.push([u, v]); } } t2.putImageData(d, 0, 0); on.drawImage(T.c, 0, 0);
    // a finger that bends round a thing has no ink line where it comes in front of it, only the colour of the palm behind it: that line is added here
    const his2 = c.getContext("2d").getImageData(0, 0, M.width, M.height).data, light = (u, v) => { const o = ((v - y0) * M.width + u - x0) * 4; return his2[o] + his2[o + 1] + his2[o + 2]; }, skin = [1, 3, 5].map((i) => parseInt((skinColour || "#d99a6c").slice(i, i + 2), 16)), full = skin.reduce((a, b) => a + b);
    on.fillStyle = `rgb(${skin.map((v, i) => Math.round(v * [.62, .45, .4][i]))})`; for (const [u, v] of edge) if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => d.data[((v + j) * W + u + i) * 4 + 3] > 99) && (soft || ring.every(([i, j]) => light(u + i, v + j) > .8 * full))) { on.beginPath(); on.arc(u + .5, v + .5, Math.max(.9, r * .8), 0, 7); on.fill(); }
    return T;
  }
  return { camera, draw, box, picture, sheetOf };
})();
if (typeof module !== "undefined") module.exports = { SkinThings };
