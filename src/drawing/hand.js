// A hand with bones, joints and muscle. Set finger angles and a view; the drawing follows, right from any side.
//
// POSE = { c: [[knuckle, middle, tip] x 4], s: [spread x 4], t: { a, b, r, m, i } }   all in degrees
//   c  how much each joint bends, index finger first. 0 = straight, 90 = right angle, negative = bent back
//   s  sideways spread of each finger, + is towards the thumb
//   t  thumb: a = away from the palm sideways, b = in front of the palm, r = roll, m = middle joint, i = tip joint
//
// VIEW = { f, d, side, age, slim, ... }   picture directions: x right, y UP, z towards us
//   f     where the fingers point          d  where the BACK of the hand faces
//   side  "L" or "R": whose left or right, as the character would say it
//   knuckles  how much they show: 0 = a smooth child's hand, .1 = the calm standard, 1 = every bump, spot and line. Left out: a little more with age
//   age   0 young .. 1 old                 slim  0 thick cartoon fingers .. 1 long slim fingers
//
// Inside, a hand is built as a left hand: x = thumb side, y = along the fingers, z = back of the hand.
// One unit = about the length of the palm.
const Hand = (() => {
  const { add, mul, dot, unit, cross } = Engine.vec, { hex } = Engine;
  const RAD = Math.PI / 180;
  const DEFAULT = { side: "R", age: 0.08, slim: 0.55 };
  const COLOURS = { skin: "#cf9468", dark: "#a5663f", light: "#ecbd92", red: "#cf6a48", ink: "#8a4e2c", line: "#1f1830" };

  // measurements: index, middle, ring, little finger
  const KNUCKLE = [[0.345, 0.93, 0.02], [0.115, 0.985, 0.055], [-0.115, 0.945, 0.035], [-0.325, 0.845, -0.02]];
  const LENGTH = [[0.47, 0.28, 0.215], [0.52, 0.32, 0.22], [0.48, 0.3, 0.22], [0.37, 0.215, 0.2]];
  const WIDTH = [[0.132, 0.123, 0.106, 0.088], [0.135, 0.126, 0.108, 0.09], [0.13, 0.121, 0.104, 0.087], [0.115, 0.104, 0.091, 0.077]];
  const THUMB = { base: [0.2, 0.16, -0.07], length: [0.43, 0.39, 0.32], width: [0.175, 0.15, 0.134, 0.112] };
  const SPREAD = [7, 1, -5, -12], THUMB_REST = { a: 48, b: 22, r: 35, m: 12, i: 14 };

  // how far a real hand goes. A pose can ask for more; it never gets it
  //   fingers: knuckle, middle, tip. The tip joint cannot bend alone, it follows the middle one
  //   spread: index, middle, ring, little finger        thumb: a, b, r, m, i
  const LIMITS = [[-20, 95], [-2, 112], [-8, 80]], SIDEWAYS = [[-8, 20], [-12, 8], [-16, 6], [-36, 4]];
  const THUMB_LIMITS = { a: [-5, 70], b: [-10, 70], r: [-20, 70], m: [-15, 60], i: [-20, 80] };
  const within = (v, low, high) => Math.max(low, Math.min(high, v));
  const finger = (c) => { const [k, m, tip] = c.map((v, j) => within(v, ...LIMITS[j])); return [k, m, Math.min(tip, Math.max(0, m) * 0.75 + 8)]; };
  const thumb = (t) => { const q = { ...THUMB_REST, ...t }; for (const k in THUMB_LIMITS) q[k] = within(q[k], ...THUMB_LIMITS[k]); return q; };

  // -> P: 20 joints [x, y, z, radius] (4 per finger, thumb last), N: 15 directions of the back of each bone
  function bones(pose, age, slim) {
    const by = (thick, thin) => thick + (thin - thick) * slim;
    const taper = by(1, 0.9), narrow = by(1, 0.9), fat = by(1.13 + 0.12 * (1 - age), 0.86), long = by(0.93 - 0.03 * (1 - age), 1.1);
    const P = [], N = [];
    for (let i = 0; i < 4; i++) {
      const spread = within(pose.s?.[i] ?? SPREAD[i], ...SIDEWAYS[i]) * RAD, bend = finger(pose.c[i]), straight = [Math.sin(spread), Math.cos(spread), 0];
      const inwards = unit([0.16 * [-0.4, 0, 0.6, 1][i], 0, -1]);
      let q = [KNUCKLE[i][0] * narrow, KNUCKLE[i][1] * by(0.96, 0.87), KNUCKLE[i][2]], angle = 0;
      P.push([...q, WIDTH[i][0] * (fat * 0.5 + 0.5)]);
      const plump = 1 + 0.17 * Math.max(0, Math.min(1, (bend[1] - 40) / 50)); // a folded finger gets rounder
      for (let j = 0; j < 3; j++) {
        angle += bend[j] * RAD;
        const along = unit(add(mul(straight, Math.cos(angle)), inwards, Math.sin(angle)));
        const back = unit(add(mul(inwards, -Math.cos(angle)), straight, Math.sin(angle)));
        q = add(q, along, LENGTH[i][j] * long - (j === 2 ? WIDTH[i][3] * 0.6 : 0));
        P.push([...q, WIDTH[i][j + 1] * fat * (j === 2 ? taper : j === 1 ? (1 + taper) / 2 : 1) * (j === 2 ? 1 + (plump - 1) * 0.6 : plump)]);
        N.push(back);
      }
    }
    const t = thumb(pose.t), sin = (v) => Math.sin(v * RAD), cos = (v) => Math.cos(v * RAD);
    const root = unit([sin(t.a) * cos(t.b), cos(t.a) * cos(t.b), -sin(t.b)]);
    let fold = [-cos(t.r), 0, -sin(t.r)], q = THUMB.base, angle = 0;
    fold = unit(add(fold, root, -dot(fold, root)));
    P.push([...q, THUMB.width[0]]);
    [0, t.m, t.i].forEach((v, j) => {
      angle += v * RAD;
      const along = add(mul(root, Math.cos(angle)), fold, Math.sin(angle)), back = unit(add(mul(fold, -Math.cos(angle)), root, Math.sin(angle)));
      q = add(q, along, THUMB.length[j] * by(1, 1.06) - (j === 2 ? THUMB.width[3] * 0.6 : 0));
      P.push([...q, THUMB.width[j + 1] * by(1.17, 0.93) * (j === 2 ? taper : 1)]);
      N.push(back);
    });
    return { P, N };
  }
  // the hand's own three axes, seen in the picture
  function axes({ f, d, side }) {
    const y = unit(f), z = unit(add(d, y, -dot(d, y))), x = cross(y, z);
    return [side === "R" ? mul(x, -1) : x, y, z];
  }

  // A thing in the hand. size = half of its width, height and depth in palms, along its own x, y and z (see GRIP).
  // side = its main colour, top = the second one: screen, drink, pages, metal, stalk. `colour` in the view changes the main colour
  const KINDS = ["box", "cup", "mug", "book", "openBook", "pen", "bag", "apple"];
  const THINGS = {
    card: { kind: "box", grip: "pinch", size: [0.35, 0.035, 0.5], round: 0.03, top: "#f2c230", side: "#f6f1e4" },
    phone: { kind: "box", grip: "type", size: [1.0, 0.055, 0.52], round: 0.05, corner: 0.11, camera: 1, top: "#c4e3ee", side: "#2f323a" }, // for two hands
    cup: { kind: "cup", grip: "wrap", size: [0.435, 0.54, 0.435], round: 0.03, top: "#7a4a2e", side: "#f3ecdd" },
    mug: { kind: "mug", grip: "wrap", size: [0.44, 0.54, 0.44], round: 0.04, top: "#7a4a2e", side: "#86b3ad" },
    mugByHandle: { kind: "mug", grip: "mugHandle", size: [0.5, 0.54, 0.5], round: 0.04, top: "#7a4a2e", side: "#86b3ad" },
    book: { kind: "book", grip: "book", size: [0.77, 0.085, 0.55], round: 0.02, top: "#f6efdd", side: "#c0654a" },
    openBook: { kind: "openBook", grip: "openBook", size: [0.86, 0.05, 0.57], round: 0.02, top: "#f8f2e3", side: "#c0654a" },
    pen: { kind: "pen", grip: "pen", size: [0.062, 0.79, 0.062], round: 0.01, top: "#c9ced6", side: "#3b4f73" },
    bag: { kind: "bag", grip: "hook", size: [0.66, 1.5, 0.11], round: 0.01, slope: 0.15, top: "#e6d3ac", side: "#e6d3ac" }, // only the handles, a person draws the bag itself (flat.js)
    apple: { kind: "apple", grip: "ball", size: [0.49, 0.45, 0.49], round: 0, top: "#7a4a2e", side: "#d5473a" },
    pad: { kind: "box", grip: "book", size: [0.95, 0.045, 0.66], round: 0.02, top: "#fbf8ee", side: "#7d8f86" }, // to write on
  };
  // "open book" is the same as "openBook"
  const nameOf = (t) => (t.what || t).replace(/ (\w)/g, (_, c) => c.toUpperCase());
  const thingOf = (t) => { const q = { ...THINGS[nameOf(t)], ...(t.what ? t : {}) }; return q.colour ? { ...q, side: q.colour, ...(q.kind === "bag" ? { top: q.colour } : {}) } : q; };
  const reach = ({ kind, size: [a, b, c] }) => (kind === "openBook" ? [a, b + c * 0.48, c * 2] : [a, b, c]); // how far it goes from its middle: an open book has two halves
  function held(pose, o) {
    const none = { hb: ["1f", 0], hg: ["1f", o.thing?.ghost ? 1 : 0], hk: ["1f", 0], hr: ["1f", 0], ho: ["2f", [0, 0]], hc: ["3f", [0, 0, 0]], hs: ["3f", [1, 1, 1]], hA: ["3f", [0, 0, 0]], hB: ["3f", [0, 0, 0]], hm: ["mat3", [1, 0, 0, 0, 1, 0, 0, 0, 1]] };
    if (!o.thing) return none;
    const t = thingOf(o.thing), g = grasp(pose, t, o);
    return { hb: ["1f", Math.hypot(...reach(t)) + 0.1], hg: none.hg, hk: ["1f", KINDS.indexOf(t.kind) + 1], hr: ["1f", t.round], ho: ["2f", [t.corner || 0, g.slope ?? (t.camera || 0)]], hc: ["3f", g.at], hs: ["3f", t.size], hA: ["3f", hex(t.top)], hB: ["3f", hex(t.side)], hm: ["mat3", [...g.wide, ...g.up, ...unit(cross(g.wide, g.up))]] };
  }
  // where a thing sits, seen from the hand: at = its middle, up, out (see GRIP) and wide = the third side. tall = the side that looks at the sky when it stands upright
  const grasp = (pose, t, o) => { const g = GRIP[t.grip](bones(pose, o.age, o.slim).P, t, o.f && axes(o).map((v) => (o.down ? dot(v, unit(o.down)) : -v[1]))); return { ...g, at: add(g.at, t.move || [0, 0, 0]), wide: unit(cross(g.up, g.out)) }; };
  const hold = (pose, what, o = {}) => grasp(pose, thingOf(what), { age: 0, slim: 0.65, ...o });
  // where a spot of the thing lands in the picture, in drawing units from the wrist (y down), and how near it is. spot = in the thing's own x, y, z
  function spot(pose, what, [a, b, c], view) {
    const o = { ...DEFAULT, unit: 84, ...view }, g = grasp(pose, thingOf(what), o), z = unit(cross(g.wide, g.up)), p = add(add(add(g.at, g.wide, a), g.up, b), z, c), [X, Y, Z] = axes(o), at = (i) => o.unit * (X[i] * p[0] + Y[i] * p[1] + Z[i] * p[2]);
    return [at(0), -at(1), at(2)];
  }
  // GRIP says where a thing sits: at = its middle, up = its own y, out = the side away from the wrist or the thumb. P = the joints of the hand, t = the thing, down = where the floor is
  const GRIP = {
    // typing: the phone lies on the fingers, its screen towards the thumb; the fingers of the two hands run a little upwards behind it
    type(P, t) {
      const along = unit(add(P[6], P[4], -1).slice(0, 3)), up = unit(cross(along, [1, 0, 0])), side = unit(cross(up, along)), out = unit(add(mul(along, Math.cos(34 * RAD)), side, -Math.sin(34 * RAD)));
      const at = add(add(mul(add(P[4], P[6]), 0.5).slice(0, 3), up, P[5][3] + 0.05 + t.size[1]), unit(cross(up, out)), 0.56);
      return { up, out, at };
    },
    // between the thumb below and the first two fingers on top; it sticks out past the finger tips
    pinch(P, t) {
      const tips = mul(add(P[3], P[7]), 0.5).slice(0, 3), thumb = P[19].slice(0, 3), up = unit(add(tips, thumb, -1)), along = add(add(P[3], P[2], -1), add(P[7], P[6], -1)).slice(0, 3);
      const out = unit(add(along, up, -dot(along, up))), mid = mul(add(tips, thumb), 0.5);
      return { up, out, at: add(mid, out, t.size[2] - 0.13) };
    },
    // a cup: it lies slanted in the hand, from the heel at the little finger to the side of the thumb. So it stands upright when the fingers point about 40 degrees up
    wrap(P, t) {
      const g = slant(t.turn ?? 40, true), away = t.kind === "mug" ? 20 * RAD : 0; // the handle of a mug stays clear of the little finger. hand = the hand itself does not turn along (flat.js)
      return { ...g, hand: g.out, out: add(mul(g.out, Math.cos(away)), cross(g.up, g.out), -Math.sin(away)), at: [0.354, 1.032, -0.171 - t.size[0]] };
    },
    // a mug by its handle: the upper arm of the handle lies on the index finger, three fingers go through it, and the mug stands .05 in front of them. turn = how far the wrist bends back,
    // so the mug stands in line with the forearm. .32 = from the middle of the mug to the inside of the handle, above the index finger (see e in the shader)
    mugHandle(P, t) {
      const c = Math.cos((t.turn ?? 28) * RAD), s = Math.sin((t.turn ?? 28) * RAD), to = [0, c, -s], deep = [0, -s, -c];
      const front = Math.max(...[1, 2, 3, 5, 6, 7].map((j) => dot(P[j].slice(0, 3), to) + P[j][3])), mid = [1, 2, 5, 6].reduce((v, j) => v + dot(P[j].slice(0, 3), deep) / 4, 0) + 0.02;
      return { tall: [1, 0, 0], up: [1, 0, 0], out: mul(to, -1), at: add(add([P[1][0] + P[1][3] - 0.32, 0, 0], to, front + 0.05 + t.size[2]), deep, mid) };
    },
    // an apple is round, so it can stand upright in a hand that looks any way
    ball: (P, t, down) => { const up = down && !t.turn ? mul(down, -1) : slant(t.turn ?? 40).tall; return { up, out: unit(cross(Math.abs(up[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0], up)), at: [0.242, 1.032, -0.663] }; },
    // a phone in one hand: its back lies on the fingers, the thumb on one edge, the finger tips round the other. turn = how far it leans over from the thumb to the fingers
    palm(P, t) {
      const g = slant(t.turn ?? 40);
      return { ...g, at: add(add([0.108, 0.534, -0.24 - t.size[1]], g.out, t.size[2]), g.tall, 0.36) };
    },
    book(P, t) {
      const g = slant(t.turn ?? 50);
      return { ...g, at: add(add([0.215, 0.584, -0.235 - t.size[1]], g.out, t.size[2] - 0.08), g.tall, 0.4) };
    },
    openBook(P, t) {
      const g = slant(t.turn ?? 73), l = (t.lean ?? 25) * RAD, c = Math.cos(l), s = Math.sin(l), tall = [g.tall[0] * c, g.tall[1] * c, -s];
      return { tall, up: [-g.tall[0] * s, -g.tall[1] * s, -c], out: g.out, at: add([0.09, 1.074, -0.225], tall, t.size[0] - 0.02) };
    },
    // an open book in two hands: one page on this hand, its edge in the bend of the thumb. The pages lean up from the fold, so the book leans the other way
    pages(P, t) {
      const g = slant(t.turn ?? 45), n = [0, 0, -1], [a, b, c] = t.size;
      return { tall: g.tall, up: add(mul(n, 0.97), g.out, -0.243), out: add(mul(g.out, 0.97), n, 0.243), at: add(add([0.215, 0.584, -0.235 - b], g.out, 2 * c), g.tall, 0.42 * a) };
    },
    // writing: on the first bone of the index finger and between the three tips. up = towards the tail
    pen: (P, t) => ({ up: unit([0.335, -0.355, 0.873]), out: unit(cross([1, 0, 0], unit([0.335, -0.355, 0.873]))), at: [0.395, 0.975, -0.41] }),
    // the handles of a bag lie in the bend of four fingers and hang straight down, whatever the hand does. Only the part inside the hand follows the fingers: slope
    hook(P, t, down = [0, 1, 0]) {
      const lean = within(-down[0], -0.5, 0.5), [y, z] = unit([0, -down[1], -down[2]]).slice(1), flat = Math.sqrt(1 - lean * lean), up = [lean, y * flat, z * flat];
      return { up, out: unit(cross([1, 0, 0], up)), at: [0.041, 0.915, -0.268], slope: t.slope - lean / flat };
    },
  };
  // everything that stands upright lies turned in the hand: this many degrees from the thumb to the fingers. round = a cup or an apple; else something flat, with its face towards the thumb
  function slant(turn, round) { const c = Math.cos(turn * RAD), s = Math.sin(turn * RAD), tall = [c, s, 0]; return { tall, up: round ? tall : [0, 0, -1], out: [-s, c, 0] }; }

  let engine, small;
  const made = new Map(); // the last hands that were drawn. Drawing one is the slowest thing in a person, so the same hand is never drawn twice in a row
  // Draws on a square canvas (transparent). The canvas is reused: copy it before the next call.
  //   px    size of the canvas in pixels        half  how much is visible: half the side, in palms
  //   centre [x, y] what is in the middle, in palms from the wrist
  //   arm   direction from the wrist back to the elbow; armLength = how much bare forearm to draw
  //   bone  the wrist bone: a small soft bump on the side of the little finger. 0 = none (a child), .6 = the standard, 1 = as in a photo
  //   cuff  the rim of a sleeve, for its soft shadow on the wrist: { way: the direction the opening looks in, at: how far from the wrist, wide, dark: 0..1 }, in palms
  //   unit + line: how many drawing units one palm is, and how thick the outline is in those units
  const USUAL = { f: [0, 1, 0], d: [0, 0, 1], ...DEFAULT, arm: null, armLength: 0.75, half: 1.9, centre: [0, 0.55], px: 640, unit: 60, line: 3, colours: {} };
  // a ball round the joints of one finger: [x, y, z, radius]
  function around(joints) {
    const c = [0, 1, 2].map((k) => (Math.min(...joints.map((q) => q[k])) + Math.max(...joints.map((q) => q[k]))) / 2);
    return [...c, Math.max(...joints.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) + q[3])) + 0.05];
  }
  // all numbers the shader gets for this hand. sheets/hand-poses.html measures with them how well the fingers touch a thing
  function values(pose, view) {
    const o = { ...USUAL, ...view }, [x, y, z] = axes(o), { P, N } = bones(pose, o.age, o.slim), k = { ...COLOURS, ...o.colours }, arm = o.arm && unit(o.arm);
    return {
      P: ["4f", P.flat()], N: ["3f", N.flat()], F: ["4f", [0, 4, 8, 12, 16].flatMap((i) => around(P.slice(i, i + 4)))], M: ["mat3", [...x, ...y, ...z]], C: ["2f", o.centre], H: ["1f", o.half], age: ["1f", o.age], kn: ["1f", o.knuckles ?? Math.min(1, 0.1 + 0.6 * o.age)], wb: ["1f", o.bone ?? (o.knuckles === 0 ? 0 : 0.6)],
      A: ["3f", arm ? [x, y, z].map((v) => dot(arm, v) * o.armLength) : [0, -1.4, 0]],
      W: ["4f", o.cuff && arm ? [...[x, y, z].map((v) => dot(o.cuff.way, v)), dot(arm, o.cuff.way) * o.cuff.at] : [0, 1, 0, -9]], WS: ["2f", o.cuff && arm ? [o.cuff.wide, o.cuff.dark] : [1, 0]],
      LD: ["3f", unit([-0.45, 0.62, 0.64])], ...held(pose, o),
      cS: ["3f", hex(k.skin)], cD: ["3f", hex(k.dark)], cL: ["3f", hex(k.light)], cR: ["3f", hex(k.red)], cI: ["3f", hex(k.ink)],
    };
  }
  function draw(pose, view = {}) {
    const o = { ...USUAL, ...view }, k = { ...COLOURS, ...o.colours };
    engine = Engine.ready(engine, SURFACE, INK);
    engine.surface(o.px, values(pose, o));
    const perUnit = o.px / (2 * o.half * o.unit), line = hex(k.line), ink = hex(k.ink), soft = (1 - o.age) * 0.55, calm = 1 - (o.knuckles ?? Math.min(1, 0.1 + 0.6 * o.age)), dark = hex(k.dark);
    // the lines inside the hand: calm = thinner and lighter than the outline, a darker skin tone
    engine.ink({
      R: ["1f", (o.line / 2) * perUnit], Ri: ["1f", o.line * (0.33 + 0.09 * o.age - 0.05 * calm) * perUnit], Q: ["1f", calm], U: ["1f", (2 * o.half) / o.px],
      K: ["3f", line], KT: ["3f", o.thing ? hex(thingOf(o.thing).side).map((v) => v * 0.42) : line], K2: ["3f", line.map((v, i) => { const w = v + (ink[i] - v) * soft; return w + (dark[i] * 0.8 - w) * 0.4 * calm; })],
    });
    return engine.canvas;
  }
  // The same as an SVG <image>, with the wrist exactly on [x, y] of your drawing (y down, as in SVG).
  function image(pose, wrist, view = {}) {
    const unitSize = view.unit || 84, half = view.half || 1.75, n = Math.hypot(...view.f), c = view.centre || room(pose, view, [(view.f[0] / n) * 0.55, (view.f[1] / n) * 0.55], half);
    const r = (v) => v.toFixed(2), key = JSON.stringify([pose, view], (_, v) => (typeof v === "number" ? Math.round(v * 1e3) / 1e3 : v));
    let url = made.get(key);
    if (!url) { url = pictureOf(pose, { px: 760, line: 3, armLength: 0.34, ...view, unit: unitSize, half, centre: c }); if (made.size > 40) made.delete(made.keys().next().value); made.set(key, url); }
    return `<image href="${url}" x="${r(wrist[0] + (c[0] - half) * unitSize)}" y="${r(wrist[1] - (c[1] + half) * unitSize)}" width="${r(2 * half * unitSize)}" height="${r(2 * half * unitSize)}"/>`;
  }
  // a thing that would stick out of the picture (a book, a phone in two hands): then the picture moves along with it; c = its middle
  function room(pose, view, c, half) {
    const t = view.thing && thingOf(view.thing), far = [0, 0];
    if (!t) return c;
    for (let i = 0; i < 8; i++) {
      const [x, y] = spot(pose, view.thing, reach(t).map((v, j) => (i & (1 << j) ? v : -v)), { ...view, unit: 1 });
      [x - c[0], -y - c[1]].forEach((v, j) => { const over = Math.abs(v) + 0.05 - half; if (over > Math.abs(far[j])) far[j] = Math.sign(v) * over; });
    }
    return [c[0] + far[0], c[1] + far[1]];
  }
  const pictureOf = (pose, view) => Engine.sure(() => onePicture(pose, view), "a hand");
  function onePicture(pose, view) {
    const canvas = draw(pose, view);
    let picture = canvas;
    if (view.fine) { // drawn `fine` times too big and then made smaller: softer edges, for hands that are small in the picture
      small ??= document.createElement("canvas");
      small.width = small.height = Math.round(canvas.width / view.fine);
      const g = small.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(canvas, 0, 0, small.width, small.height);
      picture = small;
    }
    return picture;
  }
  // Where a joint lands, in drawing units from the wrist (y down). Use it to put a finger tip exactly on a thing:
  // wrist = target - joint(...). Joints: index 0-3, middle 4-7, ring 8-11, little 12-15, thumb 16-19 (last = tip).
  function joint(pose, i, view) {
    const o = { ...DEFAULT, unit: 84, ...view }, [x, y, z] = axes(o), p = bones(pose, o.age, o.slim).P[i];
    return [o.unit * (x[0] * p[0] + y[0] * p[1] + z[0] * p[2]), -o.unit * (x[1] * p[0] + y[1] * p[1] + z[1] * p[2])];
  }
  // halfway poses: u = 0 gives a, u = 1 gives b
  function mix(a, b, u) {
    const m = (p, q) => (Array.isArray(p) ? p.map((v, i) => m(v, q[i])) : p + (q - p) * u), ta = { ...THUMB_REST, ...a.t }, tb = { ...THUMB_REST, ...b.t };
    return { c: m(a.c, b.c), s: m(a.s || SPREAD, b.s || SPREAD), t: Object.fromEntries(Object.keys(THUMB_REST).map((k) => [k, m(ta[k], tb[k])])) };
  }

  const TIGHT = { c: [[84, 100, 62], [86, 102, 64], [88, 102, 64], [90, 100, 62]], s: [1, 0, -1, -3], t: { a: 61, b: 42, r: -20, m: 59, i: 64 } };
  // In fist, point, peace, ok and when counting the thumb LIES ON the folded fingers: it touches them and does not go in. Measured for slim .6; from 0.3 to 1 it fits well.
  // A thicker hand (a child) needs a thumb of its own: HandRig.pose("fist", slim) in hand-rig.js has them. Change a finger here and the thumb must be fitted again
  const POSES = {
    // the first eight were fitted to photos of a real hand
    open: { c: [[-2, 4, 3], [-2, 4, 3], [-2, 5, 3], [-3, 6, 4]], s: [8, 0, -4, -19], t: { a: 46, b: 12, r: 30, m: 6, i: -6 } },
    palm: { c: [[4, 4, 3], [2, 5, 3], [6, 16, 8], [10, 18, 8]], s: [7, 1, -9, -32], t: { a: 54, b: 22, r: 36, m: 0, i: 38 } },
    looseC: { c: [[4, 22, 7], [38, 36, 24], [48, 32, 20], [56, 20, 10]], s: [4, 0, -3, -6], t: { a: 18, b: 56, r: 60, m: 4, i: -6 } },
    point: { c: [[-8, 5, 2], [81, 101, 76], [83, 102, 78], [83, 101, 76]], s: [4, 0, -3, -6], t: { a: 36, b: 31, r: 18, m: 45, i: 55 } },
    fist: { c: [[83, 102, 80], [84, 104, 80], [84, 104, 80], [84, 102, 80]], s: [3, 0, -3, -7], t: { a: 61, b: 42, r: -20, m: 59, i: 64 } },
    fistSlim: { c: [[88, 104, 80], [90, 106, 80], [91, 106, 80], [92, 104, 80]], s: [3, 0, -3, -7], t: { a: 58, b: 38, r: -8, m: 60, i: 71 } },
    table: { c: [[10, 12, 5], [12, 14, 6], [12, 16, 8], [8, 18, 10]], s: [3, -6, -13, -29], t: { a: 50, b: 26, r: 36, m: 6, i: 6 } },
    pointSide: { c: [[-6, 5, 2], [56, 78, 34], [62, 76, 36], [66, 70, 34]], s: [2, 0, -3, -6], t: { a: 14, b: 14, r: 50, m: 20, i: 14 } }, // pointing sideways
    press: { c: [[30, 22, -3], [54, 84, 44], [62, 88, 50], [66, 88, 48]], s: [4, 0, -3, -6], t: { a: 40, b: 44, r: 42, m: 4, i: 30 } },
    // from knowledge, checked by eye
    relax: { c: [[14, 24, 12], [20, 30, 16], [26, 34, 18], [30, 36, 18]], s: [5, 1, -4, -9], t: { a: 36, b: 30, r: 42, m: 14, i: 16 } },
    // hanging beside the body, two that differ a little: fingers fall one after the other, the thumb rests near the palm
    rest: { c: [[12, 18, 8], [19, 24, 12], [26, 30, 15], [34, 34, 17]], s: [3, 0, -3, -7], t: { a: 3, b: 15, r: 48, m: 9, i: 14 } },
    restB: { c: [[17, 22, 10], [22, 27, 13], [28, 31, 16], [32, 36, 18]], s: [3, 0, -2, -5], t: { a: 8, b: 11, r: 48, m: 17, i: 22 } },
    // a hand at rest in five places. No joint is quite straight: each one bends 15 to 30 degrees, more towards the little finger
    idle: { c: [[8, 24, 14], [24, 34, 18], [36, 42, 22], [44, 44, 22]], s: [4, 0, -4, -9], t: { a: 25, b: 38, r: 46, m: 0, i: 0 } },
    hanging: { c: [[12, 20, 10], [24, 30, 14], [38, 40, 18], [50, 44, 20]], s: [3, 0, -3, -7], t: { a: 24, b: 20, r: 46, m: 8, i: 12 } },
    palmUp: { c: [[14, 18, 10], [20, 22, 12], [28, 28, 14], [36, 30, 16]], s: [5, 0, -5, -13], t: { a: 6, b: 30, r: 44, m: 4, i: 10 } },
    looseCurl: { c: [[28, 26, 12], [46, 46, 20], [54, 54, 24], [58, 54, 24]], s: [6, 0, -4, -9], t: { a: 21, b: 29, r: 44, m: 4, i: 8 } },
    onTable: { c: [[10, 20, 10], [12, 22, 12], [14, 22, 12], [12, 20, 12]], s: [5, 0, -6, -14], t: { a: 8, b: 22, r: 46, m: 2, i: 2 } },
    fright: { c: [[-8, 10, 6], [-6, 8, 6], [-6, 9, 6], [-8, 12, 8]], s: [15, 4, -9, -25], t: { a: 60, b: 8, r: 30, m: -6, i: -8 } },
    walk: { c: [[50, 24, 10], [58, 28, 12], [72, 78, 38], [78, 80, 38]], s: [2, 0, -1, -3], t: { a: 38, b: 34, r: 42, m: 4, i: 16 } },
    cup: { c: [[34, 42, 26], [36, 44, 28], [38, 46, 28], [40, 46, 28]], s: [4, 1, -2, -6], t: { a: 42, b: 58, r: 60, m: 16, i: 18 } },
    peace: { c: [[2, 4, 3], [2, 4, 3], [84, 100, 60], [88, 98, 60]], s: [12, -9, -2, -4], t: { a: 17, b: 30, r: 28, m: 39, i: 55 } },
    thumbUp: { ...TIGHT, t: { a: 22, b: 4, r: 20, m: -10, i: -14 } },
    fistTight: TIGHT,
    // measured in a film of a real hand that waves: the fingers stay together and bend a little, only the little finger stands apart
    wave: { c: [[6, 12, 6], [10, 15, 8], [12, 17, 8], [6, 12, 7]], s: [2, 0, -2, -14], t: { a: 34, b: 24, r: 36, m: 8, i: 2 } },
    // holding something flat between the thumb and two fingers; the ring and little finger stay loose
    pinch: { c: [[48, 44, 14], [50, 48, 16], [44, 40, 18], [30, 30, 16]], s: [2, 0, -5, -14], t: { a: 5, b: 46, r: 58, m: 5, i: 9 } },
    // stroking a cat, from a film of a real left hand: flat on the fur with the fingers together ...
    stroke: { c: [[12, 14, 6], [14, 16, 8], [16, 18, 8], [14, 16, 8]], s: [1, 0, -2, -7], t: { a: 30, b: 26, r: 44, m: 6, i: 4 } },
    // ... and at the end of the stroke the finger tips close softly to the thumb, just before the hand lifts
    gather: { c: [[56, 34, 10], [58, 38, 12], [58, 40, 14], [54, 38, 16]], s: [1, 0, -1, -4], t: { a: 6, b: 44, r: 58, m: 2, i: 2 } },
    // typing with both thumbs, from a film: the fingers lie together behind the phone, the thumb waits over the screen (type) or touches it (tap)
    type: { c: [[34, 12, 4], [36, 12, 4], [36, 13, 4], [34, 14, 4]], s: [3, 0, -2, -6], t: { a: 42, b: 24, r: 53, m: 10, i: 19 } },
    tap: { c: [[34, 12, 4], [36, 12, 4], [36, 13, 4], [34, 14, 4]], s: [3, 0, -2, -6], t: { a: 32, b: 22, r: 60, m: 9, i: 0 } },
    // a phone in one hand (see GRIP.palm)
    onePhone: { c: [[4, 12, 9], [3, 45, 29], [0, 61, 38], [4, 46, 31]], s: [4, -7, -11, -14], t: { a: 33, b: 15, r: 42, m: -9, i: -2 } },
    // round a cup or a bottle
    wrap: { c: [[1, 38, 17], [18, 48, 33], [22, 51, 30], [30, 42, 28]], s: [7, -1, -1, -10], t: { a: 53, b: 29, r: 43, m: 7, i: 17 } },
    // the handle of a mug: three fingers go through it, the little finger stays under it, the thumb lies along the top
    mugHandle: { c: [[54, 66, 56], [70, 68, 55], [58, 68, 55], [67, 78, 55]], s: [2, 0, 3, -9], t: { a: 31, b: 25, r: -5, m: 1, i: 13 } },
    book: { c: [[5, 11, 4], [6.5, 10, 6], [5, 10, 10], [5, 11, 8]], s: [6, -2, -5, -15], t: { a: 51, b: 28, r: -18, m: 22, i: 50 } },
    pages: { c: [[5, 9, 4], [6.5, 10, 6], [6, 10, 8], [6, 11, 8]], s: [6, -1, -5, -14], t: { a: 36, b: 28, r: 40, m: 14, i: 26 } }, // an open book in two hands
    openBook: { c: [[24, 7, 4], [22, 11, 6], [21, 12, 7], [47, 7, 5]], s: [13, -4, -10, -27], t: { a: 16, b: 28, r: -13, m: -2, i: -10 } },
    pen: { c: [[36, 48, 11], [55, 44, 24], [63, 54, 35], [69, 57, 35]], s: [-4, 0, -5, -10], t: { a: 20, b: 33, r: 44, m: 9, i: 8 } },
    hook: { c: [[30, 68, 36], [45, 76, 47], [42, 85, 54], [26, 79, 48]], s: [2, 0, -2, 0], t: { a: 33, b: 18, r: 20, m: 5, i: 10 } },
    ball: { c: [[0, 47, 31], [8, 50, 29], [19, 33, 22], [45, 13, 9]], s: [7, 3, 1, -9], t: { a: 57, b: 34, r: 41, m: 22, i: 28 } },
    // two hands together (Act.TWO in acting.js): palm on palm, the two hands of a clap, on the other arm and under it, over and under the other hand, on the eyes, on the cheek
    flat: { c: [[2, 4, 3], [2, 4, 3], [2, 5, 3], [2, 5, 3]], s: [1, 0, -1, -3], t: { a: 26, b: 16, r: 40, m: 4, i: 2 } },
    clapR: { c: [[4, 8, 4], [4, 8, 4], [5, 9, 4], [6, 10, 5]], s: [3, 0, -3, -8], t: { a: 34, b: 14, r: 36, m: 6, i: 2 } },
    clapL: { c: [[2, 6, 3], [2, 6, 3], [3, 8, 4], [6, 14, 8]], s: [5, 0, -3, -8], t: { a: 46, b: 12, r: 30, m: 4, i: -4 } },
    onArm: { c: [[14, 16, 8], [12, 14, 8], [12, 14, 8], [14, 16, 8]], s: [5, 0, -4, -11], t: { a: 30, b: 30, r: 44, m: 8, i: 6 } },
    over: { c: [[14, 24, 14], [16, 26, 14], [16, 26, 14], [16, 24, 14]], s: [2, 0, -2, -6], t: { a: 30, b: 14, r: 36, m: 4, i: 0 } },
    under: { c: [[8, 14, 8], [8, 14, 8], [8, 16, 8], [8, 16, 8]], s: [2, 0, -2, -6], t: { a: 24, b: 34, r: 50, m: 10, i: 6 } },
    eyes: { c: [[8, 12, 6], [8, 12, 6], [8, 12, 6], [8, 12, 6]], s: [3, 0, -2, -6], t: { a: 28, b: 8, r: 34, m: 4, i: 0 } },
    cheek: { c: [[10, 8, 5], [8, 8, 5], [8, 8, 5], [10, 9, 5]], s: [2, 0, -2, -5], t: { a: 24, b: 26, r: 44, m: 8, i: 4 } },
    // the tip of the thumb meets the tip of the index finger, pad to pad, round an open hole; the other three stand up in a fan
    ok: { c: [[38, 64, 30], [14, 14, 8], [8, 10, 6], [2, 8, 5]], s: [4, 0, -6, -18], t: { a: 29, b: 20, r: 55, m: 21, i: 27 } },
  };
  // counting on the fingers: 0 = fist, 4 = four fingers (the thumb stays in)
  const count = (n) => ({
    c: TIGHT.c.map((v, i) => (i < n ? [2, 5, 4] : v)),
    s: [[2, 0, -1, -3], [4, 0, -1, -3], [11, -8, -2, -4], [11, 1, -9, -4], [13, 3, -9, -22]][n],
    t: [TIGHT.t, POSES.point.t, POSES.peace.t, { a: 1, b: 27, r: 29, m: 43, i: 50 }, { a: 15, b: 22, r: 0, m: 50, i: 40 }][n],
  });

  const SURFACE = `#version 300 es
precision highp float;
in vec2 v;
layout(location=0)out vec4 oC;
layout(location=1)out vec4 oG;
uniform vec4 P[20];
uniform vec3 N[15];
uniform mat3 M;
uniform vec2 C;
uniform float H;
uniform vec3 cS,cD,cL,cR,cI;
uniform vec3 LD;
uniform vec3 A;
uniform vec4 W;  // the rim of a sleeve: the direction it looks in, and how far it lies from the wrist (to the elbow)
uniform vec2 WS; // its shadow on the skin: how far, how dark
uniform float age;
uniform float wb; // the wrist bone
uniform float kn; // how much the knuckles show: 0 = not at all, 1 = every bump, spot and line
uniform float hk,hr,hg;
uniform vec2 ho;
uniform vec3 hc,hs,hA,hB;
uniform mat3 hm;
uniform vec4 F[5];
uniform float hb;
float rc(vec3 p,vec3 a,vec3 b,float r1,float r2) {
  vec3 ba=b-a;
  float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2;
  vec3 pa=p-a;
  float y=dot(pa,ba),z=y-l2;
  vec3 q=pa*l2-ba*y;
  float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;
  if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;
  if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;
  return(sqrt(x2*a2*il2)+y*rr)*il2-r1;
}
float sm(float a,float b,float k) {
  float h=max(k-abs(a-b),0.)/k;
  return min(a,b)-h*h*k*.25;
}
float el(vec3 p,vec3 c,vec3 r) {
  p-=c;
  float k0=length(p/r),k1=length(p/(r*r));
  return k0*(k0-1.)/k1;
}
float bx(vec3 p,vec3 s,float r) {
  vec3 q=abs(p)-s+r;
  return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;
}
float seg(vec2 p,vec2 a,vec2 b) {
  vec2 q=p-a,c=b-a;
  return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.));
}
float palm(vec3 p) {
  float d=1e3;
  for(int i=0;i<4;i++) {
    vec3 m=P[i*4].xyz;
    d=sm(d,rc(p,vec3(m.x*.5,.12,-.01+.012*(1.-age)),m+vec3(0,-.03+.012*(1.-age),-.03+.004*(1.-age)),.165+.012*(1.-age),P[i*4].w*mix(1.,.97,1.-age)-.004),.10);
  }
  d=sm(d,rc(p,vec3(.30,.94,-.075),vec3(-.28,.85,-.09),.095,.085),.08);
  d=sm(d,el(p,vec3(-.25,.42,-.10),vec3(.17,.36,.15)),mix(.24,.12,kn));
  vec3 a=P[16].xyz,b=P[17].xyz;
  d=sm(d,rc(p,a+vec3(0,0,-.03),mix(a,b,.80),.175,P[17].w*.84),mix(.28,.15,kn));
  d=sm(d,el(p,mix(a,b,.36)+vec3(-.05,.0,-.06),vec3(.17,.24,.16)),.10);
  float w=1.-age;
  for(int i=0;i<3;i++) {
    float r1=P[i*4].w,r2=P[i*4+4].w,st=smoothstep(.35,.95,.5*(normalize(P[i*4+1].xyz-P[i*4].xyz).y+normalize(P[i*4+5].xyz-P[i*4+4].xyz).y));
    for(int j=0;j<3;j++) {
      float u=j==0?-.20:j==1?-.02:.15;
      // calm: over bent fingers the skin fills the valleys between the knuckles, so a fist has one soft ridge
      float full=j<2?(1.-kn)*(1.-st):0.,deep=mix(mix(.012,.055,w),.008,full);
      vec3 a1=mix(P[i*4].xyz,P[i*4+1].xyz,u)-N[i*3]*deep,b1=mix(P[i*4+4].xyz,P[i*4+5].xyz,u)-N[i*3+3]*deep;
      float g=mix((j==0?.86:j==1?.80:.66)*w*mix(j==0?.8:.45,1.,st),.90,full);
      d=sm(d,rc(p,a1,b1,r1*g+.002,r2*g+.002),mix(mix(.025,.10,st),.15,full));
    }
  }
  d=sm(d,rc(p,P[0].xyz+vec3(.02,-.20,-.07),mix(P[16].xyz,P[17].xyz,.62),.07,.08),.15);
  vec3 q=p*vec3(1,1,1.22),fa=A*vec3(1,1,1.22);
  d=sm(d,rc(q,fa,vec3(0,.05,0),.262+.022*w,.24+.02*w)/1.15,.19);
  // the wrist bone: it belongs to the forearm, on the back of the little finger side
  if(wb>0.)d=sm(d,length(p-normalize(A+vec3(0,-1e-5,0))*.17-vec3(-.205,0,.035))-.045-.055*wb,.10);
  return d;
}
// one finger: joined to the palm only by its first bone, so it can fold onto the palm without melting
float fing(vec3 p,int f,float pl) {
  int i=f*4,n=f*3;
  float w=1.-age,t=.34*w,kj=mix(.03,.025,age);
  vec3 a=P[i].xyz+vec3(0,0,f==4?0.:-.010*w),b=P[i+1].xyz,c=P[i+2].xyz,d=P[i+3].xyz;
  float ra=P[i].w*(f==4?1.:mix(1.,.93,w))-.006,rb=P[i+1].w,rc_=P[i+2].w,rd=P[i+3].w;
  if(f==4)t*=.7;
  vec3 b0=mix(b,a,t),b1=mix(b,c,t),c0=mix(c,b,t),c1=mix(c,d,t);
  float r0=mix(rb,ra,t),r1=mix(rb,rc_,t),r2=mix(rc_,rb,t),r3=mix(rc_,rd,t);
  float pr=rc(p,a,b0,ra,r0);
  float A=sm(pl,f==4?sm(sm(pr,rc(p,b0,b1,r0,r1),.03),rc(p,b1,c0,r1,r2),.05):pr,f==4?.11:mix(mix(.045,.14,smoothstep(.35,.95,normalize(b-P[i].xyz).y)),.075,age));
  float B=sm(pr,rc(p,b0,b1,r0,r1),f==4?.03:.004);
  B=sm(B,rc(p,b1,c0,r1,r2),f==4?.05:.004);
  B=min(B,rc(p,c0,c1,r2,r3));
  B=min(B,rc(p,c1,d,r3,rd));
  if(age>.3) {
    B=sm(B,length(p-b-N[n]*.016*age)-rb*mix(.40,1.,age),.05);
    B=sm(B,length(p-mix(a,b,.55)+N[n]*.03)-P[i].w*mix(.25,.93,age),.08);
  }
  // calm: the hollow inside a folded finger is filled, so from the side we see one round shape and not a hole full of small lines
  if(kn<1.&&f<4) {
    float in1=smoothstep(.55,.32,length(d-mix(a,b,.5))/(length(b-a)+length(c-b)+length(d-c)));
    if(in1>0.)B=sm(B,rc(p,(a+b+b+c+c+d)/6.,mix(a,d,.5),ra*.98*in1*(1.-kn),ra*.92*in1*(1.-kn)),.10);
  }
  B=sm(B,length(p-mix(c,d,.55)+N[n+2]*.022)-rc_*mix(.62,.90,age),.06);
  return min(A,B);
}
// how wide a cup (a little narrower at the bottom) or a mug is at this height
float wall(float y) {
  return hs.x*(1.+(hk<2.5?.08:.04)*y/hs.y);
}
// an open book: both halves lean up from the fold, and the pages go down into it
vec3 leaf(vec3 q) {
  float z=abs(q.z),k=max(z-.10,0.);
  q=vec3(q.x,k>0.?q.y*.97-k*.24:q.y,(k>0.?k*.97+q.y*.24+.10:z)-hs.z);
  q.y+=.055*exp(-9.*z)*smoothstep(-.05,.03,q.y);
  return q;
}
// a book: pages between two covers. The covers stick out on three sides, the back of the book is closed
float covers(vec3 p,float under) {
  vec3 q=abs(p);
  return max(max(under,min(hs.x-.04-q.x,hs.z-.04-p.z)),.03-hs.z-p.z);
}
// the thing in the hand (KINDS), in its own directions
float thing(vec3 p) {
  p=(p-hc)*hm;
  if(ho.x>0.) {
    vec2 k=abs(p.xz)-hs.xz+ho.x;
    vec2 w=vec2(length(max(k,0.))+min(max(k.x,k.y),0.)-ho.x,abs(p.y)-hs.y)+hr;
    return length(max(w,0.))+min(max(w.x,w.y),0.)-hr;
  }
  if(hk<1.5)return bx(p,hs,hr);
  if(hk<3.5) {
    // a cup with a drink in it, and the handle of a mug
    float r=length(p.xz),w=wall(p.y),k=hk>2.5&&p.y<0.?.13:hr;
    vec2 q=vec2(r-w,abs(p.y)-hs.y)+k;
    float d=length(max(q,0.))+min(max(q.x,q.y),0.)-k;
    d=max(d,-max(r-w+.05,.84*hs.y-p.y));
    if(hk>2.5) {
      vec2 e=vec2(.42,.41),h=vec2(p.z-hs.z,p.y);
      float k=length(h/e),b=length(h/(e*e));
      d=min(d,max(length(vec2(k*(k-1.)/b,p.x*.7))-.052,hs.z-.03-p.z));
    }
    return d*.97;
  }
  if(hk<4.5)return max(bx(p,hs,hr),-covers(p,abs(p.y)-hs.y+.028));
  if(hk<5.5) {
    p=leaf(p);
    return max(bx(p+vec3(0,0,.014),hs+vec3(0,0,.014),hr),-covers(p,.028-hs.y-p.y))*.9;
  }
  if(hk<6.5) {
    float d=min(rc(p,vec3(0,.2-hs.y,0),vec3(0,hs.y,0),hs.x,hs.x),rc(p,vec3(0,.2-hs.y,0),vec3(0,.012-hs.y,0),hs.x*.86,.012));
    return min(d,bx(p-vec3(0,hs.y*.66,-hs.x-.024),vec3(.022,.2,.014),.01));
  }
  if(hk<7.5) {
    // two handles: together in the hand, further down one on each side of the bag
    float u=clamp(-p.y/hs.y,0.,1.);
    p.y+=ho.y*clamp(p.x,-.5,.5)*(1.-u);
    vec2 a=vec2(abs(p.x),p.y),k=hs.xy;
    // flat in the hand, a soft bend round it, then straight down to the bag
    vec2 b=vec2(.32,0),m=vec2(.46,0),e=vec2(mix(.46,k.x,.22)+.02,-.2*k.y),z=b;
    float d=min(seg(a,vec2(0),b),seg(a,e,k*vec2(1,-1)));
    for(int i=1;i<6;i++) {
      float w=float(i)*.2;
      vec2 n=mix(mix(b,m,w),mix(m,e,w),w);
      d=min(d,seg(a,z,n));
      z=n;
    }
    vec2 q=vec2(d-hs.z*mix(.5,1.,smoothstep(.04,.4,u)),abs(abs(p.z)-mix(.03,.30,u))-.018)+hr;
    return(length(max(q,0.))+min(max(q.x,q.y),0.)-hr)*.95;
  }
  // an apple: round, hollow at both ends, narrower below, with a stalk
  float h=p.y/hs.y,a=hs.x*mix(.12,.34,smoothstep(-1.,.8,h));
  vec2 e=vec2(hs.x-a,hs.y),q=vec2(length(p.xz)/(1.+.10*h)-a,p.y);
  float k=length(q/e),b=length(q/(e*e));
  return min(k*(k-1.)/b*.9,rc(p,vec3(0,.2,0),vec3(.05,hs.y+.17,.03),.024,.032));
}
vec2 map(vec3 p) {
  // F = a ball round each finger, hb = round the thing. What is farther away than something else is not worked out: same picture, less time
  float pl=palm(p),d=pl,id=0.,th=hk>.5&&length(p-hc)-hb<pl?thing(p):1e3;
  for(int f=0;f<5;f++) {
    if(length(p-F[f].xyz)-F[f].w>min(d,th)+.2)continue;
    float e=fing(p,f,pl);
    if(e<d) {
      d=e;
      id=float(f+1);
    }
  }
  if(pl<=d+.012)id=0.;
  return th<d?vec2(th,7.):vec2(d,id);
}
void main() {
  vec3 ro=transpose(M)*vec3(v*H+C,3.),rd=transpose(M)*vec3(0,0,-1);
  float t=hk>.5?0.:1.; // a thing can come far to the front
  vec2 r;
  bool hit=false;
  for(int i=0;i<300;i++) {
    r=map(ro+rd*t);
    if(r.x<.0012) {
      hit=true;
      break;
    }
    t+=r.x*.86;
    if(t>5.5)break;
  }
  // between two things that almost touch a ray needs many small steps. When they run out it is close enough to count
  if(!hit&&t>5.5) {
    oC=vec4(0);
    oG=vec4(0,0,1,-9.);
    return;
  }
  vec3 p=ro+rd*t;
  vec2 e=vec2(.0035,-.0035);
  vec3 n=normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
  vec3 nv=M*n;
  float ao=1.;
  {
    float s=0.,k=1.;
    for(int i=1;i<5;i++) {
      float h=.035*float(i);
      s+=(h-map(p+n*h).x)*k;
      k*=.75;
    }
    ao=clamp(1.-s*3.2,0.,1.);
  }
  float l=dot(nv,LD);
  if(kn<1.&&r.y<6.5) {
    // calm: the back and the palm take their light from one plain round form, so there are no spots between the knuckles, only one shadow side
    float flatly=(1.-kn)*(1.-smoothstep(.0,.07,palm(p)-r.x))*(1.-smoothstep(.95,1.15,p.y))*smoothstep(-.42,-.08,p.y);
    vec3 o=vec3(p.x+.01,max(p.y-.48,0.),p.z+.04)/vec3(.21,.52,.058);
    float inner=smoothstep(.34,.20,abs(p.x)),flatOn=dot(M*vec3(0,0,p.z<-.04?-1.:1.),LD); // the middle of the palm is as light as a flat palm
    l=mix(l,max(max(l,dot(M*normalize(o),LD)),mix(-1.,flatOn+.04,inner)),flatly);
    ao=mix(ao,1.,flatly);
  }
  if(r.y<6.5&&r.y>.5)ao=mix(ao,1.,.65*(1.-kn));
  float sh=smoothstep(.02,.14,l)*smoothstep(mix(.18,.35,age),mix(.5,.62,age),ao);
  // calm: the round thumb has a soft pale shadow, not a dark patch
  float soft5=(1.-kn)*step(4.5,r.y)*step(r.y,5.5);
  sh=mix(sh,mix(.45,1.,smoothstep(-.35,.40,l)),soft5);
  // calm: the fingers have a paler and softer shadow side than the palm, and the edge of a shadow is never jagged
  if(r.y<4.5)sh=mix(sh,mix(r.y>.5?.40:0.,1.,smoothstep(-.10,.24,l)),1.-kn);
  vec3 c=mix(cD,cS,sh);
  c=mix(c,cL,smoothstep(mix(.72,.80,age),mix(.98,.93,age),l)*mix(.34,.55,age));
  // calm: the back of a fist has three short soft folds between the fingers, from its front edge and ending in a point. Not over the knuckles, and a child has none
  if(kn>0.&&kn<1.&&r.y<4.5)for(int i=0;i<3;i++) {
    vec3 a=P[i*4].xyz,b=P[i*4+4].xyz,m=(a+b)*.5,x=normalize(b-a);
    float bent=smoothstep(.70,.30,max(normalize(P[i*4+1].xyz-a).y,normalize(P[i*4+5].xyz-b).y)),v=(m.y+.10-p.y)/(i==1?.27:.22);
    if(bent<=0.||v>1.||p.z<m.z-.02)continue;
    float w=.013*(1.-max(v,0.)),side=abs(dot(p-m,x)+.03*v*v);
    c=mix(c,mix(cD,cR,.35),.75*bent*smoothstep(0.,.1,kn)*smoothstep(w+.009,w,side)*smoothstep(1.,.6,v));
  }
  if(r.y>6.5) {
    // the second hand on the same thing: the thing only hides what is behind it, it is not drawn twice
    if(hg>.5) {
      oC=vec4(0);
      oG=vec4(0,0,1,-9.);
      return;
    }
    vec3 q=(p-hc)*hm,m=n*hm;
    float R=length(q.xz);
    bool second=hk<1.5?m.y>.5:hk<3.5?R<wall(q.y)-.035&&q.y>0.:hk<6.5?q.y<.21-hs.y||q.y>hs.y||q.z<-hs.x-.006:hk>7.5&&R<.09&&q.y>.62*hs.y;
    if(hk>3.5&&hk<5.5) {
      if(hk>4.5)q=leaf(q);
      second=hk<4.5?abs(q.y)<hs.y-.03&&q.z>.031-hs.z:q.y>.03-hs.y&&abs(q.x)<hs.x-.035;
    }
    c=second?hA:hB;
    if(hk<1.5&&ho.y!=0.&&m.y<-.5) {
      // the camera, in a corner of the back
      float e=length(q.xz-vec2(hs.x-.20,(hs.z-.19)*ho.y));
      c=mix(c,mix(hB*.45,hB*2.1,smoothstep(.055,.065,e)),1.-smoothstep(.085,.095,e));
    }
    c=mix(c*vec3(.80,.78,.84),c,smoothstep(.0,.05,l));
    if(hk>4.5&&hk<5.5) {
      float z=abs(((p-hc)*hm).z);
      c*=second?(1.-.09*step(z,.10))*(1.-.4*step(z,.008)):1.-.22*step(abs(z-.10),.012);
    }
    if(hk>1.5&&hk<3.5&&second)c=m.y>.7?hA:hB*vec3(.62,.60,.66);
    if(hk>3.5&&hk<4.5&&!second&&abs(m.y)>.5)c*=1.-.16*step(abs(q.z+hs.z-.11),.012);
    if(hk>7.5&&!second)c=mix(c,vec3(1),.34*smoothstep(.93,.96,l));
    oC=vec4(c,r.y/8.);
    oG=vec4(nv,3.-t);
    return;
  }
  if(WS.y>0.) {
    // the soft shadow of the sleeve, only round the wrist and not on fingers that come near it
    vec3 e=normalize(A+vec3(0,1e-5,0));
    c=mix(c,cD*.96,WS.y*(1.-smoothstep(WS.x*.45,WS.x,dot(p,W.xyz)-W.w))*smoothstep(.62,.42,length(p-e*dot(p,e))));
  }
  float ink=0.,red=0.,lines=smoothstep(.2,1.,kn); // lines across the joints
  float w=.0085;
  for(int f=0;f<5;f++) {
    int i=f*4,m=f*3;
    // finger tip: warm, with a nail
    vec3 a=P[i+2].xyz,b=P[i+3].xyz,d=normalize(b-a),dn=N[m+2],sd=cross(d,dn);
    vec3 q=p-b;
    float L=length(b-a);
    float rr=P[i+3].w;
    float own=rc(p,a,b,P[i+2].w,rr);
    if(own<.03&&length(p-mix(a,b,.6))<L*.9+rr) {
      red=max(red,smoothstep(.22,.0,length(q))*.5);
      float u=dot(q,d)-rr*.0,vv=dot(q,sd),k=dot(n,dn);
      float nw=rr*.68,nh=rr*1.0;
      vec2 g=vec2(vv/nw,(u)/nh);
      float s=pow(pow(abs(g.x),2.6)+pow(abs(g.y),2.6),1./2.6);
      bool tucked=f<4&&kn<1.&&length(b-mix(P[i].xyz,P[i+1].xyz,.5))<.45*(length(P[i+1].xyz-P[i].xyz)+length(a-P[i+1].xyz)+L); // the nail of a finger folded into the palm is not seen
      if(k>.18&&!tucked) {
        float ed=(s-1.)*nw;
        if(ed<0.) {
          c=mix(c,mix(cL,vec3(1.,.93,.87),.55),.85);
          c=mix(c,vec3(1.),smoothstep(-.35,-.6,g.x)*smoothstep(.6,.3,abs(g.y))*.55);
          c=mix(c,mix(cL,cR,.35),smoothstep(-.42,-.62,g.y)*.0);
        }
        ink=max(ink,smoothstep(w,w*.35,abs(ed))*.95);
      }
    }
    // wrinkles on the back of the middle joints, folds on the palm side
    for(int j=1;j<3;j++) {
      vec3 J=P[i+j].xyz,dd=normalize(P[i+j].xyz-P[i+j-1].xyz),de=normalize(P[i+j+1].xyz-P[i+j].xyz);
      vec3 nn=normalize(N[m+j-1]+N[m+j]),ax=normalize(dd+de),sx=cross(ax,nn);
      vec3 z=p-J;
      if((f==4&&j==1)||length(z)>P[i+j].w*1.5||(r.y>.5&&abs(r.y-float(f+1))>.5))continue;
      float u=dot(z,ax),vv=dot(z,sx),k=dot(n,nn),bend=1.-dot(dd,de);
      float R=P[i+j].w;
      if(k>.35) {
        red=max(red,smoothstep(R*1.5,0.,length(z-nn*R))*mix(.12,.42,age)*kn);
        float am=smoothstep(.5,.12,bend)*(j==1||f==4?1.:.6)*mix(.34,1.,age)*lines;
        for(int s=-1;s<2;s++) {
          if(j==2&&f!=4&&s!=0)continue;
          float cu=u-float(s)*R*.30-float(s)*vv*vv*2.2;
          ink=max(ink,smoothstep(w*.9,w*.3,abs(cu))*smoothstep(R*(s==0?.62:.48),R*.3,abs(vv))*am*.8);
        }
      }
      if(k<-.25) {
        float cu=u+vv*vv*.8;
        ink=max(ink,smoothstep(w,w*.35,abs(cu))*smoothstep(R*mix(.55,.95,age),R*.3,abs(vv))*mix(.42,.85,age)*lines);
      }
    }
    if(f<4) {
      vec3 J=P[i].xyz;
      vec3 z=p-J;
      if(n.z>.3)red=max(red,smoothstep(.17,.02,length(z-vec3(0,0,.1)))*mix(.10,.4,age)*kn);
      if(n.z<-.2&&length(z)<.27) {
        vec3 d1=normalize(P[i+1].xyz-J);
        float u=dot(z,d1)-.145;
        float vv=dot(z,normalize(cross(d1,N[m])));
        ink=max(ink,smoothstep(w,w*.35,abs(u+vv*vv))*smoothstep(P[i].w*.95,P[i].w*.5,abs(vv))*mix(.5,.8,age)*lines);
      }
    }
  }
  if(n.z<-.3&&p.y<.95&&p.y>.05&&palm(p)<.012) {
    vec2 q=vec2(p.x,p.y*.965/P[4].y);
    float s=1.;
    vec2 A,B;
    float d1=9.;
    for(int i=0;i<8;i++) {
      // two soft bows: round the thumb, and under the fingers
      vec2 t=vec2(i,i+1)/8.,k=1.-t;
      d1=min(d1,seg(q,k.x*k.x*vec2(.36,.70)+2.*t.x*k.x*vec2(-.11,.51)+t.x*t.x*vec2(.02,.12),k.y*k.y*vec2(.36,.70)+2.*t.y*k.y*vec2(-.11,.51)+t.y*t.y*vec2(.02,.12)));
      d1=min(d1,seg(q,k.x*k.x*vec2(-.40,.66)+2.*t.x*k.x*vec2(-.045,.705)+t.x*t.x*vec2(.17,.87),k.y*k.y*vec2(-.40,.66)+2.*t.y*k.y*vec2(-.045,.705)+t.y*t.y*vec2(.17,.87)));
    }
    if(age>.5) {
      d1=min(d1,seg(q,vec2(.35,.71),vec2(.10,.63)));
      d1=min(d1,seg(q,vec2(.10,.63),vec2(-.22,.47)));
    }
    ink=max(ink,smoothstep(w*1.1,w*.4,d1)*mix(.5,.8,age)*mix(smoothstep(.55,1.,length(P[7].xyz-P[4].xyz)),1.,kn)); // calm: folded fingers hide them
    red=max(red,.22*smoothstep(.3,.0,length(q-vec2(-.24,.4)))*kn);
  }
  if(kn<1.&&r.y<.5) {
    // a bare wrist: one fine fold on the palm side, where it bends, and a second one when it is bent to the palm. The back is smooth, only a hand that is bent back gives two short soft ones
    vec3 e=normalize(A+vec3(0,-1e-5,0)),x=normalize(vec3(0,1,0)-e);
    float y=dot(p,x)+.045+1.1*p.x*p.x,back1=clamp(e.z,-1.,1.),side=smoothstep(.17,.07,abs(p.x+.02)),pm=step(n.z,-.25),bk=step(.25,n.z);
    float f1=pm*(.42*smoothstep(w*1.1,w*.4,abs(y))+.42*smoothstep(.15,.5,-back1)*smoothstep(w*1.1,w*.4,abs(y+.055)))+bk*smoothstep(.30,.65,back1)*.36*(smoothstep(w*1.1,w*.4,abs(y-.03))+smoothstep(.12,.05,abs(p.x-.02))*smoothstep(w*1.1,w*.4,abs(y+.025)));
    ink=max(ink,f1*side);
  }
  c=mix(c,cR,red*.42);
  c=mix(c,cI,ink);
  oC=vec4(c,(r.y<.5&&n.z>0.?.25:r.y)/8.); // .25 = the back of the hand
  oG=vec4(nv,3.-t);
}`;

  const INK = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D C,G;
uniform vec2 px;
uniform float R,Ri,U,Q;
uniform vec3 K,K2,KT;
void main() {
  vec2 u=v*.5+.5;
  vec4 g=texture(G,u);
  bool in0=g.w>-5.;
  float edge=0.;
  float cr=0.;
  vec2 way=vec2(1,0);
  // round a thing in the hand the line has the dark colour of the thing, not of the skin
  bool th=in0&&texture(C,u).a>.83,by=th,slit=false,own=false; // by = close to a thing, own = a line inside the thing itself, like the handle in front of a mug
  for(int i=0;i<20;i++) {
    float a=float(i)*.31415927;
    vec2 d=vec2(cos(a),sin(a))*px;
    bool s=texture(G,u+d*R).w>-5.;
    if(s!=in0)edge=1.;
    if(s&&texture(C,u+d*R).a>.83) {
      by=true;
      if(!in0)th=true;
    }
  }
  // a gap beside a thing that is thinner than the outline: a thin line, no black blot
  if(edge>0.&&by) {
    float far=0.;
    for(int i=0;i<20;i++) {
      float a=float(i)*.31415927;
      if(texture(G,u+vec2(cos(a),sin(a))*px*R*2.7).w<-5.)far++;
    }
    if(far<5.5) {
      slit=!in0;
      edge=0.;
    }
  }
  if(in0) {
    for(int i=0;i<10;i++) {
      float a=float(i)*.31415927;
      // whole pixels, so both sides lie equally far away. Half a pixel is rounded to one side, and then every slanting side is full of false lines
      vec2 d=round(vec2(cos(a),sin(a))*Ri)*px;
      float p=texture(G,u+d).w,q=texture(G,u-d).w;
      if(p<-5.||q<-5.)continue;
      // calm: only where one shape really lies over another; a shallow dent gets no line, and a line ends in a point
      float ia=texture(C,u+d).a*8.,ib=texture(C,u-d).a*8.,own0=texture(C,u).a*8.;
      // calm: over the knuckles the back of the hand runs on into the fingers, there is no line
      float lo=min(ia,ib),hi=max(ia,ib);
      bool ridge=Q>0.&&lo>.12&&lo<.5&&hi<4.5&&(own0<.5||max(p,q)-g.w<.30);
      float s=ridge?0.:smoothstep(mix(.75,1.0,Q),mix(1.35,2.4,Q),(p+q-2.*g.w)/(Ri*U));
      if(s>cr) {
        cr=s;
        way=d/px;
        own=th&&texture(C,u+(p>q?d:-d)).a>.83;
      }
    }
  }
  // calm: no second line close beside the outline
  if(cr>0.&&Q>0.&&!th) {
    way=normalize(way);
    float out1=0.;
    for(int i=-1;i<2;i++) {
      float a=float(i)*.6;
      vec2 e=vec2(way.x*cos(a)-way.y*sin(a),way.x*sin(a)+way.y*cos(a))*px*R;
      for(int j=2;j<9;j++)if(texture(G,u+e*float(j)*.6).w<-5.||texture(G,u-e*float(j)*.6).w<-5.)out1=max(out1,smoothstep(9.,5.,float(j)));
    }
    cr*=1.-Q*out1;
  }
  float a=in0||slit?1.:edge;
  vec3 c=in0?texture(C,u).rgb:slit?K2:th?KT:K;
  c=mix(c,own?KT:K2,cr*(1.-edge));
  c=mix(c,th?KT:K,edge);
  o=vec4(c*a,a);
}`;

  return { draw, image, hold, spot, joint, mix, count, POSES, THINGS, COLOURS, shader: { SURFACE, values } };
})();
