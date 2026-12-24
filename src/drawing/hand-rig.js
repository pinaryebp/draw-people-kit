// The hand rig: takes the hand of hand.js and moves it the way a real hand moves. Load engine.js and hand.js first.
// hand.js draws a hand. This file finds the numbers for it: from a name, from a slider, or from a joint that somebody pulls.
//
// THE SHORTEST USE
//   const canvas = Hand.draw(HandRig.pose("fist"), HandRig.view({ turn: 180 }))        a fist, its palm side to us
//
// WHAT YOU CAN ASK
//   HandRig.pose(name, slim)              a ready pose: every name of Hand.POSES, and those of OWN below. The thumb fits this thickness
//   HandRig.count(n, slim)                counting on the fingers, 0 to 5
//   HandRig.view({ turn, tilt, roll, bend, sideways, side, slim, age, thing })      from which side we look. Goes into Hand.draw and Hand.image
//       turn      0 = the back of the hand, 180 = the palm, 90 and -90 = its two edges       tilt = how far from above       roll = turned flat in the picture
//       bend      the wrist: + towards the palm, - backwards        sideways   the wrist: + towards the thumb, - towards the little finger
//       side      "R" or "L", as the character would say it. A left hand is the mirror picture of a right one, so all other numbers stay the same
//       thing     a name of HandRig.HOLD: the hand holds it, upright. turn 0 is then the front of the thing
//       knuckles  0 not at all, a child .. 0.1 the calm standard .. 1 every bump and line. An old hand: 0.4
//       slim      -0.8 small child .. 0 thick .. 1 long and slim    age        0 young .. 1 old
//   HandRig.child(age)                    { slim, size, knuckles } for a hand of this age in years. size = how long it is next to a grown hand: multiply your scale by it
//   HandRig.between(a, b, u)              a halfway pose for a film. Closing: first the fingers, the thumb last. Opening: the thumb goes first
//   HandRig.turn(viewA, viewB, u)         a view on the way from one to the other, for a film: palm down to palm up, back to front. The hand keeps its form
//   HandRig.curl(finger, u)               the three joints of one finger, from straight (0) to closed (1). finger: 0 = index .. 3 = little finger
//   HandRig.curlOf(c, finger)             the other way round: how closed is this finger?
//   HandRig.pull(pose, joint, [x, y], o)  the pose with this joint as near to the point as a real hand can bring it. joint = its number in Hand.joint:
//                                         3, 7, 11, 15 finger tips, 19 thumb tip, 1, 5, 9, 13 middle joints. x, y in palms from the wrist, y UP. o = the same as for view
//   HandRig.wrist(pose, [x, y], o)        { bend, sideways }: how the wrist bends when the hand is pulled there by the knuckle of the middle finger
//   HandRig.settle(pose, slim)            moves the thumb out of the fingers when it is inside them. Call it after you change a finger yourself
//   HandRig.LIMITS                        how far every joint goes, for sliders
//
// A pose is always a new object, so you may change it. All angles are in degrees. See examples/hand-rig.html and sheets/hand-rig.html
const HandRig = (() => {
  const { add, mul, dot, unit, cross } = Engine.vec, RAD = Math.PI / 180;
  const within = (v, low, high) => Math.max(low, Math.min(high, v));

  // the same limits as in hand.js, and those of the wrist (docs/joints.md)
  const LIMITS = {
    bend: [-65, 75], sideways: [-32, 20],
    c: [[-20, 95], [-2, 112], [-8, 80]], // knuckle, middle joint, tip joint
    s: [[-8, 20], [-12, 8], [-16, 6], [-36, 4]], // index, middle, ring, little finger
    a: [-5, 70], b: [-10, 70], r: [-20, 70], m: [-15, 60], i: [-20, 80], // the thumb
  };
  const THUMB = ["a", "b", "r", "m", "i"], LOW = THUMB.map((k) => LIMITS[k][0]), HIGH = THUMB.map((k) => LIMITS[k][1]);
  const thumb = (v) => Object.fromEntries(THUMB.map((k, i) => [k, v[i]])), numbers = (t) => THUMB.map((k) => t[k]);
  const blend = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

  // ---- READY POSES. They come from hand.js, only these are not there
  const { fist, open, point, peace } = Hand.POSES;
  const OWN = {
    thumbUp: { c: fist.c, s: [1, 0, -1, -3], t: thumb([66, 4, 24, -8, -14]) }, // the thumb stands square on the fist
    claw: { c: [[8, 62, 40], [6, 64, 42], [6, 64, 42], [6, 62, 40]], s: [12, 3, -7, -20], t: thumb([56, 26, 34, 24, 30]) },
    three: Hand.count(3),
    four: Hand.count(4),
    // eight more. That these were missing, and which fingers bend, came out of a look at the Rowan Motion Kit (THIRD-PARTY.md); the numbers fit our short fingers
    together: { c: [[1, 5, 3], [0, 5, 3], peace.c[2], peace.c[3]], s: [1, 0, -2, -4], t: peace.t }, // index and middle finger side by side: "this way", "you two", a polite point
    beckon: { c: [[24, 86, 46], ...point.c.slice(1)], s: point.s, t: point.t }, // "come here" with one finger. Rude in several countries of Asia: there the whole hand calls, palm down
    call: { c: [fist.c[0], fist.c[1], fist.c[2], [2, 6, 4]], s: [2, 0, -3, -26], t: thumb([62, 8, 26, -6, -12]) }, // "call me"
    love: { c: [[-2, 5, 3], fist.c[1], fist.c[2], [0, 6, 4]], s: [9, 0, -3, -24], t: thumb([60, 14, 30, 0, -6]) }, // "I love you" in American sign language: the thumb is out, or it is another sign
    promise: { c: [fist.c[0], fist.c[1], fist.c[2], [4, 10, 6]], s: [2, 0, -3, -14], t: fist.t }, // the little finger
    offer: { c: [[6, 9, 4], [10, 12, 6], [14, 16, 6], [18, 20, 7]], s: [6, 1, -4, -14], t: thumb([44, 20, 34, 6, 4]) }, // a hand that shows, gives or asks: open, not stretched
    softPoint: { c: [[4, 9, 4], [38, 52, 26], [60, 72, 38], [74, 84, 44]], s: [4, 0, -3, -7], t: thumb([27, 29, 36, 18, 22]) }, // a friendly point, the other fingers hang loose
    looseFist: { c: [[70, 92, 60], [72, 94, 60], [73, 94, 60], [75, 92, 60]], s: [3, 0, -3, -7], t: thumb([57, 41, -12, 51, 56]) }, // nothing in it, no effort: thinking, a knock, a run
  };
  // A thumb that lies on other fingers needs other angles for thick fingers than for slim ones. Measured for these four thicknesses; between two of them we take the middle.
  // null = the thumb of hand.js. The five numbers are a, b, r, m, i
  const THICKNESS = [-0.8, 0, 0.6, 1];
  const THUMBS = {
    fist: [[45, 45, -20, 41, 58], [55, 43, -20, 47, 68], null, [59, 40, -14, 60, 67]],
    point: [[21, 43, -20, 15, 47], [40, 42, -15, 42, 41], null, [35, 26, 31, 52, 55]],
    peace: [[4, 43, -14, 18, 35], [13, 37, 12, 29, 48], null, [17, 22, 42, 48, 55]],
    three: [[-5, 35, 14, 38, 13], [-5, 29, 27, 31, 50], null, [2, 18, 39, 52, 50]],
    looseFist: [[47, 43, -12, 41, 52], [53, 42, -12, 44, 58], [57, 41, -12, 51, 56], [57, 40, -8, 52, 58]],
    ok: [[34, 16, 37, 12, 18], [32, 21, 36, 17, 20], null, [22, 25, 65, 16, 24]],
  };
  Object.assign(THUMBS, { beckon: THUMBS.point, together: THUMBS.peace, promise: THUMBS.fist }); // the same fingers lie under the thumb
  function pose(name, slim = 0.55) {
    const p = OWN[name] || Hand.POSES[name];
    if (!p) throw Error(`HandRig does not know the pose "${name}". It knows: ${names().join(", ")}`);
    const q = Hand.mix(p, p, 0), fitted = THUMBS[name]; // a copy, with every number filled in
    if (!fitted) return q;
    const k = slim < THICKNESS[1] ? 0 : slim < THICKNESS[2] ? 1 : 2, at = (n) => fitted[n] || numbers(q.t);
    return { ...q, t: thumb(blend(at(k), at(k + 1), within((slim - THICKNESS[k]) / (THICKNESS[k + 1] - THICKNESS[k]), 0, 1))) };
  }
  // what a target or a pose may give as fingers: a name, a pose, or [a, b, u] for on the way from a to b
  const shape = (v, slim) => (Array.isArray(v) ? between(shape(v[0], slim), shape(v[1], slim), v[2]) : typeof v === "string" ? pose(v, slim) : v);
  const names = () => [...new Set([...Object.keys(Hand.POSES), ...Object.keys(OWN)])];
  const count = (n, slim) => pose(["fist", "point", "peace", "three", "four", "open"][n], slim);

  const curl = (i, u) => (u < 0 ? [open.c[i][0] + u * 60, 2, 0] : blend(open.c[i], fist.c[i], u)); // under 0 = bent back a little
  const curlOf = (c, i) => { const from = open.c[i][0] + open.c[i][1], to = fist.c[i][0] + fist.c[i][1]; return within((c[0] + c[1] - from) / (to - from), -0.3, 1); };

  // ---- CHILDREN. [years, how long the hand is next to a grown one, slim]. The sizes follow the measured heights of children; slim was chosen by eye
  const YEARS = [[1, 0.49, -0.8], [4, 0.6, -0.6], [8, 0.78, -0.3], [12, 0.9, 0.1], [18, 1, 0.55]];
  function child(age) {
    const i = within(YEARS.findIndex((y) => y[0] >= age), 1, YEARS.length - 1), a = YEARS[age > 18 ? YEARS.length - 2 : i - 1], b = YEARS[age > 18 ? YEARS.length - 1 : i];
    const [, size, slim] = blend(a, b, within((age - a[0]) / (b[0] - a[0]), 0, 1));
    return { size: +size.toFixed(3), slim: +slim.toFixed(3), knuckles: age < 13 ? 0 : 0.1 };
  }

  // ---- FROM WHICH SIDE WE LOOK. The hand's own directions: x = the thumb side, y = along the fingers, z = the back of the hand
  function spin(v, angle, i, j) { const c = Math.cos(angle * RAD), s = Math.sin(angle * RAD), q = [...v]; q[i] = v[i] * c - v[j] * s; q[j] = v[i] * s + v[j] * c; return q; }
  // things to hold: the pose that fits, from which side it reads best, and only where hand.js cannot tell: what is up, and where the elbow is.
  // No bag here: hand.js draws only its handles, the person who carries it draws the bag (flat.js)
  const HOLD = {
    cup: { pose: "wrap", turn: 35 },
    mug: { pose: "wrap", turn: 35 },
    handle: { pose: "mugHandle", turn: 30, thing: "mugByHandle", up: [1, 0, 0], elbow: [0.55, -0.8, -0.1] },
    phone: { pose: "onePhone", turn: 0, thing: { what: "phone", grip: "palm", size: [0.8, 0.055, 0.41] } },
    book: { pose: "book", turn: 0 },
    openBook: { pose: "openBook", turn: 0 },
    pen: { pose: "pen", turn: 40, up: [0.5, 0.62, 0.6], elbow: [-0.1, -0.88, 0.45] },
    apple: { pose: "ball", turn: 20, up: [0.643, 0.766, 0] },
    card: { pose: "pinch", turn: 60 },
  };
  const held = (name) => { if (!HOLD[name]) throw Error(`HandRig cannot hold "${name}". It knows: ${Object.keys(HOLD).join(", ")}`); return { thing: name, elbow: [-0.17, -0.9, 0.36], ...HOLD[name] }; };
  // from the wrist to the elbow
  function forearm(o) {
    const v = spin(spin([0, -1, 0], -(o.sideways || 0), 1, 0), o.bend || 0, 1, 2);
    return o.thing ? unit(add(v, add(held(o.thing).elbow, [0, 1, 0]))) : v;
  }
  function eye(o) {
    const { turn = 0, tilt = 0, roll = 0, side } = o;
    let see;
    if (o.thing) { // the thing stands upright and turns like a cup on a table: 0 = its front, + shows the side of the thumb
      const { thing, pose: grip, up } = held(o.thing), h = Hand.hold(Hand.POSES[grip], thing), tall = unit(up || h.tall || h.up);
      const front = unit(add([0, 0, -1], tall, tall[2])), across = cross(front, tall), right = across[0] < 0 ? mul(across, -1) : across, near = add(mul(front, Math.cos(turn * RAD)), right, Math.sin(turn * RAD));
      const Z = add(mul(near, Math.cos(tilt * RAD)), tall, Math.sin(tilt * RAD)), Y = add(mul(tall, Math.cos(tilt * RAD)), near, -Math.sin(tilt * RAD)), X = cross(Y, Z);
      see = (v) => [dot(X, v), dot(Y, v), dot(Z, v)];
    } else see = (v) => spin(spin(spin(spin(v, -(o.bend || 0), 1, 2), o.sideways || 0, 1, 0), turn, 0, 2), tilt, 1, 2); // the arm stays where it is, the hand moves on the wrist
    return (v) => { const q = spin(see(v), roll, 0, 1); return [q[0] * (side === "L" ? 1 : -1), q[1], q[2]]; };
  }
  function view(o = {}) {
    const see = eye(o);
    return { f: see([0, 1, 0]), d: see([0, 0, 1]), arm: see(forearm(o)), side: o.side || "R", slim: o.slim ?? 0.55, age: o.age ?? 0, ...(o.knuckles === undefined ? {} : { knuckles: o.knuckles }), ...(o.thing ? { thing: held(o.thing).thing } : {}) };
  }

  // ---- THE THUMB STAYS OUT OF THE FINGERS
  // 20 joints [x, y, z, how thick]: four for each finger, the thumb last
  const joints = (p, slim) => { const v = Hand.shader.values(p, { slim, age: 0 }).P[1]; return Array.from({ length: 20 }, (_, i) => v.slice(i * 4, i * 4 + 4)); };
  // how much air there is between a ball and a bone from a to b. Under 0 = the one is inside the other
  function air(ball, a, b) {
    const along = [0, 1, 2].map((k) => b[k] - a[k]), to = [0, 1, 2].map((k) => ball[k] - a[k]), u = within(dot(to, along) / (dot(along, along) || 1), 0, 1);
    return Math.hypot(...to.map((v, k) => v - along[k] * u)) - (a[3] + (b[3] - a[3]) * u) - ball[3];
  }
  // 0 = the thumb touches the fingers at most. .05 = how far soft skin may press in
  function inside(p, slim) {
    const j = joints(p, slim);
    let bad = 0;
    for (const bone of [17, 18]) for (let k = 0; k <= 3; k++) {
      const ball = blend(j[bone], j[bone + 1], k / 3);
      for (let finger = 0; finger < 4; finger++) for (let n = 0; n < 3; n++) bad += Math.min(0, air(ball, j[finger * 4 + n], j[finger * 4 + n + 1]) + 0.05) ** 2;
    }
    return bad;
  }
  // the numbers near `from` with the lowest cost: tries each one a little up and down, in smaller and smaller steps
  function search(from, low, high, cost) {
    let best = [...from], lowest = cost(best);
    for (const step of [16, 8, 4, 2, 1]) for (let again = 0; again < 6; again++) {
      let better = false;
      for (let i = 0; i < from.length; i++) for (const way of [step, -step]) {
        const q = [...best];
        q[i] = within(q[i] + way, low[i], high[i]);
        const c = cost(q);
        if (c < lowest - 1e-9) { lowest = c; best = q; better = true; }
      }
      if (!better) break;
    }
    return best;
  }
  const far = (a, b) => a.reduce((sum, v, i) => sum + ((v - b[i]) / 60) ** 2, 0);
  const full = (p) => Hand.mix(p, p, 0);
  function settle(p, slim = 0.55) {
    p = full(p);
    if (inside(p, slim) < 0.0004) return p;
    const was = numbers(p.t);
    return { ...p, t: thumb(search(was, LOW, HIGH, (v) => inside({ ...p, t: thumb(v) }, slim) * 60 + far(v, was) * 0.02)) };
  }

  // ---- PULLING. The answer with the joint near the point AND near to how the hand was, so nothing jumps
  function pull(p, joint, at, o = {}) {
    p = full(p);
    const seen = { ...view(o), unit: 1 }, miss = (q) => { const [x, y] = Hand.joint(q, joint, seen); return (x - at[0]) ** 2 + (-y - at[1]) ** 2; };
    if (joint > 15) {
      const was = numbers(p.t);
      return { ...p, t: thumb(search(was, LOW, HIGH, (v) => { const q = { ...p, t: thumb(v) }; return miss(q) + inside(q, seen.slim) * 40 + far(v, was) * 0.004; })) };
    }
    const i = Math.floor(joint / 4), middle = joint % 4 < 3, was = [p.c[i][0], p.c[i][1], p.s[i]];
    // a finger is moved by three numbers: knuckle, middle joint and sideways. The tip joint follows the middle one
    const put = ([knuckle, mid, spread]) => ({ ...p, c: p.c.map((c, k) => (k === i ? [knuckle, mid, middle ? c[2] : within(mid * 0.74 + 1, 0, 80)] : c)), s: p.s.map((v, k) => (k === i ? spread : v)) });
    const loose = 1 - within((was[0] - 20) / 50, 0, 1), [left, right] = LIMITS.s[i]; // a bent finger cannot go sideways
    const low = [LIMITS.c[0][0], middle ? was[1] : LIMITS.c[1][0], was[2] + (left - was[2]) * loose], high = [LIMITS.c[0][1], middle ? was[1] : LIMITS.c[1][1], was[2] + (right - was[2]) * loose];
    const stay = (v) => (v[0] - was[0]) ** 2 + (v[1] - was[1]) ** 2 + ((v[2] - was[2]) * 2) ** 2, hook = (v) => (Math.max(0, v[1] - v[0] - 45) / 60) ** 2; // fingers rather roll in than make a hook
    return settle(put(search(was, low, high, (v) => miss(put(v)) + stay(v) * 1e-6 + hook(v) * 0.01)), seen.slim);
  }
  function wrist(p, at, o = {}) {
    const was = [o.bend || 0, o.sideways || 0], [bend, sideways] = search(was, [LIMITS.bend[0], LIMITS.sideways[0]], [LIMITS.bend[1], LIMITS.sideways[1]], (v) => {
      const [x, y] = Hand.joint(p, 4, { ...view({ ...o, bend: v[0], sideways: v[1] }), unit: 1 });
      return (x - at[0]) ** 2 + (-y - at[1]) ** 2 + ((v[0] - was[0]) ** 2 + (v[1] - was[1]) ** 2) * 2e-6;
    });
    return { bend, sideways };
  }

  // ---- FROM ONE POSE TO THE NEXT
  function between(a, b, u) {
    const shut = (p) => p.c.slice(0, 3).reduce((sum, c) => sum + c[0] + c[1], 0), closing = within((shut(b) - shut(a)) / 200, -1, 1); // 1 = the hand closes, -1 = it opens
    const late = (k) => { const v = k > 0 ? (u - 0.4 * k) / (1 - 0.4 * k) : u / (1 + 0.4 * k), w = within(v, 0, 1); return w * w * (3 - 2 * w); };
    const { c, s } = Hand.mix(a, b, late(-closing));
    return { c, s, t: Hand.mix(a, b, late(closing)).t };
  }

  // From one view to the next. The hand turns about one line, so it keeps its form: mixing f and d by their numbers makes a hand that is flat or gone halfway, when the palm turns over
  function turn(a, b, u) {
    const three = (v) => { const f = unit(v.f), d = unit(add(v.d, f, -dot(v.d, f))); return [f, d, cross(f, d)]; };
    const A = three(a), Z = three(b), M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => A.reduce((sum, e, n) => sum + Z[n][i] * e[j], 0)));
    const g = Math.acos(within((M[0][0] + M[1][1] + M[2][2] - 1) / 2, -1, 1));
    let line = [M[2][1] - M[1][2], M[0][2] - M[2][0], M[1][0] - M[0][1]];
    if (g > 179.5 * RAD) { // exactly over: both ways are as long. A lower arm goes the way on which the thumb comes up and to the person, not down and out
      const k = [0, 1, 2].reduce((best, i) => (M[i][i] > M[best][best] ? i : best), 0), t = mul(A[2], b.side === "L" ? 1 : -1);
      line = [0, 1, 2].map((i) => (M[i][k] + M[k][i]) / 2 + (i === k ? 1 : 0));
      if (dot(cross(unit(line), t), [0, 1, -0.5]) < 0) line = mul(line, -1);
    }
    const about = (v, x, w) => add(add(mul(v, Math.cos(w)), cross(x, v), Math.sin(w)), x, dot(x, v) * (1 - Math.cos(w)));
    const x = g < 1e-4 ? [0, 0, 1] : unit(line), P = unit(a.arm), Q = unit(b.arm), h = Math.acos(within(dot(P, Q), -1, 1)), over = cross(P, Q);
    const number = (k) => (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * u;
    return { ...b, f: about(A[0], x, g * u), d: about(A[1], x, g * u), arm: Math.hypot(...over) < 1e-6 ? (u < 0.5 ? P : Q) : about(P, unit(over), h * u), slim: number("slim"), age: number("age") };
  }

  return { LIMITS, HOLD, names, pose, shape, count, child, view, turn, curl, curlOf, settle, inside, pull, wrist, between };
})();
