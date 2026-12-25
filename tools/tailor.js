#!/usr/bin/env node
// Makes the clothes of the 3D body: takes the character of the first file and the sweater of the second one, and writes src/skeleton/rig-data.js.
//
//   python3 -I tools/import-blend.py first.raw  first.js                                      our character: joints, head, hands, shoes
//   python3 -I tools/import-blend.py second.raw second.js --only "Sweater \| Raglan|Ribbed cuff"   the second edition: only its sweater and cuffs
//   node tools/tailor.js first.js second.js src/skeleton/rig-data.js
//
// What it does (why: docs/skeleton.md):
//   1. hidden helper joints under our own 51, which keep their names, places and axes: the back in pieces, the arms in thirds (marked h:1)
//   2. the sweater in one piece, with our own waist, folds near the cuff, and weights that spread every turn over the length
//   3. trousers where seat and leg are one piece of cloth, a knee that is round in front and folds behind, a seam that lies on the cloth
//   4. shoes whose leather stays inside the sole
// Nothing here is random or by hand: the same two files always give the same result.
const fs = require("fs"), zlib = require("zlib"), vm = require("vm");
const [one, two, out] = process.argv.slice(2); if (!out) { console.error("node tools/tailor.js first.js second.js out.js"); process.exit(1); }
const load = f => vm.runInNewContext(fs.readFileSync(f, "utf8") + ";RIG_DATA"), D = load(one), K = load(two), UNIT = 16000;
if (D.bones.some(b => b.h)) throw Error(one + " is already tailored: give the file that import-blend.py wrote");
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---- reading: a part as { p: points, t: triangles, w: weights by name of the joint, k: shapes }
const raw = d => { const b = zlib.inflateSync(Buffer.from(d.bin, "base64")); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }, bufD = raw(D), bufK = raw(K);
function open(d, buf, name) {
  const p = d.parts.find(p => p.n === name); if (!p) throw Error("no part " + name);
  const a = new Int16Array(buf, p.p, p.v * 3), l = [0, 0, 0], P = [], T = [], w = [], k = {}; for (let i = 0; i < p.v; i++) P.push([0, 1, 2].map(j => (l[j] += a[i * 3 + j]) / UNIT));
  const t = new Uint16Array(buf, p.i, p.t * 3); let q = 0; for (let i = 0; i < p.t; i++) T.push([0, 1, 2].map(j => q = (q + t[i * 3 + j]) & 65535));
  if (p.b !== undefined) for (let i = 0; i < p.v; i++) w.push({ [d.bones[p.b].n]: 1 });
  else { const J = new Uint8Array(buf, p.j, p.v * 4), G = new Uint8Array(buf, p.g, p.v * 4); for (let i = 0; i < p.v; i++) { const o = {}; for (let j = 0; j < 4; j++) if (G[i * 4 + j]) { const n = d.bones[J[i * 4 + j]].n; o[n] = (o[n] || 0) + G[i * 4 + j] / 255; } w.push(o); } }
  for (const n in p.k || {}) { const [c, i, x, s] = p.k[n], I = new Uint16Array(buf, i, c), X = new Int16Array(buf, x, c * 3); k[n] = Array.from(I, (v, j) => [v, [0, 1, 2].map(a => X[j * 3 + a] * s)]); }
  return { n: name, mat: d.mats[p.m].n, p: P, t: T, w, k };
}
// ---- the joints: ours stay as they are, the helpers come after them
const at = {}, bone = n => D.bones[at[n]], spot = n => bone(n).m.slice(12, 15); D.bones.forEach((b, i) => at[b.n] = i);
const helper = (n, over, z) => { const b = bone(over), m = z === undefined ? b.m.slice() : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, z, 1]; at[n] = D.bones.length; D.bones.push({ n, p: at[over], m, l: b.l, h: 1 }); };
helper("Low", "Hips", .963); helper("Waist", "Hips", 1.048); helper("Ribs", "Hips", 1.133);
for (const s of ["L", "R"]) for (const [n, over] of [["Arm", "UpperArm"], ["Fore", "Forearm"]]) for (const i of [0, 1, 2]) helper(`${n}${i}.${s}`, `${over}.${s}`);

// quads of a part (two triangles that belong together), and who lies next to whom
const quads = t => { const q = []; for (let i = 0; i < t.length; i += 2) { const [a, b, c] = t[i], [d, e, f] = t[i + 1]; if (a !== d || c !== e) throw Error("not made of quads"); q.push([a, b, c, f]); } return q; }, tris = q => q.flatMap(([a, b, c, d]) => [[a, b, c], [a, c, d]]);
const near = (n, q) => { const s = Array.from({ length: n }, () => new Set()); for (const f of q) f.forEach((a, i) => { const b = f[(i + 1) % 4]; s[a].add(b); s[b].add(a); }); return s.map(x => [...x]); };
const relax = (P, N, times, f) => { let q = P; for (let n = 0; n < times; n++) { const r = q; q = r.map((p, i) => { const m = [0, 0, 0]; for (const j of N[i]) for (let a = 0; a < 3; a++) m[a] += r[j][a]; const k = typeof f === "number" ? f : f[i]; return p.map((v, a) => mix(v, m[a] / N[i].length, k)); }); } return q; };

const made = [];
// ---- 1. the sweater
{
  const S = open(K, bufK, "Sweater | Raglan"); let Q = quads(S.t);
  const ARM = /^(UpperArm|ArmRoll|Forearm|WristRoll)/, GIRDLE = /^(Clavicle|Scapula)/, BACK = { Hips: "Hips", Lumbar: "Low", Spine: "Waist", Thorax: "Ribs", Chest: "Chest" };
  const share = S.w.map((w, i) => { let arm = 0, girdle = 0, s = S.p[i][0] > 0 ? "L" : "R"; const body = {}; for (const n in w) if (ARM.test(n)) { arm += w[n]; s = n.slice(-1); } else if (GIRDLE.test(n)) { girdle += w[n]; s = n.slice(-1); } else body[BACK[n]] = (body[BACK[n]] || 0) + w[n]; return { arm, girdle, s, body }; });
  // our own waist: from the side and the back the arm shows as a line of its own. The shoulders a little narrower, the back less deep
  const cut = (p, g) => { const b = 1 - ss(.15, .6, g), [x, y, z] = p, waist = ss(.885, .95, z) * (1 - ss(1.09, 1.17, z)), top = ss(1.15, 1.21, z);
    return [x * mix(1, 1 - .10 * waist, b) * (1 - .035 * top * ss(.10, .16, Math.abs(x))), y < 0 ? y * mix(1, 1 + .05 * ss(1.06, 1.15, z) * (1 - ss(1.17, 1.24, z)), b) : y * mix(1, 1 - .13 * ss(.98, 1.08, z) * (1 - ss(1.28, 1.36, z)), b), z]; };
  S.p = S.p.map((p, i) => cut(p, share[i].arm));
  // how far along the arm a point lies: 0..1 down the upper arm (u) and metres past the elbow (f)
  const line = Object.fromEntries(["L", "R"].map(s => { const A = spot("UpperArm." + s), E = spot("Forearm." + s), H = spot("Hand." + s); return [s, { A, E, u: unit(sub(E, A)), f: unit(sub(H, E)), lu: len(sub(E, A)), lf: len(sub(H, E)) }]; }));
  const past = (p, s) => dot(sub(p, line[s].E), line[s].f), down = (p, s) => dot(sub(p, line[s].A), line[s].u);
  // the player smooths the cloth of the torso, armpit and elbow after every movement (Rig, "calm cloth"). The lower sleeve is smoothed here once, so its folds can stay
  const N0 = near(S.p.length, Q), soft = relax(S.p, N0, 5, .62), low = S.p.map((p, i) => share[i].arm > .9 ? ss(.05, .10, past(p, share[i].s)) : 0); S.p = S.p.map((p, i) => p.map((v, a) => mix(v, soft[i][a], low[i])));
  // more rings along the lower sleeve, for the folds
  const cutAt = new Map(), next = [], f0 = S.p.map((p, i) => share[i].arm > .9 ? past(p, share[i].s) : -1), inside = i => f0[i] > .06 && f0[i] < .205, long = (a, b) => (inside(a) || inside(b)) && Math.min(f0[a], f0[b]) > .05 && Math.abs(f0[a] - f0[b]) > .004;
  const split = (a, b) => { const k = a < b ? a + "," + b : b + "," + a; if (!cutAt.has(k)) { const c = Math.max(1, Math.round(Math.abs(f0[a] - f0[b]) / .0065) - 1), [x, y] = a < b ? [a, b] : [b, a], ids = []; for (let i = 1; i <= c; i++) { const t = i / (c + 1); ids.push(S.p.length); S.p.push(S.p[x].map((v, j) => mix(v, S.p[y][j], t))); share.push(share[x]); low.push(mix(low[x], low[y], t)); } cutAt.set(k, ids); } const r = cutAt.get(k); return a < b ? r : r.slice().reverse(); };
  const rings = {}; for (const q of Q) for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; if (long(a, b)) { const c = Math.round((f0[a] + f0[b]) * 500); (rings[c] = rings[c] || []).push(Math.abs(f0[a] - f0[b])); } }
  for (const q of Q) { const i = [0, 1].find(i => long(q[i], q[i + 1]) && long(q[i + 2], q[(i + 3) % 4])); if (i === undefined) { next.push(q); continue; } const [a, b, c, d] = [0, 1, 2, 3].map(j => q[(i + j) % 4]); let l = [a, ...split(a, b), b], r = [d, ...split(d, c), c];
    if (l.length !== r.length) throw Error("the rings of the sleeve do not match"); for (let j = 0; j + 1 < l.length; j++) next.push([l[j], l[j + 1], r[j + 1], r[j]]); }
  Q = next;
  // soft folds: rings that lean and do not go all the way round, deepest just above the cuff
  S.p = S.p.map((p, i) => { const o = share[i]; if (o.arm < .9) return p; const L = line[o.s], f = past(p, o.s); if (f < .05 || f > .215) return p; const mid = add(L.E, L.f, f), r = sub(p, mid), side = unit(cross(L.f, [0, -1, 0])), an = Math.atan2(dot(r, cross(L.f, side)), dot(r, side)) * (o.s === "L" ? 1 : -1);
    const deep = .0030 * ss(.07, .15, f) * (1 - ss(.185, .205, f)) * (.55 + .45 * Math.cos(an - 1.2 + f * 14)), wave = Math.sin((f + .006 * Math.sin(an + .7)) * 2 * Math.PI / .030 + .5 * Math.sin(2 * an)); return add(p, unit(r), deep * wave); });
  // the cloth close to the collar keeps still with it: no shoulder and no smoothing there, or a gap opens
  const neck = p => (1 - ss(.115, .165, Math.hypot(p[0], p[1]))) * ss(1.26, 1.29, p[2]);
  // and it ends inside our own collar, which is deeper in front than that of the second edition: per direction, up or down until it meets the collar's outer edge
  { const C = open(D, bufD, "Sweater | Collar").p, turn = p => Math.atan2(Math.abs(p[0]), -p[1]), R = p => Math.hypot(p[0], p[1]), step = Array.from({ length: 19 }, (_, i) => { const a = i * Math.PI / 18, c = C.filter(p => Math.abs(turn(p) - a) < .1).reduce((m, p) => R(p) > R(m) ? p : m); let z = 0, w = 0;
      for (const p of S.p) if (p[2] > 1.27 && Math.abs(R(p) - R(c)) < .03 && Math.abs(turn(p) - a) < .35) { const v = Math.exp(-(((turn(p) - a) / .15) ** 2) - ((R(p) - R(c)) / .008) ** 2); w += v; z += v * (p[2] + (R(p) - R(c)) * .9); } return c[2] - .003 - z / w; }), even = step.map((v, i) => (step[Math.max(0, i - 1)] + v * 2 + step[Math.min(18, i + 1)]) / 4);
    S.p = S.p.map(p => { const k = neck(p); if (!k) return p; const t = turn(p) / Math.PI * 18, i = Math.min(17, Math.floor(t)); return [p[0], p[1], p[2] + k * mix(even[i], even[i + 1], t - i)]; }); }
  // weights: the back over its pieces; the arm over its thirds by length; the elbow over 10 cm
  S.w = S.p.map((p, i) => { const { arm, girdle, s, body } = share[i], w = { ...body }; const collar = neck(p); if (girdle) { const still = girdle * collar; w["Clavicle." + s] = girdle - still; w.Chest = (w.Chest || 0) + still; } if (arm) { const L = line[s], tu = down(p, s), tf = past(p, s), e = ss(-.052, .052, (tu - L.lu + tf) / 2), two = (n, t, v) => { const j = Math.min(1, Math.floor(t)), q = t - j; w[`${n}${j}.${s}`] = v * (1 - q); w[`${n}${j + 1}.${s}`] = v * q; }; two("Arm", clamp(tu / L.lu) * 2, arm * (1 - e)); two("Fore", clamp(tf / L.lf) * 2, arm * e); } return w; });
  S.t = tris(Q); S.calm = low.map((v, i) => .62 * (1 - v) * (1 - neck(S.p[i]))); made.push(S);
  for (const s of ["L", "R"]) { const c = open(K, bufK, "Sleeve | Ribbed cuff." + s); c.w = c.p.map(() => ({ ["Fore2." + s]: 1 })); made.push(c); }
}
// ---- 2. the trousers
for (const s of ["L", "R"]) {
  const g = s === "L" ? 1 : -1, L = open(D, bufD, "Leg." + s), seat = open(D, bufD, "Trousers | Seat"), COL = 40, keep = Array.from({ length: L.p.length / COL }, (_, r) => r).filter(r => L.p[r * COL][2] < .708), ring = r => L.p.slice(r * COL, r * COL + COL), hip = spot("Thigh." + s), knee = spot("Shin." + s);
  // the two legs of the file run round in opposite directions: turn the right one, so column 0 is the front and 10 the outside of both
  const facing = (P, [a, b, c], m) => Math.sign(dot(cross(sub(P[b], P[a]), sub(P[c], P[a])), sub(P[a], m))), middle = L.p.slice(0, COL).reduce((v, p) => add(v, p, 1 / COL), [0, 0, 0]), way = facing(L.p, L.t[0], middle);
  if (g < 0) for (const k of ["p", "w"]) L[k] = L[k].map((_, i) => L[k][i - i % COL + (COL - i % COL) % COL]);
  // how far the old trousers (leg and seat together) reach from the middle of the body, by height and direction: the new cloth keeps that outline
  const all = [...L.p, ...seat.p].filter(p => p[0] * g > -.004), MID = .006, reach = (a, z) => { let far = 0, w = 0, e = 0; for (const p of all) { const dz = Math.abs(p[2] - z); if (dz > .02) continue; const x = p[0] * g, y = p[1] - MID, d = Math.hypot(x, y), b = Math.atan2(x, -y), k = Math.abs(b - a); if (k < .22) { const v = Math.exp(-((dz / .009) ** 2) - (k / .09) ** 2) * Math.exp((d - .1) * 160); far += v * d; w += v; } } return w ? far / w : e; };
  const last = keep.at(-1), z0 = ring(last).reduce((t, p) => t + p[2], 0) / COL, TOP = .893, n = Math.round((TOP - z0) / .0125), rows = keep.map(ring);
  // half a pelvis: column 0 is the front, 10 the outside, 20 the back, and the last ones a wall in the middle of the body that nobody sees. The edges at front and back go on a little past the middle, just inside the other half
  const FRONT = 4, half = z => { const out = Array.from({ length: COL }, (_, c) => { const j = (c + FRONT) % COL, W = 30; if (j <= W) { const a = mix(-.10, Math.PI + .10, j / W), b = clamp(a, 0, Math.PI), r = reach(b, z), q = [Math.sin(a) * r, MID - Math.cos(a) * r]; const past = Math.max(0, -a, a - Math.PI); return [q[0], q[1] * (1 - past * .25)]; } return null; }); const A = out[(30 - FRONT + COL) % COL], B = out[(COL - FRONT) % COL]; for (let k = 1; k < COL - 31 + 1; k++) { const j = 30 + k, t = k / (COL - 30); out[(j - FRONT + COL) % COL] = [mix(A[0], B[0], t) - .002, mix(A[1], B[1], t)]; } return out; };
  const from = ring(last), slope = keep.length > 4 ? ring(last).map((p, c) => { const q = L.p[(last - 4) * COL + c]; return (p[0] - q[0]) / (p[2] - q[2]); }) : from.map(() => 0);
  for (let i = 1; i <= n; i++) { const z = mix(z0, TOP, i / n), t = ss(z0 - .01, z0 + .062, z), H = half(z); rows.push(from.map((p, c) => { const leg = [p[0] + slope[c] * (z - p[2]) * .6, p[1]], q = [mix(leg[0] * g, H[c][0], t), mix(leg[1], H[c][1], t)]; return [g * q[0], q[1], z]; })); }
  // make the new part and its seam with the old one even
  const flat = rows.flat(), RN = rows.length, id = (r, c) => r * COL + (c + COL) % COL, Q = []; for (let r = 0; r + 1 < RN; r++) for (let c = 0; c < COL; c++) Q.push([id(r, c), id(r, c + 1), id(r + 1, c + 1), id(r + 1, c)]);
  // facing the same way as the old leg, so inside and outside stay what they were
  const turned = facing(flat, Q[0], middle) !== way; if (turned) Q.forEach(q => q.reverse());
  const N = near(flat.length, Q), k = flat.map((p, i) => { const r = Math.floor(i / COL), c = i % COL, j = (c + FRONT) % COL; return r <= keep.length - 3 || r === RN - 1 ? 0 : j > 30 || j < 1 || j === 30 ? .3 * (1 - ss(z0, z0 + .05, p[2])) : .5; });
  const P = relax(flat, N, 3, k);
  // weights. Hip: the line where cloth folds when the leg lifts: from the inside of the leg up to the hip bone in front, lower and wider at the back. Knee: wide in front (round), narrow behind (a fold)
  const len2 = len(sub(knee, hip)), W = P.map((p, i) => { const x = Math.abs(p[0]), y = p[1], z = p[2], old = i < keep.length * COL ? L.w[keep[Math.floor(i / COL)] * COL + i % COL] : {}, back = ss(-.05, .07, y), crease = mix(.735 + .9 * x, .70 + .35 * x, back), wide = mix(.05, .08, back), up = ss(crease - wide, crease + wide, z), mid = Math.min(1, x / .02);
    const w = {}; if (z > .60) { const h = z > .735 ? Math.max(up, 1 - mid) : up; w.Hips = h; w["Thigh." + s] = 1 - h; return w; }
    if (z > .34) { const c = [0, 1].map(a => mix(hip[a], knee[a], clamp((hip[2] - z) / (hip[2] - knee[2]), 0, 1.3))), an = Math.atan2(y - c[1], x * g - c[0]), front = -Math.sin(an), h = front > 0 ? mix(.065, .085, front) : mix(.065, .045, -front), t = ss(knee[2] - h, knee[2] + h, z - .012 * front); w["Thigh." + s] = t; w["Shin." + s] = 1 - t; return w; }
    return old; });
  made.push({ n: "Leg." + s, mat: L.mat, p: P, t: tris(Q), w: W, k: {} });
  // the side seam: a narrow strip on the cloth itself, down the outside
  const strip = [], sw = [], sq = []; for (let r = 0; r < RN; r++) { if (P[r * COL + 10][2] > .85) break; for (let j = 0; j < 3; j++) { const c = 10 + (j - 1) * .17, a = Math.floor(c), t = c - a, p = add(P[id(r, a)], sub(P[id(r, a + 1)], P[id(r, a)]), t), m = rows[r].reduce((v, q) => add(v, q, 1 / COL), [0, 0, 0]), o = unit([p[0] - m[0], p[1] - m[1], 0]); strip.push(add(p, o, j === 1 ? .0016 : .0003)); sw.push(W[id(r, 10)]); } }
  for (let r = 0; (r + 1) * 3 < strip.length; r++) for (let j = 0; j < 2; j++) { const a = r * 3 + j, q = [a, a + 1, a + 4, a + 3]; sq.push(q); }
  if (facing(strip, sq[0], middle) !== way) sq.forEach(q => q.reverse());
  made.push({ n: "Trouser | Side seam." + s, mat: open(D, bufD, "Trouser | Side seam." + s).mat, p: strip, t: tris(sq), w: sw, k: {} });
}
// ---- 3. the shoes: near the floor the leather goes a little inside the edge of the sole, so no dark gap opens between them
for (const s of ["L", "R"]) { const S = open(D, bufD, "Sneaker | Leather." + s), O = open(D, bufD, "Sneaker | Sole." + s), c = O.p.reduce((v, p) => add(v, p, 1 / O.p.length), [0, 0, 0]), edge = Array(48).fill(0), slot = p => Math.floor(((Math.atan2(p[1] - c[1], p[0] - c[0]) / Math.PI + 1) / 2 * 48) % 48);
  for (const p of O.p) { const i = slot(p), d = Math.hypot(p[0] - c[0], p[1] - c[1]); for (const k of [-1, 0, 1]) edge[(i + k + 48) % 48] = Math.max(edge[(i + k + 48) % 48], k ? d * .985 : d); }
  S.p = S.p.map(p => { const k = 1 - ss(.034, .046, p[2]), d = Math.hypot(p[0] - c[0], p[1] - c[1]), most = edge[slot(p)] - .003; return k && most > 0 && d > most ? [mix(p[0], c[0] + (p[0] - c[0]) * most / d, k), mix(p[1], c[1] + (p[1] - c[1]) * most / d, k), p[2]] : p; }); made.push(S); }

// ---- writing, in the same packed form as import-blend.py: numbers as differences, everything in one block
const GONE = /^(Sweater \| Body|Sleeve\.[LR]|Trousers \| Seat)$/, chunks = []; let size = 0;
const put = b => { while (size % 4) { chunks.push(Buffer.from([0])); size++; } const o = size; chunks.push(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); size += b.byteLength; return o; };
const old = { buf: Buffer.from(bufD), take(o, n) { return put(Uint8Array.from(this.buf.subarray(o, o + n))); } }, parts = [];
for (const p of D.parts) { if (GONE.test(p.n) || made.some(m => m.n === p.n)) continue; const q = { ...p, p: old.take(p.p, p.v * 6), i: old.take(p.i, p.t * 6) }; if (p.j !== undefined) { q.j = old.take(p.j, p.v * 4); q.g = old.take(p.g, p.v * 4); } if (p.c !== undefined) q.c = old.take(p.c, p.v * 3); if (p.k) { q.k = {}; for (const n in p.k) { const [c, i, d, s] = p.k[n]; q.k[n] = [c, old.take(i, c * 2), old.take(d, c * 6), s]; } } parts.push(q); }
for (const S of made) {
  const a = new Int16Array(S.p.length * 3), t = new Uint16Array(S.t.length * 3), l = [0, 0, 0]; let m = D.mats.findIndex(m => m.n === S.mat), z = 0; if (m < 0) m = D.mats.findIndex(m => m.n === "Wool | Juniper");
  S.p.forEach((p, i) => p.forEach((v, j) => { const x = Math.round(v * UNIT); a[i * 3 + j] = x - l[j]; l[j] = x; })); S.t.flat().forEach((v, i) => { t[i] = v - z; z = v; });
  const q = { n: S.n, v: S.p.length, t: S.t.length, m, p: put(a), i: put(t) }, names = new Set(S.w.flatMap(w => Object.keys(w)));
  if (names.size === 1) q.b = at[[...names][0]]; else { const J = new Uint8Array(S.p.length * 4), G = new Uint8Array(S.p.length * 4); S.w.forEach((w, i) => { const e = Object.entries(w).filter(x => x[1] > .002).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = e.reduce((t, x) => t + x[1], 0), r = e.map(x => Math.round(x[1] / sum * 255)); r[0] += 255 - r.reduce((a, b) => a + b, 0); e.forEach((x, j) => { if (at[x[0]] === undefined) throw Error("no joint " + x[0]); J[i * 4 + j] = at[x[0]]; G[i * 4 + j] = r[j]; }); }); q.j = put(J); q.g = put(G); }
  if (Object.keys(S.k).length) { q.k = {}; for (const n in S.k) { const e = S.k[n], s = Math.max(...e.flatMap(x => x[1].map(Math.abs))) / 32000; q.k[n] = [e.length, put(Uint16Array.from(e, x => x[0])), put(Int16Array.from(e.flatMap(x => x[1].map(v => Math.round(v / s))))), s]; } }
  if (S.calm) q.s = put(Uint8Array.from(S.calm, v => Math.round(v * 255)));
  parts.push(q);
}
for (const c in D.clips) for (const n in D.clips[c].tracks) D.clips[c].tracks[n] = old.take(D.clips[c].tracks[n], D.clips[c].frames * 4);
const bin = zlib.deflateSync(Buffer.concat(chunks), { level: 9 }), js = "const RIG_DATA=" + JSON.stringify({ bones: D.bones, mats: D.mats, parts, clips: D.clips, bin: bin.toString("base64") }) + ";\n"; fs.writeFileSync(out, js);
console.log(`points ${parts.reduce((t, p) => t + p.v, 0)} (was ${D.parts.reduce((t, p) => t + p.v, 0)}), triangles ${parts.reduce((t, p) => t + p.t, 0)}, joints ${D.bones.length} (${D.bones.filter(b => b.h).length} helpers), file ${js.length} (was ${fs.statSync(one).size})`);
