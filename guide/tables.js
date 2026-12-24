// Reads the names and numbers of everybody and everything out of src/, without a browser. tools/guide.js writes them to data/ and puts them on the pages of the field guide.
// Nothing here is typed over from the code. What stands here in words is only the meaning of a name. A name in the code that has no meaning here stops the tool and says so.
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const FILES = ["skeleton/rig-data", "skeleton/rig", "skeleton/acting", "skeleton/moves-data", "skeleton/moves", "skeleton/keys", "skeleton/talk", "skeleton/joints", "skeleton/reach", "drawing/face", "drawing/engine", "drawing/hand", "drawing/hand-rig", "drawing/flat", "drawing/people"];
const WORDS = ["Rig", "Act", "Moves", "Talk", "Joints", "Reach", "Face", "Hand", "HandRig", "Flat", "People"];

async function load() {
  const box = vm.createContext({ console, Response, Blob, DecompressionStream, atob, btoa, URL, OffscreenCanvas: class {} });
  vm.runInContext(FILES.map((f) => read(`src/${f}.js`)).join("\n;\n") + `\n;Object.assign(globalThis, { ${WORDS.join(", ")} });`, box);
  await box.Rig.ready;
  return { ...box, Ink: require("../tools/look.js").load().Ink };
}

// ---- small helpers
const r = (v, n = 1) => { const k = 10 ** n, q = Math.round(v * k) / k; return q === 0 ? 0 : q; }, cm = (v) => r(v * 100);
// a list inside a file that the file does not hand out: const NAME = [ ... ]
function inside(file, name) {
  const code = read(file), at = new RegExp(`\\b${name}\\s*=\\s*(?=[\\[{])`).exec(code); if (!at) throw Error(`guide: ${file} has no "${name}" any more. Correct guide/tables.js`);
  let i = at.index + at[0].length, deep = 0; const from = i;
  do { if ("[{(".includes(code[i])) deep++; if ("]})".includes(code[i])) deep--; i++; } while (deep);
  return vm.runInNewContext("(" + code.slice(from, i) + ")");
}
// the words of a list and the meaning of each: both must have the same names
function told(what, names, words) {
  const without = names.filter((n) => !(n in words)), gone = Object.keys(words).filter((n) => !names.includes(n));
  if (without.length) throw Error(`guide: ${what}: new in the code, still without a meaning in guide/tables.js: ${without.join(", ")}`);
  if (gone.length) throw Error(`guide: ${what}: no longer in the code, take it out of guide/tables.js: ${gone.join(", ")}`);
  return (n) => words[n];
}

const BONES = { Root: "the floor between the feet", Hips: "pelvis", Spine: "lower back", Chest: "ribs", Neck: "low neck", Head: "head", FACE: "the face", Clavicle: "shoulder end", UpperArm: "upper arm", Forearm: "forearm", Hand: "hand", Index: "index finger", Middle: "middle finger", Ring: "ring finger", Little: "little finger", Thumb: "thumb", Thigh: "thigh", Shin: "shin", Foot: "foot", Toe: "toes" };
const LIMIT_WORDS = {
  "collar.up": "shoulder end up (+) and down (-)", "collar.forward": "shoulder end to the front (+) and back (-)", "shoulder.back": "arm behind the body", "shoulder.across": "arm across the chest", "shoulder.twist": "arm turned outward (+) and inward (-)", "elbow.bend": "elbow bends",
  "forearm.palmUp": "palm turns up (+) and down (-)", "wrist.back": "wrist to the back of the hand (+) and to the palm (-)", "wrist.thumb": "wrist to the thumb (+) and to the little finger (-)",
  "fingers.knuckle": "finger root bends", "fingers.middle": "middle joint bends", "fingers.tip": "end joint bends", "fingers.spread": "fingers spread", "fingers.sideways": "outer joints go sideways", "fingers.turn": "a finger turns round itself",
  "thumb.side": "thumb to the side", "thumb.front": "thumb in front of the palm", "thumb.middle": "outer thumb joints bend",
  "hip.forward": "thigh forward (+) and back (-)", "hip.out": "thigh out (+) and across (-)", "hip.twist": "leg turned out (+) and in (-)", "knee.bend": "knee bends", "ankle.up": "foot up (+) and down (-)", "ankle.soleIn": "sole in (+) and out (-)", "ankle.turn": "foot turned out (+) and in (-)", "toes.up": "toes up (+) and down (-)", "toes.side": "toes sideways",
  "pelvis.side": "pelvis slanted", "lowerBack.forward": "lower back forward (+) and back (-)", "lowerBack.side": "lower back sideways", "lowerBack.turn": "lower back turns", "ribs.forward": "ribs forward (+) and back (-)", "ribs.side": "ribs sideways", "ribs.turn": "ribs turn", "back.turn": "the whole back turns",
  "neck.forward": "chin down (+) and up (-)", "neck.turn": "head turns", "neck.side": "head tilts", "neckTop.forward": "top of the neck, down (+) and up (-)", "neckTop.side": "top of the neck tilts", "neckTop.turn": "top of the neck turns", "neckLow.forward": "low neck, down (+) and up (-)", "neckLow.side": "low neck tilts", "neckLow.turn": "low neck turns" };
const SHAPE_WORDS = {
  open: "flat and open, fingers apart", palm: "open, seen from the palm", looseC: "a loose C, index finger longer", point: "points with the index finger", fist: "closed fist", fistSlim: "closed fist, for slim fingers", table: "lies flat on a table", pointSide: "points sideways", press: "one finger presses", relax: "loose, a little bent", rest: "hangs beside the body", restB: "hangs, a little more bent", idle: "at rest, thumb a little apart", hanging: "hangs down", palmUp: "palm up, at rest", looseCurl: "loose, half closed", onTable: "rests on a table", fright: "fingers wide, a fright", walk: "half closed, for walking", cup: "round something small", peace: "two fingers up", thumbUp: "thumb up", fistTight: "tight fist", wave: "waves", pinch: "holds something flat", stroke: "strokes a cat", gather: "end of a stroke, tips close", type: "types, thumb waits", tap: "types, thumb touches", onePhone: "a phone in one hand", wrap: "round a cup or a bottle", mugHandle: "through the handle of a mug", book: "holds a closed book", pages: "holds an open book, with a mate", openBook: "an open book in one hand", pen: "holds a pen", hook: "carries a bag", ball: "round an apple", flat: "palm on palm", clapR: "claps, the right hand", clapL: "claps, the left hand", onArm: "lies on the other arm", over: "lies over the other hand", under: "lies under the other hand", eyes: "covers the eyes", cheek: "lies on the cheek", ok: "thumb and index make a ring", claw: "a claw, tiger hands", three: "counts three", four: "counts four",
  together: "two fingers side by side: this way, politely", beckon: "come here, with one finger", call: "call me: thumb and little finger out", love: "I love you, in American sign language", promise: "a promise with the little finger", offer: "a soft open hand that shows, gives or asks", softPoint: "a friendly point, the other fingers loose", looseFist: "a loose fist: thinking, a knock, a run" };
const TARGET_WORDS = { hello: "waves hello", stop: "stop, the palm to us", point: "over there", pointUp: "one thing, or up there", thisWay: "this way, please", offer: "shows, gives or asks", shrug: "I do not know", thumbUp: "good!", ok: "just right", peace: "two fingers up", love: "I love you", beckon: "come here", call: "call me", listen: "the hand behind the ear", think: "the hand at the chin", high: "up high: a shelf, or hurray", reachOut: "to a thing in front", shake: "nice to meet you", guard: "fists up" };
const TWO_ARMS = ["shrug", "guard"]; // these need the left and the right arm
const LINE_WORDS = { eye: "round the eye", iris: "the coloured ring", lid: "the line above the eye", brow: "eyebrow", nose: "bridge of the nose", wing: "sides of the nose", nostril: "nostril", undernose: "under the nose", mouth: "between the lips", lipTop: "upper lip", lipLow: "lower lip", ear: "ear", cheek: "red of the cheeks", lens: "glasses", face: "outline of the face", beard: "outline of the beard", beardTop: "edge of the beard on the cheek", bun: "hair of a bun", knot: "the bun itself", lock: "loose strand", short: "short hair", long: "long hair, our side", longFar: "long hair, far side", curly: "curls, our side", curlyFar: "curls, far side", scarf: "headscarf, our side", scarfFar: "headscarf, far side", neck: "neck, our side", nape: "neck, far side", collar: "collar", neckline: "opening of the neck", wrap: "scarf round the neck", shoulder: "shoulder", topSide: "sides of the top", topFront: "chest and belly, from the side", topBack: "back, from the side", hem: "lower edge of the top", sleeve: "upper edge of the sleeve", sleeveIn: "lower edge of the sleeve", cuff: "cuff", hips: "hips", legOut: "leg, outside", legIn: "leg, inside", legFront: "leg, front", legBack: "leg, behind", turnup: "turn-up of the trousers", shoe: "shoe, heel to toe", shoeSide: "shoe, how wide" };
const CUFF_WORDS = { knit: "a ribbed cuff, for a knitted top", hoodie: "a ribbed cuff, for a hoodie", hem: "a loose edge with one row of stitches" }, SLEEVE_WORDS = { normal: "a bit of bare wrist shows", long: "covers the wrist. A headscarf brings it by itself", pushed: "pushed up a little: more bare arm" };
const FACE_WORDS = { turn: "head turns, + is to the right of the picture (degrees)", nod: "chin down +, up - (degrees)", tilt: "head tilts, + is its top to the right of the picture (degrees)", gaze: "where the eyes look [sideways, up or down] (degrees)", eyes: "0 closed, 1 open, more is wide", smile: "- is sad, + is glad", cheek: "cheeks come up", brows: "brows up +, down -", jaw: "chin goes down", frown: "brows come together", wide: "mouth gets wider", crook: "a crooked mouth", part: "lips apart, for speech", round: "lips forward: an O", press: "lips tight: mm", bite: "teeth on the lower lip: ff", tongue: "tongue up: ll", inner: "inner end of the brows", tail: "outer end of the brows", squint: "happy eyes, the lower lid comes up", droop: "outer corner of the lid hangs", open: "mouth open in a laugh" };
const THING_WORDS = { wrap: "round it", pinch: "thumb and two fingers", type: "two hands, thumbs over it", mugHandle: "through the handle", book: "thumb on top", openBook: "open on the hand", pen: "as a pen", hook: "hangs on the fingers", ball: "round it, from below" };

// the first lines of face.js say how far every control goes: "smile -1..1", "jaw 0..1". A name without numbers there has none here
function faceRanges() {
  const text = read("src/drawing/face.js"), from = text.indexOf("face   { turn"), block = text.slice(from, text.indexOf("Face.MOUTHS has ready", from)).replace(/\n\/\/\s*/g, " ").replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, " ");
  const out = {}; for (const part of block.slice(block.indexOf("{") + 1).split(/[,{}]/)) { const m = /^\s*([a-z]+)(?:\s+(-?[\d.]+?)\.\.(-?[\d.]+))?/.exec(part); if (m && !["y"].includes(m[1]) && !(m[1] in out)) out[m[1]] = m[2] === undefined ? ["", ""] : [+m[2], +m[3]]; }
  return out;
}

// how long an act really moves: play it, play the same person without it, and look when they are the same again
function lengthOf({ Act }, name, more = {}) {
  const base = { size: 1, style: "calm", rest: 0, walk: { face: 0 }, look: [[0, 0]], tune: { seed: 3 } }, T = 16, START = 2, a = Act.play({ ...base, ...more, act: [[START, name, { arm: "R" }]] }, T), b = Act.play({ ...base, ...more, act: [] }, T);
  const flat = (s) => { const L = Object.values(s.face).flat().filter((v) => typeof v === "number").map((v) => (Math.abs(v) <= 2 ? v * 10 : v)); const walk = (v) => { if (typeof v === "number") L.push(v); else if (v && typeof v === "object") Object.values(v).forEach(walk); }; for (const k of Object.keys(s.pose).filter((k) => /Arm|Hand|Head|Neck|Chest|Spine/.test(k)).sort()) walk(s.pose[k].go || 0); for (const f of ["L", "R"]) walk(s.pose.Legs?.[f]?.pitch || 0); return L; };
  let from = null, to = null; for (let t = START - 1; t < T - 1; t += .05) { const p = flat(a.at(t)), q = flat(b.at(t)), d = p.length !== q.length ? 99 : Math.max(...p.map((v, i) => Math.abs(v - q[i]))); if (d > .5) { from ??= t; to = t; } }
  return from === null ? null : r(to - from, 1);
}

async function tables() {
  const it = await load(), { Rig, Act, Moves, Talk, Joints, Reach, Face, Hand, HandRig, Flat, People, Ink } = it, list = [];
  const table = (file, title, about, columns, rows) => { for (const q of rows) if (q.length !== columns.length) throw Error(`guide: ${file}: a row with ${q.length} cells, there are ${columns.length} columns: ${q}`); list.push({ file, title, about, columns, rows }); };

  // ---- the body
  const still = Act.play({ size: 1, style: "calm", rest: 0, walk: { face: 0 }, look: [], act: [], tune: { seed: 3 } }, 4).at(1).pose, D = vm.runInNewContext(read("src/skeleton/rig-data.js") + ";RIG_DATA").bones, at = Object.fromEntries(Rig.bones.map((n) => [n, Rig.where(still, n)[0].at]));
  const bone = (n) => { const m = /^([A-Za-z]+?)(\d?)(?:\.([LR]))?$/.exec(n); return { what: m[1], nr: m[2], side: { L: "left", R: "right" }[m[3]] || "" }; }, saying = told("bones", [...new Set(Rig.bones.map((n) => bone(n).what))], BONES);
  const NEXT = { Hips: "Spine", Spine: "Chest", Chest: "Neck", Neck: "Head", Clavicle: "UpperArm", UpperArm: "Forearm", Forearm: "Hand", Hand: "Middle1", Thigh: "Shin", Shin: "Foot", Foot: "Toe" }, dist = (a, b) => cm(Math.hypot(...at[a].map((v, i) => v - at[b][i])));
  table("joints.csv", "Joints", "Where every joint is when somebody stands still, and how far it is to the next one. A person of size 1.",
    [["joint", "", "the name in the code: Rig.where(pose, joint)"], ["what", "", "the plain word"], ["side", "", "the person's own left or right"], ["hangs_on", "", "the joint before it"], ["sideways", "cm", "from the middle, + is their left"], ["behind", "cm", "+ is behind the middle, - is in front"], ["height", "cm", "above the floor"], ["to_next", "cm", "length of the bone to the next joint. Empty: the last one"]],
    Rig.bones.map((n, i) => { const b = bone(n), s = n.slice(-2), next = NEXT[b.what] ? NEXT[b.what] + (/^\.[LR]$/.test(s) ? s : "") : b.nr && at[b.what + (+b.nr + 1) + s] ? b.what + (+b.nr + 1) + s : ""; return [n, saying(b.what) + (b.nr ? " " + b.nr : ""), b.side, D[i].p < 0 ? "" : Rig.bones[D[i].p], cm(at[n][0]), cm(at[n][1]), cm(at[n][2]), next ? dist(n, next) : ""]; }));
  const say = told("joint limits", Object.entries(Joints.LIMITS).flatMap(([j, q]) => Object.keys(q).map((m) => `${j}.${m}`)), LIMIT_WORDS);
  table("joint-limits.csv", "How far a joint goes", "The numbers the check uses (tools/check-joints.js). Why, and where they come from: docs/joints.md.",
    [["joint", "", "the name in Joints.LIMITS"], ["movement", "", "which way"], ["what", "", "in plain words"], ["easy_from", "degrees", "every day: fine at any time. -180 = no limit on this side"], ["easy_to", "degrees", ""], ["most_from", "degrees", "the most: only for a moment"], ["most_to", "degrees", ""]],
    Object.entries(Joints.LIMITS).flatMap(([j, q]) => Object.entries(q).map(([m, v]) => [j, m, say(`${j}.${m}`), ...v.easy, ...v.most])));
  const SLICE = (part, rows) => rows.map(([h, w, f, b]) => [part, cm(h), cm(w * 2), cm(f), cm(b)]);
  table("body-slices.csv", "The body in slices", "How wide and how deep the body is at each height, clothes on. For broad 0.",
    [["part", "", "jumper, hem or hips"], ["height", "cm", "above the floor"], ["width", "cm", "from side to side"], ["front", "cm", "from the middle to the front"], ["back", "cm", "from the middle to the back"]],
    [...SLICE("jumper", Flat.SIZES.JUMPER), ...SLICE("hem", Flat.SIZES.HEM), ...SLICE("hips", Flat.SIZES.HIPS)]);
  const legAt = /\[([.\d]+),a1\],\[([.\d]+),a2\],\[([.\d]+),a3\],\[([.\d]+),a4\]\]/.exec(read("src/drawing/flat.js")).slice(1).map((v) => Math.round(v * 100)); // where along the leg the four numbers are
  table("limb-thickness.csv", "Arms and legs", "How thick a sleeve or a trouser leg is along its length. For broad 0.",
    [["limb", "", "arm, or the kind of trousers"], ["along", "%", "0 = shoulder or hip, 50 = elbow or knee, 100 = wrist or ankle"], ["thickness", "cm", "from edge to edge"]],
    [...Flat.SIZES.ARM.map(([t, w]) => ["arm", r(t * 100, 0), cm(w * 2)]), ...Object.entries(Flat.SIZES.LEG).flatMap(([n, v]) => v.map((w, i) => [n, legAt[i], cm(w * 2)]))]);

  // ---- hands
  const PALM = "palms", palm = /\bpalm=(\.\d+)\*\(1/.exec(read("src/drawing/flat.js"))[1] * 100, fingers = ["index", "middle", "ring", "little"], length = inside("src/drawing/hand.js", "LENGTH"), width = inside("src/drawing/hand.js", "WIDTH"), thumb = inside("src/drawing/hand.js", "THUMB");
  table("hand-bones.csv", "Finger bones", `One palm = from the wrist to the root of the middle finger. In a person of size 1 that is ${r(palm)} cm.`,
    [["finger", "", ""], ["bone", "", "1 is next to the palm, 3 is the tip"], ["length", PALM, ""], ["half_width", PALM, "half as wide as the finger, at the end of this bone"]],
    [...fingers.flatMap((n, i) => length[i].map((l, j) => [n, j + 1, l, width[i][j + 1]])), ...thumb.length.map((l, j) => ["thumb", j + 1, l, thumb.width[j + 1]])]);
  const shape = told("hand shapes", HandRig.names(), SHAPE_WORDS), bend = fingers.flatMap((n) => [[n + "_1", "degrees", ""], [n + "_2", "degrees", ""], [n + "_3", "degrees", ""]]);
  bend[0][2] = "bend of the three joints of a finger: 1 = the root, 2 = the middle, 3 = the end";
  table("hand-shapes.csv", "Hand shapes", `Every hand by its name: HandRig.pose(name). Hand.POSES has the same ones, without ${HandRig.names().filter((n) => !(n in Hand.POSES)).join(", ")}.`,
    [["name", "", "the name in the code"], ["what", "", "what it is for"], ...bend, ...fingers.map((n, i) => [n + "_sideways", "degrees", i ? "" : "+ is towards the thumb"]), ["thumb_a", "degrees", "thumb to the side"], ["thumb_b", "degrees", "thumb in front of the palm"], ["thumb_r", "degrees", "thumb rolls"], ["thumb_m", "degrees", "middle joint of the thumb"], ["thumb_i", "degrees", "end joint of the thumb"]],
    HandRig.names().map((n) => { const p = HandRig.pose(n); return [n, shape(n), ...p.c.flat().map((v) => r(v)), ...p.s.map((v) => r(v)), ...["a", "b", "r", "m", "i"].map((k) => r(p.t[k]))]; }));
  const L = HandRig.LIMITS;
  table("hand-limits.csv", "How far a hand can be set", "For sliders: HandRig.LIMITS. A number outside is brought back.",
    [["what", "", ""], ["from", "degrees", ""], ["to", "degrees", ""]],
    [["wrist to the back (-) and to the palm (+)", ...L.bend], ["wrist to the little finger (-) and to the thumb (+)", ...L.sideways], ...["root", "middle joint", "end joint"].map((n, i) => ["finger, " + n, ...L.c[i]]), ...fingers.map((n, i) => [n + " finger sideways", ...L.s[i]]), ...[["a", "thumb to the side"], ["b", "thumb in front of the palm"], ["r", "thumb rolls"], ["m", "thumb, middle joint"], ["i", "thumb, end joint"]].map(([k, n]) => [n, ...L[k]])]);
  const inHand = new Map(Act.CHOICES.hold.of), grip = told("ways to hold", [...new Set(Object.values(Hand.THINGS).map((t) => t.grip))], THING_WORDS);
  table("things.csv", "Things to hold", "The names for hold in a plan. The size is that of the thing itself, next to a hand of size 1.",
    [["name", "", "the name in the code"], ["what", "", "the plain word"], ["held", "", "how the hand holds it"], ["width", "cm", ""], ["height", "cm", ""], ["depth", "cm", ""], ["colour", "", "as drawn. { what, colour } changes it"]],
    Object.entries(Hand.THINGS).map(([n, t]) => [n, inHand.get(n) || n, grip(t.grip), ...t.size.map((v) => r(v * 2 * palm)), t.side]));
  const to = told("targets for a hand", Object.keys(Reach.TARGETS), TARGET_WORDS);
  table("reach.csv", "Where a hand can go", "Reach.TARGETS: ready places for a hand. Reach.arm(pose, \"R\", name, 1) brings the arm there. The same numbers are right for both arms.",
    [["name", "", "the name in the code"], ["what", "", "what it says"], ["hand", "", "the hand shape"], ["arms", "", "both = it needs the two arms"], ["counted_from", "", "shoulders = the middle between them, head = the lips"], ["to_its_side", "cm", "where the wrist is. + is to the side of that arm"], ["to_the_front", "cm", ""], ["up", "cm", ""]],
    Object.entries(Reach.TARGETS).map(([n, t]) => [n, to(n), t.hand, TWO_ARMS.includes(n) ? "both" : "one", t.on || "shoulders", ...t.at.map(cm)]));
  const CUFF = inside("src/drawing/flat.js", "CUFF"), SLEEVE = inside("src/drawing/flat.js", "SLEEVE"), cuff = told("cuffs", Object.keys(CUFF), CUFF_WORDS), sleeve = told("sleeves", Object.keys(SLEEVE), SLEEVE_WORDS);
  table("sleeves.csv", "Cuffs and sleeves", "Two settings of a person, only in the code: People.make({ cuff: \"hem\", sleeve: \"pushed\" }). Without them the top chooses its cuff.",
    [["setting", "", "the name in the code"], ["choice", "", "the word for it"], ["what", "", ""]], [...Object.keys(CUFF).map((n) => ["cuff", n, cuff(n)]), ...Object.keys(SLEEVE).map((n) => ["sleeve", n, sleeve(n)])]);

  // ---- movements
  const AS_LONG = ["carry", "read", "write"]; // these go on as long as the thing is in the hand
  const gestures = Act.CHOICES.act.of.map(([n, word]) => { const more = n === "write" ? { hold: { R: "pen", L: "pad" } } : ["drink"].includes(n) ? { hold: "mug" } : ["eat"].includes(n) ? { hold: "apple" } : ["read"].includes(n) ? { hold: "openBook" } : ["look"].includes(n) ? { hold: "phone" } : ["carry", "show"].includes(n) ? { hold: "mug" } : {}; return [n, word, "gesture", ...(AS_LONG.includes(n) ? ["", "with the thing"] : [lengthOf(it, n, more) ?? "", ""]), Act.TWO[n] ? "both" : ["nod", "tilt", "chin", "tiptoe", "laugh"].includes(n) ? "none" : "one", more.hold ? (typeof more.hold === "string" ? more.hold : Object.values(more.hold).join(" + ")) : ""]; });
  table("movements.csv", "Movements", "Two kinds. A gesture is made by the skeleton: act: [[second, name]]. A recorded one is of a real person: Moves.play({ move: name }).",
    [["name", "", "the name in the code"], ["what", "", "the plain word"], ["kind", "", "gesture or recorded"], ["seconds", "s", "how long it takes. A gesture: measured, as it comes when you say nothing else (times and for make it longer)"], ["goes_on", "", "yes = it repeats by itself. with the thing = as long as the thing is in the hand"], ["arms", "", "which arms a gesture needs. Empty for a recorded one: the whole body moves"], ["with", "", "what they hold, or sit on, in the guide"]],
    [...gestures, ...Moves.list.map((m) => [m.name, m.title, "recorded", m.seconds, m.loop ? "yes" : "", "", m.seat ? "stool" : ""])]);
  table("walking.csv", "Ways of walking", "Act.styles: the numbers of a style. style: \"calm\" in a plan.",
    [["style", "", ""], ["step", "cm", "from foot to foot"], ["time", "s", "for one step"], ["speed", "m/s", "step divided by time"], ["bounce", "", "how much the body goes up and down, 1 = normal"], ["arms", "", "how far the arms swing, 1 = normal"]],
    Object.entries(Act.styles).map(([n, s]) => [n, cm(s.step), s.time, r(s.step / s.time, 2), s.bounce, s.arms]));

  // ---- the face
  const F = faceRanges(), meaning = told("face controls", Object.keys(F), FACE_WORDS);
  table("face-controls.csv", "Face controls", "What Face.draw takes. Eyes, smile, cheek, brows, inner, tail, squint, droop and frown also take two numbers: [their left, their right].",
    [["name", "", "the name in the code"], ["from", "", "empty: the code names no end. Stay between -1 and 1"], ["to", "", ""], ["what", "", "what it does"]], Object.keys(F).map((n) => [n, ...F[n], meaning(n)]));
  const channels = [...new Set(Object.values(Face.FEELINGS).flatMap(Object.keys))];
  table("feelings.csv", "Feelings", "mood: [[second, name]]. The numbers are in the words of the skeleton; .L and .R are one side of the face only.",
    [["name", "", "the name in the code"], ...channels.map((c, i) => [c, "", i ? "" : "0 = nothing, 1 = the whole way. Empty = not used"])], Object.entries(Face.FEELINGS).map(([n, f]) => [n, ...channels.map((c) => f[c] ?? "")]));
  const parts = [...new Set([...Object.values(Face.MOUTHS), ...Object.values(Talk.SHAPES)].flatMap(Object.keys))], SOUND = Object.fromEntries([...read("src/skeleton/talk.js").split("(Talk.SHAPES):")[1].split("between words")[0].matchAll(/\b([A-HX]) ((?:[a-z]+ ?)+[^()]*?)(?:\(([^)]*)\))/g)].map((m) => [m[1], m[3]])); SOUND.X = "between words, and at the end";
  table("mouths.csv", "Mouths for talking", "Two lists. still = Face.MOUTHS, named by the sound, for one picture. film = Talk.SHAPES, the letters of Rhubarb, for a voice.",
    [["list", "", "still or film"], ["name", "", "the name in the code"], ["sounds", "", "only for the film list"], ...parts.map((c, i) => [c, "", i ? "" : "see face-controls.csv. Empty = 0"])],
    [...Object.entries(Face.MOUTHS).map(([n, m]) => ["still", n, "", ...parts.map((c) => m[c] ?? "")]), ...Object.entries(Talk.SHAPES).map(([n, m]) => ["film", n, SOUND[n] || "", ...parts.map((c) => m[c] ?? "")])]);
  const lineOf = told("lines", Object.keys(Face.LINES), LINE_WORDS), METRE = +/Math\.round\(q \* (\d+)\)/.exec(read("src/drawing/face.js"))[1], far = (v) => r(v / METRE * 100);
  // the room of a line: the widest of all its dots, each way
  const room = (n, q) => Array.from({ length: q.n }, (_, i) => Face.roomOf(n, i)).reduce((a, b) => a.map((v, i) => (i % 2 ? Math.max(v, b[i]) : Math.min(v, b[i])))).map((v) => far(Math.abs(v)));
  table("lines.csv", "Lines that can be pulled", `Face.LINES: every line of the head and the clothes, and its points. portrait.points moves them, the red dots of Toonbox write it: "sleeve.1": [outwards, down], in units of the drawing. ${METRE} units are one metre.`,
    [["line", "", "the name in the code"], ["say", "", "the word in Toonbox"], ["what", "", "what it is"], ["of", "", "head or clothes. Of two eyes, sleeves or legs there is one line, both follow it"], ["points", "", "how many. The first is 0: eye.0"], ["inwards", "cm", "how far a point may go, each way. The widest of all points of this line"], ["outwards", "cm", "on the clothes: away from the middle of that arm or leg"], ["up", "cm", ""], ["down", "cm", "on an arm or a leg: along it, to the hand or the foot"], ["views", "", "each view = pulled for that view apart, all = you choose: this angle, or all"], ["more_points", "", "yes = a point can be added between two others: sleeve.1.5"]],
    Object.entries(Face.LINES).map(([n, q]) => [n, q.say, lineOf(n), q.body ? "clothes" : "head", q.n, ...room(n, q), q.view ? "each view" : "all", q.fixed ? "" : "yes"]));

  // ---- settings
  table("settings.csv", "Everything you can change", "People.CHOICES: every setting of a person and every word of a plan. The app reads the same list.",
    [["key", "", "the name in the code"], ["tab", "", "where it is in Toonbox"], ["say", "", "the plain word"], ["type", "", "pick = one of these, dots = a colour, slide = a number between two ends"], ["choices", "", "the words or colours to choose from"], ["from", "", "for a slide"], ["to", "", ""], ["as_drawn", "", "the number that changes nothing"], ["low", "", "what the low end looks like"], ["high", "", "what the high end looks like"], ["only_with", "", "it shows only with this choice"]],
    Object.entries(People.CHOICES).map(([k, c]) => [k, c.tab, c.say, c.type, (c.of?.map((q) => q[0]) || c.colours || []).join(" | "), c.from ?? "", c.to ?? "", c.asDrawn ?? "", c.low ?? "", c.high ?? "", c.only ? `${c.only[0]}: ${c.only[1].join(" | ")}` : ""]));

  // ---- the ink people
  const first = (n) => read(`src/ink/${n}.js`).split("\n")[0].replace(/^\/\/\s*/, "");
  table("ink-people.csv", "The ink people", "Ink.person(name, svg, { x, y, tall }).pose(pose)",
    [["name", "", "the name in the code"], ["who", "", "from the first line of the file"], ["own_poses", "", "poses only this person has"]], Object.keys(Ink.cast).map((n) => [n, first(n).split(/(?<=[.!?])\s/)[0], Object.keys(Ink.cast[n].poses).join(" | ")]));
  table("ink-poses.csv", "Poses for every ink person", "The names, and what the hands do.",
    [["name", "", "the name in the code"], ["holds", "", "what is in the hands"]], Object.entries(Ink.poses).map(([n, p]) => [n, [...new Set(["holdR", "holdL"].map((k) => p[k]?.what || p[k]).filter((v) => v && typeof v === "string"))].join(" | ")]));
  table("ink-controls.csv", "Controls of an ink person", "Ink.usual(): what a pose can set, besides arms, elbows, wrists and hands. docs/ink-people.md says what each one does.",
    [["name", "", "the name in the code"], ["from", "", ""], ["to", "", ""]], Object.entries(Ink.usual()).map(([n, c]) => [n, ...c.range]));
  table("ink-things.csv", "Things for the ink people", "holdR or holdL in a pose. A thing has its own hand.",
    [["name", "", "the name in the code"], ["hand", "", "the hand that holds it"], ["other_side", "", "the hand when we see the other side"]], Object.entries(Ink.things).map(([n, t]) => [n, t.hand, t.also || ""]));
  return { list, it, people: People.cast };
}
module.exports = { tables, load, inside, read, ROOT, WORDS };
