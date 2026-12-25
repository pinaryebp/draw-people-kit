// Put a hand somewhere. You say where the wrist goes, where the fingers point and where the palm looks; the shoulder, the elbow and the forearm follow.
// Load rig-data.js, rig.js and joints.js first. For the drawn person also hand.js and hand-rig.js, they know the shapes of the fingers.
//
//   const s = Act.play({ size: who.tall }, 5).at(t);                               the person as always
//   const r = Reach.arm(s.pose, "R", "point", u);                                 the right arm on its way to "point": u = 0 not yet, 1 = there
//   Flat.person(who, { ...where, ...s, pose: r.pose });
//
//   Reach.arm(pose, side, target, u)      { pose, miss, held, wrong, say, target }. side = "R" or "L", as the person would say it
//       miss    how far the hand is from where you wanted it, in cm. 0 = it is there. An arm is 53 cm long; the shoulder helps with a few cm more
//       held    how many degrees the hand was turned back, because no wrist bends that far
//       wrong   what the joints of this arm say (Joints.wrong). Empty = every joint is fine
//       say     the same three things in one plain sentence, "" = all is well
//       target  your target with the elbow filled in. When you gave no elbow, take this one for all pictures of a film: the elbow then never changes its mind, and it is much faster
//   Reach.angles(pose, side, { lift, towards, twist, bend, palmUp, back, thumb })     you say how far every joint of the arm is turned, in the words of Joints.measure. Gives the pose
//       lift    0 = it hangs, 90 = level, 170 = up      towards   0 = to the side, 90 = to the front, -90 = back, 130 = across the chest      twist   the upper arm round itself, + = outward
//       bend    the elbow, 0 = straight                 palmUp    the forearm, 0 = the thumb is on the side of the fold, + = palm up          back, thumb   the wrist, to the back of the hand and to the thumb
//       What you leave out is as in Reach.HANGS, an arm that hangs. The shoulder goes up with the arm by itself. A fourth word { hand: "open", w: 1 } is the shape of the hand and how far it is there, 0..1
//   An arm that no person can make is refused: arm() and angles() stop with a sentence that says what to do instead (docs/arms.md). For a funny character on purpose: { funnyArms: true } as the last word
//   Reach.read(pose, side)                the target where this arm is now
//   Reach.between(pose, side, a, b, u)    a target on the way from a to b. The hand goes round the shoulder, not through it, and every joint turns the short way
//   Reach.TARGETS                         ready ones, by name. They are the same numbers for both arms
//
// A TARGET   { at, point, palm, elbow, hand, on }. Every value is [to its own side, to the front, up], so one target is right for both arms and at every turn of the body
//   at       where the wrist is, in metres. Counted from the middle between the two shoulders (that is 1.29 m high on this skeleton)
//   on       "head": counted from the lips, and the hand goes along with the head.   "floor": counted from the spot between the feet, so the last number is a height
//   point    where the fingers point      palm   where the palm looks
//   elbow    where the elbow points. Leave it out and the elbow looks for the place where all joints are most at ease
//   hand     the fingers: a name of HandRig.pose, or a pose of the hand
const Reach = (() => {
  const RAD = Math.PI / 180, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, soft = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => add(a, b, -1), size = (v) => Math.hypot(...v), unit = (v) => { const l = size(v) || 1; return v.map((q) => q / l); };
  const across = (v, line) => unit(add(v, line, -dot(v, line))); // the part of v that stands square on the line
  const angle = (a, b) => Math.atan2(size(cross(a, b)), dot(a, b)) / RAD, about = (a, b, line) => Math.atan2(dot(cross(a, b), line), dot(a, b)) / RAD; // about: with a sign, seen along the line
  const turn = (v, line, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), q = cross(line, v), k = dot(line, v) * (1 - c); return v.map((n, i) => n * c + q[i] * s + line[i] * k); };
  // the shortest turn that brings direction a to direction b, u of the way. [line, degrees]
  const way = (a, b) => { const g = angle(a, b); return [g > 179.9 ? across([0.3, 0.9, 0.2], a) : g < 0.01 ? [0, 0, 1] : unit(cross(a, b)), g]; };

  // ---- the bones. A turn is three columns: where the person's left, back and up have gone since the rest pose
  const go = (T, v) => [0, 1, 2].map((k) => T[0][k] * v[0] + T[1][k] * v[1] + T[2][k] * v[2]), back = (T, v) => T.map((c) => dot(c, v)), LEVEL = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const turned = (b) => { const col = (m) => [0, 4, 8].map((i) => unit([m[i], m[i + 1], m[i + 2]])), M = col(b.m), Q = col(b.rest); return LEVEL.map((e) => go(M, back(Q, e))); };
  const home = (b) => [b.rest[12], b.rest[13], b.rest[14]];
  // the turn that brings the pair (a, b) to the pair (c, d). a and c fit exactly
  const pair = (a, b, c, d) => { const A = [unit(a), across(b, unit(a))], C = [unit(c), across(d, unit(c))]; A.push(cross(...A)); C.push(cross(...C)); return LEVEL.map((e) => go(C, back(A, e))); };
  // a turn of a bone on the bone above it, as the numbers of a pose: { go: [forward, out, twist] }
  const numbers = (above, T, m) => { const D = T.map((c) => back(above, c)), o = Math.asin(lim(-D[0][2], -1, 1)) / RAD; return { go: [-Math.atan2(D[1][2], D[2][2]) / RAD, -m * o, m * Math.atan2(D[0][1], D[0][0]) / RAD] }; };

  const BONES = ["Clavicle", "UpperArm", "Forearm", "Hand", "Index1", "Middle1", "Little1"], MOST = 0.985, FOLD = 145, WRIST = 60; // an arm is never quite straight, an elbow folds to 145, a wrist bends 60
  const RISE = [27, 32, 155]; // the shoulder goes up with the arm: 27 degrees, between 32 and 155 degrees of lift. The same numbers as in flat.js, or the hand would not be where we put it
  // The drawn person has narrower shoulders than the skeleton (flat.js), so the drawn hand lies this much further in and up. Here the target is counted as it is drawn
  const DRAWN = [-0.0325, 0, 0.012];

  // everything about one arm of this pose that does not change when the arm moves
  function body(pose, side) {
    const m = side === "L" ? 1 : -1, list = Rig.where(pose, "Chest", "Head", ...BONES.map((n) => n + "." + side)), b = Object.fromEntries(["Chest", "Head", ...BONES].map((n, i) => [n, list[i]])), r = Object.fromEntries(BONES.map((n) => [n, home(b[n])]));
    const chest = turned(b.Chest), spot = (bone, T, p) => add(b[bone].at, go(T, sub(p, home(b[bone])))), level = (v) => unit([v[0], v[1], 0]);
    const place = {
      body: [spot("Chest", chest, [0, 0, r.UpperArm[2]]), level(go(chest, [m, 0, 0])), level(go(chest, [0, -1, 0])), [0, 0, 1]],
      floor: [[0, 0, 0], [m, 0, 0], [0, -1, 0], [0, 0, 1]],
    };
    const head = turned(b.Head); place.head = [spot("Head", head, [0, -0.088, 1.4745]), go(head, [m, 0, 0]), go(head, [0, -1, 0]), go(head, [0, 0, 1])];
    // the arm of the rest pose: its two bones, the line the elbow turns about, the way of the fingers and the back of the hand (measured as flat.js does)
    const upper = sub(r.Forearm, r.UpperArm), fore = sub(r.Hand, r.Forearm), to = (n) => sub(r[n], r.Hand);
    return { m, b, chest, place, collar: r.Clavicle, shoulder: r.UpperArm, L: size(upper), M: size(fore), upper: unit(upper), fore: unit(fore), hinge: unit(cross(upper, fore)), fingers: unit(to("Middle1")), backOf: unit(cross(to("Index1"), to("Little1"))).map((v) => v * m) };
  }
  const world = (P, v) => [0, 1, 2].map((i) => P[1][i] * v[0] + P[2][i] * v[1] + P[3][i] * v[2]), own = (P, v) => [dot(P[1], v), dot(P[2], v), dot(P[3], v)];

  // the shoulder joint when the collarbone is turned: up and to the front, degrees
  function shoulder(B, up, front) {
    const T = pair([1, 0, 0], [0, 0, 1], turn(turn([1, 0, 0], [0, 1, 0], -B.m * up), [0, 0, 1], -B.m * front), turn(turn([0, 0, 1], [0, 1, 0], -B.m * up), [0, 0, 1], -B.m * front));
    const all = LEVEL.map((e) => go(B.chest, go(T, e)));
    return { all, own: numbers(LEVEL, T, B.m), at: add(B.b.Clavicle.at, go(all, sub(B.shoulder, B.collar))) };
  }

  // ---- where an arm is, in numbers that can go from one to another without a jump:
  // line = from the shoulder to the wrist, far = how long that is, elbow = square on the line, palm = how far the forearm is turned, wrist = the fingers seen from the turned forearm.
  // So on the way every joint goes from its first angle to its last one, and what is possible at both ends is possible in between
  // elbow, forearm and its own directions, for a line, a length and the way the elbow points
  function bend(B, line, far, elbow) {
    const x = (B.L ** 2 - B.M ** 2 + far ** 2) / (2 * far), h = Math.sqrt(Math.max(0, B.L ** 2 - x * x)), u = unit(add(line.map((v) => v * x), elbow, h)), f = unit(add(line.map((v) => v * (far - x)), elbow, -h)), hinge = unit(cross(line, elbow)).map((v) => -v);
    return { u, f, upper: pair(B.upper, B.hinge, u, hinge), fore: pair(B.fore, B.hinge, f, hinge) };
  }
  // the hand on that forearm: how far the palm is turned, and the wrist. fingers and palm are directions in the world
  function hold(B, bent, fingers, palm) {
    const F = unit(fingers), over = angle(bent.f, F), held = Math.max(0, over - WRIST), f = held ? turn(F, way(F, bent.f)[0], held) : F, backOf = across(palm.map((v) => -v), f);
    // the hand as it would lie without any turn of the forearm, brought along the shortest way to where the fingers point
    const [line, g] = way(bent.f, f), lies = turn(across(go(bent.fore, B.backOf), bent.f), line, g);
    const turnedBy = about(lies, backOf, f);
    return { palm: turnedBy, wrist: turn(back(bent.fore, f), B.fore, -turnedBy), held };
  }
  // the turn of the forearm that both bones share, and the fingers and the back of the hand that come out of it
  function hand(B, bent, palm, wrist) {
    const f = unit(go(bent.fore, turn(wrist, B.fore, palm))), [line, g] = way(bent.f, f), lies = turn(across(go(bent.fore, B.backOf), bent.f), line, g), backOf = turn(lies, f, palm);
    return { f, backOf, all: pair(B.fingers, B.backOf, f, backOf), fore: bent.fore.map((c) => turn(c, bent.f, palm * 0.6)) }; // the forearm takes the larger part of the turn, or the skin at the wrist is wrung out
  }

  // from numbers to a pose. The shoulder goes up as far as the arm is lifted; front = how far it comes forward to help
  function build(pose, side, B, S, q, front = 0) {
    const bent = bend(B, q.line, q.far, q.elbow), h = hand(B, bent, q.palm, q.wrist), n = (x) => x + "." + side;
    return { ...pose, [n("Clavicle")]: S.own, [n("UpperArm")]: numbers(S.all, bent.upper, B.m), [n("Forearm")]: numbers(bent.upper, h.fore, B.m), [n("Hand")]: numbers(h.fore, h.all, B.m) };
  }
  // the shoulder and the line for a wrist that must be at this spot
  function aim(B, at, elbow) {
    const least = Math.sqrt(B.L ** 2 + B.M ** 2 - 2 * B.L * B.M * Math.cos((180 - FOLD) * RAD)), most = (B.L + B.M) * MOST, up3 = go(B.chest, [0, 0, 1]), front3 = go(B.chest, [0, -1, 0]);
    let up = 0, front = 0, S, q;
    for (let i = 0; i < 12; i++) {
      S = shoulder(B, up, front);
      const to = sub(at, S.at), d = size(to), line = unit(to), far = lim(d, least, most), out = across(elbow || add([0, 0, -1], B.place.body[1], 0.5), line);
      q = { line, far, elbow: out, miss: d - far };
      // how far the upper arm is lifted says how far the shoulder goes up. An arm that is too short brings its shoulder along, 12 degrees and not more
      const lift = angle(bend(B, line, far, out).u, up3.map((v) => -v)), more = Math.max(0, d - most) / 0.0024;
      up = mix(up, Math.max(0, RISE[0] * soft(RISE[1], RISE[2], lift) - 1.2), 0.7);
      front = mix(front, lim(front + more * lim(dot(line, front3), 0, 1), 0, 12) * (more || d > most - 0.03 ? 1 : 0), 0.7);
    }
    return { S, ...q };
  }

  const full = (t) => { if (typeof t !== "string") return t; Rig.oneOf(t, Object.keys(TARGETS), "target"); return TARGETS[t]; };
  const check = (t) => { for (const k of ["at", "point", "palm", "elbow"]) if ((t[k] || k !== "elbow") && !(Array.isArray(t[k]) && t[k].length === 3 && t[k].every(Number.isFinite))) throw Error(`Reach needs ${k}: [to its own side, to the front, up], it is ${JSON.stringify(t[k])}`); if (t.on && !["body", "head", "floor"].includes(t.on)) throw Error(`Reach: on is "body", "head" or "floor", not "${t.on}"`); return t; };

  // a target in numbers, on this body. Without an elbow it looks round the whole circle for the place where the joints are most at ease
  function solve(pose, side, B, t) {
    const P = B.place[t.on || "body"], at = add(add(P[0], world(P, t.at)), world(B.place.body, DRAWN), -1), point = world(P, t.point), palm = world(P, t.palm);
    const make = (elbow) => { const a = aim(B, at, elbow), h = hold(B, bend(B, a.line, a.far, a.elbow), point, palm); return { ...a, ...h }; };
    if (t.elbow) return make(world(P, t.elbow));
    const line = unit(sub(at, shoulder(B, 0, 0).at)), low = across(add([0, 0, -1], B.place.body[1], 0.35), line), cost = (deg) => { const q = make(turn(low, line, deg)); return [strain(build(pose, side, B, q.S, q), side) + q.held * 2 + (Math.abs(deg) / 90) ** 2 * 6, deg, q]; };
    let best = cost(0);
    for (const [step, reach] of [[20, 160], [6, 12], [2, 4]]) { const from = best[1]; for (let d = -reach; d <= reach; d += step) { const c = cost(from + d); if (c[0] < best[0]) best = c; } }
    return best[2];
  }
  const ARM = /^(collar|shoulder|elbow|forearm|wrist|hand or arm)$/, trouble = (pose, side) => Joints.wrong(pose).filter((w) => w.side === side && ARM.test(w.joint) && !w.body);
  const strain = (pose, side) => trouble(pose, side).reduce((sum, w) => sum + (w.impossible ? 60 + w.over * 4 : w.over), 0);

  // where the arm of this pose is now, as numbers
  function now(pose, side, B) {
    const S = { at: B.b.UpperArm.at }, E = B.b.Forearm.at, H = B.b.Hand.at, line = unit(sub(H, S.at)), elbow = across(sub(E, S.at), line), to = (n) => sub(B.b[n].at, H), bent = bend(B, line, size(sub(H, S.at)), elbow);
    return { S, line, far: size(sub(H, S.at)), elbow, miss: 0, ...hold(B, bent, to("Middle1"), cross(to("Index1"), to("Little1")).map((v) => -v * B.m)) };
  }
  const halfway = (B, a, b, u) => {
    const [l, g] = way(a.line, b.line), line = turn(a.line, l, g * u), there = turn(a.elbow, l, g), elbow = across(turn(turn(a.elbow, l, g * u), line, about(there, b.elbow, b.line) * u), line), [w, k] = way(unit(a.wrist), unit(b.wrist));
    return { line, elbow, far: mix(a.far, b.far, u), palm: mix(a.palm, b.palm, u), wrist: turn(unit(a.wrist), w, k * u) };
  };
  // numbers back to a target. The shoulder of the target is the one that goes with it
  function target(B, S, q, shape) {
    const bent = bend(B, q.line, q.far, q.elbow), h = hand(B, bent, q.palm, q.wrist), P = B.place.body, tidy = (v, k) => v.map((n) => Math.round(n * k) / k);
    return { at: tidy(add(own(P, sub(add(S.at, q.line, q.far), P[0])), DRAWN), 1e4), point: tidy(own(P, h.f), 1e3), palm: tidy(own(P, h.backOf).map((v) => -v), 1e3), elbow: tidy(own(P, q.elbow), 1e3), ...(shape ? { hand: shape } : {}) };
  }
  // the shoulder for numbers that are only halfway: it goes up with the arm
  function lifted(B, q, from, to, u) {
    const up = (S) => { const v = back(B.chest, sub(S.at, B.b.Clavicle.at)); return [Math.asin(lim(v[2] / size(v), -1, 1)) / RAD, Math.atan2(-v[1], Math.abs(v[0])) / RAD]; }, zero = up(shoulder(B, 0, 0)), a = up(from), b = up(to);
    return shoulder(B, mix(a[0], b[0], u) - zero[0], mix(a[1], b[1], u) - zero[1]);
  }

  const blendShape = (a, b, u) => (!a || !b ? b || a : u <= 0 ? a : u >= 1 ? b : [a, b, u]);
  function read(pose, side) { const B = body(pose, side), q = now(pose, side, B); return target(B, q.S, q, pose.Shape?.[side]?.hand); }
  function between(pose, side, a, b, u) {
    a = check(full(a)); b = check(full(b));
    const B = body(pose, side), A = solve(pose, side, B, a), Z = solve(pose, side, B, b), q = halfway(B, A, Z, u);
    return target(B, lifted(B, q, A.S, Z.S, u), q, blendShape(a.hand, b.hand, u));
  }
  // ---- an arm by its angles. The way back of Joints.measure: what you ask is what it measures
  const HANGS = { lift: 13, towards: 15, twist: -5, bend: 15, palmUp: 0, back: -7, thumb: 5 }, BREAK = "For a funny character on purpose: { funnyArms: true }.";
  function angles(pose, side, wanted = {}, { hand: shape, w: much = 1, funnyArms = false } = {}) {
    Rig.oneOf(side, ["L", "R"], "side", "L = their left, R = their right."); for (const k in wanted) { Rig.oneOf(k, Object.keys(HANGS), "angle of an arm"); if (!Number.isFinite(wanted[k])) throw Error(`Reach.angles: ${k} needs a number of degrees, it is ${wanted[k]}`); }
    const a = { ...HANGS, ...wanted }, B = body(pose, side), m = B.m, s = (d) => Math.sin(d * RAD), c = (d) => Math.cos(d * RAD), n = (x) => x + "." + side;
    // seen from the ribs: the upper arm u and the side its elbow folds to; then the forearm f and the back of the hand; then the hand
    const u = [m * s(a.lift) * c(a.towards), -s(a.lift) * s(a.towards), -c(a.lift)], [line, g] = way([0, 0, -1], u), fold = turn(turn([0, -1, 0], line, g), u, -m * a.twist), f = add(u.map((v) => v * c(a.bend)), fold, s(a.bend));
    const inner = across(cross(u, fold).map((v) => v * m), f), backOf = turn(inner, f, -m * a.palmUp).map((v) => -v), w = Math.atan2(s(a.back) * c(a.thumb), c(a.back)) / RAD, h1 = add(f.map((v) => v * c(w)), backOf, s(w)), back1 = add(backOf.map((v) => v * c(w)), f, -s(w)), h = add(h1.map((v) => v * c(a.thumb)), cross(h1, back1).map((v) => v * m), s(a.thumb));
    const [U, D, F, H, K] = [u, fold, f, h, back1].map((v) => go(B.chest, v)), hinge = cross(U, D), bent = { u: U, f: F, upper: pair(B.upper, B.hinge, U, hinge), fore: pair(B.fore, B.hinge, F, hinge) }, held = hold(B, bent, H, K.map((v) => -v)), all = pair(B.fingers, B.backOf, H, K), fore = bent.fore.map((v) => turn(v, F, held.palm * 0.6));
    // the drawing keeps a wrist at 60; here it may go as far as you asked. A hanging hand without a shape is always drawn at rest, so the hand has one
    const drawn = { Shape: { ...pose.Shape, [side]: { hand: shape || "open", w: much, wrist: Math.max(WRIST, held.held + WRIST) } } };
    const make = (S) => ({ ...pose, ...drawn, [n("Clavicle")]: S.own, [n("UpperArm")]: numbers(S.all, bent.upper, m), [n("Forearm")]: numbers(bent.upper, fore, m), [n("Hand")]: numbers(fore, all, m) });
    // the shoulder where the drawing puts it for this arm (Rig.drawn), so nothing is added to it later and the angles stay as they are
    let up = 0, front = 0, next; for (let i = 0; i < 3; i++) { next = make(shoulder(B, up, front)); const seen = (list) => { const v = back(B.chest, sub(list[1].at, list[0].at)); return [Math.asin(lim(v[2] / size(v), -1, 1)) / RAD, Math.atan2(-v[1], m * v[0]) / RAD]; }, is = seen(Rig.where(next, n("Clavicle"), n("UpperArm"))), to = seen((Rig.drawn || Rig.where)(next, n("Clavicle"), n("UpperArm"))); up += to[0] - is[0]; front += to[1] - is[1]; }
    next = make(shoulder(B, up, front)); if (funnyArms) return next;
    // the angles as you asked for them: measure() calls an arm that is turned right round by another name
    const seenAll = Joints.measure(next), r = seenAll[side]; stop(Joints.refuse({ ...seenAll, [side]: { ...r, shoulder: { ...r.shoulder, lift: a.lift, towards: a.towards, twist: a.twist }, elbow: { ...r.elbow, bend: a.bend }, forearm: { ...r.forearm, palmUp: a.palmUp }, wrist: { ...r.wrist, back: a.back, thumb: a.thumb } } }, side, 0.5)); return next;
  }
  const stop = (list) => { if (list.length) throw Error(list.join("\n") + "\n" + BREAK); };
  function arm(pose, side, wanted, u = 1, { funnyArms = false } = {}) {
    Rig.oneOf(side, ["L", "R"], "side", "L = their left, R = their right.");
    const t = check(full(wanted)), B = body(pose, side), Z = solve(pose, side, B, t), done = { ...t, elbow: t.elbow || own(B.place[t.on || "body"], Z.elbow).map((n) => Math.round(n * 1e3) / 1e3) };
    if (u <= 0) return { pose, miss: 0, held: 0, wrong: [], say: "", target: done };
    const from = u < 1 ? now(pose, side, B) : Z, q = u < 1 ? halfway(B, from, Z, u) : Z, S = u < 1 ? lifted(B, q, from.S, Z.S, u) : Z.S, next = build(pose, side, B, S, q);
    if (t.hand) next.Shape = { ...pose.Shape, [side]: { hand: t.hand, w: u } };
    if (!funnyArms) stop(Joints.refuse(next, side));
    const miss = Math.round(Math.abs(Z.miss) * 1000) / 10, held = Math.round(Z.held);
    let found; // measuring every joint takes longer than moving the arm, so only when somebody asks
    return {
      pose: next, miss, held, target: done,
      get wrong() { return (found ??= trouble(next, side)); },
      get say() {
        const bad = this.wrong.find((w) => w.impossible);
        return [miss >= 0.5 && (Z.miss > 0 ? `the hand stops ${miss} cm before the spot: step closer, or lean` : `the spot is ${miss} cm too close to the shoulder`), held > 2 && `no wrist bends that far, so the hand is turned back ${held} degrees`, bad && `${bad.joint}, ${bad.movement}: ${bad.angle}, a person stops at ${bad.limit}`].filter(Boolean).join("; ");
      },
    };
  }

  // ---- ready targets. Every one was measured with Joints and looked at from the front, the side and the back
  const TARGETS = {
    hello: { at: [0.3, 0.2, 0.14], point: [0.12, 0, 1], palm: [0, 1, 0], hand: "wave" },
    stop: { at: [0.17, 0.4, 0.02], point: [0, 0.1, 1], palm: [0, 1, 0], hand: "wave" },
    point: { at: [0.62, 0.18, 0.04], point: [1, 0.25, 0.05], palm: [0.1, 0.1, -1], hand: "point" }, // over there, to its own side: a long arm, a bent one looks unsure
    pointUp: { at: [0.26, 0.24, 0.08], point: [0, 0.05, 1], palm: [-0.25, 1, 0], hand: "point" }, // one thing, or up there
    thisWay: { at: [0.52, 0.24, -0.05], point: [1, 0.35, 0.1], palm: [-0.2, 0.6, 0.8], hand: "offer" }, // politer than one finger
    offer: { at: [0.27, 0.33, -0.14], point: [0.45, 0.9, 0.1], palm: [-0.25, 0.1, 1], hand: "offer" }, // shows, gives or asks
    shrug: { at: [0.38, 0.2, -0.16], point: [0.85, 0.5, 0.15], palm: [-0.1, 0.25, 1], hand: "offer" }, // both arms
    thumbUp: { at: [0.22, 0.32, -0.08], point: [-0.75, 0.6, 0.05], palm: [-0.6, -0.75, 0], hand: "thumbUp" }, // the fist lies on its side, so the thumb is truly up
    ok: { at: [0.27, 0.26, 0.06], point: [0, 0.1, 1], palm: [0, 1, 0], hand: "ok" },
    peace: { at: [0.27, 0.26, 0.06], point: [0, 0.05, 1], palm: [0, 1, 0], hand: "peace" },
    love: { at: [0.27, 0.26, 0.06], point: [0, 0.05, 1], palm: [0, 1, 0], hand: "love" },
    beckon: { at: [0.22, 0.32, 0], point: [-0.1, 0.2, 1], palm: [-0.35, -1, 0], hand: "beckon" },
    call: { on: "head", at: [0.19, 0.045, -0.05], point: [-0.75, 0.05, 0.66], palm: [-0.55, -0.6, -0.58], hand: "call" }, // the thumb at the ear, the little finger at the mouth
    listen: { on: "head", at: [0.18, 0.035, -0.03], point: [-0.1, -0.7, 0.85], palm: [-0.75, 0.9, 0.1], hand: "wave" }, // the open hand behind the ear
    think: { on: "head", at: [0.06, 0.07, -0.115], point: [-0.35, -0.1, 1], palm: [-0.5, -1, 0], hand: "looseFist" },
    high: { at: [0.22, 0.08, 0.56], point: [0, 0.1, 1], palm: [-0.2, 1, 0], hand: "open" }, // a shelf, or hurray
    reachOut: { at: [0.15, 0.5, 0], point: [0, 1, 0], palm: [0, 0, -1], hand: "offer" }, // to a thing in front, almost as far as the arm goes
    shake: { at: [0.12, 0.4, -0.17], point: [-0.1, 1, 0.05], palm: [-1, 0, 0.15], hand: "offer" }, // "nice to meet you": the thumb on top, the other person does the same
    guard: { at: [0.15, 0.27, 0.04], point: [-0.2, 0.2, 1], palm: [-1, -0.4, 0], hand: "fist" }, // both arms: boxing, or "come on then"
  };
  // ---- both arms, every day. What people do with them when nothing special happens: a line is one pose, R and L are targets, or the angles of an arm (hang, wave). An arm that is not named does nothing, let it hang.
  // Every line was drawn in a film and looked at from two sides (docs/arms.md, "Everyday arms"). sits: the legs must sit already. holds: what is in the hands, in the words of Hand.hold; the films 16 to 24 of friends-3d/arm-moves.js put it there
  const EVERYDAY = {
    hang: { R: { lift: 12, towards: 24, twist: -12, bend: 14, palmUp: -10, back: -6, thumb: 4 }, L: { lift: 9, towards: 8, twist: -3, bend: 22, palmUp: 6, back: -9, thumb: 5 } }, // never two the same
    book: { R: { at: [0.124, 0.211, -0.181], point: [-0.37, 0.78, 0.5], palm: [-0.47, -0.62, 0.62], hand: "pages" }, L: { at: [0.124, 0.211, -0.181], point: [-0.37, 0.78, 0.5], palm: [-0.47, -0.62, 0.62], hand: "pages" }, holds: "openBook" },
    heart: { R: { at: [0.055, 0.17, -0.125], point: [-0.955, -0.07, 0.29], palm: [0.05, -0.97, -0.21], elbow: [0.62, 0.55, -0.78], hand: "flat" } }, // the elbow comes forward, not out to the side, or the hand folds at the wrist
    lap: { R: { at: [0.105, 0.2, -0.335], point: [-0.85, 0.5, -0.15], palm: [0, -0.12, -1], hand: "over" }, L: { at: [0.1, 0.215, -0.365], point: [-0.75, 0.6, -0.15], palm: [0, -0.12, -1], elbow: [0.7, -0.3, -0.9], hand: "rest" }, sits: true }, // one on the other
    knees: { R: { at: [0.12, 0.24, -0.35], point: [-0.3, 1, -0.2], palm: [-0.1, -0.1, -1], elbow: [0.5, -0.3, -1], hand: "rest" }, L: { at: [0.09, 0.23, -0.36], point: [-0.22, 1, -0.24], palm: [-0.1, -0.15, -1], elbow: [0.5, -0.3, -1], hand: "rest" }, sits: true },
    write: { R: { at: [0.17, 0.29, -0.235], point: [-0.6, 0.75, -0.1], palm: [-0.7, -0.1, -0.7], hand: "pen" }, L: { at: [0.12, 0.33, -0.245], point: [-0.65, 0.76, -0.03], palm: [-0.1, 0, -1], elbow: [0.5, -0.3, -1], hand: "onTable" }, sits: true, holds: "pen" }, // a table as high as the elbows. The left elbow stays by the body: further out, a small hole opens between the arm and the sweater
    phone: { R: { at: [0.068, 0.257, -0.197], point: [-0.63, 0.78, 0.04], palm: [-0.54, -0.48, 0.69], hand: "type" }, L: { at: [0.068, 0.275, -0.207], point: [-0.63, 0.78, 0.04], palm: [-0.54, -0.48, 0.69], hand: "type" }, holds: "phone" },
    wave: { R: { lift: 62, towards: 20, twist: 55, bend: 108, palmUp: -20, back: 5, thumb: -5, hand: "wave" } }, // the forearm swings: bend 95 to 122
    give: { R: { at: [0.521, 0.132, -0.065], point: [0.92, 0.32, 0.24], palm: [-0.33, 0.94, 0], hand: "wrap" }, holds: "cup" }, // to somebody beside you: the elbow stays a little bent
    cup: { R: { at: [0.098, 0.239, -0.245], point: [-0.54, 0.81, 0.24], palm: [-0.83, -0.56, 0], hand: "wrap" }, holds: "cup" }, // a cup that waits before the belly
    carry: { L: { at: [-0.01, 0.25, -0.2], point: [-0.9, 0.42, 0.18], palm: [0, -0.8, 0.55], hand: "rest" }, R: { at: [0.18, 0.2, -0.235], point: [-0.42, 0.9, 0.1], palm: [-0.62, -0.33, 0.71], elbow: [0.5, -0.4, -0.9], hand: "palmUp" } }, // a baby or a parcel on the left forearm, the right hand under it
  };
  // the angles of an arm on its way from how it is now to these angles: every joint goes the short way
  const onTheWay = (pose, s, q, u) => { const r = Joints.measure(pose)[s], from = { ...r.shoulder, ...r.elbow, ...r.forearm, ...r.wrist }; return Object.fromEntries(Object.entries({ ...HANGS, ...q }).map(([k, v]) => { const d = v - from[k]; return [k, from[k] + (k === "towards" || k === "twist" ? d - 360 * Math.round(d / 360) : d) * u]; })); };
  // both(pose, "book", u): the two arms on their way to a line of the table, u = 0 not yet, 1 = there. Or your own { R, L }
  function both(pose, name, u = 1, o) {
    const p = typeof name === "string" ? (Rig.oneOf(name, Object.keys(EVERYDAY), "everyday pose"), EVERYDAY[name]) : name;
    if (u > 0) for (const s of ["R", "L"]) if (p[s]) { const { hand: shape, ...q } = p[s]; pose = q.at ? arm(pose, s, p[s], u, o).pose : angles(pose, s, u < 1 ? onTheWay(pose, s, q, u) : q, { ...o, hand: shape || "idle", w: u }); }
    return pose;
  }
  return { arm, angles, read, between, both, TARGETS, EVERYDAY, HANGS };
})();
if (typeof module !== "undefined") module.exports = { Reach };
