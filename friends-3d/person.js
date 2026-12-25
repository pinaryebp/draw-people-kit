// One person of the cast as a 3D skeleton: where every joint is in the rest pose, in metres. Used by make-joints.js (the table) and move.js (the films), so both say the same.
//   const { load, person } = require("./person.js"), K = load(), bun = person(K, "bun")
//   bun.joints["Forearm.L"] = { start: [x, y, z], end: [x, y, z], parent: "UpperArm.L" }     bun.head = { eyes: [x, y, z], scale }
// x = the person's own left, y = behind them, z = up, 0 = the floor between the feet: the same axes as Blender with the front to -Y.
// Nothing here is typed by hand but the measures of the 3D heads and of a 3D sweater (THEIRS, TRUNK): bones from src/skeleton, arms, hands and heads as src/drawing/flat.js draws them.
const fs = require("fs"), path = require("path"), vm = require("vm"), ROOT = path.join(__dirname, "..");
const PEOPLE = ["bun", "quiff", "long", "broad"], SIDES = ["L", "R"], FINGERS = ["Index", "Middle", "Ring", "Little"];

function load() {
  const K = require(path.join(ROOT, "tools/kit.js")).load(ROOT), run = (f, name) => vm.runInContext(fs.readFileSync(path.join(ROOT, "src", f), "utf8") + `\n;window.${name}=${name}`, K.box, { filename: f });
  run("drawing/hand-rig.js", "HandRig"); run("skeleton/talk.js", "Talk"); run("skeleton/reach.js", "Reach");
  K.People.cast.headscarf ??= { ...K.People.cast.bun, name: "Headscarf" }; // she has a body of her own (src/skin) but is not in the cast of the flat people: there her bones are those of bun
  for (const k in K.People.young) K.People.cast[k] ??= { ...K.People.young[k], portrait: { ...K.People.young[k].portrait, hair: "short" } }; // the children: only their name counts here, their bones are in friends-3d/bodies.js
  return { ...K, HandRig: K.box.HandRig, Talk: K.box.Talk, Reach: K.box.Reach, bones: vm.runInContext("RIG_DATA.bones", K.box) };
}
const add = (a, b, t = 1) => a.map((v, i) => v + b[i] * t), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = v => Math.hypot(...v), unit = v => v.map(a => a / (len(v) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// the hand of a person, as flat.js draws it (its lines `palm` and `slimH`): palm = the length of a palm in metres, slim = thick or slim fingers
function handOf(who) {
  const B = who.broad || 0, lim = (v, a, z) => Math.max(a, Math.min(z, v)), slim = who.slimHands ?? .75 + (.5 - .75) * B;
  return { palm: .0755 * (1 + .07 * B) * lim(who.handSize ?? 1, .8, 1.25), slim: who.handThick ? lim(slim - .45 * lim(who.handThick, -1, 1), .2, 1.15) : slim };
}
// the 20 spots of a hand in a pose of hand.js: 4 for each finger (knuckle, two joints, tip), the thumb last. x = the thumb side, y = along the fingers, z = the back of the hand, 1 = a palm. hand.js tells them as they land in a picture, so two pictures give all three
const flatSpots = (K, shape, slim) => Array.from({ length: 20 }, (_, i) => {
  const from = d => K.Hand.joint(shape, i, { f: [0, 1, 0], d, side: "L", unit: 1, age: 0, slim }), [x, y] = from([0, 0, 1]), [z] = from([1, 0, 0]); return [x, -y, z];
});
// the same in the space of the person: H = the wrist, f = where the fingers point, d = where the back of the hand looks
function handAt(K, who, s, shape, H, f, d) {
  const { palm, slim } = handOf(who), y = unit(f), z = unit(add(d, y, -dot(d, y))), x = cross(y, z).map(v => s === "R" ? -v : v), P = flatSpots(K, shape, slim).map(p => H.map((v, i) => v + palm * (x[i] * p[0] + y[i] * p[1] + z[i] * p[2])));
  return { P, x, y, z, palm };
}
// the names of those 20 spots as bones: [name, first spot, last spot]. Thumb3 is a joint more than the skeleton has: without it a thumb cannot lie across a fist
const HAND = [...FINGERS.flatMap((n, i) => [1, 2, 3].map(j => [n + j, i * 4 + j - 1, i * 4 + j])), ...[1, 2, 3].map(j => ["Thumb" + j, 15 + j, 16 + j])];

// ---- the heads. drawn = chin and top of the hair in face.js, seen from the front, in its drawing units (850 to a metre), from the line of the eyes. The knot of the bun does not count.
const outline = (code, name) => { const m = code.match(new RegExp(`const ${name} = (\\[\\[.*?\\]\\]);`)); if (!m) throw Error(`face.js no longer has the outline ${name}`); return JSON.parse(m[1]); };
function drawnHead(hair) {
  const code = fs.readFileSync(path.join(ROOT, "src/drawing/face.js"), "utf8"), face = JSON.parse(code.match(/const FACE = steps\(\s*\[0, (\[\[.*?\]\])\]/)[1]), low = Math.max(...face.map(p => p[1])), lift = +code.match(/const lift = y => y > 36 \? 36 \+ \(y - 36\) \* ([.\d]+)/)[1];
  return { chin: 36 + (low - 36) * lift, top: -Math.min(...outline(code, { bun: "BUN0", short: "SHORT0", long: "NEAR0" }[hair]).map(p => p[1])) };
}
// theirs = the same two measures of the 3D heads, in pixels of their sheets (100 to a Blender metre): chin = the lowest slice of FACE, top = CAP (bun) or the top of the front picture
// the trunk of Quiff in his sweater, from the middle of the chest, 1 = from shoulder to shoulder. Used for a table that brings no `trunk` of its own
const TRUNK = { side: .48, front: .39, back: .39 };
const THEIRS = { bun: { chin: 79.4, top: 105.5 }, quiff: { chin: 86.1, top: 117.5 }, long: { chin: 80, top: 110 }, broad: { chin: 88, top: 114.5 }, headscarf: { chin: 80, top: 110 }, six: { chin: 68, top: 102 }, ten: { chin: 72, top: 110 }, toddler: { chin: 70, top: 104 }, baby: { chin: 72, top: 102.5 } };
// the axis their head turns round, seen from ours: metres to the front. There the middle between forehead and back of the hair lies on the same spot as in our side view (BUN90: hair from 78 behind to a forehead 103 before the axis)
const AXIS = .019, EYES = 1.538;

function person(K, name) {
  const who = K.People.cast[name]; if (!who) throw Error(`There is no "${name}" in the cast. There are: ${Object.keys(K.People.cast).join(", ")}.`);
  const tall = who.tall, B = who.broad || 0, names = K.Rig.bones, at = Object.fromEntries(K.Rig.drawn({}, ...names).map((w, i) => [names[i], w.at])), real = p => p.map(v => v * tall), arms = K.look(who, { pose: {}, turn: 0 }), J = {};
  const put = (n, start, end, parent) => J[n] = { start: real(start), end: real(end), parent };
  const parent = Object.fromEntries(K.bones.map(b => [b.n, b.p < 0 ? null : K.bones[b.p].n]));
  // the head
  const h = { drawn: drawnHead(who.portrait.hair), theirs: THEIRS[name] }, size = (1 - .07 * B) * (who.headSize ?? 1) / 850, scale = h.theirs && (h.drawn.chin + h.drawn.top) * size / (h.theirs.chin + h.theirs.top) * 100; // metres (of size 1) for one Blender metre of theirs
  const head = { eyes: real([0, -AXIS, EYES]), scale: scale * tall, tall: (h.drawn.chin + h.drawn.top) * size * tall, chin: real([0, 0, EYES - h.drawn.chin * size])[2], top: real([0, 0, EYES + h.drawn.top * size])[2] };
  for (const [n, e] of [["Root", "Hips"], ["Hips", "Spine"], ["Spine", "Chest"], ["Chest", "Neck"], ["Neck", "Head"]]) put(n, at[n], n === "Root" ? [0, 0, .1] : at[e], parent[n]);
  put("Head", at.Head, [0, at.Head[1], head.top / tall], parent.Head); put("FACE", at.FACE, add(at.FACE, [0, -.05, 0]), parent.FACE);
  for (const s of SIDES) {
    const m = s === "L" ? 1 : -1, A = arms[s], q = n => n + "." + s, H = handAt(K, who, s, K.Hand.POSES.open, A.H, A.f, A.d);
    put(q("Clavicle"), at[q("Clavicle")], A.S, "Chest"); put(q("UpperArm"), A.S, A.E, q("Clavicle")); put(q("Forearm"), A.E, A.H, q("UpperArm")); put(q("Hand"), A.H, H.P[4], q("Forearm"));
    for (const [n, a, z] of HAND) put(q(n), H.P[a], H.P[z], /1$/.test(n) ? q("Hand") : q(n.slice(0, -1) + (n.slice(-1) - 1)));
    put(q("Thigh"), at[q("Thigh")], at[q("Shin")], "Hips"); put(q("Shin"), at[q("Shin")], at[q("Foot")], q("Thigh")); put(q("Foot"), at[q("Foot")], at[q("Toe")], q("Shin"));
    put(q("Toe"), at[q("Toe")], [m * .14, -.205, .02], q("Foot")); // the tip of the shoe: the spot the feet stand on in rig.js (SOLE)
  }
  return { name, who, tall, joints: J, head, hand: handOf(who), hands: Object.fromEntries(SIDES.map(s => { const { x, y, z } = handAt(K, who, s, K.Hand.POSES.open, arms[s].H, arms[s].f, arms[s].d); return [s, { thumb: x, fingers: y, back: z }]; })) };
}
module.exports = { load, person, THEIRS, TRUNK, handOf, handAt, flatSpots, HAND, PEOPLE, SIDES, FINGERS, ROOT, vec: { add, dot, len, unit, cross } };
