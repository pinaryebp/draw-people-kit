// The arms of every day, for a plan and for the arm films: a book, a phone, writing, a cup, a hand on the heart, a baby. Here is what the hands hold, where it is in every frame, and how the arms of a plan get there.
//   beside a person in a plan:   arms: [[0, "book", { turn: [2] }], [5, "hang"]]      from second 0 both hands have a book, at second 5 it goes and the arms hang again. The words: MOVEMENT-FILE.md, "Arms by name"
//   Everyday.over(K, go, p, seconds)     the movement `go` with the arms of person p over it (move.js does it)          Everyday.things(K, see, p, seconds)     what lies in the hands, frame by frame
//   The poses themselves are Reach.EVERYDAY (src/skeleton/reach.js). friends-3d/arm-moves.js uses the same things for its 24 films, src/skin/things.js draws them.
"use strict";
const P = require("./person.js"), R = Math.PI / 180;
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = v => v.map(n => n / Math.hypot(...v)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sum = (...l) => l.reduce((a, b) => add(a, b));

// Between two keys every joint starts and stops softly; a key it only passes does not stop it (a curve that never goes past its keys)
const curve = keys => {
  const n = keys.length, x = keys.map(k => k[0]), y = keys.map(k => k[1]), d = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i])), h = x.slice(1).map((v, i) => v - x[i]);
  const m = x.map((_, i) => i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (h[i - 1] + h[i]) * 3 / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]));
  return t => { if (t <= x[0]) return y[0]; if (t >= x[n - 1]) return y[n - 1]; let i = 0; while (t > x[i + 1]) i++; const u = (t - x[i]) / h[i], v = 1 - u; return y[i] * (1 + 2 * u) * v * v + m[i] * h[i] * u * v * v + y[i + 1] * u * u * (3 - 2 * u) - m[i + 1] * h[i] * u * u * v; };
};
// on a chair: the hips so high (metres on the skeleton), the feet so far in front, both flat on the floor
const SIT = { hips: .5, feet: .36, apart: .105 }, sit = (pose, { hips, feet, apart } = SIT) => ({ ...pose, Hips: { ...pose.Hips, go: [0, 0, 0], move: [0, hips - .82, 0] }, Legs: Object.fromEntries([["L", 1], ["R", -1]].map(([s, m]) => [s, { ankle: [m * apart, -feet, .099], pitch: 0, bend: 0, yaw: m * 8 }])) });

// ---- things: a cup, a book, a table. The film says of each piece what it is and where it is in every frame; tools/arms.js draws it, and hides what is behind it
//   { form: "box" | "round" (a glass) | "ball", size: [wide, deep, high] in metres, colour, at: [middle, its left, its back, its up] or a list of these, one for every frame }     more words: tools/arms.js
// see = what a film knows of the body that wears the movement: see.at(i) = where its joints are in frame i.   see.hand(i, "R") = the space of a hand: from = the wrist, x = to the thumb, y = along the fingers, z = to the back of the hand, palm = 1 in metres.   see.held(i, "R", what, shape) = where a thing of hand.js sits in that hand
const seen = (K, raw, fps) => {
  const hand = (i, s) => { const { w, g } = raw[i], A = w.arms(s), y = unit(A.f), z = unit(sub(A.d, y.map(v => v * dot(A.d, y)))), x = cross(y, z).map(v => s === "R" ? -v : v), palm = P.handOf(K.People.cast[raw.who]).palm * raw.tall * w.its.palm / w.mine.palm, from = g.at["Hand." + s]; return { from, x, y, z, palm, to: p => sum(from, x.map(v => v * p[0] * palm), y.map(v => v * p[1] * palm), z.map(v => v * p[2] * palm)), way: p => sum(x.map(v => v * p[0]), y.map(v => v * p[1]), z.map(v => v * p[2])) }; };
  const held = (i, s, what, shape) => { const h = hand(i, s), q = K.Hand.hold(K.Hand.POSES[shape] || shape, what), up = h.way(q.up), out = h.way(q.out); return [h.to(q.at), cross(out, up), out, up]; };
  return { frames: raw.length, fps, hand, held, at: i => raw[i].g.at, each: f => Array.from({ length: raw.length }, (_, i) => f(i, i / fps)) };
};
const FLAT = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const CUP = { form: "round", size: [.07, .07, .084], narrow: .8, colour: "#f7c844", top: "#fbe3a1" }; // one colour, no handle
// a hand round a cup: where the wrist must be, so that the middle of the cup is at `middle` and its axis along `up`. fingers = the way they point round it.   lean = degrees the fingers point up when the cup stands. All in the words of a target of Reach: [to its own side, to the front, up]
const round = (middle, up, fingers, { lean = 30, palm = .0755, ...more } = {}) => {
  up = unit(up); const h = unit(sub(fingers, up.map(v => v * dot(fingers, up)))), c = Math.cos(lean * R), s = Math.sin(lean * R), y = add(up.map(v => v * s), h, c), x = add(up.map(v => v * c), h, -s), inside = cross(up, h), z = inside.map(v => -v), a = [.354, 1.032, -.171 - CUP.size[0] / 2 / palm];
  return { at: [0, 1, 2].map(i => middle[i] - palm * (x[i] * a[0] + y[i] * a[1] + z[i] * a[2])), point: y, palm: inside, hand: "wrap", ...more };
};
// what: CUP or something like it. up = how far its middle is above the middle of the hand, in metres
const cup = (s, lean = 30, what = CUP, up = 0) => (K, see) => [{ ...what, at: see.each(i => { const q = see.held(i, s, { what: "cup", size: [CUP.size[0] / 2 / .0755, CUP.size[2] / 2 / .0755, CUP.size[0] / 2 / .0755], turn: lean }, "wrap"); return [add(q[0], q[3], up), ...q.slice(1)]; }) }];

// ---- the things of the everyday films. They follow the hands, so they fit every body
const mean = (a, b) => add(a, b).map(v => v / 2), frame = (up, out) => { up = unit(up); out = unit(sub(out, up.map(v => v * dot(out, up)))); return [out, cross(up, out), up]; }; // frame: the three sides of a thing: its left, its back, its up
// a thing that a hand carries: it lies in that hand as it did in frame i0. at = [middle, left, back, up] there.   Gives where it is in frame i
const carried = (see, s, i0, [o, ...sides]) => { const A = see.hand(i0, s), axes = h => [h.x, h.y, h.z], own = v => axes(A).map(a => dot(v, a)), out = (h, q) => sum(...axes(h).map((a, k) => a.map(v => v * q[k]))), O = own(sub(o, A.from)), S = sides.map(own); return i => { const h = see.hand(i, s); return [add(h.from, out(h, O)), ...S.map(q => out(h, q))]; }; };
// where the wrist is, when a hand has a thing the way hand.js says: what = the thing and its grip, middle, up and out = the thing in the words of a target
const grip = (K, shape, what, middle, up, out, palm = .0755) => { const q = K.Hand.hold(K.Hand.POSES[shape], what); [out, , up] = frame(up, out); const mine = [q.up, q.out, cross(q.up, q.out)], its = [up, out, cross(out, up)], [x, y, z] = [0, 1, 2].map(i => sum(...mine.map((b, k) => its[k].map(v => v * b[i])))); return { at: [0, 1, 2].map(i => middle[i] - palm * (x[i] * q.at[0] + y[i] * q.at[1] + z[i] * q.at[2])), point: y, palm: z.map(v => -v), hand: shape }; };
const tilted = deg => ({ along: [0, Math.cos(deg * R), Math.sin(deg * R)], up: [0, -Math.sin(deg * R), Math.cos(deg * R)] }), PAGES = { wide: .125, tall: .18, open: 14, off: .022 };
const BOOK = {
  what: { what: "openBook", grip: "pages", size: [PAGES.tall / 2 / .0755, .004 / .0755, PAGES.wide / 2 / .0755], turn: 65 }, middle: [0, .3, -.15], tilt: 45,
  low: K => { const { up } = tilted(35), c = Math.cos(PAGES.open * R), s = Math.sin(PAGES.open * R); return grip(K, "pages", BOOK.what, [0, .3, -.28], add(up.map(v => v * c), [1, 0, 0], -s), add([-c, 0, 0], up, -s)); },
  // thumb and two fingers on the edge of a page that stands `a` degrees up from its own side
  leaf: (K, a) => { const { along, up } = tilted(BOOK.tilt), c = Math.cos(a * R), s = Math.sin(a * R), edge = sum(BOOK.middle, [PAGES.wide * .97 * c, 0, 0], up.map(v => v * (PAGES.wide * .97 * s + PAGES.off)), along.map(v => v * .03)), k = Math.min(1, Math.max(0, (a - 14) / 80)), mix3 = (p, q) => p.map((v, i) => v + (q[i] - v) * k);
    const y = unit(mix3([-.55, .75, .35], [-.45, .85, .3])), back = mix3([-.45, -.3, .85], [-1, -.3, .1]).map(v => -v), z = unit(sub(back, y.map(v => v * dot(back, y)))), x = cross(z, y), q = K.Hand.hold(K.Hand.POSES.pinch, { what: "card", size: [.3, .01, .13] }).at; return { at: [0, 1, 2].map(i => edge[i] - .0755 * (x[i] * q[0] + y[i] * q[1] + z[i] * q[2])), point: y, palm: z.map(v => -v), hand: "pinch" }; },
};
// an open book in two hands; one page is turned: turn = [second, degrees] as the hand has it, then it falls to the other side until `down`. i0 = a frame in which both hands have it the right way. again: the page is turned so many seconds later, and again later ...
const openBook = (turn, down, i0 = 0, again = [0]) => (K, see) => {
  const { fps } = see, page = s => { const [o, , out, up] = see.held(i0, s, BOOK.what, "pages"); return { o, out, up }; }, a = page("L"), b = page("R"), fold = mean(a.o, b.o), side = unit(sub(a.out, b.out)), up = unit(add(a.up, b.up)), tall = cross(up, side), book = carried(see, "L", i0, [add(fold, up, PAGES.off), side, tall, up]), open = PAGES.open * R;
  const half = (s, size, lift, more, angle = open) => ({ form: "box", size, ...more, at: see.each((i, t) => { const [o, X, Y, Z] = book(i), g = typeof angle === "function" ? angle(i, t) : angle, out = add(X.map(v => v * s * Math.cos(g)), Z, Math.sin(g)), n = add(Z.map(v => v * Math.cos(g)), X, -s * Math.sin(g)); return [sum(o, out.map(v => v * size[0] / 2), n.map(v => v * lift)), out, Y, n]; }) });
  const keys = curve([[0, PAGES.open], ...turn, [down, 180 - PAGES.open], [down + .02, PAGES.open], [99, PAGES.open]]), leaf = (i, time) => { const t = time - (again.findLast(s => time >= s) ?? again[0] ?? 1e9); if (t <= turn[0][0] || t >= turn.at(-1)[0]) return keys(t) * R; const [o, X, , Z] = book(i), h = see.hand(i, "R"), q = K.Hand.hold(K.Hand.POSES.pinch, { what: "card", size: [.3, .01, .13] }).at, d = sub(h.to(q), o); return Math.atan2(dot(d, Z), dot(d, X)); }; // while the fingers have it, it is where they are
  const { wide, tall: high } = PAGES, cover = { colour: "#c0654a", order: 0 }, paper = { colour: "#fbf6e8", order: 0 };
  return [...[1, -1].flatMap(s => [half(s, [wide + .006, high + .01, .004], -.006, cover), half(s, [wide, high, .008], 0, paper)]), half(1, [wide, high, .0012], .006, paper, leaf)];
};
// a chair under somebody who sits: the seat touches the thighs, the back stands behind him. i0 = the frame it is measured in
const chair = (K, see, i0 = 0) => {
  const p = see.at(i0), hip = mean(p["Thigh.L"], p["Thigh.R"]), k = Math.min(1, Math.hypot(...sub(p["Shin.L"], p["Thigh.L"])) / .29), top = hip[2] - .085 * k, y = hip[1]; // k: a child gets a child's chair, as deep as its thighs are long. On a big one the legs would go through the seat
  const WOOD = { form: "box", colour: "#d9a066", top: "#e6b780", order: -1 }, box = ([w, d, h], x, yy, z, more) => ({ ...WOOD, size: [w * k, d * k, h], at: [[hip[0] + x * k, y + yy * k, z], ...FLAT], ...more }), leg = top - .03;
  return [...[-.19, .19].flatMap(x => [box([.035, .035, leg], x, .15, leg / 2, { order: -2 }), box([.035, .035, leg], x, -.22, leg / 2, { order: -2 }), box([.035, .03, .4 * k], x, .17, top + .2 * k)]), box([.42, .025, .14 * k], 0, .17, top + .34 * k), box([.44, .42, .035], 0, -.04, top - .0175)];
};
// a table as high as the hands lie, a sheet of paper under them, and the pen. from, to: the frames in which the hand writes; mid = the frame in which it is in the middle of the paper
const PEN = { what: "pen", size: [.06, .8, .06] }, desk = (K, see, { i0 = 0, mid: m = Math.round(2.6 * see.fps), from = 0, to = see.frames } = {}) => { const h = see.hand(i0, "L"), top = h.from[2] - .022, pen = see.each(i => see.held(i, "R", PEN, "pen")), tip = pen.map(([o, , , up]) => add(o, up, -.8 * .0755)), mid = tip[m], a = 14 * R, turned = [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]], low = Math.min(...tip.slice(from, to).map(q => q[2])) - .001, WOOD = { form: "box", colour: "#c98d54", top: "#dfae74", order: -1 }, y = h.from[1] - .06;
  return [...chair(K, see, i0), ...[-.43, .43].flatMap(x => [y + .14, y - .3].map(yy => ({ ...WOOD, size: [.04, .04, low - .03], at: [[x, yy, (low - .03) / 2], ...FLAT], order: -2 }))), { ...WOOD, size: [.95, .56, .03], at: [[0, y - .08, low - .016], ...FLAT] }, { form: "box", size: [.2, .27, .001], ink: .4, colour: "#fffdf6", at: [[mid[0] + .05, mid[1] - .02, low], ...turned], order: 0, lines: [-.09, -.06, -.03].map(v => [[-.08, v, .001], [.08, v, .001]]) }, { form: "round", size: [.0095, .0095, .12], narrow: .5, colour: "#3b4f73", order: 1, at: pen }]; };
const phoneOf = s => (K, see) => [{ form: "box", size: [.078, .155, .009], round: .012, colour: "#2f323a", top: "#c4e3ee", order: 1, at: see.each(i => { const [o, , out, up] = see.held(i, s, { what: "phone", size: [1.03, .06, .52] }, "type"), [X, Y, Z] = frame(up, out); return [add(add(o, X, .0), Y, 0), X, Y, Z]; }) }];
// our own baby (src/drawing/baby.js), asleep in its sleepsuit: the head lies in the bend of the left elbow, a little higher than the seat, the back on the left forearm, and the right hand is under the seat and the legs. It looks up and a little to the front
const BABY = { form: "baby", pose: "carried", big: 1.25, order: 1, who: { age: 2, skin: "#b57c55", hair: "#2b2022", style: "fuzz", wear: "suit", top: "#f3d99b", cap: { colour: "#8dbccb", kind: "hat" } } };
// placed in frame i0 with the arms low, as arm film 24 begins. lifted: frame i0 has the arms as in "carry"; there the baby lies 6 cm higher on the hand, as in that film once the arms are up (else the hand comes out through its tummy)
const LIFTED = [.02, .0085, -.057], LIES = [[-.1086, -.0057, .9941], [-.9048, -.4135, -.1012], [.4117, -.9105, .0398]]; // in the axes of the left hand, measured in film 24
const baby = (K, see, i0 = 0, lifted = false) => {
  const E = see.at(i0)["Forearm.L"], head = unit([.95, .12, .12]), [front] = frame(head, [-.3, -.75, .65]), left = cross(head, front), hips = [E[0] - .335, E[1] - .145, E[2] + .072];
  let at = [hips, left, front.map(v => -v), head]; if (lifted) { const A = see.hand(i0, "L"), room = q => sum(...[A.x, A.y, A.z].map((a, k) => a.map(v => v * q[k]))); at = [add(hips, room(LIFTED)), ...LIES.map(room)]; }
  return [{ ...BABY, at: see.each(carried(see, "L", i0, at)) }];
};

// ---------- arms by name in a plan
//   arms: [[second, name, { ...more }], ...]     name = a line of Reach.EVERYDAY, or { R: "cup", L: "heart" }: each arm its own (a name, or a target of Reach). "hang" gives the arms back to the plan: they hang, swing and gesture
//   more = in: seconds until the arms are there (.9)     nod: degrees the head goes down to look at it (book, phone, write and carry do it by themselves; 0 = no)     empty: true = nothing in the hands
//          book: turn: [2, 5] = in these seconds a page is turned     cup, phone, book: colour     carry: baby: { skin, hair, top, cap, ... } = the words of src/drawing/baby.js
//   What the hands hold is there as long as the line goes on. Lines that sit (lap, knees, write), or sits: true beside the person: the person sits on a chair for the whole film
const IN = .9, LOOKS = { book: { nod: 21, forward: 2 }, phone: { nod: 21, forward: 2 }, write: { nod: 14, look: -6 }, carry: { nod: 17, look: 12, forward: -3 } }, HOLDS = { book: "book", phone: "phone", write: "desk", cup: "cup", give: "cup", carry: "baby" };
const TURN = [[1, 14], [1.22, 34], [1.44, 58], [1.66, 84], [1.88, 108]], FALLS = 2.25, BACK = [[2.12, 84], [2.35, 42], [2.58, 14]], leafAt = curve([...TURN, ...BACK]); // a page: it stands so many degrees, one second after the hand has it. BACK: the hand without the page
const said = (p, t, e) => { throw Error(`An arm that no person can make.\n${p.id || p.who}, ${t.toFixed(1)} s: ${e.message}`); };
// Reach.EVERYDAY was made on one body. On bun (broad chest, short arms) these hands would tilt further to the thumb than a wrist goes, so there the fingers point a little lower
const FITS = { bun: { heart: { R: { point: [-.955, -.07, .05] } }, lap: { R: { point: [-.76, .65, -.15] }, L: { point: [-.66, .7, -.15] } } } };
// the plan's lines, with what each arm does: { t, in, more, R: { name, q }, L: ... }. No q = the arm belongs to the plan
function linesOf(K, p, seconds) {
  const E = K.Reach.EVERYDAY, no = text => { throw Error(`${p.id || p.who}, arms: ${text}`); }, list = p.arms || (p.sits ? [[0, "lap"]] : []); if (!Array.isArray(list)) no('a list of [second, name], as in [[0, "book"], [4, "hang"]]');
  const known = n => { if (!E[n]) no(`there is no "${n}". There are: ${Object.keys(E).join(", ")}. Or a target of your own: { R: { at, point, palm, hand } } (src/skeleton/reach.js)`); return n; };
  const lines = list.map((line, i) => {
    if (!Array.isArray(line) || !(line[0] >= 0) || !(line[0] >= (list[i - 1]?.[0] ?? 0))) no(`line ${i + 1} is ${JSON.stringify(line)}; it must be [second, name], and the seconds go up`); const [t, what, more = {}] = line, o = { t, more };
    for (const k in more) if (!["in", "nod", "empty", "turn", "colour", "baby"].includes(k)) no(`"${what}" does not know "${k}". It knows in, nod, empty, turn, colour, baby`);
    if (more.turn !== undefined && !(Array.isArray(more.turn) && more.turn.every(s => s >= 0))) no(`"${what}", turn: a list of seconds, as in turn: [2, 5]. It is ${JSON.stringify(more.turn)}`);
    for (const s of P.SIDES) { let v = typeof what === "string" ? (known(what), what) : what?.[s]; if (v === undefined || v === "hang") { o[s] = {}; continue; } if (typeof v !== "string") { o[s] = { name: "", q: v }; continue; } const h = E[known(v)][s] ? s : typeof what === "string" ? "" : E[v].R ? "R" : "L"; o[s] = h ? { name: v, q: { ...E[v][h], ...FITS[p.who]?.[v]?.[h] } } : {}; }
    if (typeof what === "string") o.name = what; else if (!what || typeof what !== "object" || !P.SIDES.some(s => what[s])) no(`${JSON.stringify(what)} is not the name of what the arms do`); return o;
  });
  lines.forEach((l, i) => { l.in = l.t === 0 ? 0 : Math.max(.05, Math.min(l.more.in ?? IN, (lines[i + 1]?.t ?? 1e9) - l.t)); }); lines.sits = !!p.sits || lines.some(l => P.SIDES.some(s => E[l[s].name]?.sits)); lines.desk = lines.some(l => l.R.name === "write" && !l.more.empty); return lines;
}
function over(K, go, p, seconds) {
  const { Reach, Rig } = K, { soft } = Rig, lines = linesOf(K, p, seconds), o = { funnyArms: !!p.funnyArms }, elbows = new Map(), a = p.plan?.walk; if (!lines.length) return go;
  if (lines.sits) { const s = go.at(0), z = go.at(seconds); if (Math.hypot(s.x - z.x, s.z - z.z) > .02) throw Error(`${p.id || p.who}, arms: somebody who sits cannot walk through the film. Take the walk out, or the lines lap, knees and write`); }
  // an elbow that nobody gave is looked for once, and stays: then it never changes its mind
  const fixed = (pose, s, key, q) => { if (!q.at || q.elbow) return q; const k = s + key; if (!elbows.has(k)) elbows.set(k, Reach.arm(pose, s, q, 1, o).target.elbow); return { ...q, elbow: elbows.get(k) }; };
  const taps = { R: [.3, .85, 1.2, 1.85], L: [.55, 1.05, 1.55, 2.1] }, tap = (s, t) => ["type", "tap", Math.max(0, ...taps[s].map(k => 1 - soft(.03, .12, Math.abs((t + 2.4) % 2.4 - k))))];
  const target = (l, s, t, pose) => { // what this arm wants of this line at second t: a target that lives a little
    const { name, q } = l[s], on = t - l.t - l.in; if (!q) return null; let now = fixed(pose, s, l.t + name, q);
    if (name === "wave") return { ...now, bend: 108 + 14 * Math.sin(2 * Math.PI * on / .5) * soft(-.25, .1, on), thumb: now.thumb - 5 * Math.cos(2 * Math.PI * on / .5) * soft(-.25, .1, on) };
    if (name === "phone" && on > 0) return { ...now, hand: tap(s, on) };
    if (name === "write" && s === "R") { const u = ((on % 2.9) + 2.9) % 2.9, x = u < 2.3 ? -.035 + .06 * u / 2.3 : .025 - .06 * soft(2.35, 2.85, u), up = .014 * soft(2.3, 2.45, u) * (1 - soft(2.75, 2.9, u)), near = u < 2.3 ? .004 * Math.cos(8 * Math.PI * u) : .004 * (1 - 2 * soft(2.3, 2.9, u)) * -1; return on > 0 ? { ...now, at: [q.at[0] + x, q.at[1] - near, q.at[2] + up] } : { ...now, at: [q.at[0] - .035, q.at[1] + .004, q.at[2]] }; }
    return now;
  };
  const leaves = a => { const all = [14, 34, 58, 84, 108]; return all.map(d => [d, BOOK.leaf(K, d)]); }; let leafElbow;
  const page = (pose, l, t) => { // the right hand turns a page
    const s = (l.more.turn || []).findLast(q => t >= q - .4); if (s === undefined || t > s + 2) return pose; const u = soft(s - .4, s, t) * (1 - soft(s + 1.58, s + 2, t)), d = leafAt(t - s + 1); leafElbow ||= curve3(leaves().map(([d, q]) => [d, Reach.arm(pose, "R", q, 1, o).target.elbow]));
    const next = Reach.both(pose, { R: { ...BOOK.leaf(K, d), elbow: leafElbow(d) } }, u, o); return { ...next, Shape: { ...next.Shape, R: { hand: ["pages", "pinch", soft(s - .3, s - .05, t) * (1 - soft(s + 1.5, s + 1.95, t))], w: 1 } } };
  };
  const look = (l, k) => k === "nod" && l.more.nod !== undefined ? l.more.nod : Math.max(...P.SIDES.map(s => Math.abs(LOOKS[l[s].name]?.[k] || 0))) * Math.sign(LOOKS[l.L.name]?.[k] || LOOKS[l.R.name]?.[k] || 0);
  return { ...go, at: t => {
    const s = go.at(t), i = lines.findLastIndex(l => l.t <= t), l = lines[i], from = lines[i - 1], u = l ? l.in ? soft(l.t, l.t + l.in, t) : 1 : 0; let pose = lines.sits ? sit(s.pose, lines.desk ? { ...SIT, feet: .3 } : SIT) : s.pose;
    const add2 = (n, k, v) => { if (!v) return; const go = [...(pose[n]?.go || [0, 0, 0])]; go[k] += v / 2; pose = { ...pose, [n]: { ...pose[n], go } }; };
    if (l) for (const [k, bones, axis] of [["nod", ["Neck", "Head"], 0], ["look", ["Neck", "Head"], 2], ["forward", ["Spine", "Chest"], 0]]) { const v = (from ? look(from, k) : 0) * (1 - u) + look(l, k) * u; for (const n of bones) add2(n, axis, v); } if (lines.desk) for (const n of ["Spine", "Chest"]) add2(n, 0, 7);
    if (l) try {
      for (const h of P.SIDES) {
        const a = from && target(from, h, t, pose), b = target(l, h, t, pose), to = (q, k) => { if (k > 0) pose = Reach.both(pose, { [h]: q }, k, o); };
        if (a && !b) to(a, 1 - u); else if (b) { if (a && u < 1) to(a, 1); to(b, u); if (a && u < 1) pose = { ...pose, Shape: { ...pose.Shape, [h]: { hand: [a.hand || "idle", b.hand || "idle", u], w: 1 } } }; }
      }
      if (l.R.name === "book" && u === 1) pose = page(pose, l, t);
    } catch (e) { if (o.funnyArms || !/degrees|arm|elbow|wrist|shoulder/.test(e.message)) throw e; said(p, t, e); }
    return { ...s, pose };
  } };
}
const curve3 = keys => { const f = [0, 1, 2].map(i => curve(keys.map(([t, v]) => [t, v[i]]))); return t => f.map(g => g(t)); };
// what lies in the hands of person p, and the chair and the table: the words of `things` in MOVEMENT-FILE.md
function things(K, see, p, seconds) {
  const lines = linesOf(K, p, seconds), { fps, frames } = see, out = [], at = t => Math.max(0, Math.min(frames - 1, Math.round(t * fps))), tidy = v => Array.isArray(v) ? v.map(tidy) : typeof v === "number" ? +v.toFixed(4) : v;
  // runs: the lines after each other in which the same thing is in the same hand
  const runs = []; lines.forEach((l, i) => { const end = lines[i + 1]?.t ?? seconds; if (end <= l.t || l.more.empty) return; const seen_ = {}; for (const h of P.SIDES) { const what = HOLDS[l[h].name]; if (!what) continue; const s = what === "cup" ? h : what === "phone" ? (l.R.name === "phone" ? "R" : "L") : what === "baby" ? "L" : "both"; if (seen_[what + s]) continue; seen_[what + s] = 1; const last = runs.find(r => r.what === what && r.s === s && r.end === l.t); if (last) { last.end = end; last.lines.push(l); } else runs.push({ what, s, start: l.t, end, lines: [l] }); } });
  if (lines.sits && !lines.desk) out.push(...chair(K, see));
  for (const { what, s, start, end, lines: own } of runs) {
    const l = own[0], i0 = at(l.t + l.in), colour = own.find(q => q.more.colour)?.more.colour, soft = K.Rig.soft; let made;
    if (what === "baby") { if (start > 0 || end < seconds) throw Error(`${p.id || p.who}, arms: the baby is there from the first second to the last: arms: [[0, "carry"]]. For arms that carry nothing: { empty: true }`); const mine = own.find(q => q.more.baby)?.more.baby; made = baby(K, see, i0, true).map(b => ({ ...b, who: { ...b.who, ...mine } })); }
    if (what === "cup") made = cup(s, 14, colour ? { ...CUP, colour } : CUP)(K, see);
    if (what === "phone") made = phoneOf(s)(K, see).map(q => ({ ...q, ...(colour ? { colour } : {}) }));
    if (what === "book") made = openBook(TURN, FALLS, i0, own.flatMap(q => q.more.turn || []).map(t => t - 1))(K, see).map(q => colour && q.colour === "#c0654a" ? { ...q, colour } : q);
    if (what === "desk") made = desk(K, see, { i0, mid: at(l.t + l.in + 1.4), from: i0, to: at(end) + 1 });
    if (what === "desk") out.push(...made.slice(0, -1)), made = made.slice(-1); // the table stays, the pen comes and goes with the writing
    const grow = start > 0 || end < seconds ? { grow: see.each((_, t) => +((start > 0 ? soft(start, start + .25, t) : 1) * (end < seconds ? 1 - soft(end, end + .25, t) : 1)).toFixed(3)) } : {}; out.push(...made.map(q => ({ ...q, ...grow })));
  }
  return out.map(q => ({ ...q, at: tidy(q.at), ...(q.lines ? { lines: tidy(q.lines) } : {}) }));
}
module.exports = { over, things, linesOf, curve, sit, SIT, sub, add, dot, unit, cross, sum, seen, FLAT, CUP, round, cup, BOOK, openBook, chair, desk, phoneOf, baby };
