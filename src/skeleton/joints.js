// The joints of a person: how far they are bent, and what they never do. docs/joints.md explains every number in plain words.
//   Joints.measure(pose)      the real angles of every joint, in degrees: { L: { elbow: { bend } ... }, R: {...}, neck: {...} ... }
//   Joints.wrong(pose)        what is not possible or not comfortable: [{ joint, side, movement, angle, limit, over, impossible }]
//                             body: true = only the 3D body shows it, the flat drawing does not
//   Joints.quick(a, b, sec)   what turned too fast between two poses (measure(pose) of each): [{ joint, side, movement, speed, limit, impossible }]
//   Joints.refuse(pose, sides, slack)   an arm no person can make, in plain sentences that say what to do instead. [] = the arm is possible. move.js and Reach stop with it (docs/arms.md)
//   Joints.jumps(a, b, c, d)  what stands still, is somewhere else in the next picture and stands still again: four measure(pose) in a row
// Everything is measured from where the bones are after the leg solver, not from the numbers in the pose: the same number gives another angle on another bone,
// and the rest pose of the skeleton is not zero (its elbow is bent 14, its knee 8, its upper arm stands 26 out).
// Needs rig-data.js and rig.js. Left and right have the same signs: "out" is away from the body on both sides.
const Joints = (() => {
  const R = Math.PI / 180, lim = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((v, i) => v - b[i]), unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  const angle = (a, b) => Math.acos(lim(dot(unit(a), unit(b)), -1, 1)) / R, asin = v => Math.asin(lim(v, -1, 1)) / R, atan = (y, x) => Math.atan2(y, x) / R, across = (v, line) => unit(v.map((q, i) => q - line[i] * dot(v, line)));
  const FRONT = [0, -1, 0], UP = [0, 0, 1], DOWN = [0, 0, -1];

  // how a bone has turned since the rest pose, as three columns. go(T, v) turns a direction with it, back(T, v) looks at a direction from the bone
  const go = (T, v) => [0, 1, 2].map(k => T[0][k] * v[0] + T[1][k] * v[1] + T[2][k] * v[2]), back = (T, v) => T.map(c => dot(c, v));
  const turned = b => { const col = m => [0, 4, 8].map(i => unit([m[i], m[i + 1], m[i + 2]])), M = col(b.m), Q = col(b.rest); return [0, 1, 2].map(i => [0, 1, 2].map(k => M[0][k] * Q[0][i] + M[1][k] * Q[1][i] + M[2][k] * Q[2][i])); };

  // back, neck and head: how one bone stands on the one below it. First the turn round its own length, then the lean, seen from where it looks
  // forward + = to the front, side + = to their own left, turn + = to their own left
  const lean = (T, on) => {
    const up = back(on, go(T, UP)), fr = back(on, go(T, FRONT)), w = cross(up, UP), c = up[2], f0 = fr.map((v, i) => v * c + cross(w, fr)[i] + w[i] * dot(w, fr) / (1 + c || 1e-9)), turn = atan(f0[0], -f0[1]), a = turn * R, all = angle(up, UP), flat = Math.hypot(up[0], up[1]) || 1;
    const x = up[0] * Math.cos(a) + up[1] * Math.sin(a), y = -up[0] * Math.sin(a) + up[1] * Math.cos(a); return { forward: -y / flat * all, side: x / flat * all, turn };
  };
  // arm and thigh: how far the bone is twisted. Zero: bring it there from hanging along the shortest way; its front then looks where no twist brings it. + = outward
  // The thigh has another zero: the kneecap looks up or to the front, never inward. The shortest way would call a knee that lies open to the side (sitting cross-legged) 45 too much
  const shortest = dir => { const w = cross(DOWN, dir), c = -dir[2]; return FRONT.map((v, i) => v * c + cross(w, FRONT)[i] + w[i] * dot(w, FRONT) / (1 + c || 1e-9)); }, kneecap = dir => unit(cross(dir, [1, 0, 0]));
  const twist = (dir, front, out, zero = shortest) => { const ref = zero(dir); return -out * atan(dot(cross(ref, front), dir), dot(ref, front)); };

  // elbow and knee. The drawing shows how the upper bone is twisted only by the way the lower one folds, so that decides; nearly straight, only the bone itself knows.
  // A fold that no shoulder or hip could turn there (more than 115 from the front) is a hinge that goes the wrong way: a minus
  const hinged = (dir, own, bend, fold, out, zero) => { const know = ss(12, 25, bend), is = twist(dir, fold, out, zero), bad = dir[2] < .87 ? Math.abs(is) > 115 : angle(own, fold) > 100, front = bad ? own : know > .999 ? fold : unit(own.map((v, i) => mix(v, fold[i], know))); return { bend: bad ? -bend * Math.abs(Math.cos(is * R)) : bend, front, twist: twist(dir, front, out, zero) }; };

  const FINGERS = ["Index", "Middle", "Ring", "Little"], SIDE = ["Clavicle", "UpperArm", "Forearm", "Hand", ...FINGERS.flatMap(f => [f + "1", f + "2", f + "3"]), "Thumb1", "Thumb2", "Thigh", "Shin", "Foot", "Toe"], MID = ["Hips", "Spine", "Chest", "Neck", "Head"], NAMES = [...MID, ...["L", "R"].flatMap(s => SIDE.map(n => n + "." + s))];

  // the trunk in slices, metres, a little inside the clothes of flat.js: [height in the rest pose, half the width, front, back]. How deep is a spot in it? The head is a ball
  const TRUNK = [[.78, .150, .105, .105], [.95, .146, .108, .100], [1.08, .143, .112, .095], [1.23, .146, .109, .102], [1.29, .150, .085, .100], [1.34, .110, .062, .090], [1.39, .050, .040, .056]];
  const deep = (b, T, q) => Math.max(-1, ...[["Hips", .78, .97], ["Spine", .95, 1.14], ["Chest", 1.12, 1.39]].map(([n, lo, hi]) => {
    const [x, y, up] = back(T[n], sub(q, b[n].at)), z = up + b[n].rest[14]; if (z < lo || z > hi) return -1; let i = 1; while (i < TRUNK.length - 1 && z > TRUNK[i][0]) i++;
    const t = lim((z - TRUNK[i - 1][0]) / (TRUNK[i][0] - TRUNK[i - 1][0]), 0, 1), [, w, f, k] = TRUNK[i].map((v, j) => mix(TRUNK[i - 1][j], v, t)), d = y < 0 ? f : k; return (1 - Math.hypot(x / w, y / d)) * Math.min(w, d);
  }), .09 - Math.hypot(...sub(back(T.Head, sub(q, b.Head.at)), [0, -.01, .09])));
  // the shortest way between two lines, and how far along each of them it is (0 to 1)
  const near = ([p, p2], [q, q2]) => { const a = sub(p2, p), c = sub(q2, q), r = sub(p, q), A = dot(a, a), C = dot(c, c), f = dot(c, r), e = dot(a, r), B = dot(a, c), D = A * C - B * B; let s = D > 1e-9 ? lim((B * f - e * C) / D, 0, 1) : 0, t = (B * s + f) / C; if (t < 0 || t > 1) { t = lim(t, 0, 1); s = lim((B * t - e) / A, 0, 1); } return [Math.hypot(...r.map((v, i) => v + a[i] * s - c[i] * t)), s, t]; };

  // how deep is a spot in a leg: the leg as two cones, half as wide as the trousers: hip, knee, ankle
  const inLeg = (b, q) => Math.max(...["L", "R"].flatMap(s => [["Thigh", "Shin", .068, .052], ["Shin", "Foot", .052, .036]].map(([n, e, w, w2]) => { const a = b[n + "." + s].at, l = sub(b[e + "." + s].at, a), t = lim(dot(sub(q, a), l) / dot(l, l), 0, 1); return mix(w, w2, t) - Math.hypot(...sub(q, a.map((v, i) => v + l[i] * t))); })));
  // the arm as three round bars that get thinner, half as thick as the bare arm and hand: [from, to, half there, half here]
  const BARS = [["UpperArm", "Forearm", .040, .040], ["Forearm", "Hand", .040, .022], ["Hand", "Middle1", .015, .012]];

  // one arm from where its shoulder, elbow and wrist are (S, E, H), where the fingers point (h) and where the back of the hand looks (bk). own = the front of the upper arm bone, seen from the ribs
  function armAt(chest, S, E, H, h, bk, own, out) {
    const u0 = unit(sub(E, S)), f0 = unit(sub(H, E)), u = back(chest, u0), f = back(chest, f0), bend = angle(u, f), mine = across(own, u), way = bend > 1 ? across(f, u) : mine, A = hinged(u, mine, bend, way, out), th = cross(h, bk).map(v => v * out);
    const inner = across(cross(u0, go(chest, A.front)).map(v => v * out), f0), palm = across(bk.map(v => -v), f0); // 0 = the thumb is on the side of the elbow's fold; + = palm up. A straight elbow has no fold: there the bone says where it would be
    return {
      shoulder: { lift: angle(u, DOWN), towards: atan(-u[1], out * u[0]), back: asin(u[1]), across: asin(-out * u[0]), twist: A.twist },
      elbow: { bend: A.bend, bone: angle(mine, way), fold: way, dir: u }, // bone: how far the bone itself is turned away from the fold. The flat drawing does not show it, the 3D body does
      forearm: { palmUp: -out * atan(dot(cross(inner, palm), f0), dot(inner, palm)), sure: ss(20, 45, bend) },
      wrist: { back: atan(-dot(f0, bk), dot(f0, h)), thumb: dot(f0, h) > .1 ? atan(-dot(f0, th), dot(f0, h)) : asin(-dot(f0, th)), leans: f0[2] < -.8 && bk[2] > .8 } }; // leans: a hand that lies flat under a forearm that stands on it
  }

  function measure(pose) {
    const at = Rig.where(pose, ...NAMES), b = Object.fromEntries(NAMES.map((n, i) => [n, at[i]])), T = Object.fromEntries(NAMES.map((n, i) => [n, turned(at[i])])), LEVEL = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const o = { pelvis: lean(T.Hips, LEVEL), lowerBack: lean(T.Spine, T.Hips), ribs: lean(T.Chest, T.Spine), back: lean(T.Chest, T.Hips), neckLow: lean(T.Neck, T.Chest), neckTop: lean(T.Head, T.Neck), neck: lean(T.Head, T.Chest) };
    for (const s of ["L", "R"]) {
      const out = s === "L" ? 1 : -1, p = n => b[n + "." + s].at, t = n => T[n + "." + s], r = o[s] = {};
      // ---- the arm, seen from the ribs
      const col = back(T.Chest, unit(sub(p("UpperArm"), p("Clavicle"))));
      r.collar = { up: asin(col[2]) + 4.2, forward: atan(-col[1], Math.abs(col[0])) };
      const h = unit(sub(p("Middle1"), p("Hand"))), I = sub(p("Index1"), p("Hand")), K = sub(p("Little1"), p("Hand")), bk = across(unit(cross(I, K)).map(v => v * out), h), th = cross(h, bk).map(v => v * out);
      Object.assign(r, armAt(T.Chest, p("UpperArm"), p("Forearm"), p("Hand"), h, bk, back(T.Chest, go(t("UpperArm"), [0, -1, 0])), out)); const u = r.elbow.dir;
      r.fingers = {}; for (const n of FINGERS) { const L = [h, ...[1, 2, 3].map(i => unit(b[n + i + "." + s].along))], flat = v => atan(-dot(v, bk), dot(v, h)); r.fingers[n.toLowerCase()] = { knuckle: flat(L[1]), middle: flat(L[2]) - flat(L[1]), tip: flat(L[3]) - flat(L[2]), spread: atan(dot(L[1], th), Math.hypot(dot(L[1], h), dot(L[1], bk))) }; for (const k of ["middle", "tip"]) { const q = r.fingers[n.toLowerCase()]; q[k] = (q[k] + 540) % 360 - 180; }
        // the side of each finger bone, carried along with it. The two outer joints are hinges, and no finger turns round its own length
        const line = i => b[n + i + "." + s].rest.slice(4, 7), side = across(back(t("Hand"), th), line(1)), S = [1, 2, 3].map(i => go(T[n + i + "." + s], side)), far = (a, c) => Math.abs(c) > Math.abs(a) ? c : a, q = r.fingers[n.toLowerCase()];
        q.sideways = [2, 3].map(i => asin(dot(L[i], S[i - 2])) - asin(dot(line(i), side))).reduce(far); q.turn = [1, 2, 3].map(i => { const ref = across(th, L[i]); return out * atan(dot(cross(ref, S[i - 1]), L[i]), dot(ref, S[i - 1])); }).reduce(far); }
      const T1 = unit(b["Thumb1." + s].along), T2 = unit(b["Thumb2." + s].along); r.thumb = { side: atan(dot(T1, th), dot(T1, h)), front: asin(-dot(T1, bk)), middle: angle(T1, T2) };
      // ---- the leg, seen from the pelvis
      const v0 = unit(sub(p("Shin"), p("Thigh"))), g0 = unit(sub(p("Foot"), p("Shin"))), v = back(T.Hips, v0), g = back(T.Hips, g0), kb = angle(v, g), cap = across(back(T.Hips, go(t("Thigh"), FRONT)), v), fold = kb > 1 ? across(g, v).map(q => -q) : cap, K1 = hinged(v, cap, kb, fold, out, kneecap);
      r.hip = { forward: atan(-v[1], -v[2]), out: asin(out * v[0]), twist: K1.twist }; r.knee = { bend: K1.bend, bone: angle(cap, fold) };
      const shin = back(t("Foot"), g0.map(q => -q)), toeUp = back(t("Foot"), go(t("Toe"), FRONT)), F = across(back(T.Hips, go(t("Foot"), FRONT)), g), C = unit(cross(cross(v, K1.front), g)); // C: the front of the shin, straight on from the kneecap
      r.ankle = { up: atan(-shin[1], shin[2]), soleIn: asin(-out * shin[0]), turn: -out * atan(dot(cross(C, F), g), dot(C, F)) };
      r.toes = { up: atan(toeUp[2], -toeUp[1]), side: asin(out * toeUp[0]) };
      // is the foot on the floor: the lowest point of the sole
      const low = [["Foot", .05], ["Foot", -.125], ["Toe", -.205]].map(([n, y]) => { const q = b[n + "." + s], e = go(T[n + "." + s], sub([out * .125, y, 0], q.rest.slice(12, 15))); return q.at[2] + e[2]; });
      r.foot = { height: Math.min(...low), heel: low[0], flat: low[0] < .02 && low[1] < .02 };
      const ahead = back(T.Hips, go(t("Foot"), FRONT)); r.foot.out = atan(out * ahead[0], -ahead[1]); // where the toes point, seen from the pelvis
      r.dir = { arm: u, leg: v }; r.foot.at = sub(p("Foot"), b.Hips.at);
      const spots = [p("Forearm"), p("Forearm").map((v, i) => (v + p("Hand")[i]) / 2), p("Hand"), p("Middle1")];
      r.hand = { inBody: 100 * Math.max(...spots.map(q => deep(b, T, q))), inLeg: 100 * Math.max(...[...spots, p("Middle3")].map(q => inLeg(b, q))) };
    }
    // a sum that went wrong (NaN) is not drawn at all: the skeleton quietly takes the rest pose there. So it is looked for in the numbers of the pose
    const broken = (v, name) => typeof v === "number" ? Number.isFinite(v) ? [] : [name] : v && typeof v === "object" ? Object.entries(v).flatMap(([k, q]) => broken(q, name ? name + " " + k : k)) : []; o.broken = broken(pose, "");
    // the two legs: how far apart the middle lines of shin, thigh and foot are at the nearest place, in centimetres. The two arms: how deep the one is in the other
    const line = s => [["Thigh", "Shin"], ["Shin", "Foot"], ["Foot", "Toe"]].map(([x, y]) => [b[x + "." + s].at, b[y + "." + s].at]); o.legs = { apart: 100 * Math.min(...line("L").flatMap(x => line("R").map(y => near(x, y)[0]))) };
    const bar = s => BARS.map(([x, y, ...w]) => [[b[x + "." + s].at, b[y + "." + s].at], w]); o.arms = { inside: 100 * Math.max(...bar("L").flatMap(([x, w]) => bar("R").map(([y, w2]) => { const [d, i, k] = near(x, y); return mix(...w, i) + mix(...w2, k) - d; }))) };
    return o;
  }

  // The arms as they are DRAWN. flat.js brings hands to each other, to the face or to a thing, and the elbows follow: the pose does not know that.
  // arms = { L: { S, E, H, f, d }, R: ... }: shoulder, elbow, wrist, where the fingers point, where the back of the hand looks, all in the person's own space (tools/kit.js reads them).
  // Gives a measure() that wrong() can read. known = measure(pose), when you have it already
  function drawn(pose, arms, known = measure(pose)) {
    const m = { ...known, L: { ...known.L, hand: { ...known.L.hand }, dir: { ...known.L.dir } }, R: { ...known.R, hand: { ...known.R.hand }, dir: { ...known.R.dir } } }, SOME = [...MID, "UpperArm.L", "UpperArm.R"], at = Rig.where(pose, ...SOME), b = Object.fromEntries(SOME.map((n, i) => [n, at[i]])), T = Object.fromEntries(MID.map(n => [n, turned(b[n])])), bars = {};
    for (const s in arms) {
      const { S, E, H, f, d } = arms[s], h = unit(f), out = s === "L" ? 1 : -1, tip = H.map((v, i) => v + h[i] * .09); bars[s] = [[S, E], [E, H], [H, tip]];
      Object.assign(m[s], armAt(T.Chest, S, E, H, h, across(d, h), back(T.Chest, go(turned(b["UpperArm." + s]), FRONT)), out)); m[s].dir.arm = m[s].elbow.dir;
      m[s].hand.inBody = 100 * Math.max(...[E, E.map((v, i) => (v + H[i]) / 2), H, tip].map(q => deep(b, T, q)));
    }
    if (bars.L && bars.R) m.arms = { inside: 100 * Math.max(...bars.L.flatMap((x, i) => bars.R.map((y, j) => { const [d, p, q] = near(x, y), w = BARS[i], w2 = BARS[j]; return mix(w[2], w[3], p) + mix(w2[2], w2[3], q) - d; }))) };
    return m;
  }

  // ---- the limits. easy = every day, most = where a normal adult stops. A bit past "most" is only marked as not comfortable: people differ, and the skeleton is a few degrees off
  const SLACK = 5, LIMITS = {
    collar: { up: { easy: [-3, 15], most: [-10, 35] }, forward: { easy: [-10, 10], most: [-20, 15] } },
    shoulder: { back: { easy: [-180, 30], most: [-180, 50] }, across: { easy: [-180, 25], most: [-180, 45] }, twist: { easy: [-70, 60], most: [-75, 70] } },
    elbow: { bend: { easy: [0, 135], most: [0, 147] } }, forearm: { palmUp: { easy: [-60, 60], most: [-80, 88] } }, wrist: { back: { easy: [-35, 45], most: [-74, 66] }, thumb: { easy: [-25, 12], most: [-35, 20] } },
    fingers: { knuckle: { easy: [-10, 85], most: [-25, 90] }, middle: { easy: [0, 100], most: [-5, 105] }, tip: { easy: [0, 70], most: [-7, 80] }, spread: { easy: [-15, 15], most: [-25, 25] }, sideways: { easy: [-8, 8], most: [-10, 10] }, turn: { easy: [-15, 15], most: [-20, 20] } }, thumb: { side: { easy: [-5, 45], most: [-10, 60] }, front: { easy: [-5, 45], most: [-15, 60] }, middle: { easy: [0, 45], most: [0, 60] } },
    hip: { forward: { easy: [-12, 100], most: [-17, 125] }, out: { easy: [-10, 25], most: [-28, 40] }, twist: { easy: [-15, 25], most: [-35, 40] } }, knee: { bend: { easy: [0, 120], most: [-2, 140] } },
    ankle: { up: { easy: [-25, 15], most: [-55, 20] }, soleIn: { easy: [-8, 15], most: [-20, 32] }, turn: { easy: [-10, 25], most: [-15, 35] } }, toes: { up: { easy: [-10, 50], most: [-40, 65] }, side: { easy: [-10, 10], most: [-15, 15] } },
    pelvis: { side: { easy: [-6, 6], most: [-20, 20] } }, lowerBack: { forward: { easy: [-12, 40], most: [-25, 55] }, side: { easy: [-12, 12], most: [-25, 25] }, turn: { easy: [-6, 6], most: [-8, 8] } }, ribs: { forward: { easy: [-8, 18], most: [-13, 28] }, side: { easy: [-10, 10], most: [-20, 20] }, turn: { easy: [-20, 20], most: [-35, 35] } }, back: { turn: { easy: [-25, 25], most: [-42, 42] } },
    neck: { forward: { easy: [-30, 40], most: [-65, 55] }, turn: { easy: [-60, 60], most: [-75, 75] }, side: { easy: [-20, 20], most: [-42, 42] } }, neckTop: { forward: { easy: [-20, 15], most: [-27, 20] }, side: { easy: [-8, 8], most: [-14, 14] }, turn: { easy: [-41, 41], most: [-45, 45] } }, neckLow: { forward: { easy: [-30, 30], most: [-42, 43] }, side: { easy: [-20, 20], most: [-35, 35] }, turn: { easy: [-25, 25], most: [-34, 34] } } };
  const HARD = { elbow: 3, knee: 3 }; // a hinge that goes the wrong way is seen at once

  // the limits that depend on the joint next to it: a new { easy, most } for this pose
  function limits(joint, move, r, m) {
    let { easy, most } = LIMITS[joint][move]; easy = [...easy]; most = [...most];
    const cap = (hi, soft = hi - 10) => { most[1] = hi; easy[1] = Math.min(easy[1], soft); }, floor = (lo, soft = lo + 10) => { most[0] = lo; easy[0] = Math.max(easy[0], soft); };
    if (joint === "shoulder") {
      const S = r.shoulder, high = ss(20, 70, S.lift), sideways = Math.sin(lim(S.lift, 0, 90) * R) * ss(75, 30, Math.abs(S.towards)), ahead = high * ss(20, 80, S.towards);
      // lifted sideways the arm goes less far behind the line of the shoulders, and beside the head hardly at all
      if (move === "back") cap(mix(mix(50, 35, sideways), 12, ss(120, 160, S.lift)), mix(mix(30, 12, sideways), 5, ss(120, 160, S.lift)));
      // twist: with the arm in front the forearm can lie across the chest, with the arm to the side it can stand up
      // a nearly straight forearm stands 5 to 15 outward by itself (the outward angle of the elbow); that is not the shoulder that turns
      if (move === "twist") { const own = 15 * (1 - ss(30, 70, r.elbow.bend)); cap(mix(mix(70, 100, high), 75, ahead) + own, mix(mix(50, 88, high), 60, ahead) + own); floor(mix(-75, -100, Math.max(ahead, ss(15, 40, Math.abs(S.back)) * (1 - sideways))) + 8 * sideways, mix(-70, -90, Math.max(ahead, ss(15, 40, Math.abs(S.back)) * (1 - sideways))) + 20 * sideways); }
    }
    // the palm: nearly straight, one only sees shoulder and forearm together, and together they turn further: the palm can look outward with the thumb to the back
    if (joint === "forearm") { const k = r.forearm.sure, w = r.shoulder.twist, T = limits("shoulder", "twist", r, m); most = [mix(-80 + T.most[0] - w, most[0], k), mix(65 + T.most[1] - w, most[1], k)]; easy = [mix(-50 + T.easy[0] - w, easy[0], k), mix(45 + T.easy[1] - w, easy[1], k)]; }
    // a hand that lies flat on a table under the weight of the arm is pushed further back than it goes by itself
    if (joint === "wrist" && move === "back" && r.wrist.leans) cap(85, 70);
    // the last finger joint does not hook alone
    if (joint === "fingers" && move === "tip") cap(Math.min(80, 35 + .9 * Math.max(0, r.middle)), Math.min(70, 25 + .9 * Math.max(0, r.middle)));
    // the back of the thigh is too short for a straight leg up high; and a bent knee keeps the leg from going back.
    // A real pelvis tips up to 10 forward when the leg goes back, ours stays upright: as long as it does, those 10 are given to the hip
    if (joint === "hip" && move === "forward") { const k = r.knee.bend; cap(k < 25 ? mix(75, 90, lim(k / 25, 0, 1)) : mix(90, 125, lim((k - 25) / 45, 0, 1)), k < 25 ? 60 : 100); const tip = lim(10 - m.pelvis.forward, 0, 10); floor(mix(-17, -8, ss(80, 120, k)) - tip, mix(-12, 0, ss(80, 120, k)) - tip); }
    // sitting with the knees apart: a bent hip that is turned out opens further
    if (joint === "hip" && move === "out") cap(mix(40, 60, ss(40, 80, r.hip.forward) * ss(0, 25, r.hip.twist)), mix(25, 45, ss(40, 80, r.hip.forward)));
    // ... and lies open to the side when the shin rests on the other leg or on the floor (sitting cross-legged, an ankle on the other knee)
    if (joint === "hip" && move === "twist") { const k = ss(40, 80, r.hip.forward) * ss(5, 25, r.hip.out) * ss(60, 90, r.knee.bend); cap(mix(40, 85, k), mix(25, 65, k)); }
    // only the weight of the body closes a knee all the way: a deep squat, sitting on the heels
    if (joint === "knee" && r.foot.height < .03) cap(155, 125);
    // the weight of the body brings the shin further over a foot that stands than the foot comes up in the air; the calf stops a straight knee earlier
    if (joint === "ankle" && move === "up") { const k = ss(10, 40, r.knee.bend), on = r.foot.height < .02; cap((on ? 30 : 15) + 8 * k, (on ? 22 : 12) + 4 * k); }
    if (joint === "ankle" && move === "turn") { const k = ss(20, 70, r.knee.bend); most = [mix(-15, -25, k), mix(35, 45, k)]; easy = [mix(-10, -15, k), mix(25, 30, k)]; }
    if (joint === "toes" && move === "up") cap(r.foot.height < .02 ? 70 : 45, r.foot.height < .02 ? 58 : 35); // only the floor pushes toes far up
    // fingers spread only on straight knuckles
    if (joint === "fingers" && move === "spread") { const k = 1 - ss(20, 75, r.knuckle); most = [mix(-8, most[0], k), mix(8, most[1], k)]; easy = [mix(-6, easy[0], k), mix(6, easy[1], k)]; }
    // a tight fist and a wrist that is bent forward do not go together
    if (joint === "wrist" && move === "back" && r.fingers.middle.knuckle + r.fingers.middle.middle > 140) floor(-54, -30);
    return { easy, most };
  }

  // what is wrong although every joint on its own is fine. Each gives [joint, movement, angle, limit, how far past it].
  // "at once" is counted in parts of the way: 100 = the edge, 110 = no person (people differ, the same as SLACK does for one joint)
  const TOGETHER = [
    // the top and the low part of the neck do not turn or lean against each other (nodding is another thing: chin forward, chin in)
    m => { const v = Math.max(...["turn", "side"].map(k => m.neckTop[k] * m.neckLow[k] < 0 ? Math.min(Math.abs(m.neckTop[k]), Math.abs(m.neckLow[k])) * (k === "side" ? 1.5 : 1) : 0)); return v > 10 && ["neck", "top and low part against each other", v, 10, v - 10]; },
    // one leg goes round the other, not through it. In centimetres between the middle lines; two shoes that touch are 6 to 8 apart
    m => m.legs.apart < 6 && ["legs", "through each other, cm apart", m.legs.apart, 6, (6 - m.legs.apart) * 3.4],
    // standing: hip, knee and ankle can each be within their limit and the feet still stand like those of a ballet dancer. 64 ballet pupils had 136 between their feet
    m => { const v = m.L.foot.out + m.R.foot.out; return [m.L, m.R].every(r => r.foot.height < .02 && r.hip.forward < 50) && v > 90 && ["feet", "turned away from each other", v, 110, v - 110]; },
    (m, r) => r.foot.height < .02 && r.hip.forward < 50 && r.foot.out > 55 && ["foot", "turned out with the whole leg", r.foot.out, 65, r.foot.out - 65],
    // a hand, forearm or elbow lies on the body, not in it. In centimetres; clothes and a soft belly give a little
    (m, r) => r.hand.inBody > 2 && ["hand or arm", "inside the body, cm deep", r.hand.inBody, 2, (r.hand.inBody - 2) * 2],
    (m, r) => r.hand.inLeg > 1.5 && ["hand or arm", "inside a leg, cm deep", r.hand.inLeg, 1.5, (r.hand.inLeg - 1.5) * 2.5],
    // crossed arms lie on each other, two hands lie on or in each other: they do not go through each other
    m => m.arms.inside > .5 && ["arms", "through each other, cm deep", m.arms.inside, .5, (m.arms.inside - .5) * 3.4],
    // straight up there is no clear zero for the twist, but the forearm folds behind the head or over it, not to the outside and not to the front
    (m, r, out) => { if (r.shoulder.lift <= 150 || r.elbow.bend < 25) return; const a = atan(r.elbow.fold[1], -out * r.elbow.fold[0]), v = Math.abs((a - 45 + 540) % 360 - 180); return v > 85 && ["shoulder", "arm straight up, the forearm folds to the wrong side", v, 85, v - 90]; },
    // the ring finger hangs on its neighbours
    (m, r) => { const c = n => r.fingers[n].knuckle + r.fingers[n].middle, v = Math.min(c("middle"), c("little")) - c("ring"); return v > 60 && ["ring finger", "straight while its neighbours are bent", v, 60, (v - 60) / 2]; },
    // neck: down, turned and tilted share the same small joints
    m => { const n = m.neck, d = n.forward > 0 ? n.forward / 55 : n.forward / 65, q = Math.hypot(d, n.turn / 75, n.side / 42); return q > .95 && ["neck", "bent, turned and tilted at once", 100 * q, 100, 50 * (q - 1)]; },
    // back: the same for bending, leaning and turning
    m => { const b = m.back, q = Math.hypot(b.forward / (b.forward > 0 ? 80 : 38), b.side / 42, b.turn / 45); return q > .95 && ["back", "bent, leaned and turned at once", 100 * q, 100, 50 * (q - 1)]; },
    // an arm above the shoulder takes the shoulder along
    (m, r) => { const S = r.shoulder, need = mix(0, 20, lim((S.lift - 100) / 75, 0, 1)); return S.lift > 100 && r.collar.up < need && ["shoulder", "arm at " + Math.round(S.lift) + ", the shoulder end stays low", r.collar.up, need, need - r.collar.up]; },
    // sideways above the shoulder needs the arm turned outward
    (m, r) => { const S = r.shoulder, w = ss(70, 40, Math.abs(S.towards)), need = mix(-90, 35, ss(85, 130, S.lift)); return w > .5 && S.lift > 95 && S.twist < need && ["shoulder", "lifted sideways but turned inward", S.twist, need, need - S.twist - 10]; },
    // the elbow crosses the body only in front of it
    (m, r) => { const S = r.shoulder, d = S.across - 12 - Math.max(0, -S.back) * 1.2; return S.back > -30 && d > 0 && ["shoulder", "elbow through the ribs", S.across, S.across - d, d]; },
    // the wrist does not bend back and sideways at once (too far to the thumb alone is already in the list)
    (m, r) => { const w = r.wrist, q = Math.hypot(w.back / 70, w.thumb / (w.thumb > 0 ? 22 : 35)); return q > .95 && w.thumb < 25 && ["wrist", "bent and tilted at once", 100 * q, 100, 50 * (q - 1)]; },
  ];

  function wrong(pose) {
    const m = pose.neckTop ? pose : measure(pose), res = [], n1 = v => Math.round(v * 10) / 10;
    if (m.broken.length) return [{ joint: "pose", movement: "has no number at " + m.broken[0], angle: NaN, limit: 0, over: 999, impossible: true }];
    const add = (joint, side, movement, angle, limit, over, impossible, body) => res.push({ joint, ...(side ? { side } : {}), movement, angle: n1(angle), limit: n1(limit), over: n1(over), impossible: impossible && !body, ...(body ? { body } : {}) });
    const look = (joint, side, r, name = joint, at = m) => { for (const move in LIMITS[joint]) {
      const v = (joint === "fingers" ? r : side ? r[joint] : m[joint])[move], { easy, most } = limits(joint, move, r, at), slack = move === "bend" && v < 0 ? HARD[joint] ?? SLACK : SLACK;
      if (joint === "shoulder" && move === "twist" && r.shoulder.lift > 150) continue; // straight up, the zero of the twist has no meaning
      const body = joint === "fingers" && (move === "sideways" || move === "turn" || move === "spread" && r.knuckle > 45); // the drawn hand only takes over how far the fingers are bent and how far straight ones are spread
      if (v < most[0] - slack || v > most[1] + slack) { const e = v < most[0] ? most[0] : most[1]; add(name, side, move, v, e, Math.abs(v - e), true, body); }
      else if (body) continue;
      else if (v < easy[0] - 1 || v > easy[1] + 1) { const e = v < easy[0] ? easy[0] : easy[1]; add(name, side, move, v, e, Math.abs(v - e), false); }
    } };
    for (const j of ["pelvis", "lowerBack", "ribs", "back", "neckLow", "neckTop", "neck"]) look(j, "", {});
    for (const s of ["L", "R"]) { const r = m[s]; for (const j of ["collar", "shoulder", "elbow", "forearm", "wrist", "thumb", "hip", "knee", "ankle", "toes"]) look(j, s, r); for (const f in r.fingers) look("fingers", s, r.fingers[f], f + " finger"); }
    // the flat drawing only knows where shoulder, elbow and hand are. The 3D body also shows how the bone itself is turned: there an elbow folds over its side, or the trousers tear at the hip
    for (const s of ["L", "R"]) for (const j of ["elbow", "knee"]) { const q = m[s][j]; if (q.bone > 45 && q.bend > 25) add(j, s, "folds over its side", q.bone, 45, q.bone - 45, true, true); }
    TOGETHER.forEach(q => { for (const s of q.length > 1 ? ["L", "R"] : [""]) { const g = q(m, m[s], s === "L" ? 1 : -1); if (g) add(g[0], s, g[1], g[2], g[3], Math.max(0, g[4]), g[4] > SLACK); } });
    return res.sort((a, b) => b.impossible - a.impossible || b.over - a.over);
  }

  // how far one arm (s = "L" or "R") is past "most", without any slack: { "wrist back": 3.2 }. To compare two ways to draw the same arm: a change may never bring a joint further past its limit than it was (tools/make-elbows.js, check-arms.js)
  function past(m, s) {
    const r = m[s], res = {}, put = (n, v) => { if (v > 0) res[n] = v; };
    for (const j of ["shoulder", "elbow", "forearm", "wrist"]) for (const move in LIMITS[j]) { if (j === "shoulder" && move === "twist" && r.shoulder.lift > 150) continue; const { most } = limits(j, move, r, m), v = r[j][move]; put(j + " " + move, Math.max(most[0] - v, v - most[1])); }
    // back and to the side at once: always counted here. The rule below leaves it out when the wrist is too far to the side anyway, and then a wrist that gets better would look worse
    put("wrist bent and tilted at once", 50 * (Math.hypot(r.wrist.back / 70, r.wrist.thumb / (r.wrist.thumb > 0 ? 22 : 35)) - 1));
    TOGETHER.forEach(q => { const g = q(m, r, s === "L" ? 1 : -1); if (g && /^(shoulder|hand or arm|arms)$/.test(g[0])) put(g[0] + " " + g[1].replace(/ at \d+/, ""), g[4]); });
    return res;
  }

  // ---- an arm that no person can make, in plain words, and what to do instead. The drawing stops with these sentences, so a wrong arm is never made by accident.
  // How far an arm goes up, with the shoulder blade: 0 = it hangs, 180 = straight up. In front it goes further than at the side. wrong() does not count this one, only refuse()
  const LIFT = { front: { easy: 120, most: 170 }, side: { easy: 90, most: 160 } };
  const liftTo = towards => { const k = ss(75, 30, Math.abs(towards)); return { easy: mix(LIFT.front.easy, LIFT.side.easy, k), most: mix(LIFT.front.most, LIFT.side.most, k) }; };
  const SIDES = { L: "left", R: "right" };
  // [what is wrong, what a person can do, what to do instead] for one joint that is past its limit. v = the angle, top = the limit it passed, r = that arm
  const TELL = {
    "shoulder lift": (v, top) => [`arm is lifted ${v} degrees`, `an arm stops at ${top} there`, "Lean the body to the other side instead"],
    "shoulder back": (v, top, r) => r.shoulder.lift > 120 ? [`arm goes ${v} degrees behind the head`, `an arm that is up stops at ${top}, beside the ear`, "Bend the elbow instead: then the hand comes behind the head"] : [`arm goes back ${v} degrees`, `an arm like this stops at ${top} behind the body`, "Lean the body forward or turn the chest instead"],
    "shoulder across": (v, top) => [`upper arm goes ${v} degrees across the chest`, `it stops at ${top}, where it meets the chest`, "Bend the elbow or turn the chest instead: then the hand gets further"],
    "shoulder twist": (v, top) => [`upper arm is turned ${Math.abs(v)} degrees ${v > 0 ? "outward" : "inward"}`, `with the arm like this it stops at ${Math.abs(top)}`, "Turn the forearm or the body for the rest instead"],
    "elbow bend": (v, top) => v < 0 ? [`elbow bends backwards by ${-v} degrees`, "an elbow only bends 0 to 147", "Turn the upper arm instead"] : [`elbow is bent ${v} degrees`, "an elbow only bends 0 to 147, then the forearm lies on the upper arm", "Lift the upper arm instead: that brings the hand higher"],
    "forearm palmUp": (v, top) => [`forearm is turned ${Math.abs(v)} degrees, palm ${v > 0 ? "up" : "down"}`, `it stops at ${Math.abs(top)} that way`, v > 0 ? "Bring the elbow closer to the body instead" : "Lift the elbow away from the body instead"],
    "wrist back": (v, top) => [`hand is bent ${Math.abs(v)} degrees ${v > 0 ? "back" : "to the palm"}`, `a wrist stops at ${Math.abs(top)} that way`, "Move the forearm instead"],
    "wrist thumb": (v, top) => [`hand is tilted ${Math.abs(v)} degrees to the ${v > 0 ? "thumb" : "little finger"}`, `a wrist stops at ${Math.abs(top)} that way`, "Move the forearm instead"],
    "collar up": (v, top) => [`shoulder goes ${v > 0 ? "up" : "down"} ${Math.abs(v)} degrees`, `it stops at ${Math.abs(top)}`, "Lift the arm instead"], "collar forward": (v, top) => [`shoulder goes ${v > 0 ? "forward" : "back"} ${Math.abs(v)} degrees`, `it stops at ${Math.abs(top)}`, "Turn the chest instead"],
    "hand or arm inside the body, cm deep": v => [`hand or arm is ${v} cm inside the body`, "it can only lie on the body", "Bring the elbow out or the hand more to the front instead"], "hand or arm inside a leg, cm deep": v => [`hand or arm is ${v} cm inside a leg`, "it can only lie on the leg", "Bring the hand out or up instead"],
    "shoulder elbow through the ribs": v => ["elbow goes through the ribs", "it crosses the body only in front of it", "Lift the upper arm to the front first"],
    "shoulder lifted sideways but turned inward": (v, top, r) => [`arm is lifted sideways to ${Math.round(r.shoulder.lift)} degrees with the upper arm turned inward`, "the bone meets the top of the shoulder there", "Turn the upper arm outward (palm up) before it passes the shoulder, or lift it more to the front"],
    "shoulder arm straight up, the forearm folds to the wrong side": () => ["arm is straight up and the forearm folds to the outside or to the front", "it folds behind the head or over it", "Turn the upper arm the other way instead"],
    "wrist bent and tilted at once": () => ["hand is bent back and tilted at once", "a wrist does the one or the other all the way", "Do less of one of them"],
    "arms through each other, cm deep": v => [`arm goes ${v} cm through the other arm`, "one arm lies on the other", "Bring one of them more to the front"],
  };
  // p = a pose, or what measure() or drawn() gave. slack = how many degrees past "most" are let through: left out = as wrong() (people differ, a drawn skeleton is a few degrees off); .5 = exactly, for an angle somebody typed
  // An arm that lies on the other one or on a leg sinks in a little (sleeve and flesh): LIE = how many cm. That the shoulder goes up with a lifted arm is not asked here: Rig.drawn does it for every pose
  const LIE = 6;
  function refuse(p, sides = ["L", "R"], slack = null) {
    const m = p.neckTop ? p : measure(p), res = [], pair = sides.length > 1 && sides[0]; // one arm asked: the other one may still be on its way, so only both together are held against each other
    if (m.broken.length) return [`The pose has no number at ${m.broken[0]}.`];
    for (const s of sides) {
      const r = m[s], tell = (key, v, top) => { const one = Math.round(Math.abs(v - top)) < 1 ? 10 : 1, n = q => Math.round(q * one) / one, [what, can, instead] = TELL[key](n(v), n(top), r); res.push(`${SIDES[s]} ${what}; ${can}. ${instead}.`); };
      if (r.shoulder.lift > liftTo(r.shoulder.towards).most + (slack ?? SLACK)) tell("shoulder lift", r.shoulder.lift, liftTo(r.shoulder.towards).most);
      for (const j of ["collar", "shoulder", "elbow", "forearm", "wrist"]) for (const move in LIMITS[j]) {
        if (j === "shoulder" && move === "twist" && r.shoulder.lift > 150) continue; // straight up, the zero of the twist has no meaning
        const { most } = limits(j, move, r, m), v = r[j][move], more = slack ?? (move === "bend" && v < 0 ? HARD.elbow : SLACK); if (v < most[0] - more) tell(j + " " + move, v, most[0]); else if (v > most[1] + more) tell(j + " " + move, v, most[1]);
      }
      TOGETHER.forEach(q => { const g = q(m, r, s === "L" ? 1 : -1), key = g && g[0] + " " + g[1], lies = g && /^arms|inside a leg/.test(key); if (g && TELL[key] && g[4] > (key.startsWith("wrist") ? SLACK : slack ?? SLACK) && !(lies && g[2] <= LIE) && !(g[0] === "arms" && s !== pair)) tell(key, g[2], g[3]); });
    }
    return res;
  }

  // ---- time, in degrees a second: [quick for a calm movement, more than a person does]. No study for these: docs/joints.md says so. A throw or a kick is quicker, but nobody here does that
  const FAST = { shoulder: [450, 1000], elbow: [500, 900], forearm: [500, 900], wrist: [500, 900], fingers: [900, 2000], "shoulder blade": [150, 400], hip: [450, 700], knee: [500, 700], ankle: [500, 700], toes: [700, 1200], foot: [500, 1000], neck: [350, 600], back: [200, 400], pelvis: [250, 500] };
  // how far every joint went from one pose to the next: [joint, side, movement, degrees]. A twist counts only as far as one sees it: with a straight elbow or knee there is nothing to see
  const gone = (a, b) => {
    const res = [], way = (p, q) => (q - p + 540) % 360 - 180; for (const j of ["back", "neck", "pelvis"]) for (const k of ["forward", "side", "turn"]) res.push([j, "", k, way(a[j][k], b[j][k])]);
    for (const s of ["L", "R"]) {
      const p = a[s], q = b[s], fold = Math.min(p.forearm.sure, q.forearm.sure), knee = ss(20, 45, Math.min(p.knee.bend, q.knee.bend)), low = 1 - ss(130, 150, Math.max(p.shoulder.lift, q.shoulder.lift)), add = (j, k, by) => res.push([j, s, k, by]);
      add("shoulder", "swing", angle(p.dir.arm, q.dir.arm)); add("shoulder", "twist", way(p.shoulder.twist, q.shoulder.twist) * fold * low); add("hip", "swing", angle(p.dir.leg, q.dir.leg)); add("hip", "twist", way(p.hip.twist, q.hip.twist) * knee);
      for (const [j, k] of [["elbow", "bend"], ["knee", "bend"], ["ankle", "up"], ["ankle", "soleIn"], ["ankle", "turn"], ["toes", "up"], ["wrist", "back"], ["wrist", "thumb"]]) add(j, k, way(p[j][k], q[j][k]));
      add("foot", "from its place, cm", 100 * Math.hypot(...sub(q.foot.at, p.foot.at)));
      for (const k of ["up", "forward"]) add("shoulder blade", k, q.collar[k] - p.collar[k]);
      // the palm: with a straight arm the turn of the shoulder and that of the forearm are one
      add("forearm", "palmUp", mix(way(p.forearm.palmUp + p.shoulder.twist, q.forearm.palmUp + q.shoulder.twist), way(p.forearm.palmUp, q.forearm.palmUp), fold) * (fold > 0 ? 1 : low));
      for (const k of ["knuckle", "middle"]) add("fingers", k, Object.keys(p.fingers).map(f => way(p.fingers[f][k], q.fingers[f][k])).reduce((u, v) => Math.abs(v) > Math.abs(u) ? v : u));
    }
    return res;
  };
  function quick(a, b, sec) {
    const res = [];
    for (const [joint, side, movement, by] of gone(a, b)) { const v = Math.abs(by) / sec, [easy, most] = FAST[joint]; if (v > easy) res.push({ joint, ...(side ? { side } : {}), movement, speed: Math.round(v), limit: v > most ? most : easy, impossible: v > most }); }
    // a real knee slows down before it is straight. Straight within one picture is a leg that was too short for its step
    for (const s of ["L", "R"]) { const k = (a[s].knee.bend - b[s].knee.bend) / sec; if (b[s].knee.bend < 8 && k > 330) res.push({ joint: "knee", side: s, movement: "snaps straight", speed: Math.round(k), limit: 330, impossible: true }); }
    return res;
  }
  // a body part is heavy: it speeds up and slows down. Many degrees from b to c (LEAP), while it (nearly) stood still before and stands still after, is a mistake in the movement and no movement
  const LEAP = { toes: 25, fingers: 40, forearm: 15, ankle: 12, foot: 7 };
  function jumps(a, b, c, d) {
    const before = gone(a, b), now = gone(b, c), after = gone(c, d), res = [];
    now.forEach(([joint, side, movement, by], i) => { const v = Math.abs(by), rest = Math.max(Math.abs(before[i][3]), Math.abs(after[i][3])); if (v > (LEAP[joint] || 8) && rest < v / 4) res.push({ joint, ...(side ? { side } : {}), movement, by: Math.round(v * 10) / 10, impossible: true }); });
    return res;
  }
  return { measure, drawn, wrong, refuse, past, quick, jumps, gone, limits, liftTo, LIMITS, LIFT, FAST };
})();
if (typeof module !== "undefined") module.exports = Joints;
