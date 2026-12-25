#!/usr/bin/env node
// The drawing alarm: warns when a drawing changed by accident. Run it after every change in src/.
//
//   node tools/check.js            draws 117 fixed pictures and compares them with the saved good ones in checks/good/,
//                                  then checks the hands as numbers. Ends with 0 = all the same, 1 = something changed,
//                                  2 = it could not check (no Chrome, a good picture is missing)
//   node tools/check.js --save     the new look is right: save it as the good one. LOOK at checks/changed/ first
//   node tools/check.js --known    writes the hand rules that are broken now into checks/known-hand-cases.json (they stay printed)
//   node tools/check.js --only wave   only the pictures and movements with this word in their name
//   node tools/check.js --list     the names of all pictures and movements
//
//   node tools/check.js --measure  the numbers behind the thresholds: every picture again with other edge smoothing, and moved a little
//
// Options: --parts 4 (how many browsers work at once)   --keep (also writes the pictures that did not change)   --times (how long each one took)
// What it draws, how it compares and what was measured: checks/README.md
// Needs Node 22 or newer and Chrome or Chromium (or set CHROME=/path/to/it). Always draws without the graphics card,
// so every computer gives the same picture.
const { spawn, spawnSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");

const ROOT = path.resolve(__dirname, ".."), GOOD = path.join(ROOT, "checks", "good"), CHANGED = path.join(ROOT, "checks", "changed");
const NUMBERS = path.join(GOOD, "hands.json"), SETTINGS = path.join(GOOD, "settings.json"), KNOWN = path.join(ROOT, "checks", "known-hand-cases.json");
const SCRIPTS = ["skeleton/rig-data.js", "skeleton/rig.js", "skeleton/acting.js", "skeleton/moves-data.js", "skeleton/moves.js", "skeleton/joints.js", "skeleton/reach.js", "drawing/face.js", "drawing/engine.js", "drawing/hand.js", "drawing/hand-rig.js", "drawing/flat.js", "drawing/people.js", "ink/ink.js", "ink/teyze.js", "ink/nephew.js", "ink/amca.js", "ink/simitci.js", "ink/abuelo.js", "ink/genckiz.js", "ink/granny.js", "ink/kid.js", "ink/dede.js", "ink/cayci.js", "ink/dondurmaci.js", "ink/delikanli.js", "ink/tintero.js", "ink/redhead.js", "ink/chef.js", "ink/boss.js", "ink/bigman.js", "ink/jogger.js", "ink/bluehair.js", "ink/dona.js", "drawing/baby.js", "skin/skin.js", "skin/body.js", "skin/live.js", "skin/things.js", "skin/film.js", ...["quiff", "bun", "long", "broad", "headscarf", "six", "ten", "toddler", "baby"].flatMap((who) => [`skin/heads/${who}.js`, `skin/bodies/${who}.js`])];

// ---- the thresholds. How they were chosen: checks/README.md, "What was measured"
const LOOK = {
  near: 1,     // a pixel is "the same" when its colour lies between the colours of the other picture at that spot and its neighbours this far away
  levels: 6,   // ... give or take this much (colours go from 0 to 255)
  pixels: 12,  // this many changed pixels in one picture set the alarm off
};
const HANDS = {
  wrist: 60,   // a wrist bends this many degrees, not more
  jump: 35,    // nothing in a hand turns more than this between two pictures 1/24 s apart
  rest: 1,     // fingers at rest (standing, walking) move less than this many degrees
  same: { degrees: 0.5, share: 0.02 }, // saved hand numbers: how far a number may be off before it counts as changed
  worse: 0.5,  // a known case sets the alarm off again when it gets this much worse
};

const opt = {}, args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : true;
if (opt.help) { console.log(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 17).join("\n")); process.exit(0); }
const say = (...a) => console.log(...a), rel = (f) => path.relative(process.cwd(), f) || ".";
const stop = (why, what) => { say(`\nCOULD NOT CHECK: ${why}\n${what}\n`); process.exit(2); };

// ---- the new people with their everyday arms and the baby: every cell of these two sheets is a film of one picture, made by friends-3d/move.js as tools/new-film.js does
//      [the arms (a line of Reach.EVERYDAY), who, how far the camera is turned]
const ARMS = { "new-people-arms": { title: "the everyday arms of the new people", w: 300, h: 400, columns: 6, cells: [["hang", "quiff", 0], ["book", "headscarf", 0], ["heart", "long", 25], ["lap", "bun", 25], ["knees", "broad", 0], ["write", "long", 0], ["phone", "quiff", 0], ["wave", "bun", 0], ["give", "broad", 25], ["cup", "quiff", 25], ["heart", "bun", 0], ["book", "quiff", 90]] },
  "new-people-baby": { title: "the baby in the arms of the new people", w: 300, h: 400, columns: 6, cells: [["carry", "broad", 0], ["carry", "broad", 45], ["carry", "quiff", 0], ["carry", "bun", 25], ["carry", "long", 0], ["carry", "headscarf", -30]] } };
function armFilms() {
  const P = require("../friends-3d/person.js"), Move = require("../friends-3d/move.js"), K = P.load();
  return Object.entries(ARMS).map(([name, q]) => ({ name, ...q, cells: q.cells.map(([arms, who, turn]) => ({ name: `${who}, ${arms}${turn ? `, turned ${turn}` : ""}`, film: Move.film(K, { seconds: 1 / 24, size: [q.w, q.h], people: [{ who, arms: [[0, arms]], plan: { act: [], look: [] } }], camera: { turn, size: 205, at: [0, 0, .84] } }, { look: "new" }) })) }));
}

// ============================================================ this part runs inside the browser
function inPage(LOOK, HANDS, LIMITS, ARMS) {
  const R = Math.PI / 180, M = 170, H = 385, FLOOR = 368, BG = "#e9efe9", FPS = 24, cast = People.cast, WHO = Object.keys(cast);
  const sideName = { L: "left", R: "right" };

  // ---------- one person on the floor at x. s = Act.at(t) or Moves.at(t). The hands get just enough pixels for this size: they are the slow part
  const person = (who, s, x, id, floor = FLOOR, m = M, more = {}) => {
    const k = m * who.tall, eye = floor - 1.2 * k, g = 7 / (7 - (s.z || 0));
    return Flat.person(who, { x: x + (s.x || 0) * m * g, y: eye + (floor - eye) * g, size: k * g, turn: s.turn, pose: s.pose, face: s.face, tuck: s.tuck, id, sharp: 1.9, eye: { y: eye, far: 7 - (s.z || 0) }, ...more });
  };
  // the head of the same person close by, in a box of 220 x 250: a face is small in a whole person, and a small change in it must show
  const HEAD = 640, head = (who, s, x, id) => { const k = HEAD * who.tall, floor = 2000;
    return `<svg x="${x - 110}" y="0" width="220" height="250" viewBox="${x - 110} ${floor - 1.5 * k - 154} 220 250">${person(who, s, x, id, floor, HEAD, { hands: false })}</svg>`; };
  const acting = (who, plan, seconds, turn = 0) => Act.play({ size: who.tall, style: "calm", walk: { face: turn }, look: [], act: [], mood: [[0, { smile: .45 }]], ...plan }, seconds);
  const row = (n, wide) => Array.from({ length: n }, (_, i) => wide * (i + .5));
  const zones = (names, wide, high = H) => names.map((name, i) => ({ name, box: [i * wide, 0, wide, high] }));

  // ---------- the pictures. Every one is a sheet: some people or hands next to each other, each in its own named part
  const pictures = [];
  // 1. all the people, turned from the front (0) all the way to the back (180): their heads close by, and under them the whole person
  for (const turn of [0, 30, 60, 90, 120, 150, 180]) pictures.push({
    name: "people-turned-" + String(turn).padStart(3, "0"), title: `all the people, turned ${turn} degrees`, w: 220 * WHO.length, h: 250 + H, floor: 250 + FLOOR,
    zones: [...WHO.map((k, i) => ({ name: `the head of ${cast[k].name}`, box: [i * 220, 0, 220, 250] })), ...WHO.map((k, i) => ({ name: cast[k].name, box: [i * 220, 250, 220, H] }))],
    draw: () => WHO.map((k, i) => { const s = acting(cast[k], { tune: { seed: i + 2 } }, 4, turn).at(1), x = row(WHO.length, 220)[i]; return head(cast[k], s, x, "h" + i) + person(cast[k], s, x, "p" + i, 250 + FLOOR); }).join(""),
  });
  // 2. every recorded movement of Moves.list, two in a picture, in the middle of the movement. The people take turns and stand at different angles (also to the left)
  const WHEN = { walk: .8, run: .5, "wave hello": .5, shrug: .5, bow: .45, "stretch and yawn": .45, jump: .62, "high five": .4, laugh: .4, "pick up": .5, salsa: .4, twist: .4, curtsey: .5, "sit down": .5 };
  const FACE = [0, -30, 30, -60, 0, 60, -30, 30, 0, -90, 30, -30, 0, 45];
  const moving = Moves.list.map((m, i) => {
    const who = cast[WHO[i % WHO.length]], start = m.loop ? 0 : .6, t = m.loop ? WHEN[m.name] ?? .8 : start + m.seconds * (WHEN[m.name] ?? .5), face = FACE[i % FACE.length];
    return { name: m.name, draw: (x, id) => { const s = Moves.play({ move: m.name, size: who.tall, face, stay: true, start }, m.seconds + 3).at(t), k = M * who.tall;
      return (m.seat ? Moves.stool(m.name, { x, y: FLOOR, size: M, tall: who.tall, turn: face, eye: { x, y: FLOOR - 1.2 * k, far: 7 } }) : "") + person(who, s, x, id); } };
  });
  for (let i = 0; i < moving.length; i += 2) { const two = moving.slice(i, i + 2);
    pictures.push({ name: "moves-" + two.map((m) => m.name.replace(/ /g, "-")).join("+"), title: "the movements " + two.map((m) => `"${m.name}"`).join(" and "), w: 260 * two.length, h: H, floor: FLOOR, zones: zones(two.map((m) => m.name), 260), draw: () => two.map((m, j) => m.draw(row(two.length, 260)[j], "m" + j)).join("") }); }
  // the hips and thighs close by, from the side, in light trousers: the soft shadow under the seat is so faint that it can go missing without anybody seeing it in a whole person
  const SEATS = [["sit down", 90], ["pick up", 90], ["curtsey", 75], ["sit down", -90]], CLOSE = 520;
  pictures.push({ name: "seats-from-the-side", title: "the seat and the thighs close by, from the side", w: 260 * SEATS.length, h: 260, zones: zones(SEATS.map(([n, turn]) => `${n}, turned ${turn}`), 260, 260),
    draw: () => SEATS.map(([n, turn], i) => { const who = { ...cast[WHO[i]], trousers: "#cdb58f" }, m = Moves.list.find((q) => q.name === n), s = { ...Moves.play({ move: n, size: who.tall, face: turn, stay: true, start: .6 }, m.seconds + 3).at(.6 + m.seconds * WHEN[n]), x: 0, z: 0 };
      const x = row(SEATS.length, 260)[i], floor = 2000, k = CLOSE * who.tall, eye = { y: floor - 1.2 * k, far: 7 }, J = Flat.parts(who, { x, y: floor, size: k, turn: s.turn, pose: s.pose, face: s.face, id: "sp" + i, eye }).joints, mid = [0, 1].map((c) => (J["hip-left"][c] + J["knee-left"][c]) / 2);
      return `<svg x="${260 * i}" y="0" width="260" height="260" viewBox="${mid[0] - 130} ${mid[1] - 130} 260 260">${person(who, s, x, "s" + i, floor, CLOSE, { hands: false })}</svg>`; }).join("") });
  // 3. the gestures of acting.js and the things somebody holds, three in a picture, while the hand is on its way or up
  const ACTS = [
    ["wave", { act: [[.5, "wave", { arm: "R" }]] }, 1.55, 0], ["small wave", { act: [[.5, "smallwave", { arm: "L" }]] }, 1.3, 30], ["hand on the heart", { act: [[.5, "heart", { arm: "R" }]] }, 1.2, -30],
    ["hand on the hip", { act: [[.5, "hip", { arm: "L" }]] }, 1.4, 0], ["showing a card", { hold: { R: "card" }, act: [[.5, "show", { arm: "R" }]] }, 1.3, 0], ["a cup", { hold: { L: "cup" } }, 1, 30],
    ["typing on a phone", { hold: "phone" }, 1.2, 0], ["showing a phone", { hold: { L: "phone" }, act: [[.5, "show", { arm: "L" }]] }, 1.4, 0], ["chin up", { act: [[.5, "chin"]] }, 1, 60],
    ["on tiptoe", { act: [[.5, "tiptoe"]] }, .8, -60], ["laughing", { act: [[.5, "laugh"]] }, 1.1, 0], ["walking", { style: "relaxed", walk: { from: [-1.6, 0], to: [1.6, 0], start: 0, face: 90 }, look: [[0, 90]] }, 1.5, 90, true],
    ["drinking", { hold: "mug by handle", act: [[.3, "drink"]] }, 1.7, 30], ["eating an apple", { hold: "apple", act: [[.3, "eat"]] }, 1.2, -30], ["reading a book", { hold: "open book", act: [[.3, "read"]] }, 1.6, 0],
    ["writing", { hold: "pen", act: [[.3, "write"]] }, 1.6, 30], ["carrying a bag", { hold: "bag" }, 1, -60], ["a mug", { hold: "mug" }, 1, -30],
    ["arms crossed", { act: [[0, "cross", { for: 9 }]] }, 2, 0], ["hands folded", { act: [[0, "fold", { for: 9 }]] }, 2, -45], ["palms together", { act: [[0, "pray", { for: 9 }]] }, 2, 30],
    ["both hands on the heart", { act: [[0, "hearts", { for: 9 }]] }, 2, -30], ["hands on the cheeks", { act: [[0, "cheeks", { for: 9 }]] }, 2, 0], ["arms crossed from the side", { act: [[0, "cross", { for: 9 }]] }, 2, 75],
  ];
  for (let i = 0; i < ACTS.length; i += 3) { const three = ACTS.slice(i, i + 3);
    pictures.push({ name: "acting-" + (i / 3 + 1), title: "the gestures " + three.map((a) => `"${a[0]}"`).join(", "), w: 190 * three.length, h: H, floor: FLOOR, zones: zones(three.map((a) => a[0]), 190),
      draw: () => three.map(([, plan, t, turn, stay], j) => { const who = cast[WHO[(i + j) % WHO.length]], s = acting(who, plan, 4, turn).at(t); return person(who, stay ? { ...s, x: 0, z: 0 } : s, row(three.length, 190)[j], "a" + j); }).join("") }); }
  // the wrists close by, in every kind of sleeve: the forearm stands up and the hand is bent to its back, straight and to its palm, a right arm and a left arm
  const SLEEVES = [["knitted", {}], ["smooth", { knit: "none" }], ["loose with a hem", { knit: "none", cuff: "hem" }], ["long", { sleeve: "long" }], ["pushed up", { sleeve: "pushed" }]], BENDS = [["bent back", 40, 0, "open"], ["straight", 0, 0, "fist"], ["bent to the palm", -45, -60, "open"], ["from the back", -20, 180, "fist"]];
  for (const side of ["R", "L"]) pictures.push({ name: `wrists-${side === "R" ? "right" : "left"}`, title: `the ${side === "R" ? "right" : "left"} wrist in its sleeve`, w: 170 * BENDS.length, h: 170 * SLEEVES.length,
    zones: SLEEVES.flatMap(([a], i) => BENDS.map(([b], j) => ({ name: `${a}, ${b}`, box: [170 * j, 170 * i, 170, 170] }))),
    draw: () => SLEEVES.flatMap(([, more], i) => BENDS.map(([, b, turn, hand], j) => { const who = { ...cast[WHO[(i + (side === "L" ? 3 : 0)) % WHO.length]], ...more }, q = b * R, x = 1000, floor = 2000, k = 1080, s = acting(who, {}, 3, side === "L" ? -turn : turn).at(1);
      const pose = Reach.arm(s.pose, side, { at: [.27, .26, .06], elbow: [.1, -.25, -1], point: [0, -Math.sin(q), Math.cos(q)], palm: [0, Math.cos(q), Math.sin(q)], hand }).pose, o = { x, y: floor, size: k, turn: s.turn, pose, face: s.face, id: `w${side}${i}${j}`, sharp: 1.6 };
      const c = Flat.parts(who, { ...o, id: o.id + "q", hands: false }).joints[side === "L" ? "wrist-left" : "wrist-right"];
      return `<svg x="${170 * j}" y="${170 * i}" width="170" height="170" viewBox="${c[0] - 95} ${c[1] - 95} 190 190">${Flat.person(who, o)}</svg>`; })).join("") });
  // every target of Reach, cut at the hips: the right arm from the front, the left arm half turned. A shrug and two fists take both arms
  const AIMS = Object.keys(Reach.TARGETS), TWICE = ["shrug", "guard"], AW = 200;
  for (const [side, turn] of [["R", 0], ["L", -40]]) pictures.push({ name: `reach-${side === "R" ? "right" : "left"}`, title: `the ${side === "R" ? "right" : "left"} hand on every target of Reach`, w: AW * 7, h: AW * Math.ceil(AIMS.length / 7),
    zones: AIMS.map((name, i) => ({ name, box: [AW * (i % 7), AW * Math.floor(i / 7), AW, AW] })),
    draw: () => AIMS.map((name, i) => { const who = cast[WHO[i % WHO.length]], floor = 1000, k = 132, s = acting(who, {}, 3, turn).at(1), pose = (TWICE.includes(name) ? ["L", "R"] : [side]).reduce((q, one) => Reach.arm(q, one, name).pose, s.pose);
      return `<svg x="${AW * (i % 7)}" y="${AW * Math.floor(i / 7)}" width="${AW}" height="${AW}" viewBox="400 ${floor - 290} 200 200">${person(who, { ...s, pose }, 500, "r" + side + i, floor, k)}</svg>`; }).join("") });
  // the same people turned to the left, and every feeling and every talking mouth close by: the front, a half turn, the side
  pictures.push({ name: "people-turned-left", title: "all the people, turned to the left, each a little further", w: 220 * WHO.length, h: 250 + H, floor: 250 + FLOOR,
    zones: [...WHO.map((k, i) => ({ name: `the head of ${cast[k].name}`, box: [i * 220, 0, 220, 250] })), ...WHO.map((k, i) => ({ name: cast[k].name, box: [i * 220, 250, 220, H] }))],
    draw: () => WHO.map((k, i) => { const s = acting(cast[k], { tune: { seed: i + 2 } }, 4, -(i + 1) * 180 / (WHO.length + 1)).at(1), x = row(WHO.length, 220)[i]; return head(cast[k], s, x, "h" + i) + person(cast[k], s, x, "p" + i, 250 + FLOOR); }).join("") });
  // a scarf that hangs over the arm: the sleeve must not cut its end off, or shine through it. rest: 0 = the chest is not turned to one side, then an arm is just on its way from behind the body to the front
  pictures.push({ name: "scarf-half", title: "the scarf, half turned to both sides", w: 440, h: H, floor: FLOOR, zones: zones(["to the left", "to the right"], 220),
    draw: () => [-30, 30].map((turn, i) => person(cast.scarf, acting(cast.scarf, { rest: 0 }, 4, turn).at(1), row(2, 220)[i], "s" + i)).join("") });
  const faces = (name, title, names, face) => [0, 40, -90].forEach((turn, a) => pictures.push({ name: `${name}-${["front", "half", "side"][a]}`, title: `${title}, ${["from the front", "half turned", "from the side"][a]}`, w: 220 * names.length, h: 250, zones: zones(names, 220, 250),
    draw: () => names.map((n, i) => { const who = cast[WHO[(i + a) % WHO.length]], s = acting(who, {}, 4, turn).at(1); return head(who, { ...s, turn, face: face(n, s.face) }, row(names.length, 220)[i], "f" + i); }).join("") }));
  faces("feelings", "every feeling", Object.keys(Face.FEELINGS), (n) => Face.feeling(n));
  faces("mouths", "every talking mouth", Object.keys(Face.MOUTHS), (n) => ({ ...Face.MOUTHS[n] }));
  // 4. every hand of Hand.POSES close by, six in a picture. The views are those of sheets/hand-poses.html; a pose without one is seen on the back of the hand
  const VIEW = {
    open: { f: [.1, 1, 0], d: [0, 0, 1], side: "L", arm: [-.45, -1, 0], centre: [.12, .72] }, palm: { f: [.2, 1, 0], d: [0, 0, -1], side: "L", arm: [-.15, -1, 0], centre: [.1, .68] },
    looseC: { f: [.47, .88, 0], d: [-.84, .45, -.26], side: "L", arm: [-.7, -1, 0], centre: [.65, .5] }, point: { f: [.72, .7, 0], d: [-.68, .7, -.14], side: "L", arm: [-.8, -.75, 0], centre: [.7, .45] },
    fist: { f: [.03, 1, -.1], d: [-.08, -.1, -1], side: "L", arm: [0, -1, .1], centre: [-.02, .4] }, fistSlim: { f: [.03, 1, -.1], d: [-.08, -.1, -1], side: "L", arm: [0, -1, .1], centre: [-.02, .4], slim: 1 },
    table: { f: [.1, -.74, .62], d: [0, .66, .74], side: "L", arm: [0, 1, -.3], centre: [-.03, -.6] }, pointSide: { f: [.95, .1, .22], d: [-.08, .88, .46], side: "L", arm: [-1, -.1, 0], centre: [.6, .1] },
    press: { f: [.94, -.1, .3], d: [.1, .9, .42], side: "L", arm: [-.8, -.3, -.4], centre: [.6, -.2] }, walk: { f: [.78, -.3, .36], d: [.2, .9, .45], side: "L", arm: [-.3, .9, -.3], centre: [.5, -.45] },
    fright: { f: [-.3, 1, .12], d: [-.12, .1, -1], side: "R", arm: [0, -1, 0], centre: [-.1, .68] }, relax: { f: [.9, -.35, .2], d: [.2, .9, .45], side: "L", arm: [-.9, .4, 0], centre: [.6, -.3] },
    cup: { f: [-.6, .6, .3], d: [.5, .3, .7], side: "R", arm: [.7, -.7, 0], centre: [-.5, .45] }, peace: { f: [0, 1, 0], d: [.1, 0, -1], side: "R", arm: [0, -1, 0], centre: [0, .72] },
    wave: { f: [0, 1, 0], d: [0, 0, -1], side: "R", arm: [0, -1, 0], centre: [0, .72] }, stroke: { f: [.94, -.3, .2], d: [.3, .8, .5], side: "L", arm: [-1, -.1, 0], centre: [.6, -.25] },
    gather: { f: [.94, -.3, .2], d: [.3, .8, .5], side: "L", arm: [-1, -.1, 0], centre: [.6, -.25] }, pinch: { thing: "card", f: [.8, .5, .2], d: [-.4, .8, .4], side: "L", arm: [-.9, -.6, 0], centre: [.7, .4] },
    wrap: { thing: "cup", f: [-.95, 0, .3], d: [.3, 0, .95], side: "R", arm: [1, -.2, 0], centre: [-.6, 0] }, type: { thing: "phone", f: [.9, .3, .2], d: [-.1, -.5, -.85], side: "L", arm: [-.9, -.5, 0], centre: [.85, .85] },
    tap: { thing: "phone", f: [.9, .3, .2], d: [-.1, -.5, -.85], side: "L", arm: [-.9, -.5, 0], centre: [.85, .85] },
    onePhone: { thing: { what: "phone", grip: "palm", size: [.8, .055, .41], turn: 18 }, f: [.95, .31, 0], d: [0, 0, -1], side: "L", arm: [-.95, -.31, 0], centre: [.7, .4] },
    thumbUp: { f: [-1, 0, .1], d: [0, .05, -1], side: "R", arm: [.9, -.5, 0], centre: [-.45, .2] }, hanging: { f: [.06, -1, .05], d: [-.8, -.05, .6], side: "R", arm: [.02, 1, 0], centre: [0, -.6] },
    idle: { f: [.98, -.06, .18], d: [.06, .93, -.34], side: "L", arm: [-1, .1, 0], centre: [.6, 0] }, palmUp: { f: [.98, .06, .16], d: [.05, -.72, -.68], side: "L", arm: [-1, -.12, 0], centre: [.6, 0] },
    looseCurl: { f: [-.97, .12, .2], d: [.05, -.5, -.86], side: "R", arm: [1, -.06, 0], centre: [-.6, 0] }, onTable: { f: [.99, -.04, .1], d: [.04, .97, .22], side: "L", arm: [-1, .02, 0], centre: [.6, 0] },
    ok: { f: [0, 1, 0], d: [-.87, 0, .5], side: "L", arm: [0, -1, 0], centre: [.2, .75] },
  };
  const BACK = { f: [.1, 1, 0], d: [0, 0, 1], side: "L", arm: [-.3, -1, 0], centre: [.1, .7] }, SKINS = WHO.map((k) => cast[k].skin), HW = 190, poses = Object.keys(Hand.POSES);
  for (let i = 0; i < poses.length; i += 6) { const six = poses.slice(i, i + 6);
    pictures.push({ name: "hands-" + (i / 6 + 1), title: "the hands " + six.join(", "), w: HW * 3, h: HW * 2, zones: six.map((name, j) => ({ name, box: [(j % 3) * HW, Math.floor(j / 3) * HW, HW, HW] })),
      draw: () => six.map((name, j) => { const v = { ...(VIEW[name] || BACK) }, c = v.centre, unit = HW / 2.9, half = 1.45, skin = SKINS[(i + j) % SKINS.length], t = Face.tones(skin), x = (j % 3) * HW, y = Math.floor(j / 3) * HW;
        return `<svg x="${x}" y="${y}" width="${HW}" height="${HW}" viewBox="${x} ${y} ${HW} ${HW}">` + Hand.image(Hand.POSES[name], [x + HW / 2 - (c[0]) * unit, y + HW / 2 + (c[1]) * unit], { slim: .6, age: 0, armLength: 2.4, ...v, unit, half, px: 380, line: 2, colours: { skin, dark: t.shade || "#bf8767", light: "#f8dcc6", red: "#e08a72", ink: "#7a4130", line: "#5a3028" } }) + "</svg>"; }).join("") }); }

  // 6. the ink people (src/ink/): every pose of every character, and every hand and thing. A new character only needs its file in SCRIPTS above
  const ink = (w, h, columns, list, draw) => (from, count, name, title) => { const some = list.slice(from, from + count), box = (i) => [(i % columns) * w, Math.floor(i / columns) * h, w, h];
    pictures.push({ name, title: title + some.map((q) => `"${q.name}"`).join(", "), w: w * columns, h: h * Math.ceil(some.length / columns), zones: some.map((q, i) => ({ name: q.name, box: box(i) })),
      draw: () => { const g = Ink.el("g", {}); some.forEach((q, i) => { const [x, y] = box(i); draw(q, g, x + w / 2, y + h); }); return new XMLSerializer().serializeToString(g); } }); };
  for (const who of Object.keys(Ink.cast)) { const list = Ink.person(who, Ink.el("g", {})).poses.map((name) => ({ name })), push = ink(230, 300, 6, list, (q, g, x, y) => Ink.person(who, g, { x, y: y - 16, tall: 230 }).pose(q.name, .06));
    for (let i = 0; i < list.length; i += 12) push(i, 12, `ink-${who}-${i / 12 + 1}`, `the ink character ${who}: `); }
  { const list = Object.keys(Ink.hands).map((hand) => ({ name: hand, hand })).concat(Object.entries(Ink.things).map(([thing, t]) => ({ name: `${t.hand} with ${thing}`, hand: t.hand, thing }))),
      push = ink(200, 260, 6, list, (q, g, x, y) => { const h = Ink.hands[q.hand], turn = h.seen || 0; h.draw(Ink.el("g", { transform: `translate(${x - Math.sin(turn / 57.3) * 55} ${y - (turn === 180 ? 190 : turn ? 150 : 60)}) scale(${/cane|long/.test(q.thing) ? .28 : .5}) rotate(${turn})` }, g), "#f3b68a", q.thing ? (to) => Ink.things[q.thing].draw(to) : null); });
    for (let i = 0; i < list.length; i += 18) push(i, 18, `ink-hands-${i / 18 + 1}`, "the ink hands: "); }

  // 7. the new people (src/skin/): each of them from the front to the back, and what their arms do every day, with the things in their hands (ARMS, above)
  const NEW = { quiff: "quiff", bun: "bun", long: "long", broad: "broad", headscarf: "scarf", six: "six", ten: "ten", toddler: "toddler", baby: "baby" }, SIDES5 = [0, 30, 60, 90, 180];
  for (const who in NEW) pictures.push({ name: (People.young[who] ? "new-children-" : "new-people-") + who, title: `the new look: ${who}, from the front to the back`, w: 260 * 5, h: 540, zones: zones(SIDES5.map((t) => `turned ${t}`), 260, 540),
    draw: () => SIDES5.map((turn, i) => { const m = SkinLive.maps(who, { whole: true, turn, tall: 1000, person: { ...cast, ...People.young }[NEW[who]] }), k = .5; return `<svg x="${260 * (i + .5) - m.width * k / 2}" y="${270 - m.height * k / 2}" width="${m.width * k}" height="${m.height * k}" viewBox="0 0 ${m.width} ${m.height}">${Skin.draw(m, { ...cast, ...People.young }[NEW[who]], { id: `${who}${turn}` })}</svg>`; }).join("") });
  for (const q of ARMS) { const box = (i) => [(i % q.columns) * q.w, Math.floor(i / q.columns) * q.h, q.w, q.h];
    pictures.push({ name: q.name, title: q.title, w: q.w * q.columns, h: q.h * Math.ceil(q.cells.length / q.columns), zones: q.cells.map((c, i) => ({ name: c.name, box: box(i) })),
      draw: async () => { let all = ""; for (const [i, c] of q.cells.entries()) { const [x, y, w, h] = box(i), S = SkinFilm.open(c.film, { cast: [cast[NEW[c.film.people[0].who]]], sharp: 2 }); all += `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${(await S.frame(0)).toDataURL("image/png")}"/>`; } return all; } }); }

  // ---------- drawing and comparing
  const drawn = {};
  // is this WebP file, pixel for pixel, the picture that was just drawn? (--save packs the file smaller with ffmpeg and asks this before it trusts it)
  async function exact(name, webp) { const p = pictures.find((q) => q.name === name), x = canvasOf(p.w, p.h).getContext("2d", { willReadFrequently: true }), g = await load("data:image/webp;base64," + webp);
    if (g.width !== p.w || g.height !== p.h || !drawn[name]) return false; x.drawImage(g, 0, 0); const d = x.getImageData(0, 0, p.w, p.h).data; for (let i = 0; i < d.length; i++) if (d[i] !== drawn[name][i]) return false; return true; }
  const canvasOf = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const load = async (src) => { const p = new Image(); p.src = src; await p.decode(); return p; };
  // only for --measure: how = { crisp: true } draws without any smoothing of the edges, { twice: true } draws twice as big and takes the mean of four pixels (another way to smooth), { move: 2 } moves the drawing 2 pixels
  async function paint(p, how = {}) {
    const c = canvasOf(p.w, p.h), x = c.getContext("2d", { willReadFrequently: true }), k = how.twice ? 2 : 1;
    const ground = (g) => { g.fillStyle = BG; g.fillRect(0, 0, p.w, p.h); if (p.floor) { g.fillStyle = "#d5e0d6"; g.fillRect(0, p.floor - 26, p.w, p.h); } };
    const drawn = await load("data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${p.w * k}" height="${p.h * k}" viewBox="0 0 ${p.w} ${p.h}"><g transform="translate(${how.move || 0} 0)"${how.crisp ? ' shape-rendering="crispEdges"' : ""}>${await p.draw()}</g></svg>`));
    if (!how.twice) { ground(x); x.drawImage(drawn, 0, 0); }
    else { const big = canvasOf(p.w * 2, p.h * 2), bx = big.getContext("2d"); bx.scale(2, 2); ground(bx); bx.setTransform(1, 0, 0, 1, 0, 0); bx.drawImage(drawn, 0, 0);
      const d = bx.getImageData(0, 0, p.w * 2, p.h * 2).data, out = x.createImageData(p.w, p.h), w2 = p.w * 8; // every pixel = the mean of four
      for (let y = 0, i = 0; y < p.h; y++) for (let q = 0; q < p.w; q++, i += 4) { const j = y * 2 * w2 + q * 8; for (let c = 0; c < 4; c++) out.data[i + c] = Math.round((d[j + c] + d[j + 4 + c] + d[j + w2 + c] + d[j + w2 + 4 + c]) / 4); }
      x.putImageData(out, 0, 0); }
    return c;
  }
  // --measure: how many pixels does the comparison see when only the smoothing differs, and when the whole drawing moves a little?
  async function measure(name, looks) {
    const p = pictures.find((q) => q.name === name), data = async (how) => (await paint(p, how)).getContext("2d").getImageData(0, 0, p.w, p.h).data, plain = await data(), out = {};
    for (const [word, how] of [["edges not smoothed", { crisp: true }], ["smoothed another way", { twice: true }], ["moved 0.5", { move: .5 }], ["moved 1", { move: 1 }], ["moved 2", { move: 2 }], ["moved 3", { move: 3 }]]) { const other = await data(how); out[word] = looks.map((l) => differ(other, plain, p.w, p.h, l).pixels); }
    return out;
  }
  // the lowest and the highest colour around every pixel: a pixel on a smoothed edge always lies between those
  function around(d, w, h, r) {
    const lo = new Uint8ClampedArray(d), hi = new Uint8ClampedArray(d);
    for (let pass = 0; pass < 2; pass++) { const a = lo.slice(), b = hi.slice(), step = pass ? w * 4 : 4;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = -r; k <= r; k++) { if (!k || (pass ? y + k < 0 || y + k >= h : x + k < 0 || x + k >= w)) continue;
        const i = (y * w + x) * 4, j = i + k * step; for (let c = 0; c < 3; c++) { if (a[j + c] < lo[i + c]) lo[i + c] = a[j + c]; if (b[j + c] > hi[i + c]) hi[i + c] = b[j + c]; } } }
    return { lo, hi };
  }
  function differ(now, good, w, h, look = LOOK) {
    const N = around(now, w, h, look.near), G = around(good, w, h, look.near), bad = new Uint8Array(w * h), t = look.levels; let pixels = 0, box = null;
    for (let p = 0, i = 0; p < w * h; p++, i += 4) { let off = false;
      for (let c = 0; c < 3 && !off; c++) off = now[i + c] < G.lo[i + c] - t || now[i + c] > G.hi[i + c] + t || good[i + c] < N.lo[i + c] - t || good[i + c] > N.hi[i + c] + t;
      if (off) { bad[p] = 1; pixels++; const x = p % w, y = (p - x) / w; box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)] : [x, y, x, y]; } }
    return { bad, pixels, box };
  }
  // -> { png (the picture now), pixels, where: [names of the parts that changed], sheet (good | now | the difference in red) }
  async function look(name, good, o = {}) {
    const p = pictures.find((q) => q.name === name), c = await paint(p), now = c.getContext("2d").getImageData(0, 0, p.w, p.h).data, out = { name, title: p.title, png: c.toDataURL("image/png").split(",")[1] };
    if (o.save || !good) { // a good picture is kept as WebP without loss (a third smaller than PNG). Read it back to be sure that nothing was lost
      const webp = c.toDataURL("image/webp", 1), back = canvasOf(p.w, p.h).getContext("2d", { willReadFrequently: true }); back.drawImage(await load(webp), 0, 0);
      const d = back.getImageData(0, 0, p.w, p.h).data; let same = webp.startsWith("data:image/webp"); for (let i = 0; same && i < d.length; i++) same = d[i] === now[i];
      out.keep = same ? webp.split(",")[1] : null; drawn[name] = now;
    }
    if (!good) return out;
    const g = await load("data:image/webp;base64," + good);
    if (g.width !== p.w || g.height !== p.h) return { ...out, size: [g.width, g.height, p.w, p.h] };
    const gc = canvasOf(p.w, p.h), gx = gc.getContext("2d", { willReadFrequently: true }); gx.drawImage(g, 0, 0);
    const was = gx.getImageData(0, 0, p.w, p.h).data, d = differ(now, was, p.w, p.h);
    out.pixels = d.pixels;
    if (d.pixels < LOOK.pixels) return out;
    out.where = p.zones.map((z) => { let n = 0; for (let y = z.box[1]; y < z.box[1] + z.box[3]; y++) for (let x = z.box[0]; x < z.box[0] + z.box[2]; x++) n += d.bad[y * p.w + x]; return [z.name, n]; }).filter((z) => z[1]).sort((a, b) => b[1] - a[1]).map((z) => z[0]);
    // the sheet for people: the saved good picture, the picture now, and the picture now in grey with every changed pixel in red
    const s = canvasOf(p.w * 3 + 16, p.h + 26), x = s.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, s.width, s.height);
    x.drawImage(gc, 0, 26); x.drawImage(c, p.w + 8, 26);
    const grey = x.createImageData(p.w, p.h);
    for (let q = 0, i = 0; q < p.w * p.h; q++, i += 4) { const v = 150 + (now[i] * .3 + now[i + 1] * .6 + now[i + 2] * .1) * .4; grey.data.set(d.bad[q] ? [225, 0, 40, 255] : [v, v, v, 255], i); }
    x.putImageData(grey, 2 * p.w + 16, 26);
    if (d.box) { x.strokeStyle = "#e10028"; x.lineWidth = 2; for (const at of [0, p.w + 8, 2 * p.w + 16]) x.strokeRect(at + Math.max(1, d.box[0] - 8), 26 + Math.max(1, d.box[1] - 8), Math.min(p.w - 2, d.box[2] - d.box[0] + 16), Math.min(p.h - 2, d.box[3] - d.box[1] + 16)); }
    x.fillStyle = "#222"; x.font = "15px sans-serif"; ["the saved good picture", "now", "what changed (red)"].forEach((word, i) => x.fillText(word, i * (p.w + 8) + 6, 18));
    out.sheet = s.toDataURL("image/png").split(",")[1];
    return out;
  }

  // ---------- the hands as numbers. Every gesture of acting.js, everything that can be held, standing and walking in the four styles, and every recorded movement
  const movements = [], bun = cast.bun, add = (name, plan, seconds, rest) => movements.push({ name, seconds, rest, go: () => acting(bun, { mood: [[0, { smile: .4 }]], ...plan }, seconds) });
  for (const style of Object.keys(Act.styles)) add(`standing, ${style}`, { style }, 4, true);
  for (const style of Object.keys(Act.styles)) add(`walking, ${style}`, { style, walk: { from: [-1.6, -.4], to: [0, 0], start: .3, face: 0 }, look: [[0, 80], [2.4, 0]] }, 5, true);
  for (const a of ["wave", "smallwave", "heart", "hip", "show"]) for (const s of ["R", "L"]) add(`act "${a}", ${sideName[s]} arm`, { act: [[1, a, { arm: s }]] }, 4.5);
  for (const a of ["nod", "chin", "tiptoe", "tilt", "hi", "laugh"]) add(`act "${a}"`, { act: [[1, a]] }, 3.5);
  for (const thing of ["card", "phone", "cup"]) for (const s of ["R", "L"]) add(`holding a ${thing} in the ${sideName[s]} hand and showing it`, { hold: { [s]: thing }, act: [[1, "show", { arm: s }]] }, 4.5);
  for (const [thing, act] of [["mug", "drink"], ["mug by handle", "drink"], ["apple", "eat"], ["book", "read"], ["open book", "read"], ["pad", "read"], ["pen", "write"], ["bag", "carry"]]) for (const s of ["R", "L"]) add(`holding: ${thing}, ${act}, ${sideName[s]} hand`, { hold: { [s]: thing }, act: [[1, act, { arm: s, for: 2 }]] }, 4.5);
  for (const two of Object.keys(Act.TWO)) add(`two hands: ${two}`, { act: [[.6, two, { for: 1.8 }]] }, 3.5);
  add("typing on a phone, then looking up", { hold: "phone", look: [[0, 0], [2, 0, 4], [3.2, 0]] }, 4.5);
  for (const m of Moves.list) { const seconds = m.loop ? 3 : Math.ceil((m.seconds + 1.6) * 4) / 4; movements.push({ name: `move "${m.name}"`, seconds, rest: m.name === "walk", go: () => Moves.play({ move: m.name, size: bun.tall }, seconds) }); }

  const FINGER = ["index finger", "middle finger", "ring finger", "little finger"], JOINT = ["knuckle", "middle joint", "tip joint"], THUMB = { a: "thumb, away from the palm", b: "thumb, in front of the palm", r: "thumb, roll", m: "thumb, middle joint", i: "thumb, tip joint" };
  const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / R, mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
  // -> { fails: [{ rule, side, what, t, value, limit, times }], numbers: { L: [...], R: [...] } }: for each rule and each hand the worst moment only
  function hands(name) {
    const q = movements.find((m) => m.name === name), play = q.go(), n = Math.round(q.seconds * FPS), fails = {}, numbers = { L: [], R: [] }, before = {}, low = { L: {}, R: {} }, high = { L: {}, R: {} };
    const fail = (rule, side, what, t, value, limit) => { const key = rule + side + (rule === "jump" ? what.kind : ""), f = fails[key]; if (!f) fails[key] = { rule, side, what: what.name, kind: what.kind, t, value, limit, times: 1 }; else { f.times++; if (value > f.value) Object.assign(f, { what: what.name, t, value, limit }); } };
    for (let i = 0; i <= n; i++) {
      const t = i / FPS, s = play.at(t), seen = {};
      Flat.person(bun, { x: 0, y: 0, size: M, turn: s.turn, pose: s.pose, face: s.face, tuck: s.tuck, id: "h", eye: { y: -360, far: 7 }, hands: false, seen });
      for (const side of ["L", "R"]) {
        const h = seen[side], v = {};
        h.shape.c.forEach((f, a) => f.forEach((bend, j) => { v[`${FINGER[a]}, ${JOINT[j]}`] = bend;
          if (bend < LIMITS[j][0] - 1e-6 || bend > LIMITS[j][1] + 1e-6) fail("joint", side, { name: `${FINGER[a]}, ${JOINT[j]}` }, t, bend, bend < LIMITS[j][0] ? LIMITS[j][0] : LIMITS[j][1]); }));
        (h.shape.s || []).forEach((spread, a) => (v[`${FINGER[a]}, sideways`] = spread)); for (const k in h.shape.t || {}) v[THUMB[k] || "thumb, " + k] = h.shape.t[k];
        if (h.wrist > HANDS.wrist + 1e-6) fail("wrist", side, { name: "wrist" }, t, h.wrist, HANDS.wrist);
        for (const k in v) { low[side][k] = Math.min(low[side][k] ?? 1e9, v[k]); high[side][k] = Math.max(high[side][k] ?? -1e9, v[k]); }
        const b = before[side];
        if (b) { // two pictures 1/24 s apart
          let most = ["", 0]; for (const k in v) if (k in b.v && Math.abs(v[k] - b.v[k]) > most[1]) most = [k, Math.abs(v[k] - b.v[k])];
          const turns = [["joint", most[0], most[1]], ["bend", "bend of the wrist", Math.abs(h.wrist - b.wrist)], ["fingers", "direction of the fingers", angle(h.f, b.f)], ["back", "direction of the back of the hand", angle(h.d, b.d)]];
          for (const [kind, what, value] of turns) if (value > HANDS.jump) fail("jump", side, { name: what, kind }, t, value, HANDS.jump);
        }
        before[side] = { v, wrist: h.wrist, f: h.f, d: h.d };
        if (i % 6 === 0) numbers[side].push([h.wrist, h.open, h.fist, h.rest, h.wave, ...h.shape.c.map(mean), mean(Object.values(h.shape.t || { a: 0 })), ...h.f, ...h.d].map((x) => Math.round(x * 100)));
      }
    }
    if (q.rest) for (const side of ["L", "R"]) { let most = ["", 0]; for (const k in low[side]) if (high[side][k] - low[side][k] > most[1]) most = [k, high[side][k] - low[side][k]];
      if (most[1] > HANDS.rest) fail("rest", side, { name: most[0] }, null, most[1], HANDS.rest); }
    return { name, fails: Object.values(fails), numbers };
  }
  return { pictures: pictures.map(({ name, title, w, h }) => ({ name, title, w, h })), movements: movements.map(({ name, seconds, rest }) => ({ name, seconds, rest: !!rest })), look, hands, measure, exact, settings: { "Hand.POSES": Hand.POSES, "Hand.THINGS": Hand.THINGS, "People.cast": cast, "Act.styles": Act.styles, "Moves.list": Moves.list }, chrome: (/Chrome\/([\d.]+)/.exec(navigator.userAgent) || [])[1] };
}
// ============================================================ end of the browser part

// ---- one headless Chrome on the page with all of src/. As in tools/render.js, but always without the graphics card
async function open(chrome, page) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "draw-people-check-"));
  const browser = spawn(chrome, ["--headless=new", "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files", "--force-color-profile=srgb", "--force-device-scale-factor=1", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const close = async () => { browser.kill(); await new Promise((r) => setTimeout(r, 400)); fs.rmSync(profile, { recursive: true, force: true }); };
  try {
    const port = await new Promise((ok, no) => { browser.on("error", (e) => no(Error("Chrome did not start: " + e.message))); browser.on("exit", (c) => no(Error("Chrome stopped at once (exit " + c + ")")));
      browser.stderr.on("data", (d) => { const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(d); if (m) ok(m[1]); }); setTimeout(() => no(Error("Chrome did not start in 20 seconds")), 20000).unref(); });
    let tab;
    for (let i = 0; i < 40 && !tab; i++) { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); if (!tab) await new Promise((r) => setTimeout(r, 100)); }
    if (!tab) throw Error("Chrome started but gave no page");
    const ws = new WebSocket(tab.webSocketDebuggerUrl), waiting = {};
    let id = 0, loaded;
    const ready = new Promise((r) => (loaded = r));
    await new Promise((r, no) => { ws.onopen = r; ws.onerror = () => no(Error("Chrome did not answer")); });
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === "Page.loadEventFired") loaded(); if (waiting[d.id]) { waiting[d.id](d); delete waiting[d.id]; } };
    const send = (method, params) => new Promise((r) => { waiting[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
    await send("Page.enable");
    await send("Page.navigate", { url: "file://" + page });
    await ready;
    const evaluate = async (expression) => {
      const d = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }), bad = d.result?.exceptionDetails;
      if (bad) throw Error(String(bad.exception?.description || bad.text).split("\n").slice(0, 3).join(" "));
      return d.result.result.value;
    };
    return { evaluate, close: async () => { ws.close(); await close(); } };
  } catch (e) { await close(); throw e; }
}

const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`, deg = (v) => (Math.round(v * 10) / 10).toFixed(1);
const hand = (s) => (s === "L" ? "left hand" : "right hand");
// one broken hand rule, in words
function words(f) {
  const when = f.t == null ? "" : ` at ${f.t.toFixed(2)} s`, often = f.times > 1 ? ` (worst of ${f.times} pictures)` : "";
  if (f.rule === "joint") return `${hand(f.side)}${when}: the ${f.what} bends ${deg(f.value)} degrees, a real one goes to ${f.limit}${often}`;
  if (f.rule === "wrist") return `${hand(f.side)}${when}: the wrist bends ${deg(f.value)} degrees, the most is ${f.limit}${often}`;
  if (f.rule === "jump") return `${hand(f.side)}${when}: the ${f.what} jumps ${deg(f.value)} degrees from one picture to the next, the most is ${f.limit}${often}`;
  return `${hand(f.side)}: the ${f.what} moves ${deg(f.value)} degrees while the hand rests, the most is ${f.limit}`;
}
const keyOf = (name, f) => [f.rule, name, f.side, f.kind || ""].join("|");

(async () => {
  const began = Date.now();
  if (opt.known && opt.only) stop("--known writes the whole list, so it does not go together with --only.", "Run: node tools/check.js --known");
  setTimeout(() => { say("\nCOULD NOT CHECK: no answer from Chrome after 10 minutes. Nothing was checked, so this is NOT a pass.\n"); process.exit(2); }, 600000).unref();
  // the joint limits come from hand.js itself, so the two can never disagree
  const handText = fs.readFileSync(path.join(ROOT, "src/drawing/hand.js"), "utf8"), found = /const LIMITS = (\[\[[-\d., \[\]]+\]\])/.exec(handText);
  if (!found) stop("the joint limits (LIMITS) were not found in src/drawing/hand.js.", "Somebody renamed or moved that line. Tell whoever changed hand.js; tools/check.js reads the limits from there.");
  const LIMITS = JSON.parse(found[1]);
  const chrome = process.env.CHROME || ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "/opt/pw-browsers/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((c) => spawnSync(c, ["--version"]).status === 0);
  if (!chrome || spawnSync(chrome, ["--version"]).status !== 0) stop(`Chrome was not found${process.env.CHROME ? " at CHROME=" + process.env.CHROME : ""}.`, "Nothing was checked. Install Chrome or Chromium, or say where it is: CHROME=/path/to/chrome node tools/check.js");

  const work = fs.mkdtempSync(path.join(os.tmpdir(), "draw-people-check-page-")), page = path.join(work, "check.html"), browsers = [];
  fs.writeFileSync(page, `<!doctype html><meta charset=utf-8><title>check</title>${SCRIPTS.map((s) => `<script src="file://${path.join(ROOT, "src", s)}"></script>`).join("")}<script>const OWN = new Set(Object.getOwnPropertyNames(window)), CHECK = Rig.ready.then(() => (${inPage})(${JSON.stringify(LOOK)}, ${JSON.stringify(HANDS)}, ${JSON.stringify(LIMITS)}, ${JSON.stringify(armFilms())}));</script>`);
  const tidy = async () => { await Promise.all(browsers.map((b) => b.close().catch(() => {}))); fs.rmSync(work, { recursive: true, force: true }); };
  let code = 0;
  try {
    const first = await open(chrome, page).catch((e) => { throw Object.assign(e, { chrome: true }); });
    browsers.push(first);
    const all = await first.evaluate("CHECK.then((c) => ({ pictures: c.pictures, movements: c.movements, chrome: c.chrome, settings: c.settings }))");
    all.chrome = (/[\d.]{5,}/.exec(String(spawnSync(chrome, ["--version"]).stdout)) || [all.chrome])[0];
    if (opt.list) { say("Pictures:"); all.pictures.forEach((p) => say(`  ${p.name.padEnd(34)} ${p.title}`)); say("Movements (hands as numbers):"); all.movements.forEach((m) => say(`  ${m.name}`)); return; }
    const only = typeof opt.only === "string" ? opt.only.toLowerCase() : "", wanted = (n) => !only || n.toLowerCase().includes(only);
    const pictures = all.pictures.filter((p) => wanted(p.name) || wanted(p.title)), movements = all.movements.filter((m) => wanted(m.name));
    if (!pictures.length && !movements.length) stop(`nothing has "${opt.only}" in its name.`, "See the names with: node tools/check.js --list");

    // --save: Chrome writes big WebP files. ffmpeg packs the same pixels into two thirds of the size; the browser then checks that not one pixel changed
    const smaller = async (b, name, webp) => { const a = path.join(work, name + ".a.webp"), z = path.join(work, name + ".z.webp"); fs.writeFileSync(a, Buffer.from(webp, "base64"));
      if (spawnSync("ffmpeg", ["-v", "error", "-y", "-i", a, "-c:v", "libwebp", "-lossless", "1", "-compression_level", "6", "-quality", "100", z]).status !== 0 || !fs.existsSync(z)) return webp;
      const packed = fs.readFileSync(z).toString("base64"); return packed.length < webp.length && (await b.evaluate(`CHECK.then((c) => c.exact(${JSON.stringify(name)}, ${JSON.stringify(packed)}))`)) ? packed : webp; };
    // ---- the work, shared between some browsers. The slow jobs go first
    const jobs = opt.measure ? pictures.map((p) => ({ picture: p })) : [...pictures.map((p) => ({ picture: p, cost: 3 })), ...movements.map((m) => ({ movement: m, cost: m.seconds }))].sort((a, b) => b.cost - a.cost), seen = [], counted = [], took = [];
    const parts = Math.max(1, Math.min(+opt.parts || 4, os.cpus().length, jobs.length));
    for (let i = 1; i < parts; i++) browsers.push(open(chrome, page));
    // ---- --measure: the numbers behind the thresholds. Every picture is drawn again with other edge smoothing, and moved a little
    if (opt.measure) {
      const looks = [0, 1, 2].flatMap((near) => [2, 4, 6, 8, 12, 16, 24].map((levels) => ({ near, levels }))), rows = {}, each = [], used = looks.findIndex((l) => l.near === LOOK.near && l.levels === LOOK.levels);
      await Promise.all(browsers.map(async (b, i) => { b = browsers[i] = await b; for (let job; (job = jobs.shift()); ) { const r = await b.evaluate(`CHECK.then((c) => c.measure(${JSON.stringify(job.picture.name)}, ${JSON.stringify(looks)}))`); for (const k in r) (rows[k] ||= []).push(r[k]); each.push([job.picture.name, r]); } }));
      say(`\nHow many pixels the comparison calls "changed", over ${plural(pictures.length, "picture")}, Chrome ${all.chrome}. In use: near ${LOOK.near}, levels ${LOOK.levels}, alarm from ${LOOK.pixels} pixels.`);
      say(`The two kinds of other smoothing should stay UNDER the alarm (the most of all pictures is shown); a drawing that moved 2 pixels or more must come OVER it (the least is shown).\n`);
      for (const near of [0, 1, 2]) { say(`near ${near}   levels:` + looks.filter((l) => l.near === near).map((l) => String(l.levels).padStart(8)).join(""));
        for (const k in rows) { const worst = !k.startsWith("moved"); say(`  ${(k + (worst ? " (most)" : " px (least)")).padEnd(28)}` + looks.map((l, j) => (l.near === near ? String(Math[worst ? "max" : "min"](...rows[k].map((r) => r[j]))).padStart(8) : "")).join("")); } }
      if (used >= 0) { say(`\nEvery picture with the settings in use:   ${Object.keys(rows).join(" | ")}`); for (const [name, r] of each.sort()) say(`  ${name.padEnd(30)}` + Object.values(r).map((v) => String(v[used]).padStart(7)).join("")); }
      say(""); return;
    }
    await Promise.all(browsers.map(async (b, i) => { b = browsers[i] = await b;
      for (let job; (job = jobs.shift()); ) {
        const mine = [job, Date.now(), i]; took.push(mine);
        if (job.picture) { const file = path.join(GOOD, job.picture.name + ".webp"), good = fs.existsSync(file) ? fs.readFileSync(file).toString("base64") : null;
          const r = await b.evaluate(`CHECK.then((c) => c.look(${JSON.stringify(job.picture.name)}, ${JSON.stringify(good)}, { save: ${!!opt.save} }))`).then((r) => ({ ...r, missing: !good }), (e) => ({ name: job.picture.name, title: job.picture.title, broken: e.message }));
          if (opt.save && r.keep) r.keep = await smaller(b, r.name, r.keep);
          seen.push(r);
        } else counted.push(await b.evaluate(`CHECK.then((c) => c.hands(${JSON.stringify(job.movement.name)}))`).catch((e) => ({ name: job.movement.name, broken: e.message })));
        mine[1] = Date.now() - mine[1];
      } }));
    // a const that was forgotten in src/ makes a name for the whole page: the drawing looks right, and somebody else's page with the same name breaks
    const loose = [...new Set((await Promise.all(browsers.map((b) => b.evaluate("Object.getOwnPropertyNames(window).filter((n) => !OWN.has(n))")))).flat())];
    if (opt.times) for (const [job, ms, i] of took) say(`  browser ${i + 1}  ${(ms / 1000).toFixed(1).padStart(5)} s  ${(job.picture || job.movement).name}`);
    seen.sort((a, b) => a.name.localeCompare(b.name)); counted.sort((a, b) => all.movements.findIndex((m) => m.name === a.name) - all.movements.findIndex((m) => m.name === b.name));

    // ---- pictures
    fs.rmSync(CHANGED, { recursive: true, force: true });
    const put = (name, data) => { fs.mkdirSync(CHANGED, { recursive: true }); const f = path.join(CHANGED, name); fs.writeFileSync(f, Buffer.from(data, "base64")); return f; };
    const changed = seen.filter((p) => !p.broken && !p.missing && (p.size || p.pixels >= LOOK.pixels)), missing = seen.filter((p) => p.missing && !p.broken), brokenLook = seen.filter((p) => p.broken);
    const stale = only || !fs.existsSync(GOOD) ? [] : fs.readdirSync(GOOD).filter((f) => /\.(webp|png)$/.test(f) && !all.pictures.some((p) => p.name + ".webp" === f));

    // ---- hands: the saved numbers and the known cases
    const saved = fs.existsSync(NUMBERS) ? JSON.parse(fs.readFileSync(NUMBERS, "utf8")) : null, known = fs.existsSync(KNOWN) ? JSON.parse(fs.readFileSync(KNOWN, "utf8")).cases : [];
    const WHAT = ["bend of the wrist (degrees)", "how open the hand is (0 to 1)", "how much of a fist (0 to 1)", "how much at rest (0 to 1)", "how much it waves (0 to 1)", "mean bend of the index finger (degrees)", "mean bend of the middle finger (degrees)", "mean bend of the ring finger (degrees)", "mean bend of the little finger (degrees)", "mean angle of the thumb (degrees)", "direction of the fingers, x", "direction of the fingers, y", "direction of the fingers, z", "direction of the back of the hand, x", "direction of the back of the hand, y", "direction of the back of the hand, z"];
    const isDegrees = (k) => k === 0 || (k >= 5 && k <= 9), moved = [], noNumbers = [];
    for (const m of counted) { if (m.broken) continue; const was = saved?.hands?.[m.name];
      if (!was) { noNumbers.push(m.name); continue; }
      let worst = null, count = 0;
      for (const side of ["L", "R"]) { const a = was[side] || [], b = m.numbers[side];
        if (a.length !== b.length) { worst = { side, length: [a.length, b.length], over: 1e9 }; count++; continue; }
        b.forEach((rowNow, i) => rowNow.forEach((v, k) => { const d = Math.abs(v - a[i][k]) / 100, limit = isDegrees(k) ? HANDS.same.degrees : HANDS.same.share; if (d > limit) { count++; if (!worst || d / limit > worst.over) worst = { side, t: i * 6 / 24, what: WHAT[k], was: a[i][k] / 100, now: v / 100, over: d / limit }; } })); }
      if (worst) moved.push({ name: m.name, count, ...worst }); }
    // ---- the numbers that are written in the code (hand poses, the things in a hand, the people, the walking styles): these must be the same to the last digit
    const wasSet = fs.existsSync(SETTINGS) ? JSON.parse(fs.readFileSync(SETTINGS, "utf8")) : null, setNow = JSON.parse(JSON.stringify(all.settings)), rewritten = [];
    const FINGERS = ["index finger", "middle finger", "ring finger", "little finger"], THUMBS = { a: "away from the palm", b: "in front of the palm", r: "roll", m: "middle joint", i: "tip joint" };
    const plain = (at) => { const m = /^Hand\.POSES\.(\w+)\.(c|s|t)(?:\[(\d)\])?(?:\[(\d)\]|\.(\w+))?$/.exec(at); if (!m) return at;
      return `the hand pose "${m[1]}", ` + (m[2] === "c" ? `${FINGERS[m[3]]}, ${["knuckle", "middle joint", "tip joint"][m[4]]}` : m[2] === "s" ? `${FINGERS[m[3]]}, sideways` : `thumb, ${THUMBS[m[5]] || m[5]}`) + ` (${at})`; };
    const walk = (a, b, at) => { if (a === b) return;
      if (a && b && typeof a === "object" && typeof b === "object") { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], Array.isArray(a) && Array.isArray(b) ? `${at}[${k}]` : `${at}.${k}`); return; }
      const show = (v) => (v === undefined ? "nothing" : JSON.stringify(v).slice(0, 60)); rewritten.push(`${plain(at)}: was ${show(a)}, is now ${show(b)}`); };
    if (wasSet) for (const k of Object.keys(setNow)) walk(wasSet[k], setNow[k], k);
    const breaks = counted.flatMap((m) => (m.fails || []).map((f) => ({ ...f, name: m.name, key: keyOf(m.name, f) })));
    const fresh = [], old = [], worse = [];
    for (const f of breaks) { const k = known.find((c) => c.key === f.key); if (!k) fresh.push(f); else if (f.value > k.worst + HANDS.worse) worse.push({ ...f, before: k.worst }); else old.push(f); }
    const gone = only ? [] : known.filter((c) => !breaks.some((f) => f.key === c.key));
    const brokenHands = counted.filter((m) => m.broken);

    // ---- --known: write down the hand rules that are broken now
    if (opt.known) {
      const cases = breaks.map((f) => ({ key: f.key, where: f.name, says: words(f), worst: Math.round(f.value * 10) / 10 }));
      fs.mkdirSync(path.dirname(KNOWN), { recursive: true });
      fs.writeFileSync(KNOWN, JSON.stringify({ about: "Hand rules that the drawings break today. tools/check.js prints them at every run and sets the alarm off again when one gets worse or a new one appears. Written by: node tools/check.js --known. Take a case out when it is fixed.", cases }, null, 1) + "\n");
      say(`\nWrote ${plural(cases.length, "known case")} to ${rel(KNOWN)}. They are NOT fixed: every run prints them again.\n`);
      return;
    }
    // ---- --save: the new look is the good one from now on
    if (opt.save) {
      if (brokenLook.length || brokenHands.length) { say(`\nNOT SAVED: ${[...brokenLook, ...brokenHands].map((p) => `"${p.name}" could not be drawn (${p.broken})`).join("; ")}. Repair that first.\n`); code = 1; return; }
      fs.mkdirSync(GOOD, { recursive: true });
      const fresher = seen.filter((p) => p.missing || p.size || p.pixels >= LOOK.pixels);
      if (fresher.some((p) => !p.keep)) { say("\nNOT SAVED: this Chrome does not write WebP pictures without loss, so a saved picture would not be the picture that was drawn. Use a newer Chrome.\n"); code = 2; return; }
      for (const p of fresher) fs.writeFileSync(path.join(GOOD, p.name + ".webp"), Buffer.from(p.keep, "base64"));
      for (const f of stale) fs.rmSync(path.join(GOOD, f));
      const settingsNew = !only && (!wasSet || rewritten.length);
      if (settingsNew) fs.writeFileSync(SETTINGS, JSON.stringify(setNow, null, 1) + "\n");
      const numbersNew = moved.length || noNumbers.length || !saved;
      if (numbersNew) { const handsNow = { ...(only ? saved?.hands : {}) }; for (const m of counted) handsNow[m.name] = m.numbers;
        fs.writeFileSync(NUMBERS, `{\n "about": "The hands of every movement as numbers, four times a second, all times 100. Written by node tools/check.js --save; do not change by hand.",\n "every": 0.25,\n "what": ${JSON.stringify(WHAT)},\n "hands": {\n${Object.entries(handsNow).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n }\n}\n`); }
      say(`\nSaved as good: ${plural(fresher.length, "picture")}${fresher.length ? " (" + fresher.map((p) => p.name).join(", ") + ")" : ""}${stale.length ? `, took away ${stale.join(", ")}` : ""}${numbersNew ? ", the hand numbers" : ""}${settingsNew ? ", the numbers written in the code" : ""}.`);
      say(fresher.length || numbersNew || stale.length || settingsNew ? `Now commit the folder ${rel(GOOD)} together with the change in src/, and say in the commit why the look changed.` : "Nothing had changed, so nothing was written.");
      if (fresh.length || worse.length) say(`\nSTILL WRONG, and --save does not accept it: ${plural(fresh.length + worse.length, "hand rule")} broken. Run node tools/check.js to read them.`), (code = 1);
      say("");
      return;
    }

    // ---- the report
    const seconds = Math.round((Date.now() - began) / 1000), line = "-".repeat(78);
    say(`\nDrawing alarm: ${plural(seen.length, "picture")} and the hands of ${plural(counted.length, "movement")}, checked in ${seconds} s with Chrome ${all.chrome}${only ? ` (only "${opt.only}")` : ""}.\n${line}`);
    if (opt.keep) for (const p of seen) if (p.png) put(p.name + ".now.png", p.png);
    say(`PICTURES   ${seen.length - changed.length - missing.length - brokenLook.length} the same` + (changed.length ? `, ${changed.length} CHANGED` : "") + (missing.length ? `, ${missing.length} WITHOUT A GOOD PICTURE` : "") + (brokenLook.length ? `, ${brokenLook.length} COULD NOT BE DRAWN` : ""));
    for (const p of changed) {
      say(`  CHANGED  ${p.name}: ${p.title}`);
      if (p.size) say(`           the picture is now ${p.size[2]} x ${p.size[3]} pixels, the good one is ${p.size[0]} x ${p.size[1]}`), say(`           look at:  ${rel(put(p.name + ".now.png", p.png))}`);
      else say(`           where:    ${p.where.map((w) => `"${w}"`).join(", ")}   (${plural(p.pixels, "pixel")} differ)`), say(`           look at:  ${rel(put(p.name + ".png", p.sheet))}   (left the good one, middle now, right the change in red)`);
    }
    for (const p of missing) say(`  NO GOOD PICTURE  ${p.name}: ${rel(path.join(GOOD, p.name + ".webp"))} is not there. The picture of now: ${rel(put(p.name + ".now.png", p.png))}`);
    for (const p of brokenLook) say(`  NOT DRAWN  ${p.name}: ${p.title}\n           the drawing code stopped: ${p.broken}`);
    if (loose.length) say(`  LOOSE NAMES  the drawing code wrote to ${loose.map((n) => `"${n}"`).join(", ")} for the whole page. Look in src/ for ${loose.map((n) => n + "=").join(" or ")} without const or let in front`);
    for (const f of stale) say(`  LEFT OVER  ${rel(path.join(GOOD, f))} belongs to no picture any more (--save takes it away)`);

    say(`${line}\nHANDS AS NUMBERS   ${counted.length - moved.length - noNumbers.length - brokenHands.length} movements the same as saved` + (moved.length ? `, ${moved.length} CHANGED` : "") + (noNumbers.length ? `, ${noNumbers.length} WITHOUT SAVED NUMBERS` : "") + (brokenHands.length ? `, ${brokenHands.length} COULD NOT BE DRAWN` : ""));
    const some = (list, n, each) => { list.slice(0, n).forEach(each); if (list.length > n) say(`  ... and ${list.length - n} more of the same kind`); };
    some(moved, 8, (m) => say(`  CHANGED  ${m.name}, ${hand(m.side)}` + (m.length ? `: the movement now takes ${m.length[1]} pictures, it was ${m.length[0]}` : ` at ${m.t.toFixed(2)} s: ${m.what} was ${m.was}, is now ${m.now}   (${plural(m.count, "number")} differ in this movement)`)));
    if (noNumbers.length) say(`  NO SAVED NUMBERS for: ${noNumbers.slice(0, 6).join("; ")}${noNumbers.length > 6 ? ` and ${noNumbers.length - 6} more` : ""}`);
    say(`${line}\nNUMBERS WRITTEN IN THE CODE   hand poses, things in a hand, the people, walking styles, the list of moves: ` + (!wasSet ? "NOT SAVED YET" : rewritten.length ? `${rewritten.length} CHANGED` : "all the same"));
    some(rewritten, 10, (r) => say(`  CHANGED  ${r}`));
    for (const m of brokenHands) say(`  NOT DRAWN  ${m.name}: the drawing code stopped: ${m.broken}`);
    say(`${line}\nHAND RULES   joints inside the limits of hand.js, wrist up to ${HANDS.wrist} degrees, no jump over ${HANDS.jump} degrees in 1/24 s, resting fingers still\n             ` + (fresh.length + worse.length ? `${fresh.length + worse.length} BROKEN` : "nothing new broken") + (old.length ? `, ${old.length} known and not fixed yet` : ""));
    for (const f of fresh) say(`  BROKEN  ${f.name}, ${words(f)}`);
    for (const f of worse) say(`  WORSE   ${f.name}, ${words(f)}. It was ${deg(f.before)} when it was written down as known`);
    if (old.length) { say(`  Known cases, written down in ${rel(KNOWN)}. Nobody has fixed them yet:`); for (const f of old) say(`    known  ${f.name}, ${words(f)}`); }
    for (const c of gone) say(`  FIXED?  "${c.where}" no longer breaks its rule (${c.says}). Take it out of ${rel(KNOWN)}.`);

    const wrong = loose.length + changed.length + moved.length + rewritten.length + fresh.length + worse.length + brokenLook.length + brokenHands.length, unready = missing.length + noNumbers.length + (wasSet ? 0 : 1);
    say(line);
    if (!wrong && !unready) say(`ALL THE SAME. No drawing changed${old.length ? `. (${plural(old.length, "known hand case")} still open, see above.)` : "."}\n`);
    else {
      say(wrong ? "ALARM: something changed. What to do next:" : "NOT CHECKED COMPLETELY. What to do next:");
      if (changed.length) say(`  1. Open the pictures in ${rel(CHANGED)}/ and look at the red marks.`);
      if (changed.length || moved.length || rewritten.length) say(`  ${changed.length ? 2 : 1}. Did you mean to change this? NO: undo your change in src/ and run this again.\n     YES, and it looks right: node tools/check.js --save   then commit checks/good/ with your change.`);
      if (fresh.length || worse.length) say(`  -  A broken hand rule is not accepted by --save. Repair the hand, or, if a person decides to leave it for now:\n     node tools/check.js --known   (it stays printed at every run).`);
      if (brokenLook.length || brokenHands.length) say("  -  Something could not be drawn at all: the last change broke the drawing code. Undo it or repair it.");
      if (unready) say(`  -  ${missing.length ? "A good picture is missing" : "Saved numbers are missing"}. Was it deleted by accident? Then bring it back: git checkout checks/good\n     Is it a new picture or movement? Look at it in ${rel(CHANGED)}/ and then: node tools/check.js --save`);
      say("");
      code = wrong ? 1 : 2;
    }
  } catch (e) {
    if (e.chrome) { await tidy(); stop("Chrome did not start (" + e.message + ").", "Nothing was checked, so this is NOT a pass. Try again; when it keeps failing, say where Chrome is: CHROME=/path/to/chrome node tools/check.js"); }
    say(`\nCOULD NOT CHECK: ${String(e.message || e).slice(0, 600)}\nNothing was checked, so this is NOT a pass.\n`); code = 2;
  } finally { await tidy(); }
  process.exit(code);
})();
