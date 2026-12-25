// The body of a flat drawn person: hands, clothes and shoes under the head of skin.js, in the same hand. Skin.draw() calls it by itself for the maps of a whole person (tools/skin-body-maps.py); nobody else needs it.
// Load it after skin.js. Every size in LOOK is in "lines": 1 = one pixel of a person drawn 900 pixels high. So the lines go with the size of the person, not with the size of the map.
const SkinBody = (() => {
  const LOOK = {
    outside: 3.1, inside: 1.9, hand: 2.5, finger: 1.75, front: 2.3, rib: .9, fold: 1.7, lace: 3, string: 1, least: .9,      // thickness of the lines: round the person, inside, round a hand, between fingers, round an arm in front of the body, the ribs, the folds, the laces, round the strings of a hood. least: no line is thinner than this many pixels of the finished drawing
    smooth: { cloth: 4.2, leg: 12, hand: 3, shoe: 3.2 },                              // how far a traced edge is smoothed
    shade: .3, fall: [2.8, 6], hem: 5, far: .3,                                      // how dark a shadow is, how far that of an arm falls to the right and down and that of the hem down, how much darker the far leg is
    slit: 2.6, side: 3.4, sliver: 3, strip: 7,                                               // a gap between two fingers that is thinner than this becomes one line. side: the same between an arm and the body. sliver: of an arm or a leg that lies behind another nothing is seen when it looks out by less than this, or nowhere by more than strip
    bend: [40, 62],                                                            // from how many degrees on an elbow or a knee has its two folds, and where they are full
    lining: .5, peep: 4.5, vent: .5,                                             // a long top that is open below, a skirt, a coat: how much darker its inside is, how far the inside must look out to be seen at all, and how far beside the slit in its side (cm) the hem is left as it is
    face: 1.45,                                                                // how much thicker the lines of the face are than on a head alone
  };
  const HEAD = /^(face|nose|eye|ear|neck|hair|scarf|undercap|band|beard|tie)/, ring = P => P.length > 2;
  // which side of the clothes: L and R of the person
  const sideOf = k => (k.match(/\.([LR])(\.|$)/) || [])[1] || "";
  const whole = M => M.names.some(k => /^(top|trousers|shoe|hand)\./.test(k));

  function start(M, kit, HUE, look = {}, scale = 1) {
    const { n, n2, lim, mix, ss, rgb, blend, len, trace, thin, curve, through, ribbon, along, soften, MIX } = kit, S = { ...LOOK, ...look }, names = M.names, w = M.width, h = M.height, E = M.scale * 1.75 / 900, CM = M.scale / 100, at = k => names.indexOf(k), wide = v => Math.max(v * E, S.least / scale);
    const head = names.map(k => HEAD.test(k)), hand = names.map(k => (k.match(/^hand\.[LR]/) || [""])[0]), side = names.map(sideOf), what = names.map(k => k.split(".")[0]);
    // SUIT: top, trousers and feet are one piece of cloth (the sleepsuit of a baby). Then no edge, no shadow and no other colour divides them
    const SUIT = !!M.suit;
    // what is painted as one piece: the whole sweater, a trouser leg, one hand
    const GROUP = names.map((k, i) => !k || head[i] ? "" : hand[i] ? hand[i] : /^(top\.body|top\.arm|hood|pocket)/.test(k) || SUIT && /^(trousers|shoe)/.test(k) ? "top" : /^(cuff|top\.hem|collar)/.test(k) ? "rib" : /^(trousers|turnup|shoe)/.test(k) ? k : k);
    const base = i => hand[i] || what[i] === "ankles" ? HUE.skin : GROUP[i] === "top" ? HUE.top : GROUP[i] === "rib" ? HUE.collar : what[i] === "string" ? HUE.string : /^shoe\.sole/.test(names[i]) ? HUE.sole : /^shoe\.toecap/.test(names[i]) ? HUE.toecap : what[i] === "shoe" ? HUE.shoes : what[i] === "wrap" || what[i] === "end" ? HUE.scarf : HUE[what[i]] || HUE.top;
    // the leg that is further away is one step darker, more the more the hips are turned
    const J = k => M.points[`joint.${k}`], hips = J("Thigh.L") && J("Thigh.R") ? J("Thigh.L")[2] - J("Thigh.R")[2] : 0, farSide = hips > 0 ? "R" : "L", far = ss(9.5 * CM, 15 * CM, Math.abs(hips)), isFar = i => side[i] === farSide && /^(trousers|turnup|shoe|ankles|socks)/.test(what[i]);
    const luma = c => rgb(c).reduce((a, q, i) => a + q * [.3, .59, .11][i], 0), shadeOf = (c, a) => blend(c, luma(c) > 60 ? MIX.line : "#0e0a10", a), COLOUR = names.map((q, i) => i ? isFar(i) ? shadeOf(base(i), S.far * far) : /\.inside$/.test(q) ? shadeOf(base(i), S.lining) : base(i) : "");
    const inkOf = c => { const a = blend(c, MIX.line, .62); return blend(a, blend(c, "#0b070c", .62), ss(44, 26, luma(c) - luma(a))); }, INK = COLOUR.map((c, i) => !c ? "" : hand[i] || what[i] === "ankles" ? kit.skinInk : inkOf(base(i)));
    let L, lab, slit = null, Z = M.depth; const dep = (X, Y) => Z[lim(Y | 0, 0, h - 1) * w + lim(X | 0, 0, w - 1)];      // slit: the places that were closed. They are as near as what they were given to, so Z is a copy of the depth then
    const give = (i, l, z) => { if (Z === M.depth) Z = M.depth.slice(); L[i] = l; Z[i] = z; };

    // ------------------------------------------------ the map made tidy ------------------------------------------------
    // The end of a sleeve, of a trouser leg, of the sweater is one smooth curve: the half of its edge that is turned to us. What of the hand or the trousers comes through the cloth above it goes back under it, what hangs out below it is taken away
    // the lower edge of a band runs along with the upper one: a point of it that is out of line with its neighbours is put back
    function even(up, low) {
      if (!up || !low || up.length < 12 || low.length < 8) return low; if (up.length === low.length) { const gap = up.map((p, i) => Math.hypot(...p.map((v, q) => v - low[i][q]))), usual = [...gap].sort((a, b) => a - b)[gap.length >> 1]; if (gap.some(g => g < .4 * usual)) low = low.filter((_, i) => gap[i] >= .4 * usual); }
      if (up.length !== low.length) low = refit(up, low); const N = up.length - 1, D = low.slice(0, N).map((p, i) => p.map((v, q) => v - up[i][q])), round = (f, r) => D.map((_, i) => [0, 1, 2].map(q => { const v = []; for (let k = -r; k <= r; k++) v.push(f[(i + k + N) % N][q]); return v; })), mid = round(D, 4).map(p => p.map(v => v.sort((a, b) => a - b)[4])), out = round(mid, 2).map((p, i) => p.map((v, q) => up[i][q] + v.reduce((a, b) => a + b) / v.length)); return [...out, out[0]];
    }
    // a lower edge of which points are missing or lie on the upper one (the map tool did not find the edge there): where a point is on the way round the band says which points of the upper edge it belongs to, and the gap is filled with what lies between
    function refit(up, low) {
      const N = up.length - 1, U = up.slice(0, N), c = [0, 1, 2].map(q => U.reduce((a, p) => a + p[q], 0) / N), minus = p => p.map((v, q) => v - c[q]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], one = a => { const H = Math.hypot(...a) || 1; return a.map(v => v / H); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const axis = one(U.reduce((a, p, i) => { const g = cross(minus(p), minus(U[(i + 1) % N])); return a.map((v, q) => v + g[q]); }, [0, 0, 0])), g = minus(U[0]), e1 = one(g.map((v, q) => v - dot(g, axis) * axis[q])), e2 = cross(axis, e1), angle = p => { const d = minus(p), a = Math.atan2(dot(d, e2), dot(d, e1)); return a < 0 ? a + 2 * Math.PI : a; };
      const between = (list, a) => { const n = list.length; let i = list.findIndex(v => v[0] > a); if (i < 0) i = 0; const B = list[i], A = list[(i + n - 1) % n], all = (B[0] - A[0] + 2 * Math.PI) % (2 * Math.PI) || 1, t = ((a - A[0] + 2 * Math.PI) % (2 * Math.PI)) / all; return A[1].map((v, q) => mix(v, B[1][q], t)); }, sorted = P => P.map(p => [angle(p), p]).sort((a, b) => a[0] - b[0]);
      const ring = sorted(U), off = sorted(low).map(([a, p]) => { const u = between(ring, a); return [a, p.map((v, q) => v - u[q])]; }), out = U.map(p => { const d = between(off, angle(p)); return p.map((v, q) => v + d[q]); }); return [...out, out[0]];
    }
    // B, tb: a trouser leg that hangs lower behind than in front shows its inside beside the shoe. That stays
    // F, tf: a sleeve that points at us shows its opening, so the whole ring round the wrist is seen, also its far half
    // aside: a wrist that looks out beside its cuff goes back too, but the tongue of a shoe may stand out in front of the trouser leg, and so may the ball of a hand that is folded down or up
    const folded = band => { const [h, m, e] = ["Hand", "Middle1", "Forearm"].map(n => M.points[`joint.${n}.${band.slice(-1)}`]); if (!/^cuff/.test(band) || !h || !m || !e) return false; const a = m.map((v, q) => v - h[q]), b = h.map((v, q) => v - e[q]); return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < .7 * Math.hypot(...a) * Math.hypot(...b); };
    function end(band, above, below) {
      const K = at(band), A = at(above), C = below.map(at).filter(i => i > 0), up = M.lines[`${band}/up`], low = even(up, M.lines[`${band}/low`]); if (K < 0 || !up || !low) return;
      const mean = P => [0, 1, 2].map(q => P.reduce((a, p) => a + p[q], 0) / P.length), cu = mean(up), cl = mean(low), ax = cl.map((v, q) => v - cu[q]), all = Math.hypot(...ax), l2 = Math.hypot(ax[0], ax[1]); if (l2 < (/^cuff/.test(band) && ax[2] > 0 ? .8 : .34) * all) return;      // a sleeve that points at us is right as it is: a ring round the wrist, and the hand in front of it
      const a = [ax[0] / l2, ax[1] / l2], b = [-a[1], a[0]], more = .45 * CM * l2 / all;
      const half = (P, add, back) => { const Q = P.slice(0, -1).map(p => [p[0] * b[0] + p[1] * b[1], p[0] * a[0] + p[1] * a[1] + add, p[2]]), N = Q.length; let i0 = 0, i1 = 0; Q.forEach((p, i) => { if (p[0] < Q[i0][0]) i0 = i; if (p[0] > Q[i1][0]) i1 = i; });
        const way = d => { const o = []; for (let i = i0; ; i = (i + d + N) % N) { if (!o.length || Q[i][0] > o[o.length - 1][0] + .01) o.push(Q[i]); if (i === i1) break; } return o; }, z = P => P.reduce((s, p) => s + p[2], 0) / P.length, P1 = way(1), P2 = way(-1); return z(P1) > z(P2) === !back ? P1 : P2; };
      const U = half(up, 0), W = half(low, more), B = /^turnup/.test(band) ? half(low, more, true) : null, F = /^cuff/.test(band) && ax[2] > 0 ? half(low, more, true) : null, on = (P, s, q) => { if (s <= P[0][0]) return P[0][q]; for (let i = 1; i < P.length; i++) if (s <= P[i][0]) return mix(P[i - 1][q], P[i][q], (s - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][q]; };
      const aside = /^turnup/.test(band) ? 0 : (folded(band) ? .3 : 1.5) * CM, s0 = Math.min(U[0][0], W[0][0]) - aside, s1 = Math.max(U[U.length - 1][0], W[W.length - 1][0]) + aside, T = Math.ceil(s1 - s0) + 1, tu = new Float32Array(T), tl = new Float32Array(T), tz = new Float32Array(T), tb = new Float32Array(T), tf = new Float32Array(T); for (let i = 0; i < T; i++) { tb[i] = B ? on(B, s0 + i, 1) : -1e9; tf[i] = F ? on(F, s0 + i, 1) : -1e9; tu[i] = on(U, s0 + i, 1); tl[i] = on(W, s0 + i, 1); tz[i] = (on(U, s0 + i, 2) + on(W, s0 + i, 2)) / 2; }
      const X = [...up, ...low].map(p => p[0]), Y = [...up, ...low].map(p => p[1]), m = 3.2 * CM, x0 = lim(Math.min(...X) - m | 0, 1, w - 2), x1 = lim(Math.max(...X) + m | 0, 1, w - 2), y0 = lim(Math.min(...Y) - m | 0, 1, h - 2), y1 = lim(Math.max(...Y) + m | 0, 1, h - 2), isC = new Uint8Array(names.length); C.forEach(i => isC[i] = 1);
      const holes = [], wrist = [1e9, -1e9], cuts = slits(band), lined = at(band.replace(/\.hem$/, "") + ".inside");
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x, l = L[i]; if (l !== K && l !== A && !isC[l]) continue; const s = Math.round((x + .5) * b[0] + (y + .5) * b[1] - s0), t = (x + .5) * a[0] + (y + .5) * a[1]; if (s < 0 || s >= T || cuts.length && cuts.some(c => c(x + .5, y + .5, tz[s]))) continue; if (Math.abs(M.depth[i] - tz[s]) > (isC[l] && legs[l] || l === K && trunk[K] ? 18 : isC[l] && l === lined ? 60 : 7) * CM) continue;
        if (F && (t > tl[s] && t <= tf[s] || l === A && (s < aside || s > T - 1 - aside))) { if (l === A && t > tl[s] && t <= tf[s]) L[i] = K; continue; }
        if (t <= tl[s]) { if (t >= tu[s]) L[i] = K; else if (l !== A) L[i] = A; } else if (l !== K && l !== A) { if (t > tl[s] + .8 * CM && t < tl[s] + 1.8 * CM) { if (s < wrist[0]) wrist[0] = s; if (s > wrist[1]) wrist[1] = s; } } else if (l === A || t > tb[s]) holes.push(i, s); }
      fill(holes, wrist, isC, C[0]);
    }
    // the slits in the sides of a long top: what is seen through them stays. For each a test: does this place lie in it, on this side of the body
    function slits(band) {
      return ["L", "R"].map(s => M.lines[`${band.replace(/\.hem$/, "")}.slit.${s}/edge`]).filter(P => P && P.length > 3).map(E => {
        const A = E[0], B = E[E.length - 1], T = E[E.length >> 1], v = [(A[0] + B[0]) / 2 - T[0], (A[1] + B[1]) / 2 - T[1]], q = 3 * CM / (Math.hypot(...v) || 1), out = p => [p[0] + v[0] * q, p[1] + v[1] * q], P = [...E, out(B), out(A)];      // open below: both edges go on for a bit
        const X = P.map(p => p[0]), Y = P.map(p => p[1]), z = E.reduce((t, p) => t + p[2], 0) / E.length, m = S.vent * CM, x0 = Math.min(...X) - m, x1 = Math.max(...X) + m, y0 = Math.min(...Y) - m, y1 = Math.max(...Y), top = Math.min(...Y);
        return (x, y, near) => { if (x < x0 || x > x1 || y < y0 || y > y1 || z < near - 6 * CM) return false; let i0 = 1e9, i1 = -1e9; const row = Math.max(y, top); for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; if (a[1] <= row !== b[1] <= row || a[1] === row) { const u = a[1] === b[1] ? a[0] : a[0] + (b[0] - a[0]) * (row - a[1]) / (b[1] - a[1]); if (u < i0) i0 = u; if (u > i1) i1 = u; } } return x > i0 - m && x < i1 + m; }; });
    }
    // the places that were taken away get the part beside them: under the opening of a sleeve the wrist, beside the wrist what lies behind it
    function fill(holes, wrist, isC, c) {
      const NO = 255, near = [1, -1, w, -w]; let left = [], slim = []; for (let q = 0; q < holes.length; q += 2) { const i = holes[q], s = holes[q + 1], mine = s >= wrist[0] && s <= wrist[1]; L[i] = NO; (mine ? left : slim).push(i); }
      const run = (list, ok) => { for (let guard = 0; guard < 400 && list.length; guard++) { const got = [], stay = []; for (const i of list) { let v = -1; for (const d of near) { const l = L[i + d]; if (l !== NO && l !== undefined && ok(l)) { v = l; break; } } if (v >= 0) got.push(i, v); else stay.push(i); } if (!got.length) return stay; for (let q = 0; q < got.length; q += 2) L[got[q]] = got[q + 1]; list = stay; } return list; };
      const K = L; slim = run(slim, l => !isC[l]); if (legs[c]) left = run(left, l => isC[l]); left = run([...left, ...slim], () => true); for (const i of left) L[i] = c;
    }
    const boxOf = g => { const P = Object.entries(M.points).filter(([k]) => /^joint\.(Hand|Index|Middle|Ring|Little|Thumb)/.test(k) && k.replace(".end", "").endsWith("." + g.slice(-1))).map(([, p]) => p); if (!P.length) return null; const m = 3 * CM, x0 = lim(Math.min(...P.map(p => p[0])) - m | 0, 1, w - 2), x1 = lim(Math.max(...P.map(p => p[0])) + m | 0, 1, w - 2), y0 = lim(Math.min(...P.map(p => p[1])) - m | 0, 1, h - 2), y1 = lim(Math.max(...P.map(p => p[1])) + m | 0, 1, h - 2); return [x0, x1, y0, y1]; };      // the piece of the map where a hand is
    // a hand of which only a crumb looks out behind the body is not drawn
    function handCrumbs(g) { const B = boxOf(g); if (B) for (const [list] of islands(...B, hand.map(q => q === g ? 1 : 0), () => 90 * E * E)) takeUp(list); }
    // a gap between two fingers of one hand that is thinner than a line is closed: one line there, not two that run into a blot
    function gaps(g) {
      const B = boxOf(g), r = Math.round(S.slit * E); if (!B) return; const [x0, x1, y0, y1] = B;
      const mine = l => hand[l] === g, put = [], go = (i, d, last) => { for (let k = 0; k <= last;) { const a = L[i + k * d]; if (!mine(a)) { k++; continue; } let e = k + 1; while (e <= last && !mine(L[i + e * d])) e++; const gap = e - k - 1; if (gap > 0 && gap <= r && e <= last && L[i + e * d] !== a) for (let q = 1; q <= gap; q++) put.push(i + (k + q) * d, i + (q <= gap / 2 ? k : e) * d); k = e; } };
      for (let y = y0; y <= y1; y++) go(y * w + x0, 1, x1 - x0); for (let x = x0; x <= x1; x++) go(y0 * w + x, w, y1 - y0); if (put.length) slit ??= new Uint8Array(w * h); const was = put.map((v, q) => q % 2 ? [L[v], Z[v]] : null); for (let q = 0; q < put.length; q += 2) { give(put[q], ...was[q + 1]); slit[put[q]] = 1; }
      // what is left of such a gap as a small island goes too, and a finger of which only a crumb is seen becomes part of the palm. alone: a hand of which no more than this looks out behind the body or under a cuff is not drawn
      const small = 22 * E * E, alone = 90 * E * E; const S1 = islands(x0, x1, y0, y1, names.map((_, l) => mine(l) ? l + 2 : 1), v => v === 1 ? 26 * E * E : alone).map(([list, v]) => [list, v !== 1]);
      for (let [list, inside] of S1) { const me = new Set(list); if (inside && !list.some(i => [1, -1, w, -w].some(d => !me.has(i + d) && mine(L[i + d])))) { takeUp(list); continue; } if (inside) { if (list.length >= small) continue; const palm = at(g); for (const i of list) L[i] = palm; continue; } slit ??= new Uint8Array(w * h); for (const i of list) slit[i] = 1; while (list.length) { const stay = [], got = []; for (const i of list) { const j = [1, -1, w, -w].map(d => i + d).find(j => !me.has(j) && mine(L[j])); if (j === undefined) stay.push(i); else got.push([i, L[j], Z[j]]); } if (!got.length) break; for (const v of got) { give(...v); me.delete(v[0]); } list = stay; } }
    }
    // the small islands in a piece of the map: [their places, their kind]. kind: what belongs together, by the number of the part, 0 = never an island. least: how large a kind may be to count as small
    function islands(x0, x1, y0, y1, kind, least) {
      const W = x1 - x0 + 1, H = y1 - y0 + 1, been = new Uint8Array(W * H), K = Uint8Array.from(kind), most = Array.from({ length: names.length + 2 }, (_, v) => least(v)), run = [], got = [], near = [1, -1, W, -W], of = q => K[L[(y0 + (q / W | 0)) * w + x0 + q % W]]; been.fill(1, 0, W); been.fill(1, W * (H - 1)); for (let y = 0; y < H; y++) been[y * W] = been[y * W + W - 1] = 1;      // been 1: part of something large, or at the edge of the piece. 2: seen now
      for (let y = 1; y < H - 1; y++) for (let x = 1, q0 = y * W + 1, i = (y0 + y) * w + x0 + 1; x < W - 1; x++, q0++, i++) {
        const v = K[L[i]]; if (been[q0]) continue; if (!v || been[q0 - 1] === 1 && K[L[i - 1]] === v || been[q0 - W] === 1 && K[L[i - w]] === v) { been[q0] = 1; continue; }
        let large = false; run.length = 0; run.push(q0); been[q0] = 2; for (let e = 0; e < run.length && !large; e++) { if (e >= most[v]) large = true; else for (const d of near) { const q = run[e] + d; if (been[q] === 2 || of(q) !== v) continue; if (been[q] === 1) { large = true; break; } been[q] = 2; run.push(q); } }
        if (large || run.length >= most[v]) { for (const q of run) been[q] = 1; continue; } got.push([run.map(q => (y0 + (q / W | 0)) * w + x0 + q % W), v]); for (const q of run) been[q] = 3; }
      return got;
    }
    // a small island goes to what lies round it
    function takeUp(list) { const me = new Set(list); while (list.length) { const stay = [], got = []; for (const i of list) { const d = [w, -w, 1, -1].find(d => !me.has(i + d) && L[i + d] !== undefined); if (d === undefined) stay.push(i); else got.push([i, L[i + d], Z[i + d]]); } if (!got.length) break; for (const v of got) { give(...v); me.delete(v[0]); } list = stay; } }
    // in the inside of a bent knee or elbow the other leg can come through the cloth, or a hole be left: small islands there go away. other: the side of which also the shoe and the turn-up may be such an island
    function crumbs(p, r, least, other) {
      if (!p) return; const x0 = lim(p[0] - r | 0, 1, w - 2), x1 = lim(p[0] + r | 0, 1, w - 2), y0 = lim(p[1] - r | 0, 1, h - 2), y1 = lim(p[1] + r | 0, 1, h - 2), small = islands(x0, x1, y0, y1, names.map((_, l) => !l || legs[l] || arm[l] || trunk[l] || other && side[l] === other ? l + 1 : 0), () => least);
      small.forEach(q => takeUp(q[0]));
    }
    // a pocket of which only a corner looks out beside an arm: two or three short lines without a meaning
    function pocketCrumbs() {
      const A = M.lines["top.hem/up"], N = J("Chest"); if (!A || !N || !names.some((q, i) => i && what[i] === "pocket")) return; const X = A.map(p => p[0]), Y = A.map(p => p[1]), m = 10 * CM; islands(lim(Math.min(...X) - m | 0, 1, w - 2), lim(Math.max(...X) + m | 0, 1, w - 2), lim(Math.min(N[1], ...Y) | 0, 1, h - 2), lim(Math.max(...Y) | 0, 1, h - 2), names.map((_, l) => what[l] === "pocket" ? 1 : 0), () => 420 * E * E).forEach(q => takeUp(q[0]));
    }
    // the same between an arm or a hand and the body, and between a trouser leg and its shoe: seen as a hair of background it would be one thick bar
    function closeSide(s) {
      const A = J(`UpperArm.${s}`), B = J(`Hand.${s}`), C = J(`Forearm.${s}`); if (!A || !B || !C) return; const m = 12 * CM, X = [A[0], B[0], C[0]], Y = [A[1], B[1], C[1]]; close(names.map((q, i) => /^(top\.arm|cuff|hand)/.test(q) && side[i] === s ? 1 : /^(top\.(body|hem)|pocket|trousers)/.test(q) ? 2 : i ? 3 : 0), S.side, Math.min(...X) - m, Math.max(...X) + m, Math.min(...Y), Math.max(...Y) + 1.6 * m);
    }
    function closeShoe(s) { const F = J(`Foot.${s}`), m = 14 * CM; if (F) close(names.map((q, i) => /^(turnup|trousers)/.test(q) && side[i] === s ? 1 : /^shoe/.test(q) && side[i] === s ? 2 : !i || /^(shoe|turnup|trousers)/.test(q) ? 0 : 3), 1.6 * S.side, F[0] - m, F[0] + m, F[1] - m, F[1] + m, true); }
    // kind: 1 and 2 = the two that are to meet, 3 = something else, 0 = the background. second: the gap goes to 2, else each gets half of it
    function close(kind, most, x0, x1, y0, y1, second) {
      const r = Math.round(most * E); x0 = lim(x0 | 0, 1, w - 2); x1 = lim(x1 | 0, 1, w - 2); y0 = lim(y0 | 0, 1, h - 2); y1 = lim(y1 | 0, 1, h - 2);
      const go = (i, d, last) => { let a = 0, at = 0; for (let k = 0; k <= last; k++) { const q = kind[L[i + k * d]]; if (!q) continue; if (q === 3) { a = 0; continue; } if (a && k - at > 1 && k - at - 1 <= r && (a !== q || !second && !hand[L[i + at * d]] && !hand[L[i + k * d]])) { slit ??= new Uint8Array(w * h); const g = k - at - 1; for (let v = 1; v <= g; v++) { const j = i + (second ? a === 2 ? at : k : v <= g / 2 ? at : k) * d; give(i + (at + v) * d, L[j], Z[j]); slit[i + (at + v) * d] = 1; } } a = q; at = k; } };
      for (let y = y0; y <= y1; y++) go(y * w + x0, 1, x1 - x0); for (let x = x0; x <= x1; x++) go(y0 * w + x, w, y1 - y0);
    }
    // the far leg or the far arm that looks out from behind the near one by less than a line: only a thick, broken edge would be seen of it, so it becomes part of the near one. A strip that is nowhere wide goes as a whole, else a stub with a hook would be left of it
    function slivers() {
      const unit = Uint8Array.from(names, (q, i) => !i ? 0 : arm[i] ? arm[i] === "L" ? 1 : 2 : trunk[i] ? 3 : /^(trousers|turnup|shoe)/.test(q) && side[i] ? side[i] === "L" ? 4 : 5 : 9), r = Math.round(S.sliver * E), most = Math.round(S.strip * E), free = Math.round(8 * E), put = [], four = new Uint32Array(L.buffer, L.byteOffset, L.length >> 2);      // free: beside it there must be open background, not a gap under the arm. four: the same map, four pixels in one number, to run over large even places
      let above = []; const close = c => { const e = (c.y + 1) * w; if (c.whole && c.y < h - 2) for (let x = c.x0; x < c.x1; x++) if (unit[L[e + x]] === c.u) { c.whole = false; break; } const most = Math.max(...c.rows.map(q => q[1] - q[0])), knob = c.whole && most > r && c.rows.length < 4 * most; for (const q of c.rows) if (c.whole || q[1] - q[0] <= r) put.push(knob ? [q[0], q[1], q[3]] : q); };      // knob: short and thick, such as a heel behind the other leg. As a piece of the near leg it would be a lump, so it goes
      for (let y = 1; y < h - 1; y++) {
        const o = y * w, now = []; let was = 0, from = 0, u = 0, last = 0;
        for (let x = 0; x < w; x++) {
          const l = L[o + x]; if (l === last) { if (!(o + x & 3)) { const all = l * 0x01010101 >>> 0, stop = o + w >> 2; let k = o + x >> 2; while (k < stop && four[k] === all) k++; x = Math.max(x, k * 4 - o - 1); } continue; } last = l; const v = unit[l]; if (v === u) continue;
          if (u && u < 9 && x - from <= most && was !== v && (!was || !v) && was + v < 6) { const near = o + (was ? from - 1 : x), open = o + (was ? x : from - free); if (!unit[L[open]] && !unit[L[open + (free >> 1)]] && !unit[L[open + free - 1]] && Z[near] > Z[o + from + (x - from >> 1)]) {
            let c = above.find(c => c.u === u && c.x0 < x && c.x1 > from && !now.includes(c)); if (!c) { c = { u, rows: [], whole: true }; for (let k = from; k < x; k++) if (unit[L[o - w + k]] === u) { c.whole = false; break; } } Object.assign(c, { y, x0: from, x1: x }); c.rows.push([o + from, o + x, near, was ? x + o : o + from - 1]); now.push(c); } }
          was = u; u = v; from = x;
        }
        for (const c of above) if (!now.includes(c)) close(c); above = now;
      }
      above.forEach(close); for (const [i0, i1, j] of put) { const l = L[j], z = Z[j]; for (let i = i0; i < i1; i++) give(i, l, z); }
    }
    // the inside of a long top that looks out below the hem by less than a line and a half: only two lines on top of each other would be seen of it, so it becomes what is on its other side, the leg or the background
    function peeps(band) {
      const I = at(band.replace(/\.hem$/, "") + ".inside"); if (I < 0) return; const X = [...M.lines[`${band}/up`] || [], ...M.lines[`${band}/low`] || []], m = 14 * CM, most = Math.round(S.peep * E), put = []; if (!X.length) return;
      const x0 = lim(Math.min(...X.map(p => p[0])) - m | 0, 1, w - 2), x1 = lim(Math.max(...X.map(p => p[0])) + m | 0, 1, w - 2), y0 = lim(Math.min(...X.map(p => p[1])) - m | 0, 1, h - 2), y1 = lim(Math.max(...X.map(p => p[1])) + m | 0, 1, h - 2);
      const go = (i, d, last) => { for (let k = 0; k <= last; k++) { if (L[i + k * d] !== I) continue; let e = k; while (e <= last && L[i + e * d] === I) e++; if (e - k <= most) { const a = i + (k - 1) * d, b = i + e * d, j = !trunk[L[a]] ? a : b; if (!trunk[L[j]] && (trunk[L[a]] || trunk[L[b]] || legs[L[a]] && legs[L[b]])) for (let v = k; v < e; v++) put.push([i + v * d, j]); } k = e; } };
      for (let y = y0; y <= y1; y++) go(y * w + x0, 1, x1 - x0); for (let x = x0; x <= x1; x++) go(y0 * w + x, w, y1 - y0); const now = put.map(([, j]) => [L[j], Z[j]]); put.forEach(([i], v) => give(i, ...now[v]));
      // the seat between the two thighs of somebody who sits, seen as a thin bar from one leg to the other: it becomes inside too
      const bars = [], leg = (x, y) => legs[L[y * w + x]]; let bar = null; for (let x = x0; x <= x1; x++) { let hit = null; for (let y = y0; y <= y1 && !hit; y++) { if (!leg(x, y)) continue; const from = y; while (y <= y1 && leg(x, y)) y++; if (y - from <= 2 * most && L[(from - 1) * w + x] === I && L[y * w + x] === I) hit = [x, from, y]; } if (bar && !(hit && hit[1] < bar[bar.length - 1][2] && hit[2] > bar[bar.length - 1][1])) bar = null; if (hit) bar ? bar.push(hit) : bars.push(bar = [hit]); }
      for (const b of bars) { const [p, q] = [b[0], b[b.length - 1]]; if (leg(p[0] - 1, (p[1] + p[2]) >> 1) && leg(q[0] + 1, (q[1] + q[2]) >> 1)) for (const [x, from, to] of b) { const z = Z[(from - 1) * w + x]; for (let y = from; y < to; y++) give(y * w + x, I, z); } }
      islands(x0, x1, y0, y1, names.map((_, l) => l === I ? 1 : 0), () => 190 * E * E).forEach(([list]) => {
        const by = {}; for (const i of list) for (const d of [w, -w, 1, -1]) { const l = L[i + d]; if (l !== I && !trunk[l]) (by[l] ??= []).push(i + d); } const all = Object.values(by).sort((a, b) => b.length - a.length), to = by[0] && by[0].length > .3 * all.flat().length ? by[0] : all[0]; if (to) { const l = L[to[0]], z = Z[to[0]]; for (const i of list) give(i, l, z); } else takeUp(list); });
      const K = at(band); islands(x0, x1, y0, y1, names.map((_, l) => l === K ? 1 : 0), () => 60 * E * E).forEach(([list]) => { const out = list.flatMap(i => [i + w, i - w, i + 1, i - 1]).filter(i => L[i] !== K); if (out.every(i => !L[i])) for (const i of list) give(i, 0, Z[out[0]]); });      // a dot of the hem that lies all alone beside it
    }
    function clean(map) {
      L = map; lab = (X, Y) => L[lim(Y | 0, 0, h - 1) * w + lim(X | 0, 0, w - 1)];
      for (const s of ["L", "R"]) { end(`cuff.${s}`, `top.arm.${s}`, names.filter(k => k.startsWith(`hand.${s}`))); end(`turnup.${s}`, `trousers.${s}`, names.filter(k => k.startsWith("shoe") && sideOf(k) === s || k === `ankles.${s}` || k === `socks.${s}` || k === "ankles")); }
      end("top.hem", "top.body", ["trousers.L", "trousers.R", "top.inside"]); peeps("top.hem"); pocketCrumbs(); gaps("hand.L"); gaps("hand.R"); slivers(); handCrumbs("hand.L"); handCrumbs("hand.R"); closeSide("L"); closeSide("R"); for (const s of ["L", "R"]) { closeShoe(s); crumbs(J(`Foot.${s}`), 14 * CM, 60 * E * E, s === "L" ? "R" : "L"); crumbs(J(`Shin.${s}`), 12 * CM, 170 * E * E); crumbs(J(`Forearm.${s}`), 9 * CM, 90 * E * E); }
    }
    // how far an edge is smoothed, in points of the trace. null: a line of the head, skin.js knows
    const soft = a => { const l = a.left, r = a.right; if ((!l || head[l]) && (!r || head[r])) return null; const k = hand[l] || hand[r] ? S.smooth.hand : what[l] === "shoe" || what[r] === "shoe" ? S.smooth.shoe : what[l] === "trousers" && (!r || what[r] === "trousers") || what[r] === "trousers" && !l ? S.smooth.leg : S.smooth.cloth; return k * E; };

    // ------------------------------------------------ painting ------------------------------------------------
    let arcs, shapes = {}, k = 0, defs = "";
    const shape = (key, has) => shapes[key] ??= kit.outline(arcs, has), fillOf = (d, col, more = "") => d ? `<path d="${d}" fill="${col}"${more}/>` : "", clip = (d, inside) => { const q = `${kit.id}k${k++}`; defs += `<clipPath id="${q}"><path d="${d}"/></clipPath>`; return `<g clip-path="url(#${q})">${inside}</g>`; };
    const seen = i => many[i] > 0; let many, drawn = ""; const bare = [], kept = [], creases = [];      // bare, kept: where an arm lies on the body without a line and with one. creases: the short lines at the armpit
    function under(A) {      // the flat colours and the shadows
      arcs = A; many = new Float64Array(names.length); for (const a of arcs) { many[a.left] += a.X.length; many[a.right] += a.X.length; } drawn = lines();
      const by = new Map(); names.forEach((_, i) => { if (i && !head[i] && many[i]) { const key = GROUP[i] + COLOUR[i]; by.set(key, [...(by.get(key) || []), i]); } }); let o = "";
      for (const [key, I] of by) { const has = new Uint8Array(names.length); I.forEach(i => has[i] = 1); o += fillOf(shape(key, has), COLOUR[I[0]], ` stroke="${COLOUR[I[0]]}" stroke-width="${n(.9 * E)}" stroke-linejoin="round"`); }
      return o + shadows();
    }
    // Three shadows: an arm on what stands behind it (it falls a little to the right and down), the edge of the sweater on the trousers, the chin on the collar (that on the neck is made by skin.js)
    const arm = names.map((q, i) => /^(top\.arm|cuff|hand)/.test(q) ? side[i] : ""), trunk = names.map(q => /^(top\.(body|hem)|hood|pocket|string)/.test(q)), legs = names.map(q => /^trousers/.test(q)), scarf = names.map(q => /^(wrap|end)(\.|$)/.test(q)), SHOULDER = { L: J("UpperArm.L"), R: J("UpperArm.R") };
    function shadows() {
      const g = Math.max(1, Math.round(1.3 * E)), W = Math.ceil(w / g), H = Math.ceil(h / g), ways = [.35, .7, 1].map(t => [Math.round(S.fall[0] * E * t), Math.round(S.fall[1] * E * t)]), below = [1, 2, 3, 4].map(q => Math.round(q / 4 * S.hem * E)), free = new Uint8Array(W * H), stamp = (P, r, v) => { r = Math.round(r * E / g); for (const [x, y] of P) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = (x / g | 0) + a, Y = (y / g | 0) + b; if (a * a + b * b <= r * r && X >= 0 && Y >= 0 && X < W && Y < H) free[Y * W + X] = v; } }, step = names.map(q => (/^top/.test(q) ? .9 : .25) * CM), MASK = {}; let o = ""; stamp(bare, 8, 1); stamp(kept, 5, 0);      // where the arm goes over into the body without a line it throws no shadow either
      const hit = (k, q) => { (MASK[k] ??= new Uint8Array(W * H))[q] = 1; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = Math.min(w - 1, x * g + (g >> 1)), Y = Math.min(h - 1, y * g + (g >> 1)), i = Y * w + X, l = L[i], leg = legs[l]; if (!trunk[l] && !leg && !arm[l] && !scarf[l]) continue; const z = Z[i];
        if (leg && !SUIT) for (const d of below) if (Y >= d && trunk[L[i - d * w]]) { hit("hem", y * W + x); break; }
        for (const [dx, dy] of ways) { if (X < dx || Y < dy) break; const j = i - dy * w - dx, c = L[j], a = arm[c]; if (a && a !== arm[l] && Z[j] > z + step[c]) { if (!free[y * W + x]) hit(trunk[l] || scarf[l] ? a + a : a, y * W + x); break; } } }
      const on = (d, takes, much = 1) => { const by = new Map(); names.forEach((_, i) => { if (seen(i) && takes(i)) { const key = COLOUR[i] + (arm[i] || trunk[i] || names[i]); by.set(key, [...(by.get(key) || []), i]); } }); for (const [key, I] of by) { const has = new Uint8Array(names.length); I.forEach(i => has[i] = 1); o += clip(shape("shadow " + key, has), fillOf(d, hand[I[0]] ? kit.skinDark : shadeOf(COLOUR[I[0]], S.shade * much))); } };
      for (const [k, mask] of Object.entries(MASK)) {
        const own = Uint8Array.from(mask);      // the shadow runs on under what throws it, so no pale line is left between the two
        for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const q = y * W + x; if (own[q]) for (const d of [1, -1, W, -W, 2, -2, 2 * W, -2 * W]) mask[q + d] = 1; }
        const d = {}; for (const a of trace(mask, W, H)) { if (!a.ring || a.X.length < 27) continue; const much = k.length === 2 ? Math.round(5 * ss(45, 115, a.X.length)) / 5 : 1; if (!much) continue; const X = soften(a.X, 4, true), Y = soften(a.Y, 4, true); d[much] = (d[much] || "") + curve(thin(X, Y, .25).map(i => [X[i] * g, Y[i] * g])) + "Z"; }      // k: "hem", "L" = that of the left arm on a leg or the other arm, "LL" = on the body. There a short piece is weaker: a dark spot beside the armpit looks like dirt
        for (const [much, D] of Object.entries(d)) on(D, k === "hem" ? i => legs[i] : k.length === 2 ? i => trunk[i] || scarf[i] : i => (legs[i] || arm[i]) && arm[i] !== k, +much);
      }
      const JAW = ["R", "L"].map(s => M.lines[`jaw.${s}`]), U = M.unit; if (JAW[0] && JAW[1] && Math.abs(M.turn) < 100) { const P = along([...JAW[0], ...[...JAW[1]].reverse()], 25).map(p => [p[0], p[1] + 2 * U]), takes = i => /^(collar|top\.body|hood|shirt)/.test(names[i]); if (P.some(p => takes(lab(p[0], p[1] + 10 * U)))) on(ribbon(P, (i, t) => 21 * U * Math.sin(Math.PI * t) ** 1.3), takes); }
      return o;
    }
    // ---- the lines
    // an edge lies over what comes out of it: the sleeve over the hand, the sweater over the trousers, the trousers over the shoe, a headscarf over the top
    const over = (a, b) => what[a] === "cuff" && hand[b] || scarf[a] && (trunk[b] || /^top\.arm/.test(names[b]) || what[a] === "end" && what[b] === "wrap") || !SUIT && trunk[a] && legs[b] || /^(turnup|trousers)/.test(names[a]) && /^(shoe|ankles|socks)/.test(names[b]);
    const put = (P, width, ink) => { const d = ribbon(P, width); return d ? `<path d="${d}" fill="${ink}"/>` : ""; };
    function lines() {
      const all = [], caps = new Map(), rim = new Set(), mid = Math.max(1.2 * E, 2), told = [], pair = new Map(), joints = new Map(); for (const a of arcs) if (!hand[a.left] || !hand[a.right]) { rim.add(a.from); rim.add(a.to); } else if (/thumb/.test(names[a.left] + names[a.right])) for (const j of [a.from, a.to]) rim.add(rim.has(`one${j}`) ? `tip${j}` : `one${j}`);      // all: [how near, the line], the nearest is painted last. rim: the meeting points on the edge of a hand, and as "tip" + number those where the edge of a thumb runs on from the palm to a finger
      const touch = (l, r) => arm[l] && legs[r] ? arm[l] + names[r] : arm[r] && legs[l] ? arm[r] + names[l] : "";      // an arm that touches a leg: in front of it or behind it, the whole arm, not one finger so and the next one so
      for (const a of arcs) {
        const l = a.left, r = a.right; if ((!l || head[l]) && (!r || head[r]) || a.X.length < 3 || a.ring && a.X.length < 14 * E) continue; const P = a.P, Z = []; let front = 0, zl = 0, zr = 0;
        P.forEach((p, i) => { const u = P[Math.max(0, i - 1)], v = P[Math.min(P.length - 1, i + 1)], x = v[0] - u[0], y = v[1] - u[1], H = Math.hypot(x, y) || 1, B = dep(p[0] - y / H * mid, p[1] + x / H * mid), A = dep(p[0] + y / H * mid, p[1] - x / H * mid); zl += A; zr += B; Z.push([A, B]); front += Math.sign(B - A); });
        const t = touch(l, r); if (t) { const q = pair.get(t) || [0, 0], g = arm[r] ? 1 : -1; pair.set(t, [q[0] + g * Z.reduce((v, [A, B]) => v + lim(B - A, -4 * CM, 4 * CM), 0), q[1] + Z.length]); } told.push({ a, l, r, P, Z, front, zl, zr, t });
      }
      for (const q of told) {
        const { a, l, r, P, Z, t } = q, out = !l || !r, me = l || r, one = !out && hand[l] && hand[l] === hand[r]; let front = q.front; if (t) { const [d, m] = pair.get(t);  front = (d / m > -2.8 * CM) === !!arm[r] ? 1 : -1; }
        const up = over(l, r) || over(r, l), f = out ? me : over(l, r) ? l : over(r, l) ? r : front > 0 ? r : l, more = up ? 1.5 * CM : t && arm[f] ? 3 * CM : /^(cuff|top\.hem|turnup)/.test(names[me]) && out ? .7 * CM : 0, z = (out ? Math.max(q.zl, q.zr) : f === r ? q.zr : q.zl) / P.length + more;
        let W = S.inside, ink = INK[f] || INK[l] || INK[r], how = "full"; if (head[f] || head[l] || head[r]) ink = kit.headInk(names[head[f] ? f : l && !head[l] ? l : r]) || ink;
        if (what[l] === "string" || what[r] === "string") W = S.string; else if (out) W = hand[me] ? S.hand : S.outside; else if (one) { W = S.finger; how = "step"; } else if (GROUP[l] === GROUP[r] && GROUP[l] !== "rib" || legs[l] && legs[r]) { how = "step"; if (arm[l] !== arm[r]) W = S.front; } else if (!arm[l] !== !arm[r] || arm[l] !== arm[r]) W = S.front;
        Object.assign(q, { W: wide(W), ink, how, z, one }); if (how === "step" || a.ring) continue;
        for (const e of [0, 1]) { const j = e ? a.to : a.from, N = P.length, near = []; for (let i = 0; i < N && i < 6; i++) { const [A, B] = Z[e ? N - 1 - i : i]; near.push(f === r ? B : A); } const deep = near.sort((x, y) => x - y)[near.length >> 1] + more, b = joints.get(j); if (!b || deep > b.deep) joints.set(j, { deep, ink, W: q.W, p: P[e ? N - 1 : 0], z: Math.max(z, b ? b.z : -1e9) }); else b.z = Math.max(b.z, z); }
      }
      // A line between fingers passes on from one pair of fingers to the next, at times over a tiny piece in between; the line along an arm does the same from body to sleeve. goesOn: at this meeting point a real line ends on both sides, so it is one line
      const tiny = [[], []], real = [[], []]; for (const q of told) if (q.how === "step") { const { F, m, T, least } = q.on = clear(q.a, q.one, rim); const h = q.one ? 1 : 0; for (let i = 0; i < m; i++) if (F[i] >= .3) { let j = i; while (j + 1 < m && F[j + 1] >= .3) j++; const J2 = [...(i ? [] : [q.a.from]), ...(j < m - 1 ? [] : [q.a.to])]; if ((j - i) * T / (m - 1) > least) real[h].push(...J2.map(e => [e, 1])); else if (J2.length > 1) tiny[h].push(J2); i = j; } }
      const goesOn = [0, 1].map(h => { const sides = together(tiny[h], real[h]); return j => sides(j) > 1; }), stops = j => !joints.has(j) && !goesOn[0](j);      // stops: no other line comes to this meeting point
      for (const { a, P, W, ink, how, z, one, on } of told) {
        if (how === "step") { all.push([z, partly(a, W, ink, one, rim, on, goesOn[one ? 1 : 0], stops)]); continue; }
        const under = a.ring ? [0, 0] : [a.from, a.to].map(j => { const b = joints.get(j); return b && b.ink !== ink ? b.W : 0; }); let R = P; if (under[0] || under[1]) { const cut = (Q, d) => { let i = 1; while (i < Q.length - 1 && len(Q[i], Q[0]) < d) i++; const t = Math.min(.8, d / (len(Q[i], Q[0]) || 1)); return d ? [Q[0].map((v, q) => mix(v, Q[i][q], t)), ...Q.slice(i)] : Q; }; R = cut(P, .3 * under[0]); R = cut([...R].reverse(), .3 * under[1]).reverse(); }
        all.push([z, put(R, (i, t, s, T) => W * (under[0] ? mix(.55, 1, ss(0, 1.6 * E, s)) : 1) * (under[1] ? mix(.55, 1, ss(0, 1.6 * E, T - s)) : 1), ink)]);
      }
      for (const { p, W, z, ink } of joints.values()) all.push([z + .01, `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n2(W / 2)}" fill="${ink}"/>`]);
      return all.sort((a, b) => a[0] - b[0]).map(q => q[1]).join("");
    }
    // ---- the few lines that lie on a part. They come from the 3D person and turn with him
    // the pieces of a line that are to be seen: on one of these parts, not under something
    function bits(P, m, ok, deep = 1.6) { const R = []; let r = []; for (const p of along(P, m)) { if (ok(lab(p[0], p[1])) && p[2] > dep(p[0], p[1]) - deep * CM) r.push(p); else if (r.length) { R.push(r); r = []; } } if (r.length) R.push(r); return R.filter(r => r.length > 2); }
    const long = P => { let t = 0; for (let i = 1; i < P.length; i++) t += len(P[i], P[i - 1]); return t; }, hill = t => Math.sin(Math.PI * lim(mix(.05, .95, t), 0, 1)) ** .7;
    function details() {
      let o = ""; const ribs = {}, add = (col, d) => { if (d) ribs[col] = (ribs[col] || "") + d; };
      for (const [q, P] of Object.entries(M.lines)) {
        const [, k, v] = q.match(/^(.+)\/(?:lace)?(\d+|cap)$/) || []; if (!k) continue; const G = at(k), K = what[G]; if (G < 1 || head[G]) continue;
        if (/^(collar|cuff|top)/.test(k)) { const faint = /^top\.(body|arm)/.test(k), c = COLOUR[G]; for (const R of bits(P, faint ? 30 : 10, l => l === G)) { const T = long(R), much = ss(1.5 * E, 6 * E, T); if (much > .1) add(blend(c, MIX.line, faint ? .13 : .34), ribbon(faint ? R.filter((_, i) => i % 2 === 0 || i === R.length - 1) : R, (i, t) => wide(S.rib) * much * (faint ? 1 : hill(t)))); } }
        else if (K === "hood" || scarf[G]) { for (const R of bits(P, 30, l => l === G)) if (long(R) > 12 * E) o += put(R, (i, t) => wide(S.fold) * hill(t), INK[G]); }
        else if (K === "shoe" && v !== "cap" && +v < 4) { const c = HUE.laces, near = Math.abs(luma(c) - luma(base(G))) < 40, col = isFar(G) ? shadeOf(near ? inkOf(base(G)) : c, S.far * far) : near ? inkOf(base(G)) : c; for (const R of bits(P.slice(1, -1), 14, l => l === G, 2.4)) if (long(R) > 3 * E) o += put(R, (i, t) => wide(near ? S.fold : S.lace) * hill(t) ** .5, col); }
      }
      return Object.entries(ribs).map(([c, d]) => `<path d="${d}" fill="${c}"/>`).join("") + o + folds() + ["L", "R"].map(thumb).join("");
    }
    // the inside of a bent elbow or knee: two short lines round it, square to the arm
    function folds() {
      let o = ""; for (const s of ["L", "R"]) for (const [a, b, c, part, r] of [["UpperArm", "Forearm", "Hand", "top.arm", 7], ["Thigh", "Shin", "Foot", "trousers", 8.5]]) {
        const A = J(`${a}.${s}`), K = J(`${b}.${s}`), C = J(`${c}.${s}`), G = at(`${part}.${s}`); if (!A || !K || !C || G < 1 || !seen(G)) continue; const sub = (p, q) => p.map((v, i) => v - q[i]), one = p => { const d = Math.hypot(...p) || 1; return p.map(v => v / d); }, dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0), u = one(sub(A, K)), v = one(sub(C, K)), much = ss(S.bend[0], S.bend[1], 180 - Math.acos(lim(dot(u, v), -1, 1)) * 180 / Math.PI); if (much < .05) continue;
        const m = one(u.map((q, i) => q + v[i])), t = one(sub(u, v)), x = [m[1] * t[2] - m[2] * t[1], m[2] * t[0] - m[0] * t[2], m[0] * t[1] - m[1] * t[0]];      // m: to the inside of the bend, t: along the arm, x: across it
        const flat = Math.hypot(m[0], m[1]), aside = ss(.45, .7, flat), w0 = wide(S.fold) * much;      // aside: the bend is seen from the side, then the folds begin at its edge. Else they lie free on the cloth
        if (aside > .05 && lab(K[0], K[1]) === G) for (const [turn, reach, k] of [[-.12, 17, 1], [.13, 11, .85]]) {
          const way = q => { const f = q * Math.acos(lim(dot(u, m), 0, 1)), c = Math.cos(f), i = Math.sin(f); return [(m[0] * c - m[1] * i) / flat, (m[0] * i + m[1] * c) / flat]; }, d = way(turn), b = way(turn * 1.6); let e = 0; while (e < 24 * CM && lab(K[0] + d[0] * e, K[1] + d[1] * e) === G) e += .5 * E; if (e < 2 * CM || e >= 24 * CM) continue;
          const over = 1 - ss(1 * CM, 3 * CM, dep(K[0] + d[0] * (e + E), K[1] + d[1] * (e + E)) - dep(K[0] + d[0] * (e - E), K[1] + d[1] * (e - E))); if (over < .05) continue;      // the edge is that of the body in front of the arm: then the bend itself is hidden
          const near = (Q, e) => Q.reduce((t, q) => Math.min(t, len(q, [K[0] + d[0] * e, K[1] + d[1] * e])), 1e9), b0 = near(bare, e); if (b0 < 3 * E && b0 < near(kept, e)) { while (e > 0 && near(creases, e) > 1.2 * E) e -= .5 * E; if (e <= 0) continue; }      // no line is drawn along the arm here, only the crease: the fold begins at that
          const p = [K[0] + d[0] * e, K[1] + d[1] * e], P = []; for (let i = 0; i <= 6; i++) { const t = i / 6 * reach * E; P.push([p[0] - b[0] * t, p[1] - b[1] * t]); } if (P.slice(1).every(q => lab(q[0], q[1]) === G)) o += put(P, (i, t) => w0 * aside * over * k * mix(1, .12, t) + .01, INK[G]); }
        if (aside < .95) for (const [off, reach, k] of [[-1.1, 62, 1], [1.2, 44, .8]]) { const P = []; for (let q = -reach; q <= reach; q += 6) { const f = q * Math.PI / 180, e = off * (1 + .8 * Math.abs(Math.sin(f))); P.push(K.map((g, i) => g + CM * (r * (m[i] * Math.cos(f) + x[i] * Math.sin(f)) + e * t[i]))); }
          for (const R of bits(P, 40, l => l === G, 5)) if (long(R) > 5 * E) { const e0 = edge(R[0], R[1], G), e1 = edge(R[R.length - 1], R[R.length - 2], G); o += put(R, (i, q) => w0 * (1 - aside) * ss(5 * E, 10 * E, long(R)) * k * (e0 ? 1 : ss(0, .4, q)) * (e1 ? 1 : ss(1, .6, q)) + .01, INK[G]); } }
      }
      return o;
    }
    // does a line that begins at p, coming from q, begin at the edge of the part
    const edge = (p, q, G) => { const x = p[0] - q[0], y = p[1] - q[1], H = Math.hypot(x, y) || 1; return lab(p[0] + x / H * 3 * E, p[1] + y / H * 3 * E) !== G; };
    // one short line from the skin between thumb and first finger into the hand, where the thumb begins
    function thumb(s) {
      const g = `hand.${s}`, A = J(`Hand.${s}`), T1 = J(`Thumb1.${s}`), T2 = J(`Thumb2.${s}`), T3 = J(`Thumb3.${s}`), I = J(`Index1.${s}`), I2 = J(`Index2.${s}`); if (!A || !T1 || !T3 || !I2 || !seen(at(g))) return ""; const to = [(T3[0] + I2[0]) / 2, (T3[1] + I2[1]) / 2], from = [(T1[0] + I[0]) / 2, (T1[1] + I[1]) / 2], n1 = 60; let web = null;
      for (let i = 0; i <= n1; i++) { const p = [mix(from[0], to[0], i / n1), mix(from[1], to[1], i / n1)]; if (hand[lab(...p)] !== g) { web = i > 6 ? p : null; break; } } if (!web || len(T2, I) < 2 * CM) return "";
      const end = [mix(T1[0], T2[0], .35), mix(T1[1], T2[1], .35)], way = [end[0] - web[0], end[1] - web[1]], d = Math.hypot(...way) || 1, reach = Math.min(d, 1.9 * CM), side_ = [(I[0] - T2[0]), (I[1] - T2[1])], q = Math.hypot(...side_) || 1, P = []; for (let i = 0; i <= 8; i++) { const t = i / 8; P.push([web[0] + way[0] / d * reach * t + side_[0] / q * .22 * CM * Math.sin(Math.PI * t), web[1] + way[1] / d * reach * t + side_[1] / q * .22 * CM * Math.sin(Math.PI * t)]); }
      return P.every((p, i) => i < 2 || hand[lab(...p)] === g) ? put(P, (i, t) => wide(S.finger) * (1 - .85 * t), kit.skinInk) : "";
    }
    // a line that is there only where one thing lies on another, or where two meet in a groove
    const waist = hips !== undefined && J("Thigh.L") && J("Thigh.R") ? [0, 1].map(q => (J("Thigh.L")[q] + J("Thigh.R")[q]) / 2) : null, DOWN = (() => { const N = J("Neck"); if (!N || !waist) return [0, 1]; const d = [waist[0] - N[0], waist[1] - N[1]], H = Math.hypot(...d) || 1; return [d[0] / H, d[1] / H]; })();      // which way is down along the body
    const crotch = M.lines["trousers/crotch"] ? M.lines["trousers/crotch"].reduce((a, p) => p[1] > a[1] ? p : a) : null, finger = names.map(q => /^hand\.[LR]\./.test(q)), four = names.map(q => /^hand\.[LR]\.(index|middle|ring|little)/.test(q));
    // where a finger grows out of the hand and which way it goes: there is no line across its root, only where it lies on the palm further on. turns: how far from the root a line across the finger is still no line; the tip of a bent finger on the palm has one
    const ROOT = names.map((q, i) => { if (!finger[i]) return null; const k = q.slice(7), N = k[0].toUpperCase() + k.slice(1), [A, B] = (k === "thumb" ? [2, 3] : [1, 2]).map(v => J(`${N}${v}.${side[i]}`)); if (!A || !B) return null; const d = A.map((v, t) => B[t] - v), H = Math.hypot(...d) || 1; const F = Math.hypot(d[0], d[1]), Z = [1, 2, 3].map(v => J(`${N}${v}.${side[i]}`)), T = J(`${N}3.${side[i]}.end`), long = T && Z.every(Boolean) ? Math.hypot(...T.map((v, t) => v - A[t])) / [Z[1], Z[2], T].reduce((s, q, v) => s + Math.hypot(...q.map((c, t) => c - Z[v][t])), 0) : 1; return { at: A, way: d.map(v => v / H), flat: F > .75 * H ? [d[0] / F, d[1] / F] : null, turns: mix(3, 9, ss(.7, .85, long)) * CM }; });
    // the edge of a hood and of a pocket. It is made of pieces, some of them very short (hood on sleeve, then hood on body). chain: this piece hangs together with a long enough line, it is not a dot
    const isSeam = a => [a.left, a.right].some(i => what[i] === "hood") && a.left && a.right && !head[a.left] && !head[a.right] || [a.left, a.right].some(i => what[i] === "pocket") && !(arm[a.left] || arm[a.right]);
    let chains = null; function chain(a) { if (!chains) { const S1 = arcs.filter(q => !q.ring && isSeam(q)), all = together(S1.map(q => [q.from, q.to]), S1.map(q => [q.from, q.X.length])); chains = q => !q.ring && all(q.from) > 20 * E; } return chains(a); }
    // links: pairs of meeting points that hang together. values: [a meeting point, a number] -> for a meeting point the sum of the numbers of all that hangs together with it
    function together(links, values) { const up = new Map(), root = j => { while (up.has(j) && up.get(j) !== j) j = up.get(j); return j; }, sum = new Map(); for (const [a, b] of links) up.set(root(a), root(b)); for (const [j, v] of values) { const r = root(j); sum.set(r, (sum.get(r) || 0) + v); } return j => sum.get(root(j)) || 0; }
    // a bent arm: where its elbow is, and fore(p): is this point of the picture on the forearm, nearer to the line elbow-wrist than to the line shoulder-elbow. An arm that is nearly straight: null
    function elbowOf(s) {
      const A = J(`UpperArm.${s}`), K = J(`Forearm.${s}`), H = J(`Hand.${s}`); if (!A || !K || !H) return null; const u = A.map((v, q) => v - K[q]), v = H.map((g, q) => g - K[q]); if (u.reduce((t, g, q) => t + g * v[q], 0) / Math.hypot(...u) / Math.hypot(...v) < -.1) return null;
      const off = (p, B) => { const x = B[0] - K[0], y = B[1] - K[1], t = lim(((p[0] - K[0]) * x + (p[1] - K[1]) * y) / (x * x + y * y || 1), 0, 1); return Math.hypot(p[0] - K[0] - x * t, p[1] - K[1] - y * t); }; return { at: K, fore: p => off(p, A) > off(p, H) + 1.5 * CM };
    }
    // how clear the line is along this piece of an edge, 0..1: F, one number for every point of P
    function clear(a, fingers, rim) {
      let T = 0; for (let i = 1; i < a.P.length; i++) T += len(a.P[i], a.P[i - 1]); const m = Math.max(4, Math.round(T / (2.5 * E))), P = along(a.P, m), d1 = 1.5 * E, d2 = 1.4 * CM, l = a.left, r = a.right, both = finger[l] && finger[r], root = both ? null : ROOT[finger[l] ? l : r], tip = fingers && (/thumb/.test(names[l]) || /thumb/.test(names[r])), roots = fingers && !tip ? [l, r].filter(i => ROOT[i] && ROOT[i].flat && four[i]).map(i => ROOT[i]) : [], slim = four[l] && four[r] ? four : null, g = hand[l], sleeve = !fingers && (arm[l] || arm[r]), seam = isSeam(a), C = sleeve && !seam && SHOULDER[sleeve];      // the edge of a hood and of a pocket are always there
      const bent = C ? elbowOf(sleeve) : null;      // a bent arm: its forearm may lie across the chest, close to the shoulder, and there its edge goes on
      let F = P.map((p, i) => { const u = P[Math.max(0, i - 1)], v = P[Math.min(m - 1, i + 1)], x = v[0] - u[0], y = v[1] - u[1], H = Math.hypot(x, y) || 1, nx = y / H, ny = -x / H, A = dep(p[0] + nx * d1, p[1] + ny * d1), B = dep(p[0] - nx * d1, p[1] - ny * d1); let step = Math.abs(A - B);
        if (fingers) { const slope = Math.max(Math.abs(dep(p[0] + nx * 3 * d1, p[1] + ny * 3 * d1) - A), Math.abs(dep(p[0] - nx * 3 * d1, p[1] - ny * 3 * d1) - B)); step = Math.max(0, step - 1.1 * slope); let gap = root ? ss(1.9, 2.8, ((p[0] - root.at[0]) * root.way[0] + (p[1] - root.at[1]) * root.way[1] + (dep(p[0], p[1]) - root.at[2]) * root.way[2]) / CM) : 1; if (gap < .05) return 0; if (!(rim.has(a.from) && i * T / (m - 1) < 7 * E || rim.has(a.to) && (m - 1 - i) * T / (m - 1) < 7 * E)) for (const d of [1.7, 2.2, 2.7, 3.2, 3.7]) { const la = lab(p[0] + nx * d * E, p[1] + ny * d * E), lb = lab(p[0] - nx * d * E, p[1] - ny * d * E); if (hand[la] !== g || hand[lb] !== g || slim && (la !== l && la !== r && slim[la] || lb !== l && lb !== r && slim[lb])) { gap *= (d - 1.7) / 2.5; break; } } for (const R of roots) if (len(p, R.at) < R.turns) gap *= Math.min(1, both ? ss(.3, .62, Math.max(...roots.map(q => Math.abs(q.flat[0] * x + q.flat[1] * y) / H))) : ss(.6, .9, Math.abs(R.flat[0] * x + R.flat[1] * y) / H)); return gap * (both ? 1 : Math.max(ss(.35 * CM, .7 * CM, step), slit && slit[(p[1] | 0) * w + (p[0] | 0)] ? 1 : 0)); }      // close beside the edge of the hand a line gets thin: two lines side by side look like dirt. Where a finger begins its line runs along with it and does not turn off to the side
        const la = lab(p[0] + nx * d2, p[1] + ny * d2), lb = lab(p[0] - nx * d2, p[1] - ny * d2), groove = la === l || la === r ? lb === l || lb === r ? Math.min(dep(p[0] + nx * d2, p[1] + ny * d2), dep(p[0] - nx * d2, p[1] - ny * d2)) - Math.max(A, B) : 0 : 0; let much = Math.max(ss(.5 * CM, 1.5 * CM, step), ss(.35 * CM, .9 * CM, groove) * (C ? ss(16 * CM, 21 * CM, len(p, C)) : 1), C && slit && [0, 2, -2].some(d => slit[(p[1] + ny * d | 0) * w + (p[0] + nx * d | 0)]) ? 1 : 0); if (seam) return 1;
        if (C) much *= bent && step > 3 * CM && bent.fore(p) ? 1 : ss(11 * CM, 14 * CM, len(p, C)); else if (legs[l] && legs[r]) much = Math.max(much, .8 * ss(.25, .6, far), crotch ? ss(5 * CM, 2 * CM, len(p, crotch)) : 0); return much; });
      if (root) F = F.map((v, i) => Math.min(v, F[Math.max(0, i - 1)], F[Math.min(m - 1, i + 1)]));      // in the groove where two fingers meet the hand the depth is that of what lies behind
      F = soften(Float64Array.from([...F]), 2, false); if (fingers) for (let i = 1, last = -1; i < m; i++) { if (F[i] < .3) continue; if (last >= 0 && i - last > 1 && (i - last) * T / (m - 1) < 6 * E) for (let q = last + 1; q < i; q++) F[q] = .5; last = i; }      // a line between two fingers with a hair of a gap in it is one line
      const low = C && (P[0][0] - P[m - 1][0]) * DOWN[0] + (P[0][1] - P[m - 1][1]) * DOWN[1] > 0 ? 1 : -1, cm = T / (m - 1) / CM;      // which end of the line is on the side of the hips, how long a step is
      if (C) {      // from the side of the hips up: near the shoulder the edge of the arm ends where it turns off or comes to lie flat on the body
        const far = Math.max(2, Math.round(1.1 / cm)), all = P.map((_, i) => i), own = bent ? all.filter(i => F[i] >= .3 && bent.fore(P[i])) : [];      // own: the edge of a bent forearm. From there it goes up both ways, the elbow hangs lower than the ends
        for (const [walk, up] of own.length ? [[all.slice(0, own[0]).reverse(), -1], [all.slice(own[own.length - 1] + 1), 1]] : [[low > 0 ? all : all.reverse(), low]]) { let cut = false, was = false; for (const i of walk) { const p = P[i]; if (own.length && len(p, bent.at) < 8 * CM) continue; if (cut) { F[i] = 0; continue; } if (!F[i] < .3) was = true; if (len(p, C) > 25 * CM) continue; const q = P[lim(i + up * far, 0, m - 1)], x = q[0] - p[0], y = q[1] - p[1], H = Math.hypot(x, y), X = C[0] - p[0], Y = C[1] - p[1]; if (was && F[i] < .3 || H > .5 * CM && (x * X + y * Y) / H / (Math.hypot(X, Y) || 1) < .35) { cut = true; F[i] = 0; } } }
      }
      const E1 = C && J(`Forearm.${sleeve}`), hangs = E1 && (E1[0] - C[0]) * DOWN[0] + (E1[1] - C[1]) * DOWN[1] > .75 * Math.hypot(...C.map((v, q) => E1[q] - v));      // a hanging arm has no crease that close to the shoulder: from behind it would come and go
      if (hangs) for (let i = 0; i < m; i++) if (F[i] >= .3) { let j = i; while (j + 1 < m && F[j + 1] >= .3) j++; if (P.slice(i, j + 1).every(p => len(p, C) < 19 * CM)) F.fill(0, i, j + 1); i = j; }
      return { P, F, T, m, l, r, root, roots, tip, sleeve, seam, C, low, cm, hangs, least: (fingers ? root && roots.length && root.turns > 6 * CM ? 8 : 5 : seam && chain(a) ? 0 : 12) * E };      // least: a shorter piece is a crumb
    }
    // the line along this piece of an edge, only where it is clear. goesOn: at which meeting points a line between fingers goes on
    function partly(a, W, ink, fingers, rim, { P, F, m, tip, sleeve, seam, C, low, cm, hangs, least }, goesOn, stops) {
      const gone = i => F[i] < .3; let o = "";      // runs of the line, crumbs left out, the ends that stop inside a part get thin
      const enough = (i, j, t, loose) => t > (fingers && loose ? 10 * E : least) || !i && j === m - 1 && goesOn(a.from) && goesOn(a.to);      // a loose dash that hangs on nothing is a crumb too
      // Where the arm comes off the body no seam is drawn, only a short crease: the edge of the arm runs on for a bit towards the shoulder and gets thin
      const shown = C && dep(C[0], C[1]) - C[2] < 13 * CM, pit = p => shown && len(p, C) > 7 * CM && len(p, C) < 25 * CM && (p[0] - C[0]) * DOWN[0] + (p[1] - C[1]) * DOWN[1] > 4 * CM, crease = (p, q) => { const c = [C[0] - p[0], C[1] - p[1]], H = Math.hypot(...c) || 1, t = [p[0] - q[0], p[1] - q[1]], h = Math.hypot(...t), v = [mix(c[0] / H, h ? t[0] / h : c[0] / H, .55), mix(c[1] / H, h ? t[1] / h : c[1] / H, .55)], V = Math.hypot(...v) || 1, u = Math.min(3.4 * CM, .4 * H), R = []; for (let i = 1; i <= 8; i++) { const e = i / 8 * u, g = [p[0] + (mix(t[0] / (h || 1), v[0] / V, i / 8)) * e, p[1] + (mix(t[1] / (h || 1), v[1] / V, i / 8)) * e]; if (GROUP[lab(...g)] !== "top") break; R.push(g); } return R; };
      if (C) P.forEach((p, i) => (gone(i) ? bare : kept).push(p)); const ends = [false, false], thin = [a.from, a.to].map((j, e) => tip && rim.has(`tip${j}`) && F[e ? m - 1 : 0] > .3 ? .45 : .15);
      for (let i = 0; i < m; i++) { if (gone(i)) continue; let j = i; while (j + 1 < m && !gone(j + 1)) j++; let R = P.slice(i, j + 1), t = 0; for (let q = 1; q < R.length; q++) t += len(R[q], R[q - 1]); let f0 = i > 0 || (fingers ? !rim.has(a.from) && !goesOn(a.from) : !seam && (a.free?.[0] || stops(a.from))), f1 = j < m - 1 || (fingers ? !rim.has(a.to) && !goesOn(a.to) : !seam && (a.free?.[1] || stops(a.to))), F1 = [...F.slice(i, j + 1)]; ends[0] ||= !i; ends[1] ||= j === m - 1;
        if (R.length > 2 && enough(i, j, t, f0 && f1)) { let e = Math.min(t * .45, (fingers ? 7 : 18) * E), e0 = e, e1 = e; const back = Math.min(R.length - 1, Math.ceil(1.6 / cm)), run = (p, q) => { const K = pit(p) ? crease(p, q) : []; if (K.length > 3) creases.push(...K); return K.length > 3 ? K : null; }; let K;
          if (low < 0 && i * cm > 3 && (K = run(R[0], R[back]))) { R = [...K.reverse(), ...R]; e0 = 4 * CM; } if (low > 0 && (m - 1 - j) * cm > 3 && (K = run(R[R.length - 1], R[R.length - 1 - back]))) { R = [...R, ...K]; e1 = 4 * CM; }
          o += put(R, (q, __, s, all) => W * (fingers ? lim(F1[q], .25, 1) : 1) * (f0 ? mix(i ? .15 : thin[0], 1, ss(-.1 * e0, e0, s)) : 1) * (f1 ? mix(j < m - 1 ? .15 : thin[1], 1, ss(-.1 * e1, e1, all - s)) : 1), ink); } i = j; }
      if (C && m * cm > 6) { const q = low > 0 ? 0 : 1, p = P[q ? m - 1 : 0]; if (hangs && len(p, C) < 19 * CM) return o; const n1 = P[lim(q ? m - 1 - 6 : 6, 0, m - 1)], K = ends[q] || !pit(p) || (n1[0] - p[0]) * DOWN[0] + (n1[1] - p[1]) * DOWN[1] > 0 ? [] : crease(p, [2 * p[0] - n1[0], 2 * p[1] - n1[1]]); if (K.length > 3) { creases.push(...K); o += put([p, ...K], (i, t) => W * mix(1, .15, t), ink); } }
      return o;
    }
    // the row under the lowest part of the head
    const neck = map => { for (let i = map.length - 1; i >= 0; i -= 3) if (map[i] && (head[map[i]] || scarf[map[i]])) return Math.min(h, (i / w | 0) + 8); return h; };
    return { clean, soft, neck, under, lines: () => details() + drawn, head, get defs() { return defs; }, S, E, wide };
  }
  return { start, whole, LOOK };
})();
if (typeof module !== "undefined") module.exports = SkinBody;
