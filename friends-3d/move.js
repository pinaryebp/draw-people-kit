#!/usr/bin/env node
// The movement of a film for the 3D people. Reads a plan (the same words as for the flat people) and writes for every frame how every bone is turned. A program with the 3D bodies (Blender) only copies it.
//   node friends-3d/move.js plan.js --out film.json                 plan.js: see friends-3d/plans/. Not in git: film.json
//   node friends-3d/move.js plan.js --out film.json --joints a.json     somebody else's bodies: a table like joints.json ({ people: { bun: { joints: { "Hips": { start, end }, ... } } } }; what it must hold: MOVEMENT-FILE.md). Who is not in it keeps our body (said on the screen); with --who and a table of one person, that person is used whatever the table calls them
//   node friends-3d/move.js plan.js --out film.json --who quiff     the same plan, done by Quiff
//   node friends-3d/move.js plan.js --out film.json --try arms=.92,legs=.92,head=1.1     the same with bodies of other sizes, made up from our own
//   node friends-3d/move.js plan.js --out film.json --look new      the bodies of the new look (src/skin/bodies: quiff, bun, long, broad, headscarf), no table needed. look: "new" in the plan says the same. The whole film as a video: tools/new-film.js
//
// WHY TURNS. The bodies need not have our lengths. So the turns of our joints go over, and then four things are put right for the body that wears them:
//   feet    what touches the floor stays where it is. The height of the hips and the length of a step go with the length of the legs; a walk ends where the plan says it ends
//   hands   a hand near the face, the body, the thigh or the other hand must land there again: the place is taken over from our body to theirs, and shoulder, elbow and wrist follow. A hand in the air just keeps its turns
//   skin    a hand that would sink into a bigger head or a thicker chest comes out on to it, an elbow swings out beside the body (only with --joints)
//   things  { meet: [{ hand: "R", from: 2, to: 4 }] } beside a person in the plan = in these seconds this hand keeps its place in the room (a table, somebody else)
//   arms    an arm that no person can make is refused: the film stops and says which arm, when, and what to do instead (Joints.refuse, docs/arms.md). It looks at the arm of the plan and at the arm on the
//           body that wears it. { who, funnyArms: true } beside a person in the plan lets every arm through: for funny characters, on purpose
//
// What comes out, word by word: MOVEMENT-FILE.md. Finished ones: examples/
"use strict";
const fs = require("fs"), path = require("path"), P = require("./person.js"), Kit = require("../tools/kit.js"), Bodies = require("./bodies.js"), Every = require("./everyday.js"), { add, dot, len, unit, cross } = P.vec, R = Math.PI / 180;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sub = (a, b) => add(a, b, -1), far = (a, b) => len(sub(a, b));

// ---- turns as [w, x, y, z]
const Q1 = [1, 0, 0, 0], mul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const back = q => [q[0], -q[1], -q[2], -q[3]], go = (q, v) => { const u = q.slice(1), t = cross(u, v).map(a => 2 * a), w = cross(u, t); return v.map((a, i) => a + q[0] * t[i] + w[i]); };
const about = (axis, a) => { const u = unit(axis), s = Math.sin(a / 2); return [Math.cos(a / 2), u[0] * s, u[1] * s, u[2] * s]; };
const least = (a, b) => { a = unit(a); b = unit(b); const c = dot(a, b); if (c < -.99999) return about(Math.abs(a[0]) < .8 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0]), Math.PI); const v = cross(a, b), q = [1 + c, ...v], l = Math.hypot(...q); return q.map(n => n / l); }; // the smallest turn from a to b
const ofAxes = (x, y, z) => { // the turn that brings the axes of the world to x, y, z
  const m = [x[0], y[1], z[2]], t = m[0] + m[1] + m[2]; let q;
  if (t > 0) { const s = 2 * Math.sqrt(1 + t); q = [s / 4, (y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s]; }
  else if (m[0] > m[1] && m[0] > m[2]) { const s = 2 * Math.sqrt(1 + m[0] - m[1] - m[2]); q = [(y[2] - z[1]) / s, s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s]; }
  else if (m[1] > m[2]) { const s = 2 * Math.sqrt(1 + m[1] - m[0] - m[2]); q = [(z[0] - x[2]) / s, (y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s]; }
  else { const s = 2 * Math.sqrt(1 + m[2] - m[0] - m[1]); q = [(x[1] - y[0]) / s, (z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4]; }
  const l = Math.hypot(...q); return q.map(n => n / l);
};
const across = (v, line) => add(v, line, -dot(v, line)), signed = (a, b, line) => Math.atan2(dot(cross(a, b), line), dot(a, b)); // the angle from a to b, seen along the line
const twistOf = (q, line) => 2 * Math.atan2(dot(q.slice(1), line), q[0]); // how much of a turn goes round this line
const wrap = a => a - 2 * Math.PI * Math.round(a / 2 / Math.PI), partly = (q, k) => { const s = q[0] < 0 ? -1 : 1, v = q.slice(1).map(n => n * s), l = len(v), a = 2 * Math.atan2(l, q[0] * s); return l < 1e-9 ? Q1 : about(v, a * k); };

const TWIST = [1 / 6, 1 / 2, 5 / 6]; // the middle of each third of an arm

// the measures of a body that the moves need, from its table of joints (metres)
// the body from --joints for this person: by name; with --who and a table of one person, that person whatever the table calls them
// (Seen on 24 Dec: `--who long` with headscarf-joints.json quietly used our own body). A name that is not there is said, never skipped.
function givenFor(table, who, asked) {
  const people = table?.people; if (!people) return undefined; if (people[who]) return people[who];
  const names = Object.keys(people);
  if (asked && names.length === 1) { console.error(`--who ${who}: the table of joints names its person "${names[0]}"; using that body for ${who}.`); return people[names[0]]; }
  console.error(`${who}: not in the table of joints given with --joints (it has ${names.join(", ") || "nobody"}); ${who} keeps our own body.`); return undefined;
}
function body(joints, whole) {
  const at = n => joints[n].start, end = n => joints[n].end, long = n => far(at(n), end(n)), up = [0, 0, 1], b = { joints, at, end, long, side: {} };
  b.leg = ["L", "R"].map(s => long("Thigh." + s) + long("Shin." + s)).reduce((a, v) => a + v) / 2;
  b.shoulders = far(at("UpperArm.L"), at("UpperArm.R")); b.back = far(at("Hips"), at("Neck")); b.head = whole?.head?.tall || far(at("Head"), end("Head")); b.palm = long("Hand.L"); b.foot = far(at("Foot.L"), end("Toe.L"));
  b.eyes = whole?.head?.eyes || [0, at("Head")[1], at("Head")[2] + .6 * b.head];
  for (const s of P.SIDES) {
    const f = at("Foot." + s), ball = at("Toe." + s), tip = end("Toe." + s), ahead = unit([ball[0] - f[0], ball[1] - f[1], 0]);
    b.side[s] = { sole: [["Foot", add([f[0], f[1], 0], ahead, -.24 * b.foot)], ["Foot", [ball[0], ball[1], 0]], ["Toe", [tip[0], tip[1], 0]]], elbow: unit(cross(sub(end("UpperArm." + s), at("UpperArm." + s)), sub(end("Forearm." + s), at("Forearm." + s)))) };
  }
  return b;
}
// a body like ours with other lengths: { arms: .92, legs: .92, head: 1.1, back, hands, shoulders }
function otherBody(me, k) {
  const J = {}, size = n => /^(UpperArm|Forearm)/.test(n) ? k.arms : /^(Thigh|Shin)/.test(n) ? k.legs : /^(Hand|Index|Middle|Ring|Little|Thumb)/.test(n) ? k.hands ?? k.arms : /^(Head|FACE)/.test(n) ? k.head : /^Clavicle/.test(n) ? k.shoulders : /^(Spine|Chest)/.test(n) ? k.back : 1, drop = (me.joints["Thigh.L"].start[2] - me.joints["Foot.L"].start[2]) * (1 - (k.legs || 1));
  for (const [n, j] of Object.entries(me.joints)) { const p = J[j.parent], old = p && me.joints[j.parent]; let start = p ? add(j.start, sub(p.start, old.start)) : j.start; if (p) { const t = size(j.parent) ?? 1; start = p.start.map((v, i) => v + (j.start[i] - old.start[i]) * t); } if (n === "Hips") start = add(j.start, [0, 0, -drop]); const s = size(n) ?? 1; J[n] = { start, end: start.map((v, i) => v + (j.end[i] - j.start[i]) * s), parent: j.parent }; }
  const h = k.head || 1, eyes = J.Head.start.map((v, i) => v + (me.head.eyes[i] - me.joints.Head.start[i]) * h); return { ...me, joints: J, head: { ...me.head, eyes, scale: me.head.scale * h, tall: me.head.tall * h } };
}

// where every joint is when the bones are turned like this
function place(b, D, hips) {
  const at = {}, get = n => at[n] ||= n === "Root" ? b.at("Root") : n === "Hips" ? add(b.at("Hips"), hips) : (p => add(get(p), go(D[p], sub(b.at(n), b.at(p)))))(b.joints[n].parent);
  for (const n in b.joints) get(n); return at;
}
// two bones that reach from S to T: where the middle joint is. toward = which side it bends to
function bend(S, T, a, c, toward) {
  let d = sub(T, S), l = len(d); const most = (a + c) * .9995, least_ = Math.abs(a - c) * 1.02 + 1e-6, L = lim(l, least_, most); d = unit(d); const u = (a * a - c * c + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - u * u)), side = across(toward, d);
  return { mid: add(add(S, d, u), len(side) > 1e-9 ? unit(side) : [0, 0, 0], h), end: add(S, d, L), short: Math.max(0, l - most) };
}

// a sleeve that hangs beside the body may press this deep into the sweater (metres): two soft cloths, and an elbow that is moved for less only rolls round the arm
const SOFT = .02;
// The skin of somebody else's body, for hands that touch it: a bigger head and a thicker chest than ours. How deep a point is in it, and the way out. Round boxes, in the space of the head and the chest
//   head   from the point between the eyes, 1 = metresPerBlenderMetre; without ears and nose.   chest   from the middle of the chest, 1 = from shoulder to shoulder; its thickness is `trunk` in the table, or that of Quiff's sweater (person.js)
const HEAD = { side: .52, front: .7, back: .8, up: .9, down: .87 }, POWER = 3.4;
const deep = (v, [side, front, back_, up, down], r) => { // v = [side, back, up]. -> [how far it must go out, the way], or nothing
  const mid = (front - back_) / 2, e = [side + r, (front + back_) / 2 + r, (v[2] > 0 ? up : down) + r], u = [v[0], v[1] + mid, v[2]], f = k => u.reduce((n, x, i) => n + Math.abs(x + k[i]) ** POWER / e[i] ** POWER, 0); if (f([0, 0, 0]) >= 1) return;
  let n = u.map((x, i) => Math.sign(x) * Math.abs(x) ** (POWER - 1) / e[i] ** POWER); n[2] *= .3; n = unit(len(n) > 1e-9 ? n : [0, -1, 0]); let a = 0, b = .6; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(n.map(x => x * m)) < 1) a = m; else b = m; } return [b, n]; // out to the side or the front, hardly up
};

// ---------- one person, frame by frame
function mover(K, me, theirs, fps = 24) {
  const { Rig } = K, names = Rig.bones, mine = body(me.joints, me), its = body(theirs.joints, theirs), size0 = me.tall, r = its.leg / mine.leg, hk = its.palm / mine.palm, fk = its.foot / mine.foot;
  // Small children stand and walk with their feet wide apart for such short legs. With only the length of the legs a toddler's feet would stand inside each other, so each foot goes out by this much (metres; 0 for grown-ups)
  const hipsWide = far(its.at("Thigh.L"), its.at("Thigh.R")), wider = Math.max(0, .9 * hipsWide - .19 * r) / 2;
  // Hands and fingers that stand a little otherwise in their rest pose than ours: first from their rest pose to ours. Arms and legs need no such thing, they are aimed from their own rest pose (bend); a back, a shoulder or a head keeps its own stand
  const restTurn = {}, was = {}, palmOf = (b, s) => { const y = unit(sub(b.at("Middle1." + s), b.at("Hand." + s))), x = unit(across(sub(b.at("Index1." + s), b.at("Little1." + s)), y)); return ofAxes(x, y, cross(x, y)); };
  for (const s of P.SIDES) { restTurn["Hand." + s] = mul(palmOf(mine, s), back(palmOf(its, s))); for (const [f] of P.HAND) { const n = f + "." + s; restTurn[n] = least(sub(its.end(n), its.at(n)), sub(mine.end(n), mine.at(n))); } }
  const restHand = me.hands, handQ = {}, fingers = {}; for (const s of P.SIDES) handQ[s] = (h => ofAxes(h.thumb.map(v => s === "R" ? -v : v), h.fingers, h.back))(restHand[s]);
  // The rest pose of the fingers, as directions beside the hand
  for (const s of P.SIDES) { const c = back(handQ[s]); fingers[s] = Object.fromEntries(P.HAND.map(([n]) => [n, unit(go(c, sub(me.joints[n + "." + s].end, me.joints[n + "." + s].start)))])); }

  return (state, seen, arms) => { // seen, arms: what flat.js says about the hands and where it draws the arms
    const { pose } = state, M = Object.fromEntries(Rig.drawn(pose, ...names).map((w, i) => [names[i], w])), D = {}, col = (m, i) => unit([m[i * 4], m[i * 4 + 1], m[i * 4 + 2]]);
    const real = p => p.map(v => v * size0);
    for (const n of names) { const { m, rest } = M[n], now = ofAxes(col(m, 0), col(m, 1), cross(col(m, 0), col(m, 1))), then = ofAxes(col(rest, 0), col(rest, 1), cross(col(rest, 0), col(rest, 1))); D[n] = mul(now, back(then)); }
    const shapes = seen, hips = sub(real(M.Hips.at), mine.at("Hips"));
    // ---- arms and hands as flat.js draws them, on our own body
    for (const s of P.SIDES) {
      const A = arms[s], S = real(A.S), E = real(A.E), H = real(A.H), q = n => n + "." + s, chest = D.Chest;
      const cl = real(M[q("Clavicle")].at); D[q("Clavicle")] = mul(least(go(D[q("Clavicle")], sub(mine.end(q("Clavicle")), mine.at(q("Clavicle")))), sub(S, cl)), D[q("Clavicle")]);
      D["to" + s] = { S, E, H, upper: sub(E, S), fore: sub(H, E), pole: across(sub(E, S), unit(sub(H, S))), f: A.f, d: A.d };
      // the hand and its fingers
      const y = unit(A.f), z = unit(across(A.d, y)), x = cross(y, z), h = ofAxes(x, y, z); D[q("Hand")] = mul(h, back(handQ[s]));
      const spots = P.flatSpots(K, shapes[s].shape, me.hand.slim).map(p => [p[0] * (s === "R" ? -1 : 1), p[1], p[2]]); let turn = Q1;
      for (const [n, a, e] of P.HAND) { if (/1$/.test(n)) turn = Q1; turn = mul(least(go(turn, fingers[s][n]), sub(spots[e], spots[a])), turn); D[q(n)] = mul(mul(mul(h, turn), back(h)), D[q("Hand")]); }
      D["spots" + s] = spots.map(p => add(H, go(h, p), me.hand.palm));
    }
    const ours = place(mine, D, hips);
    // ---- their body. First the feet: where the sole touches the floor
    const T = { ...D }, high = its.at("Foot.L")[2] - r * mine.at("Foot.L")[2], hipsAt = [r * ours.Hips[0], r * ours.Hips[1], 0].map((v, i) => i < 2 ? v + its.at("Hips")[i] - r * mine.at("Hips")[i] : r * (ours.Hips[2] - mine.at("Hips")[2]) + its.at("Hips")[2]);
    const feet = {}, hip = {}; let low = 0;
    for (const s of P.SIDES) {
      const F = "Foot." + s, spot = (b, at, i) => { const [n, p] = b.side[s].sole[i], j = n + "." + s, base = n === "Toe" ? add(at, go(D[F], sub(b.at("Toe." + s), b.at(F)))) : at; return add(base, go(D[j], sub(p, b.at(j)))); };
      const A = [0, 1, 2].map(i => spot(mine, ours[F], i)), bottom = Math.min(...A.map(p => p[2])), w = A.map(p => Math.exp(-(p[2] - bottom) / .006)), sum = w[0] + w[1] + w[2], c = [0, 1, 2].map(i => A.reduce((v, p, j) => v + p[i] * w[j], 0) / sum), B = [0, 1, 2].map(i => spot(its, [0, 0, 0], i)), o = [0, 1, 2].map(i => B.reduce((v, p, j) => v + p[i] * w[j], 0) / sum);
      // The place of a footstep goes with the length of the legs, the length of the foot itself does not. A step has one place while the foot rolls from heel to toes: where its ball is when it lies flat
      const v = go(D[F], [0, -1, 0]), a = Math.atan2(v[0], -v[1]), lay = (b, i) => { const [x, y] = sub(b.side[s].sole[i][1], b.side[s].sole[1][1]); return [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y]; };
      const at2 = [0, 1].map(k => r * (c[k] - w.reduce((q, g, i) => q + g * lay(mine, i)[k], 0) / sum) + w.reduce((q, g, i) => q + g * lay(its, i)[k], 0) / sum);
      const out = s === "L" ? wider : -wider; // to the side of the foot itself, so a foot that stands stays where it is while the body turns
      feet[s] = [at2[0] - o[0] + out * Math.cos(a), at2[1] - o[1] + out * Math.sin(a), r * bottom - Math.min(...B.map(p => p[2]))]; feet[s + "floor"] = 1 - soft(.0, .03, bottom);
    }
    const trunk = () => place(its, T, sub(hipsAt, its.at("Hips")));
    for (let k = 0; k < 3; k++) { const at = trunk(); let need = 0; for (const s of P.SIDES) { const l = far(at["Thigh." + s], feet[s]), most = (its.long("Thigh." + s) + its.long("Shin." + s)) * .9993; if (l > most) need = Math.max(need, (l - most) * feet[s + "floor"]); } if (need < 1e-6) break; hipsAt[2] -= need * 1.02; low += need * 1.02; }
    let at = trunk();
    for (const s of P.SIDES) {
      const th = "Thigh." + s, sh = "Shin." + s, a = ours[th], e = ours[sh], h = ours["Foot." + s], S = at[th], g = bend(S, feet[s], its.long(th), its.long(sh), across(sub(e, a), unit(sub(h, a))));
      T[th] = mul(least(go(D[th], sub(its.end(th), its.at(th))), sub(g.mid, S)), D[th]); T[sh] = mul(least(go(D[sh], sub(its.end(sh), its.at(sh))), sub(g.end, g.mid)), D[sh]); feet[s + "miss"] = Math.max(g.short, 0);
    }
    // ---- hands that must land somewhere
    at = trunk();
    const frames = { // a part of the body: its middle, its turn, how large theirs is next to ours, how far a point is from it (metres, roughly)
      Head: (b, X, who) => ({ o: add(X.Head, go(D.Head, sub(b.eyes, b.at("Head")))), q: D.Head, k: [1, 1, 1].map(() => its.head / mine.head) }),
      Chest: (b, X) => ({ o: add(X.Neck, go(D.Chest, [0, 0, -.5 * far(b.at("Chest"), b.at("Neck"))])), q: D.Chest, k: [its.shoulders / mine.shoulders, 1, its.back / mine.back] }),
      Hips: (b, X) => ({ o: X.Hips, q: D.Hips, k: [far(its.at("Thigh.L"), its.at("Thigh.R")) / far(mine.at("Thigh.L"), mine.at("Thigh.R")), 1, its.back / mine.back] }),
    };
    for (const s of P.SIDES) frames["Thigh." + s] = (b, X) => ({ o: X["Thigh." + s], q: b === mine ? D["Thigh." + s] : T["Thigh." + s], k: [1, 1, its.long("Thigh." + s) / mine.long("Thigh." + s)] });
    const near = { // how far our hand is from that part of our body
      Head: (p, f) => { const v = go(back(f.q), sub(p, f.o)), c = [0, .035, .02].map(n => n * size0), e = [.082, .1, .125].map(n => n * mine.head / .24); const l = Math.hypot(...v.map((n, i) => (n - c[i]) / e[i])); return (l - 1) * .1; },
      Chest: (p, f) => { const v = go(back(f.q), sub(p, f.o)); return Math.max((Math.hypot(v[0] / (mine.shoulders * .46), v[1] / .115) - 1) * .13, Math.abs(v[2]) - .19); },
      Hips: (p, f) => { const v = go(back(f.q), sub(p, f.o)); return Math.max((Math.hypot(v[0] / .16, v[1] / .115) - 1) * .13, Math.abs(v[2] - .03) - .14); },
    };
    const line = (s) => (p) => { const a = ours["Thigh." + s], d = sub(ours["Shin." + s], a), t = lim(dot(sub(p, a), d) / dot(d, d), 0, 1); return far(p, add(a, d, t)) - .075; }; for (const s of P.SIDES) near["Thigh." + s] = line(s);
    const goal = {}, touch = {}, grip = {};
    for (const s of P.SIDES) {
      const A = D["to" + s], S = at["UpperArm." + s], free = add(add(S, unit(A.upper), its.long("UpperArm." + s)), unit(A.fore), its.long("Forearm." + s)), spots = D["spots" + s], palm = mix(spots[4], spots[8], .5), thing = shapes[s].held && shapes[s].held !== "hook", hand = [mix(A.H, palm, .6), ...[3, 7, 11, 15, 19, 4, 12].map(i => spots[i])];
      let sum = 0, W = 0, H = [0, 0, 0], C = [0, 0, 0];
      for (const n in frames) {
        const up = n.startsWith("Thigh") ? soft(-.24, -.12, ours["Shin." + n.slice(-1)][2] - ours[n][2]) : 1; if (up <= 0) continue; // a hand on a thigh: only when it is up, as in sitting. A hand that hangs or swings beside a leg is free, also when the leg steps forward
        const f = frames[n](mine, ours), g = frames[n](its, at), list = hand.map(p => near[n](p, f)), d = Math.min(...list), w0 = 1 - (thing ? soft(.07, .17, d) : soft(.012, .07, d)), hangs = n === "Hips" || n === "Chest" ? soft(-.85, -.6, unit(sub(A.H, A.S))[2]) + soft(36, 60, Math.acos(lim(dot(unit(A.upper), unit(A.fore)), -1, 1)) / R) : 1, w = w0 * up * Math.min(1, hangs);
        if (w <= 0) continue; const ws = list.map(l => Math.exp(-(l - d) / .012)), all = ws.reduce((a, v) => a + v), c = [0, 1, 2].map(i => hand.reduce((v, p, j) => v + p[i] * ws[j], 0) / all), v = go(back(f.q), sub(c, f.o)), to = add(g.o, go(g.q, v.map((u, i) => u * g.k[i]))), k = w * w / (Math.max(d, 0) + .01);
        H = add(H, add(to, sub(A.H, c), hk), k); C = add(C, c, k); sum += k; W = Math.max(W, w);
      }
      goal[s] = sum ? mix(free, H.map(v => v / sum), W) : free; touch[s] = W; grip[s] = thing;
    }
    // two hands that belong together (they touch, or both hold one thing) keep what is between them
    { const L = [D["toL"].H, ...D.spotsL], N = [D["toR"].H, ...D.spotsR]; let d = 9, c; for (const p of L) for (const q of N) { const l = far(p, q); if (l < d) { d = l; c = mix(p, q, .5); } }
      const both = shapes.L.held === "type" && shapes.R.held === "type" || K.Hand.THINGS && ["openBook", "open book"].includes(state.pose.Hold?.L?.what || state.pose.Hold?.L) || (state.pose.Hold?.L && state.pose.Hold?.R && d < .12), w = both ? 1 : 1 - soft(.012, .06, d);
      if (w > 0) { const m = P.SIDES.map(s => add(goal[s], sub(c, D["to" + s].H), hk)), k = [.1 + touch.L, .1 + touch.R], mid = m[0].map((v, i) => (v * k[0] + m[1][i] * k[1]) / (k[0] + k[1])); for (const s of P.SIDES) goal[s] = mix(goal[s], add(mid, sub(D["to" + s].H, c), hk), w); touch.both = w; } }
    // on the skin, not in it: the fingers, the palm and the cuff
    const pushed = { L: 0, R: 0 };
    if (theirs.skin) {
      const k = theirs.head.scale, w = its.shoulders, t = theirs.skin, F = { Head: ["Head", [HEAD.side, HEAD.front, HEAD.back, HEAD.up, HEAD.down].map(n => n * k)], Chest: ["Chest", [t.side, t.front, t.back, .19 * its.back, .9 * its.back]] }, push = {};
      const spots = Object.fromEntries(P.SIDES.map(s => { const A = D["to" + s], l = D["spots" + s]; return [s, [[A.H, .03], [mix(A.H, mix(l[4], l[8], .5), .6), .014], ...l.map(p => [p, .007])].map(([p, r]) => [sub(p, A.H).map(n => n * hk), r])]; }));
      for (const s of P.SIDES) push[s] = [0, 0, 0];
      for (let turn = 0; turn < 6; turn++) {
        const now = {}; for (const s of P.SIDES) { now[s] = [0, 0, 0]; for (const n in F) { const f = frames[n](its, at); let most = [0]; for (const [p, r] of spots[s]) { const d = deep(go(back(f.q), sub(add(add(goal[s], push[s]), p), f.o)), F[n][1], r); if (d && d[0] > most[0]) most = d; } if (most[0]) now[s] = add(now[s], go(f.q, most[1]), most[0]); } }
        const far_ = len(now.L) > len(now.R) ? now.L : now.R, b = touch.both || 0; for (const s of P.SIDES) push[s] = add(push[s], mix(now[s], far_, b)); if (len(far_) < 5e-4) break; // two hands that belong together go out together
      }
      for (const s of P.SIDES) { goal[s] = add(goal[s], push[s]); pushed[s] = len(push[s]); }
      // a child's arms are short and hang close: when the hips go to one side, the hand on that side would sink into the leg. Then it goes out to the side, beside the leg. Not when he sits
      if (r < .8) for (const s of P.SIDES) {
        const A = D["to" + s], l = D["spots" + s], hip = at["Thigh." + s], leg = sub(at["Foot." + s], hip), palm = add(goal[s], sub(mix(l[4], l[8], .5), A.H), hk), way = go(D.Chest, [s === "L" ? 1 : -1, 0, 0]), q = sub(palm, add(hip, leg, lim(dot(sub(palm, hip), leg) / dot(leg, leg), 0, 1)));
        const x = dot(q, way), most = .63 * hipsWide, y2 = dot(q, q) - x * x, need = y2 < most * most ? Math.sqrt(most * most - y2) - x : 0, w = (1 - soft(-.01, .05, palm[2] - hip[2])) * (1 - soft(-.24, -.12, ours["Shin." + s][2] - ours["Thigh." + s][2])) * (1 - (touch.both || 0)) * soft(-most, 0, x);
        if (need > 0 && w > 0) { goal[s] = add(goal[s], way, need * w); pushed[s] = Math.max(pushed[s], need * w); }
      }
    }
    return { D, T, ours, its, mine, hipsAt, pushed, goal, touch, feet, low, arms: s => D["to" + s], r, trunk,
      // the last step: shoulder, elbow and the twist of the arm, when the goals are final
      finish(goals = goal) {
        const at = trunk(), miss = {};
        for (const s of P.SIDES) {
          const q = n => n + "." + s, U = q("UpperArm"), F = q("Forearm"), A = D["to" + s], S = at[U]; let g = bend(S, goals[s], its.long(U), its.long(F), len(A.pole) > .004 ? A.pole : go(D[U], sub(its.at(F), S))); miss[s] = g.short;
          // the elbow beside a thicker body, not in it: shoulder and hand stay, the elbow swings out round the line between them, no farther than it must and 25 degrees at most. Not when the hand is on the other side (crossed arms): there it would lift the elbows
          if (theirs.skin) {
            const f = frames.Chest(its, at), t = theirs.skin, box = [t.side, t.front, t.back, .19 * its.back, .9 * its.back], line = unit(sub(g.end, S)), foot = add(S, line, dot(sub(g.mid, S), line)), arm = sub(g.mid, foot), out_ = go(f.q, [s === "L" ? 1 : -1, 0, 0]), way = dot(cross(line, arm), out_) < 0 ? -1 : 1;
            const swing = a => add(foot, go(about(line, way * a * R), arm)), sunk = a => { const m = swing(a); return Math.max(...[[mix(S, m, .75), .04], [m, .042], [mix(m, g.end, .3), .04], [mix(m, g.end, .6), .035]].map(([p, r]) => deep(go(back(f.q), sub(p, f.o)), box, r)?.[0] || 0)) - SOFT; };
            let best = [0, len(arm) > .01 ? sunk(0) : 0]; if (best[1] > 0) { for (let a = 2; a <= 24; a += 2) { const d = sunk(a); if (d < best[1] - 1e-4) best = [a, d]; if (d <= 0) { let lo = a - 2, hi = a; for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; if (sunk(m) > 0) lo = m; else hi = m; } best = [hi, 0]; break; } } best[0] *= soft(-.06, .04, go(back(f.q), sub(g.end, f.o))[0] * (s === "L" ? 1 : -1)); }
            // an elbow does not snap from one place to the other between two frames: 200 degrees a second at most
            const key = "swing" + s, most = 200 / fps; if (was[key] !== undefined) best[0] = lim(best[0], was[key] - most, was[key] + most); was[key] = best[0]; if (len(arm) > .01 && best[0]) { g = { ...g, mid: swing(best[0]) }; miss["swing" + s] = best[0]; }
          }
          const up = unit(sub(g.mid, S)), fo = unit(sub(g.end, g.mid)), fold = Math.acos(lim(dot(up, fo), -1, 1)) / R;
          // the upper arm: the turn of the skeleton, laid on the drawn direction, and twisted until the hinge of the elbow lies square to the bend
          const d0 = sub(its.end(U), its.at(U)), e0 = sub(its.end(F), its.at(F)); let u = mul(least(go(D[U], d0), up), D[U]);
          const hinge = across(go(u, its.side[s].elbow), up), now = cross(up, fo); if (fold > 3) { let a = signed(hinge, now, up) * soft(3, 18, fold); u = mul(about(up, a), u); }
          T[U] = u; const f0 = mul(least(go(u, e0), fo), u); // the forearm that only bends
          const HQ = D[q("Hand")]; let t = wrap(twistOf(mul(HQ, back(f0)), fo)); const key = "f" + s; if (was[key] !== undefined) t = was[key] + wrap(t - was[key]); was[key] = t;
          T[F] = f0; TWIST.forEach((k, i) => T[q("Fore" + i)] = mul(about(fo, t * k), f0));
          // the upper arm shares its twist too: at the shoulder it only leans, the whole twist is at the elbow
          const lean = mul(least(go(T[q("Clavicle")], d0), up), T[q("Clavicle")]); let tu = wrap(twistOf(mul(u, back(lean)), up)); const ku = "u" + s; if (was[ku] !== undefined) tu = was[ku] + wrap(tu - was[ku]); was[ku] = tu; TWIST.forEach((k, i) => T[q("Arm" + i)] = mul(about(up, tu * k), lean));
          for (const n of ["Hand", ...P.HAND.map(h => h[0])]) T[q(n)] = mul(D[q(n)], restTurn[q(n)]);
          miss["twist" + s] = t / R;
        }
        const out = {}; for (const n in T) if (Array.isArray(T[n]) && T[n].length === 4 && !/^(to|spots)/.test(n)) out[n] = T[n];
        return { q: out, hips: sub(hipsAt, its.at("Hips")), at: place(its, { ...T }, sub(hipsAt, its.at("Hips"))), miss };
      } };
  };
}

// Somebody else's body: his line in the table, in our form. It stops when something is missing; nothing is filled in from our own body, for then a hand would miss the face
function given(me, his) {
  const no = text => { throw Error(`The table of joints cannot be used for "${me.name}": ${text}. What it must hold: MOVEMENT-FILE.md, "A body with other lengths".`); }, three = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite), J = his.joints || {}, h = his.head || {}, own = ["Root", "FACE"];
  const without = Object.keys(me.joints).filter(n => !own.includes(n) && !(three(J[n]?.start) && three(J[n]?.end))); if (without.length) no(`no start and end (three numbers each) for ${without.join(", ")}`);
  const other = Object.keys(me.joints).filter(n => !own.includes(n) && J[n].parent && J[n].parent !== me.joints[n].parent); if (other.length) no(`${other.map(n => `${n} hangs on ${J[n].parent}, not on ${me.joints[n].parent}`).join("; ")}`);
  // the head: ours says eyes, chin, topOfHair; the file of a 3D body says eyeHeight, and where its joints are in the space of the head file
  const k = h.metresPerBlenderMetre; if (!(k > 0)) no("no head.metresPerBlenderMetre (how large the head is)");
  const sheet = J.Head.sheetStart, axis = three(sheet) && sub(J.Head.start, sheet.map(v => v * k)), eyes = three(h.eyes) ? h.eyes : axis && h.eyeHeight > 0 ? [0, axis[1], h.eyeHeight] : no("not where the eyes are: head.eyes, or head.eyeHeight together with joints.Head.sheetStart");
  if (axis && far(axis, eyes) > .005) no(`head and joints are not of one size: by the bone Head the eyes are ${axis[2].toFixed(3)} m high, by the head ${eyes[2].toFixed(3)} m`);
  const drawn = P.THEIRS[me.name], chin = h.chin ?? eyes[2] - drawn.chin / 100 * k, top = h.topOfHair ?? eyes[2] + drawn.top / 100 * k; if (!(chin > J.Neck.start[2] && chin < eyes[2] && top > eyes[2])) no(`the chin at ${chin.toFixed(3)} m, eyes at ${eyes[2].toFixed(3)} m and top of the hair at ${top.toFixed(3)} m do not fit on the neck`);
  const joints = Object.fromEntries(Object.entries(me.joints).map(([n, j]) => [n, own.includes(n) ? null : { start: J[n].start, end: J[n].end, parent: j.parent }])), grow = k / me.head.scale, control = p => eyes.map((v, i) => v + (p[i] - me.head.eyes[i]) * grow);
  joints.Root = me.joints.Root; joints.FACE = { start: control(me.joints.FACE.start), end: control(me.joints.FACE.end), parent: me.joints.FACE.parent }; // two handles, not parts of a body
  const t = his.trunk || {}, wide = far(joints["UpperArm.L"].start, joints["UpperArm.R"].start), skin = Object.fromEntries(Object.entries(P.TRUNK).map(([n, v]) => [n, t[n] ?? v * wide]));
  return { ...me, joints, skin, head: { eyes, scale: k, tall: top - chin, chin, top } };
}

// ---------- the plan
const CHANNELS = ["blink", "squint", "lid_droop", "brow", "inner_brow", "brow_tail", "smile", "cheek"].flatMap(n => [n + ".L", n + ".R"]).concat(["frown", "jaw_open", "mouth_open", "mouth_wide", "lip_round", "lip_press", "lip_bite", "lip_open", "tongue_up", "look_x", "look_z"]);
// one channel of a face, read as face.js (Face.read) reads it: both sides empty = the word without a side; a cheek that nobody names goes with the smile
const SHORT = { jaw_open: "jaw", mouth_wide: "wide", lip_round: "round", lip_press: "press", lip_bite: "bite", lip_open: "part", tongue_up: "tongue" };
const channel = (F, name) => {
  const [n, side] = name.split("."), l = F[n + ".L"] || 0, r = F[n + ".R"] || 0;
  if (n === "frown") return l || r ? (l + r) / 2 : F.frown || 0; if (!side) return F[n] || F[SHORT[n]] || 0;
  if (l || r) return side === "L" ? l : r; return F[n] || (n === "cheek" ? channel(F, "smile." + side) * .8 : 0);
};
function film(K, plan, o = {}) {
  if (typeof plan === "function") plan = plan({ ...K, Talk: K.Talk }); const fps = plan.fps || 24, seconds = plan.seconds, frames = Math.round(seconds * fps); if (!(seconds > 0) || !plan.people?.length) throw Error("A plan needs seconds and people: { seconds: 6, people: [{ who: \"bun\", plan: { act: [[1, \"wave\"]] } }] }");
  const go3 = go, drawn = !o.joints && (o.look || plan.look) === "new", people = plan.people.map((p, i) => {
    if (o.who) p = { ...p, who: o.who }; // the same movement by somebody else
    if ((p.arms || p.sits) && Every.linesOf(K, p, seconds).sits) p = { ...p, plan: { ...p.plan, tune: { ...p.plan?.tune, rest: 0 } } }; // who sits does not go from one leg to the other: the hips stay where the chair is
    const me = P.person(K, p.who), his = drawn ? Bodies.table([p.who]).people[p.who] : givenFor(o.joints, p.who, !!o.who), theirs = his ? given(me, his) : o.other ? otherBody(me, o.other) : me, size = me.tall;
    let go = p.play ? p.play({ ...K, size }, seconds + 1) : p.at ? { at: p.at } : p.move || p.moves ? K.Moves.play({ size, ...(p.move ? { move: p.move } : { moves: p.moves }), at: [p.x || 0, p.z || 0], face: p.face || 0, ...p.plan }, seconds + 1) : K.Act.play({ size, ...(p.plan?.walk ? {} : { walk: { from: [p.x || 0, p.z || 0], face: p.face || 0 } }), ...p.plan }, seconds + 1);
    if (p.arms || p.sits) go = Every.over(K, go, p, seconds); // a book, a phone, a cup, the baby: arms by name (everyday.js)
    if (p.keys) go = K.Keys.over(go, p.keys, seconds + 1); if (go.missed?.length) console.error(`${p.who}: a key asks for a place that a hand cannot reach: ${JSON.stringify(go.missed.slice(0, 3))}`);
    const cannot = {}, step = mover(K, me, theirs, fps), r = body(theirs.joints, theirs).leg / body(me.joints, me).leg, state = t => { const s = go.at(t); return { x: 0, z: 0, turn: 0, ...s }; }, stop = p.anchor ? [p.anchor[0], p.anchor[1]] : (s => [s.x, s.z])(state(seconds)); // a shorter leg makes shorter steps: the walk ends on the same spot and begins a little nearer
    const out = { name: p.id || p.who, who: p.who, body: drawn ? "of the new look, src/skin/bodies" : his ? "from the table given with --joints" : o.other ? "ours, in other sizes" : "ours, JOINTS.md", tall: theirs.tall, joints: theirs.joints, head: theirs.head, hands: me.hands, bones: [], at: [], hips: [], q: {}, touches: { L: { heel: [], ball: [], toe: [] }, R: { heel: [], ball: [], toe: [] } }, face: Object.fromEntries(CHANNELS.map(c => [c, []])), sway: [], checks: { floor: 0, reach: 0, lowered: 0, twist: [0, 0] } }, round = (v, n = 5) => +v.toFixed(n), raw = [];
    for (let f = 0; f < frames; f++) {
      const t = f / fps, s = state(t), seen = {}; let got; K.box.Flat.person(me.who, { x: 0, y: 0, size: 170, turn: 0, pose: s.pose, face: s.face, id: "move", eye: { y: -204, far: 7 }, seen, probe: v => { got = v; } });
      const w = step(s, seen, Kit.arms(got, seen)), pin = {}; for (const m of p.meet || []) { const k = Math.min(soft(m.from - .35, m.from, t), 1 - soft(m.to, m.to + .35, t)); if (k > 0) pin[m.hand] = Math.max(pin[m.hand] || 0, k); }
      // a hand that keeps its place in the room: from where it is in the room with our own body, into the space of theirs
      const a = s.turn * R, c = Math.cos(a), n = Math.sin(a), room = [stop[0] + r * (s.x - stop[0]), stop[1] + r * (s.z - stop[1])], goals = { ...w.goal };
      for (const h in pin) { const H = w.arms(h).H, X = s.x + c * H[0] - n * H[1] - room[0], Y = -s.z + n * H[0] + c * H[1] + room[1]; goals[h] = mix(goals[h], [c * X + n * Y, -n * X + c * Y, H[2]], pin[h]); }
      const g = w.finish(goals); out.at.push([round(room[0]), round(-room[1]), round(s.turn, 3)]); out.hips.push(g.hips.map(v => round(v))); out.sway.push((s.pose.Sway || [0, 0]).map(v => round(v)));
      for (const b in g.q) { const list = out.q[b] ||= [], last = list.at(-1), other = last && g.q[b].reduce((v, x, i) => v + x * last[i], 0) < 0 ? -1 : 1; list.push(g.q[b].map(v => round(v * other))); } // q and -q are the same turn: stay on the side of the frame before
      const F = s.face || {}; for (const ch of CHANNELS) out.face[ch].push(round(channel(F, ch), 4));
      for (const h of P.SIDES) { const S = w.its.side[h].sole.map(([b, q]) => add(g.at[b + "." + h], go3(w.T[b + "." + h], add(q, w.its.at(b + "." + h), -1)))[2]); ["heel", "ball", "toe"].forEach((k, i) => out.touches[h][k].push(S[i] < .004 * Math.min(1, r / .8) ? 1 : 0)); }
      const C = out.checks; C.reach = Math.max(C.reach, g.miss.L, g.miss.R); C.lowered = Math.max(C.lowered, w.low); for (const h of P.SIDES) C.twist = [Math.min(C.twist[0], g.miss["twist" + h]), Math.max(C.twist[1], g.miss["twist" + h])];
      if (o.raw || p.arms || p.sits) raw.push({ w, g, s });
      if (!p.funnyArms) { const A = Object.fromEntries(P.SIDES.map(h => [h, w.arms(h)])), B = Object.fromEntries(P.SIDES.map(h => [h, { ...A[h], S: g.at["UpperArm." + h], E: g.at["Forearm." + h], H: g.at["Hand." + h] }])), known = K.Joints.measure(s.pose); [["", known], ["", K.Joints.drawn(s.pose, A, known)], [" On the body of the table", K.Joints.drawn(s.pose, B, known)]].forEach(([where, m]) => K.Joints.refuse(m).forEach(text => { const k = text.replace(/-?\d+(\.\d+)?/g, "#"), q = cannot[k] ||= { text: where ? where.trim() + ": " + text : text, from: t, to: t, worst: 0 }, v = +(text.match(/-?\d+(\.\d+)?/) || [0])[0]; q.to = t; if (Math.abs(v) > q.worst) { q.worst = Math.abs(v); q.text = q.text.replace(/^(On the body of the table: )?.*/, (_, a) => (a || "") + text); } })); }
    }
    out.checks.arms = Object.values(cannot).map(q => `${p.who}, ${q.from.toFixed(1)} to ${q.to.toFixed(1)} s: ${q.text}`);
    if (out.checks.arms.length && !o.lenient) throw Error("An arm that no person can make.\n" + out.checks.arms.join("\n") + "\nFor a funny character on purpose: funnyArms: true beside the person in the plan.");
    out.bones = Object.keys(out.q); if (p.arms || p.sits) out.things = Every.things(K, Every.seen(K, Object.assign(raw, { who: p.who, tall: me.tall }), fps), p, seconds); if (o.raw) out.raw = raw; return out;
  });
  return { about: "Made by friends-3d/move.js. How every bone is turned, frame by frame. Read MOVEMENT-FILE.md", format: 1, fps, frames, people, camera: camera(plan.camera, people, fps, frames, sizeOf(plan.size), drawn) };
}
// The camera, frame by frame. In a plan: camera: { turn, above, size, at, far, picture } or a list of keys [[second, { turn: 0 }], [second, { turn: 35 }], ...]; what a key leaves out stays
// drawn: with the new look the camera also stands far enough away for everybody to fit into the width of the picture (900 wide and 1600 high: two people beside each other)
const SIZES = { "16:9": [1920, 1080], "9:16": [1080, 1920], "1:1": [1080, 1080], "4:5": [1080, 1350] };
const sizeOf = s => s === undefined ? undefined : SIZES[s] || (Array.isArray(s) && s.length === 2 && s.every(n => Number.isInteger(n) && n >= 16 && n <= 4096 && n % 2 === 0) ? s : (() => { throw Error(`size: ${Object.keys(SIZES).map(k => `"${k}"`).join(", ")}, or [wide, high] in even whole pixels up to 4096. It is ${JSON.stringify(s)}.`); })());
function camera(given, people, fps, frames, size, drawn) {
  const tall = Math.max(...people.map(p => p.head.top || p.tall * 1.7)), last = people.map(p => p.at.at(-1)), keys = Array.isArray(given) ? given : [[0, given || {}]], picture = keys.find(k => k[1].picture)?.[1].picture || size || [1920, 1080], first = (keys[0][1].turn || 0) * R, side = last.map(a => a[0] * Math.cos(first) - a[1] * Math.sin(first)), wide = Math.max(...side) - Math.min(...side) + 1;
  const no = text => { throw Error("camera: " + text); }, number = Number.isFinite; for (const [t, k] of keys.map(q => Array.isArray(q) && number(q[0]) && q[1] ? q : no(`a key is [second, { turn, above, size, at, far }], not ${JSON.stringify(q)}`))) for (const n in k) {
    if (!["turn", "above", "size", "at", "far", "picture"].includes(n)) no(`it does not know "${n}". It knows turn, above, size, at, far, picture`);
    if (n === "at" ? !(Array.isArray(k.at) && k.at.length === 3 && k.at.every(number)) : n !== "picture" && !number(k[n])) no(`${n} is ${JSON.stringify(k[n])}. ${n === "at" ? "It is a place in metres: [right, back, up], as in [0, 0, .9]" : "It is a number"}`);
    if (n === "size" && k.size < 20) no(`size ${k.size} is too small to see anybody: it is how many pixels one metre takes, as in size: 500`); if (n === "far" && k.far < 1) no(`far ${k.far}: it stands at least one metre away`);
  }
  let now = { turn: 0, above: 0, at: [last.reduce((v, a) => v + a[0], 0) / last.length, last.reduce((v, a) => v + a[1], 0) / last.length, tall / 2], size: Math.min(picture[1] * .84 / tall, drawn ? picture[0] * .92 / wide : 1e9), far: 7 }; const all = keys.map(([t, k]) => [t, now = { ...now, ...k }]), out = { picture, turn: [], above: [], size: [], at: [], far: [] };
  for (let f = 0; f < frames; f++) { const t = f / fps; let i = all.findLastIndex(k => k[0] <= t); i = Math.max(0, i); const a = all[i], b = all[i + 1] || a, w = b === a ? 0 : soft(a[0], b[0], t); for (const n of ["turn", "above", "size", "at", "far"]) out[n].push(Array.isArray(a[1][n]) ? mix(a[1][n], b[1][n], w).map(v => +v.toFixed(4)) : +(a[1][n] + (b[1][n] - a[1][n]) * w).toFixed(4)); }
  return out;
}
module.exports = { film, given, mover, body, otherBody, place, go, mul, back, CHANNELS };

if (require.main === module) {
  const a = process.argv.slice(2), opt = {}; for (let i = 1; i < a.length; i += 2) opt[a[i].replace(/^--/, "")] = a[i + 1];
  if (!a[0] || !opt.out) { console.error("node friends-3d/move.js plan.js --out film.json"); process.exit(1); }
  const K = P.load(), t = Date.now(), make = () => film(K, require(path.resolve(a[0])), { who: opt.who, look: opt.look, joints: opt.joints && JSON.parse(fs.readFileSync(opt.joints, "utf8")), other: opt.try && Object.fromEntries(opt.try.split(",").map(s => s.split("=")).map(([k, v]) => [k, +v])) });
  let f; try { f = make(); } catch (e) { if (!/^An arm that/.test(e.message)) throw e; console.error(e.message); process.exit(1); } // nothing is written: the plan has to change
  fs.writeFileSync(opt.out, JSON.stringify(f)); for (const p of f.people) console.log(`${p.name} (body ${p.body}): ${f.frames} frames, ${p.bones.length} bones. Farthest a hand stays from its place ${(p.checks.reach * 100).toFixed(1)} cm, hips lowered at most ${(p.checks.lowered * 100).toFixed(1)} cm, twist of a forearm ${p.checks.twist.map(v => v.toFixed(0)).join(" to ")}`);
  console.log(`${opt.out}, ${((Date.now() - t) / 1000).toFixed(1)} s`);
}
