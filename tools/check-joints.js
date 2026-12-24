#!/usr/bin/env node
// Looks at every movement we have, 24 pictures a second, and says where a joint does what no person can, where a standing foot slides over the floor, and (tools/check-arms.js) where a forearm of an act is only a stub. No browser needed.
//
//   node tools/check-joints.js                     everything: the walks, the gestures and holds of Act, all of Moves.list
//   node tools/check-joints.js wave "pick up"      only movements with these words in their name
//   node tools/check-joints.js --all               every single place, also what is possible but not comfortable (without it: one line for all styles together)
//   node tools/check-joints.js --prove             poses of which we know the answer: does Joints.measure see it? And is every word of People.CHOICES a word the drawing knows?
//   node tools/check-joints.js --in ../other-copy  the same check on another copy of this project (its acting.js, moves.js ...)
//
// The ready targets of Reach (point, thumbUp ...) are in it too: each arm goes there and back.
// It ends with an error when something is impossible, too fast, slides or is a stub, so it can stand in front of a push. What the words and numbers mean: docs/joints.md
const fs = require("fs"), path = require("path"), vm = require("vm");
const args = require.main === module ? process.argv.slice(2) : [], take = (n, value) => { const i = args.indexOf(n); return i < 0 ? undefined : value ? args.splice(i, 2)[1] : !!args.splice(i, 1); };
const all = take("--all"), prove = take("--prove"), other = take("--in", true), words = args.map(w => w.toLowerCase()), here = path.join(__dirname, ".."), root = other ? path.resolve(other) : here, FPS = 24;

// the skeleton runs without a page: rig.js only needs a name for its canvas
const box = { console, Response, Blob, DecompressionStream, atob, URL, OffscreenCanvas: class {} }; vm.createContext(box);
const files = ["rig-data.js", "rig.js", "acting.js", "moves-data.js", "moves.js"].map(f => path.join(root, "src/skeleton", f)).concat(["keys.js", "joints.js", "reach.js"].map(f => path.join(here, "src/skeleton", f)));
vm.runInContext(files.map(f => fs.readFileSync(f, "utf8")).join("\n") + "\n;Object.assign(globalThis, { Rig, Act, Moves, Keys, Joints, Reach });", box);
const { Rig, Act, Moves, Keys, Joints, Reach } = box;

// ---- everything that moves: [name, how it is played, seconds, first second to look at]
function movements() {
  const list = [], styles = Object.keys(Act.styles), smile = [[0, { smile: .4 }]], add = (name, plan, seconds, kind = Act) => list.push({ name, plan, seconds, kind });
  for (const style of styles) {
    add("walk, " + style, { style, walk: { from: [0, -4], to: [0, 0] }, mood: smile }, 8);
    for (const face of [90, -90, 180]) add(`walk and turn ${face}, ` + style, { style, walk: { from: [-3, 0], to: [0, 0], face: 90 + face }, look: [[0, 90], [2, 0]], mood: smile }, 8);
    add("short steps, " + style, { style, walk: { from: [-.7, 0], to: [0, 0], face: 0 }, mood: smile }, 5);
    add("stand, " + style, { style, look: [[0, 0]], mood: smile }, 9);
    for (const arm of ["L", "R"]) { for (const what of Object.keys(Act.ARM)) if (what !== "carry") add(`${what} ${arm}, ` + style, { style, look: [[0, 0]], act: [[.5, what, { arm }]], mood: smile }, 6); add(`cup ${arm}, ` + style, { style, hold: { [arm]: "cup" }, look: [[0, 0], [2, 50]], mood: smile }, 5); }
    for (const what of ["nod", "chin", "tiptoe", "tilt", "hi", "laugh"]) add(`${what}, ` + style, { style, look: [[0, 0]], act: [[.5, what], [1.6, what]], mood: smile }, 4);
    add("phone in both hands, " + style, { style, hold: "phone", look: [[0, 0], [2, 40, 0], [4, 0]], mood: smile }, 6);
    for (const arm of ["L", "R"]) add(`show a phone ${arm}, ` + style, { style, hold: { [arm]: "phone" }, act: [[.5, "show", { arm, for: 3 }]], look: [[0, 0]], mood: smile }, 5);
  }
  const base = { style: "calm", mood: smile };
  for (const a of [70, 120, 180]) add("look to the side " + a, { ...base, look: [[0, 0], [.6, a], [2.4, -a], [4.2, 0]] }, 6);
  add("look up and down", { ...base, look: [[0, 0], [.6, 0, 30], [2, 0, -35], [3.4, 60, -30], [4.8, -60, 25]] }, 6.5);
  add("two hands: heart", { ...base, look: [[0, 0]], act: [[.5, "heart", { arm: "L" }], [.5, "heart", { arm: "R" }]] }, 4);
  for (const what of Object.keys(Act.TWO)) for (const mirror of [false, true]) add(`two hands: ${what}` + (mirror ? ", mirrored" : ""), { ...base, look: [[0, 0]], act: [[.5, what, { mirror, times: 5 }]] }, 7);
  add("both hands on the hips", { ...base, look: [[0, 0]], act: [[.5, "hip", { arm: "L" }], [.5, "hip", { arm: "R" }]] }, 5);
  add("walk and wave", { style: "bouncy", walk: { from: [-3, -1], to: [0, 0], face: 0 }, look: [[0, 0]], act: [[1.5, "wave", { arm: "R", times: 4, size: 1.2 }]], mood: smile }, 7);
  add("walk with a cup", { ...base, walk: { from: [-3, -1], to: [0, 0], face: 0 }, hold: { R: "cup" }, look: [[0, 0]] }, 7);
  add("nod, tilt and look down at once", { ...base, look: [[0, 40, -30]], act: [[.5, "nod"], [.5, "tilt"]] }, 3);
  for (const m of Moves.list) for (const arm of m.loop ? ["R"] : ["R", "L"]) add(m.name + (arm === "L" ? ", mirrored" : ""), { move: m.name, stay: true, arm, start: m.loop ? 0 : .3, style: "calm", tune: { seed: 3 } }, m.loop ? m.seconds * 2 : m.seconds + 1.4, Moves);
  // put together and made by hand (src/skeleton/keys.js)
  for (const from of [[-2, -.6], [2.4, 0], [0, -3]]) add("walk in, then shrug, from " + from, { walk: { from, to: [0, 0], start: 0, face: 0 }, moves: [[0, "shrug"]] }, 8, { play: (p, seconds) => Keys.walkThen({ tall: 1 }, p.walk, p.moves, seconds) });
  const box = (front, up) => ({ L: [.17, front, up], R: [-.17, front, up] });
  add("own key poses: lift a box", { keys: [[.8, {}], [1.7, { hips: [0, -.13, -.40], back: [50, 0, 0], hands: box(.38, .32) }], [2.9, { hips: [0, -.02, -.05], back: [4, 0, 0], hands: box(.31, .86) }, "out"], [3.4, { hips: [0, .03, 0], back: [-8, 0, 0], hands: box(.29, .98) }], [4.6, { free: true }]] }, 5.5, { play: (p, seconds) => Keys.over(Act.play({ ...base, rest: 0 }, seconds), p.keys) });
  // the ready targets of Reach: up in .7 s, held, and back down
  const there = t => { const v = Math.max(0, Math.min(1, t < 1.5 ? (t - .2) / .7 : (2.6 - t) / .7)); return v * v * v * (10 - 15 * v + 6 * v * v); };
  for (const name of Object.keys(Reach.TARGETS)) for (const arm of ["L", "R"]) add(`reach: ${name} ${arm}`, { ...base, look: [[0, 0]] }, 2.8, { play: (p, seconds) => { const go = Act.play(p, seconds), to = Reach.arm(go.at(1).pose, arm, name).target; return { at: t => { const s = go.at(t); return { ...s, pose: Reach.arm(s.pose, arm, to, there(t)).pose }; } }; } });
  return list.filter(m => !words.length || words.some(w => m.name.toLowerCase().includes(w)));
}

// ---- a foot that stands must stay where it is. Low toes that do not go up or down stand on the floor: how far do they travel until they leave it again?
// Gives [{ side, from, to (seconds), way (metres) }], only what lasts longer than a foot that passes by low. SLIDE = more than this is an error; less is shown with --all
const SLIDE = .02;
function slides(go, seconds, least = .006) {
  const D = 1 / 48, out = [];
  for (const side of ["L", "R"]) { let run = null, last = null; const end = () => { if (run && run.to - run.from >= .12 && run.way > least) out.push(run); run = null; };
    for (let t = 0; t <= seconds; t += D) {
      const q = go.at(t), a = (q.turn || 0) * Math.PI / 180, g = q.size || 1, p = Rig.where(q.pose, "Toe." + side)[0].at, now = [(Math.cos(a) * p[0] - Math.sin(a) * p[1]) * g + (q.x || 0), (-Math.sin(a) * p[0] - Math.cos(a) * p[1]) * g + (q.z || 0), p[2]];
      if (last && now[2] < .05 && Math.abs(now[2] - last[2]) < .0012) { run = run || { side, from: t - D, way: 0 }; const d = Math.hypot(now[0] - last[0], now[1] - last[1]); if (d > .0008) run.way += d; run.to = t; } else end(); // less than .8 mm is only the ball of the foot that gives a little
      last = now; }
    end(); }
  return out;
}

const NAMES = { collar: "shoulder blade", lowerBack: "lower back", ribs: "ribs", back: "whole back", neckTop: "neck, top", neckLow: "neck, low", neck: "whole neck" };
const joint = r => (r.side ? r.side + " " : "") + (NAMES[r.joint] || r.joint);
const table = (rows, head) => { const w = head.map((h, i) => Math.max(h.length, ...rows.map(r => String(r[i]).length))), line = r => "  " + r.map((v, i) => typeof v === "number" ? String(v).padStart(w[i]) : String(v).padEnd(w[i])).join("  "); return [line(head), ...rows.map(line)].join("\n"); };

function check() {
  const found = new Map(), fast = new Map(), feet = []; let pictures = 0; const list = movements();
  for (const m of list) {
    const go = m.kind.play(m.plan, m.seconds), past = []; if (!m.plan.stay || !Moves.list.find(l => l.name === m.plan.move)?.loop) for (const r of slides(go, m.seconds)) feet.push({ m, r }); // a walk on the spot slides, that is what it is for
    for (let i = 0; i < m.seconds * FPS; i++) {
      const t = i / FPS, now = Joints.measure(go.at(t).pose); pictures++;
      for (const r of Joints.wrong(now)) { r.rank = r.impossible ? 2 : r.body ? 0 : 1; const key = [m.name, r.side, r.joint, r.movement.replace(/[0-9]+/g, "#")].join("|"), k = found.get(key) || { m, n: 0, bad: 0, r: null }; k.n++; if (r.impossible) k.bad++; if (!k.r || r.rank > k.r.rank || (r.rank === k.r.rank && r.over > k.r.over)) { k.r = r; k.t = t; } found.set(key, k); }
      past.push(now); if (past.length > 4) past.shift(); const n = past.length, quick = n > 1 ? Joints.quick(past[n - 2], now, 1 / FPS).map(r => [r, t]) : [];
      // a jump is seen one picture later, when it stands still again
      if (n === 4) for (const r of Joints.jumps(...past)) quick.push([{ ...r, movement: r.movement + ", one jump of " + r.by, speed: Math.round(r.by * FPS), limit: "slowly" }, t - 1 / FPS]);
      for (const [r, at] of quick) { const key = [m.name, r.side, r.joint, r.movement.replace(/[0-9.]+/g, "#")].join("|"), k = fast.get(key) || { m, n: 0, r: { speed: 0 } }; if (r.impossible || !k.r.impossible) k.n++; if (r.impossible && !k.r.impossible) { k.n = 1; k.r = { speed: 0 }; } if (r.speed > k.r.speed && (r.impossible || !k.r.impossible)) { k.r = r; k.t = at; } fast.set(key, k); }
    }
  }
  const speeds = [...fast.values()].sort((a, b) => b.r.speed - a.r.speed), over = speeds.filter(k => k.r.impossible), haste = speeds.filter(k => !k.r.impossible), pace = k => [k.m.name, k.t.toFixed(2), joint(k.r), k.r.movement, k.r.speed, k.r.limit, k.n + " times"], PACE = ["movement", "second", "joint", "what", "speed", "limit", "how often"];
  const by = (a, b) => b.r.over - a.r.over, rows = [...found.values()], bad = rows.filter(k => k.r.impossible).sort(by), body = rows.filter(k => k.r.body).sort(by), soft = rows.filter(k => !k.r.impossible && !k.r.body).sort(by);
  const row = k => [k.m.name, k.t.toFixed(2), joint(k.r), k.r.movement, k.r.angle, k.r.limit, k.r.over, (k.r.impossible ? k.bad : k.n) + " of " + Math.ceil(k.m.seconds * FPS), ...(all ? [] : [k.more ? "+ " + k.more : ""])], HEAD = ["movement", "second", "joint", "what", "angle", "limit", "past", "pictures", ...(all ? [] : ["more"])];
  // the same thing in another style, on the other side or the other way round is one line: the worst one, and how many more there are
  const plain = k => k.m.name.replace(/, (mirrored|\w+)$/, "").replace(/ [LR]$/, "").replace(/turn -?(90|180)/, "turn"), short = (list, name = plain) => { if (all) return list; const g = new Map(); for (const k of list) { const n = [name(k), k.r.joint, k.r.movement.replace(/\d+/g, "#")].join("|"), o = g.get(n); if (o) o.more = (o.more || 0) + 1; else g.set(n, { ...k }); } return [...g.values()]; };
  const show = (head, list, name) => list.length ? `${head}: ${list.length}\n${table(short(list, name).map(row), HEAD)}\n` : `${head}: nothing.\n`;
  console.log(`${list.length} movements, ${pictures} pictures.\n`);
  console.log(show("IMPOSSIBLE", bad));
  console.log(over.length ? `TOO FAST (degrees in a second): ${over.length}\n${table(short(over).map(pace), PACE)}\n` : "TOO FAST: nothing.\n");
  const slip = feet.filter(k => k.r.way > SLIDE || all).sort((a, b) => b.r.way - a.r.way), glides = feet.filter(k => k.r.way > SLIDE).length;
  console.log(slip.length ? `FEET THAT SLIDE (more than ${SLIDE * 100} cm is an error): ${glides}\n${table(slip.map(k => [k.m.name, k.r.side, k.r.from.toFixed(2), k.r.to.toFixed(2), +(k.r.way * 100).toFixed(1)]), ["movement", "foot", "from", "to", "cm"])}\n` : "FEET THAT SLIDE: nothing.\n");
  console.log(show("ONLY IN THE 3D BODY (the flat drawing does not show it, so it is no error here)", body, k => ""));
  console.log(show("POSSIBLE, BUT NOT COMFORTABLE", soft, k => ""));
  console.log(all && haste.length ? `QUICK FOR A CALM MOVEMENT: ${haste.length}\n${table(haste.map(pace), PACE)}` : `Quick for a calm movement: ${haste.length}` + (haste[0] ? `, the quickest: ${haste[0].m.name} at ${haste[0].t.toFixed(2)}, ${joint(haste[0].r)} ${haste[0].r.movement} ${haste[0].r.speed} degrees a second.` : "."));
  // the drawn arms of the acts, from seven sides (tools/check-arms.js). Another copy of the project has its own
  const arms = other ? [] : require("./check-arms.js").check(words); if (!other) console.log(arms.length ? `\nSTUBS AND FALSE ARMS IN THE DRAWING: ${arms.length}\n  ${arms.join("\n  ")}` : "\nSTUBS AND FALSE ARMS IN THE DRAWING: nothing.");
  return bad.length + over.length + glides + arms.length;
}

// ---- poses with a known answer. A pose is written in directions a person can check in front of a mirror: [out, front, up], the same words for left and right.
// The bones are turned there, and measure() must give the angle back: on both sides, and also when the hips and the back are bent and turned
function known() {
  const R = Math.PI / 180, S = d => Math.sin(d * R), C = d => Math.cos(d * R), mul = (A, B) => A.map((_, i) => [0, 1, 2].map(j => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j])), flip = A => A.map((_, i) => A.map(r => r[i])), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), unit = v => v.map(q => q / Math.hypot(...v)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((v, i) => v - b[i]);
  const frame = (y, z) => { const Y = unit(y), Z = unit(z.map((v, i) => v - Y[i] * dot(z, Y))), X = cross(Y, Z); return [0, 1, 2].map(i => [X[i], Y[i], Z[i]]); };
  const P = Object.fromEntries(["L", "R"].flatMap(s => ["Clavicle", "UpperArm", "Forearm", "Hand", "Index1", "Middle1", "Little1", "Thigh", "Shin", "Foot", "Toe"].map(n => [n + "." + s, Rig.where({}, n + "." + s)[0]])));
  const EYE = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // the go numbers that bring a bone from the rest pose to a direction, whatever its parent did
  const numbers = (Q, s) => { const f = Math.atan2(Q[2][1], Q[2][2]) / R, o = -Math.asin(Math.max(-1, Math.min(1, Q[2][0]))) / R, w = Math.atan2(Q[1][0], Q[0][0]) / R, g = s === "L" ? 1 : -1; return [-f, -g * o, g * w]; };
  function pose(want, body = {}) {
    const p = { ...body }, up = n => { const m = Rig.where(p, n)[0]; const M = [0, 4, 8].map(i => unit(m.m.slice(i, i + 3))), Q = [0, 4, 8].map(i => unit(m.rest.slice(i, i + 3))); return mul(flip(M), Q); };
    for (const s of ["L", "R"]) {
      const g = s === "L" ? 1 : -1, d = v => [v[0] * g, -v[1], v[2]], at = n => P[n + "." + s].at, line = (a, b) => sub(at(b), at(a)), chest = up("Chest"), hips = up("Hips"), T = {};
      const set = (n, parent, from, to, base) => { const W = mul(base, mul(frame(...to), flip(frame(...from)))); p[n + "." + s] = { go: numbers(mul(flip(parent), W), s) }; T[n] = W; };
      const h0 = line("Hand", "Middle1"), bk0 = cross(line("Hand", "Index1"), line("Hand", "Little1")).map(v => v * g), F0 = [0, -1, 0];
      if (want.collar) set("Clavicle", chest, [line("Clavicle", "UpperArm"), [0, 0, 1]], [d(want.collar), [0, 0, 1]], chest); else T.Clavicle = up("Clavicle." + s);
      if (want.upper) { set("UpperArm", T.Clavicle, [line("UpperArm", "Forearm"), F0], [d(want.upper), d(want.front || want.fore)], chest); set("Forearm", T.UpperArm, [line("Forearm", "Hand"), F0], [d(want.fore), d(want.foreFront || want.front || [.01, .02, 1])], chest); set("Hand", T.Forearm, [h0, bk0], [d(want.fingers || want.fore), d(want.palm || [-1, 0, 0]).map(v => -v)], chest); }
      if (want.thigh) { set("Thigh", hips, [line("Thigh", "Shin"), F0], [d(want.thigh), d(want.cap || [0, 1, 0])], hips); set("Shin", T.Thigh, [line("Shin", "Foot"), F0], [d(want.shin), d(want.shinCap || want.cap || [0, 1, 0])], hips); set("Foot", T.Shin, [F0, [0, 0, 1]], [d(want.foot || [0, 1, 0]), d(want.sole || [0, 0, 1])], hips); set("Toe", T.Foot, [F0, [0, 0, 1]], [d(want.toe || want.foot || [0, 1, 0]), d(want.toeUp || want.sole || [0, 0, 1])], hips); }
    }
    return p;
  }
  const down = [0, 0, -1], ahead = [0, 1, 0], out = [1, 0, 0], inn = [-1, 0, 0], up = [0, 0, 1], bent = { upper: down, fore: ahead, front: ahead, foreFront: up }, stand = { thigh: down, shin: down };
  const LIST = [
    ["arm hangs, palm to the thigh", { upper: down, fore: down, front: ahead }, { "shoulder.lift": 0, "elbow.bend": 0, "wrist.back": 0, "wrist.thumb": 0 }],
    ["arm straight up", { upper: up, fore: up, front: ahead, palm: ahead, collar: [C(25), 0, S(25)] }, { "shoulder.lift": 180, "elbow.bend": 0 }],
    ["arm out to the side", { upper: out, fore: out, front: ahead, palm: down }, { "shoulder.lift": 90, "shoulder.towards": 0, "shoulder.back": 0 }],
    ["arm straight ahead", { upper: ahead, fore: ahead, front: up }, { "shoulder.lift": 90, "shoulder.towards": 90, "shoulder.across": 0, "shoulder.twist": 0 }],
    ["arm 40 back", { upper: [0, -S(40), -C(40)], fore: [0, -S(40), -C(40)], front: [0, C(40), -S(40)] }, { "shoulder.back": 40, "shoulder.lift": 40 }],
    ["arm 30 across the chest", { upper: [-S(30), C(30), 0], fore: [-S(30), C(30), 0], front: up }, { "shoulder.across": 30, "shoulder.towards": 120 }],
    ["elbow at 90, thumb up", { ...bent, palm: inn }, { "elbow.bend": 90, "shoulder.twist": 0, "forearm.palmUp": 0 }],
    ["elbow at 90, palm up", { ...bent, palm: up }, { "elbow.bend": 90, "forearm.palmUp": 90 }],
    ["elbow at 90, palm down", { ...bent, palm: down }, { "elbow.bend": 90, "forearm.palmUp": -90 }],
    ["elbow at the side, forearm 60 outward", { upper: down, fore: [S(60), C(60), 0], palm: [-C(60), S(60), 0], foreFront: up }, { "shoulder.twist": 60, "forearm.palmUp": 0 }],
    ["elbow at the side, forearm across the belly", { upper: down, fore: [-S(60), C(60), 0], palm: [-C(60), -S(60), 0], foreFront: up }, { "shoulder.twist": -60, "forearm.palmUp": 0 }],
    ["arm to the side, forearm up, palm to the front", { upper: out, fore: up, palm: ahead, foreFront: inn }, { "shoulder.twist": 90, "elbow.bend": 90, "forearm.palmUp": 0 }],
    ["arm to the side, forearm hangs down", { upper: out, fore: down, palm: [0, -1, 0], foreFront: inn }, { "shoulder.twist": -90, "forearm.palmUp": 0 }],
    ["arm ahead, forearm across the chest", { upper: ahead, fore: inn, palm: [0, -1, 0], foreFront: [0, -1, 0] }, { "shoulder.twist": -90, "elbow.bend": 90 }],
    ["elbow bent 10 the wrong way", { upper: down, fore: [0, -S(10), -C(10)], front: ahead }, { "elbow.bend": -10 }, "elbow bend"],
    ["elbow bent 60 the wrong way", { upper: down, fore: [0, -S(60), -C(60)], front: ahead, foreFront: down }, { "elbow.bend": -60 }, "elbow bend"],
    ["wrist 50 back", { ...bent, fingers: [S(50), C(50), 0], palm: [-C(50), S(50), 0] }, { "wrist.back": 50, "wrist.thumb": 0 }],
    ["wrist 40 to the palm", { ...bent, fingers: [-S(40), C(40), 0], palm: [-C(40), -S(40), 0] }, { "wrist.back": -40, "wrist.thumb": 0 }],
    ["wrist 20 to the thumb", { ...bent, fingers: [0, C(20), S(20)], palm: inn }, { "wrist.thumb": 20, "wrist.back": 0 }],
    ["wrist 45 to the little finger", { ...bent, fingers: [0, C(45), -S(45)], palm: inn }, { "wrist.thumb": -45 }, "wrist thumb"],
    ["shoulder up 20", { collar: [C(20 - 4.2), 0, S(20 - 4.2)] }, { "collar.up": 20 }],
    ["standing leg", stand, { "hip.forward": 0, "knee.bend": 0, "ankle.up": 0, "ankle.turn": 0, "toes.up": 0 }],
    ["knee bent 90 back", { thigh: down, shin: [0, -1, 0], shinCap: down, foot: down, sole: ahead }, { "knee.bend": 90, "ankle.up": 0, "ankle.turn": 0 }],
    ["knee bent 20 the wrong way", { thigh: down, shin: [0, S(20), -C(20)] }, { "knee.bend": -20 }, "knee bend"],
    ["knee bent 30 to the side", { thigh: down, shin: [S(30), 0, -C(30)] }, { "hip.twist": -90 }, "hip twist"],
    ["sitting: thigh ahead, shin down", { thigh: ahead, shin: down, cap: up, shinCap: ahead }, { "hip.forward": 90, "hip.twist": 0, "knee.bend": 90, "ankle.up": 0, "ankle.turn": 0 }],
    ["straight leg level in front", { thigh: ahead, shin: ahead, cap: up, foot: up, sole: [0, -1, 0] }, { "hip.forward": 90, "knee.bend": 0 }, "hip forward"],
    ["thigh 30 out", { thigh: [S(30), 0, -C(30)], shin: [S(30), 0, -C(30)] }, { "hip.out": 30, "ankle.soleIn": 30 }],
    ["thigh 35 back", { thigh: [0, -S(35), -C(35)], shin: [0, -S(35), -C(35)] }, { "hip.forward": -35 }, "hip forward"],
    ["knee and foot 30 outward", { ...stand, cap: [S(30), C(30), 0], foot: [S(30), C(30), 0] }, { "hip.twist": 30, "ankle.turn": 0 }],
    ["foot 60 outward under a knee that looks ahead", { ...stand, foot: [S(60), C(60), 0] }, { "ankle.turn": 60 }, "ankle turn"],
    ["shin 20 forward over the foot", { thigh: down, shin: [0, -S(20), -C(20)] }, { "knee.bend": 20, "ankle.up": 20 }],
    ["foot 50 down", { ...stand, foot: [0, C(50), -S(50)], sole: [0, S(50), C(50)] }, { "ankle.up": -50 }],
    ["toes 40 up", { ...stand, toe: [0, C(40), S(40)], toeUp: [0, -S(40), C(40)] }, { "toes.up": 40 }],
  ];
  const get = (m, k) => k.split(".").reduce((o, q) => o[q], m), bodies = [["", {}], [", the body bent and turned", { Hips: { go: [12, 5, 20] }, Spine: { go: [14, -6, 8] }, Chest: { go: [6, 4, 10] } }]], rows = []; let wrong = 0;
  for (const [name, want, answer, fault] of LIST) for (const [more, body] of bodies) { const p = pose(want, body), m = Joints.measure(p), bad = Joints.wrong(p).filter(r => r.impossible).map(r => r.joint + " " + r.movement); let ok = true; const seen = [];
    for (const k in answer) { const v = ["L", "R"].map(s => get(m[s], k)); seen.push(`${k} ${answer[k]} -> ${v.map(q => Math.round(q)).join("/")}`); if (v.some(q => Math.abs((Math.abs(q - answer[k]) + 180) % 360 - 180) > 2)) ok = false; }
    if (fault && !bad.includes(fault)) { ok = false; seen.push("not reported: " + fault); } if (!ok) wrong++; if (!more || !ok) rows.push([ok ? "ok" : "WRONG", name + more, seen.join("   ") + (fault ? "   reported" : "")]); }
  // the middle of the body, and a leg on the solver
  const near = (name, v, w) => { const ok = Math.abs(v - w) < 2; if (!ok) wrong++; rows.push([ok ? "ok" : "WRONG", name, `${Math.round(w)} -> ${Math.round(v)}`]); }, body = { Hips: { go: [10, 0, 30] }, Spine: { go: [15, 0, 0] }, Chest: { go: [0, 0, 15] } }, M = Joints.measure;
  near("neck: nod 25 on a bent back", M({ ...body, Neck: { go: [15, 0, 0] }, Head: { go: [10, 0, 0] } }).neck.forward, 25); near("neck: turn 50 to their left", M({ ...body, Neck: { go: [0, 0, 20] }, Head: { go: [0, 0, 30] } }).neck.turn, 50); near("neck: tilt 20 to their left", M({ ...body, Neck: { go: [0, 14, 0] }, Head: { go: [0, 6, 0] } }).neck.side, 20);
  near("lower back: turn 12", M({ Hips: { go: [20, 0, 0] }, Spine: { go: [0, 0, 12] } }).lowerBack.turn, 12); near("ribs: 15 to the side", M({ Spine: { go: [20, 0, 0] }, Chest: { go: [0, 15, 0] } }).ribs.side, 15);
  const l1 = Math.hypot(...sub(P["Shin.L"].at, P["Thigh.L"].at)), l2 = Math.hypot(...sub(P["Foot.L"].at, P["Shin.L"].at)), far = Math.sqrt(l1 * l1 + l2 * l2), hip = P["Thigh.L"].at, seat = { Legs: { L: { ankle: [hip[0], hip[1], hip[2] - far] }, R: { ankle: [-hip[0], hip[1], hip[2] - far] } } };
  near("leg solver: knee at 90", M(seat).L.knee.bend, 90); near("leg solver: a foot in the air hangs, the ankle stops at 18", M(seat).L.ankle.up, 18); const tip = M({ ...seat, Hips: { go: [15, 0, 0] } }).L; near("the same with the pelvis tipped 15: hip = knee - shin + 15", tip.hip.forward - tip.knee.bend + Math.atan(l1 / l2) / R, 15);
  // what is wrong only together, or only because of the joint next to it: each time the same joint once where it can, once where it can not
  const says = (name, p, fault) => { const bad = Joints.wrong(p).filter(r => r.impossible).map(r => r.joint + " " + r.movement.replace(/ at \d+/, "")), ok = fault ? bad.some(b => b.startsWith(fault)) : !bad.length; if (!ok) wrong++; rows.push([ok ? "ok" : "WRONG", name, (fault ? "can not be" : "can be") + (bad.length ? ", reported: " + [...new Set(bad)].join(", ") : "")]); };
  const neck = (f, o, w) => ({ Neck: { go: [f * .5, o * .7, w * .38] }, Head: { go: [f * .5, o * .3, w * .62] } }), spine = (f, o, w) => ({ Spine: { go: [f * .6, o * .5, w * .15] }, Chest: { go: [f * .4, o * .5, w * .85] } }), arm = want => pose({ ...bent, ...want }), fist = k => ({ ...Object.fromEntries(["L", "R"].flatMap(s => ["Index", "Middle", "Ring", "Little"].flatMap(f => [1, 2].map(i => [f + i + "." + s, { go: [0, -k, 0] }])))) });
  const T = (a, b = 0) => [S(a) * C(b), S(a) * S(b), -C(a)]; // an arm lifted a degrees, b = 0 to the side, 90 to the front
  says("head turned 70", neck(0, 0, 70)); says("chin on the chest", neck(50, 0, 0)); says("chin on the chest and turned 70", neck(50, 0, 70), "neck"); says("head turned 60 and tilted 40", neck(0, 40, 60), "neck"); says("head turned 110", neck(0, 0, 110), "neck"); says("looking up 90", neck(-90, 0, 0), "neck");
  says("back bent 45, leaned 20 and turned 25 (picking up beside the foot)", spine(45, 20, 25)); says("back bent 70 and turned 40", spine(70, 0, 40), "back"); says("back turned 70", spine(0, 0, 70), "back"); says("back bent 60 backward", spine(-60, 0, 0), "back");
  says("arm up beside the head, the shoulder goes up too", arm({ upper: T(170, 60), fore: T(170, 60), palm: inn, collar: [C(25), 0, S(25)] })); says("arm up beside the head, the shoulder stays low", arm({ upper: T(170, 60), fore: T(170, 60), palm: inn }), "shoulder arm");
  says("arm 130 to the side, forearm up", arm({ upper: T(130), fore: up, palm: ahead, foreFront: inn, collar: [C(15), 0, S(15)] })); says("arm 130 to the side, forearm hangs down in front", arm({ upper: T(130), fore: [0, S(40), -C(40)], palm: down, foreFront: out, collar: [C(15), 0, S(15)] }), "shoulder");
  says("elbow in front of the belly, across the middle", arm({ upper: [-S(20), S(40), -C(45)], fore: up, palm: inn, foreFront: [0, -1, 0] })); says("elbow through the ribs", arm({ upper: [-S(35), 0, -C(35)], fore: ahead }), "shoulder elbow");
  says("wrist 60 back", arm({ fingers: [S(60), C(60), 0], palm: [-C(60), S(60), 0] })); says("wrist 60 back and to the thumb", arm({ fingers: [S(58), C(58) * C(24), S(24)], palm: [-C(58), S(58), 0] }), "wrist");
  says("a fist on a straight wrist", { ...arm({}), ...fist(75) }); says("finger bent 45 backward", { ...arm({}), "Index1.L": { go: [0, 45, 0] } }, "index finger knuckle"); says("finger 60 to the side", { ...arm({}), "Index1.L": { go: [60, 0, 0] } }, "index finger spread");
  const lift = (a, k, up) => pose({ thigh: [0, S(a), -C(a)], cap: [0, C(a), S(a)], shin: [0, S(a - k), -C(a - k)], shinCap: [0, C(a - k), S(a - k)], foot: [0, C(a - k + up), S(a - k + up)], sole: [0, -S(a - k + up), C(a - k + up)] }), seatAt = (y, z, foot = {}) => ({ Hips: { move: [0, z, 0] }, Legs: Object.fromEntries([["L", hip[0]], ["R", -hip[0]]].map(([s, x]) => [s, { ankle: [x, y, .099], ...foot }])) });
  says("knee to the chest: thigh 110 forward, knee bent", lift(110, 110, 0)); says("straight leg 60 forward", lift(60, 0, 0)); says("straight leg 100 forward", lift(100, 0, 0), "hip"); says("foot 30 up in the air", lift(40, 40, 35), "ankle up"); says("foot 15 up in the air", lift(40, 40, 15));
  says("squat, the flat foot takes the shin along", seatAt(0, -.12)); says("deep squat, the heels come up by themselves", seatAt(.12, -.42)); near("deep squat, the feet were asked flat: heel up more than 10 (1 = yes)", Rig.where(seatAt(.12, -.42), "Foot.L")[0].at[2] > .099 + .12 * S(10) ? 1 : 0, 1); says("feet turned 100 outward, the knees follow half", seatAt(0, -.06, { yaw: 100 }), "ankle turn");
  // the feet: somebody who stands, and the same person pushed over the floor, 10 cm in a second
  const still = Act.play({ style: "calm", rest: 0 }, 3), pushed = { at: t => { const s = still.at(t); return { ...s, x: s.x + .1 * t }; } }, walks = Act.play({ style: "calm", walk: { from: [-3, 0], to: [0, 0], face: 0 } }, 7);
  for (const [name, go, seconds, want] of [["somebody stands: the feet stay", still, 3, 0], ["somebody walks and turns: the feet stay", walks, 7, 0], ["pushed over the floor: both feet slide", pushed, 2, 2]]) near(name, slides(go, seconds).length, want);
  // somebody close by behind a table: three points per arm in the picture (src/close-up/jumper.js)
  const Jumper = vm.runInNewContext("const Engine = { vec: {} };" + fs.readFileSync(path.join(here, "src/close-up/jumper.js"), "utf8") + ";Jumper"), REST = [[[240, 552], [204, 722], [258, 782]], [[500, 552], [534, 722], [490, 780]]];
  const close = (name, side, E, W, fault) => { const arms = REST.map(([S, e, w], i) => i === side ? { S, E, W } : { S, E: e, W: w }), bad = Jumper.wrong(arms), ok = fault ? bad.length === 1 && bad[0].startsWith(side ? "right" : "left") && bad[0].includes(fault) : !bad.length; if (!ok) wrong++; rows.push([ok ? "ok" : "WRONG", "behind a table: " + name, (fault ? "can not be" : "can be") + (bad.length ? ", reported: " + bad.join("; ") : "")]); };
  close("both hands rest", 1, REST[1][1], REST[1][2]); close("points to the side, the elbow goes along", 1, [592, 694], [748, 648]); close("points to the side, elbow before the belly", 1, [488, 726], [648, 656], "not beside the body"); close("the same on the left", 0, [252, 726], [92, 656], "not beside the body");
  close("hand to the middle, elbow before the belly", 1, [480, 726], [400, 780]); close("upper arm too long", 1, [640, 760], [560, 800], "upper arm is only"); close("forearm too long", 1, [560, 720], [850, 700], "forearm is only");
  console.log(table(rows, ["", "pose (left and right)", "known -> measured (left/right)"]) + `\n\n${rows.length} lines, ${wrong} wrong. Every arm and leg pose is measured twice: standing straight, and with the hips and the back bent and turned.`);
  return { wrong, LIST, pose };
}

// ---- tries to fool the check: poses close to the limits that must pass, and wrong ones that must be found. Each on the left alone, on the right alone and on both sides;
// a wrong one must be blamed on the side where it is. After that the same in time: things that jump in one picture, and quick movements a person can do
function tricky(pose) {
  const R = Math.PI / 180, S = d => Math.sin(d * R), C = d => Math.cos(d * R), at = n => Rig.where({}, n)[0].at, sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), len = v => Math.hypot(...v), unit = v => v.map(q => q / len(v)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const down = [0, 0, -1], ahead = [0, 1, 0], out = [1, 0, 0], inn = [-1, 0, 0], up = [0, 0, 1], bk = [0, -1, 0], T = (a, b = 0) => [S(a) * C(b), S(a) * S(b), -C(a)], bent = { upper: down, fore: ahead, front: ahead, foreFront: up, palm: inn }, hang = { upper: T(8, 40), fore: T(10, 70), front: ahead, palm: inn };
  // a hand is brought to a spot [out, front, up] in metres, the elbow points to "pole". up, fwd: the shoulder end goes along. along: how much the fingers go on in the line of the forearm
  const shoulder = at("UpperArm.L"), l1 = len(sub(at("Forearm.L"), shoulder)), l2 = len(sub(at("Hand.L"), at("Forearm.L"))), neck0 = at("Clavicle.L"), bar = len(sub(shoulder, neck0));
  const reach = (hand, pole, { up = 0, fwd = 0, along = 0, fingers, palm }) => {
    const collar = [C(up - 4.2) * C(fwd), C(up - 4.2) * S(fwd), S(up - 4.2)], s = [neck0[0], -neck0[1], neck0[2]].map((v, i) => v + collar[i] * bar), d = sub(hand, s), L = Math.min(len(d), (l1 + l2) * .9995), u = unit(d), a = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), q = unit(pole.map((v, i) => v - u[i] * dot(pole, u)));
    const elbow = s.map((v, i) => v + u[i] * l1 * a + q[i] * l1 * Math.sqrt(Math.max(0, 1 - a * a))), fore = unit(sub(s.map((v, i) => v + u[i] * L), elbow)); return { collar, upper: unit(sub(elbow, s)), fore, fingers: unit(unit(fingers).map((v, i) => mix(v, fore[i], along))), palm };
  }, mix = (a, b, t) => a + (b - a) * t;
  // a leg: thigh forward, knee, foot up, thigh out, turned out, toes up
  const leg = (a, k, x = 0, o = 0, w = 0, toes = 0) => {
    const thigh = [S(o), C(o) * S(a), -C(o) * C(a)], f = [0, C(a), S(a)], z = unit(f.map((v, i) => v - thigh[i] * dot(f, thigh))), side = cross(thigh, z).map((v, i, q) => q[0] < 0 ? -v : v), turn = (p, q, d) => p.map((v, i) => v * C(d) + q[i] * S(d)), no = v => v.map(q => -q);
    const cap = turn(z, side, w), shin = turn(thigh, no(cap), k), shinCap = turn(cap, thigh, k), foot = turn(shinCap, no(shin), x), sole = turn(no(shin), no(shinCap), x); return { thigh, cap, shin, shinCap, foot, sole, toe: turn(foot, sole, toes), toeUp: turn(sole, no(foot), toes) };
  }, away = unit([S(70), ...leg(40, 70).foot.slice(1).map(v => v * C(70))]);
  const fingers = o => Object.fromEntries(["L", "R"].flatMap(s => Object.entries(o).map(([f, v]) => [f + "." + s, { go: v }]))), fist = (k = 75, skip = []) => fingers(Object.fromEntries(["Index", "Middle", "Ring", "Little"].flatMap(f => [1, 2, 3].map(i => [f + i, [0, skip.includes(f) ? 0 : -(i === 3 ? 45 : k), 0]]))));
  const neck = (f, o, w) => ({ Neck: { go: [f * .5, o * .7, w * .38] }, Head: { go: [f * .5, o * .3, w * .62] } }), spine = (f, o, w) => ({ Spine: { go: [f * .6, o * .5, w * .2] }, Chest: { go: [f * .4, o * .5, w * .8] } });
  // [name, pose, more bones, where]: "floor" = the lowest point is put on the floor, "one" = only one arm or leg can do it, two in the same place would go through each other
  const MIDDLE = {
    right: [
      ["head turned 72", neck(0, 0, 72)], ["looking over the shoulder, the chest comes along", { ...spine(0, 0, 30), ...neck(0, 0, 70) }], ["chin on the chest", { Neck: { go: [33, 0, 0] }, Head: { go: [20, 0, 0] } }], ["looking up 58", neck(-58, 0, 0)], ["phone between ear and shoulder", neck(5, 36, -8)], ["down at a phone, turned and tilted", neck(35, 12, 25)], ["back bent 60 to the floor", { Hips: { go: [60, 0, 0] }, ...spine(60, 0, 0) }], ["turned back over the shoulder in a chair", spine(5, 0, 36)], ["leaning to the side 35", spine(0, 35, 0)], ["leaning back, stretching", spine(-30, 0, 0)], ["chin 5 cm forward", { Neck: { go: [30, 0, 0] }, Head: { go: [-25, 0, 0] } }]
    ],
    wrong: [
      ["head turned to the back 180", neck(0, 0, 180)], ["head turned 95", neck(0, 0, 95)], ["ear on a low shoulder 60", neck(0, 60, 0)], ["head 85 back", neck(-85, 0, 0)], ["chin through the chest 75", neck(75, 0, 0)], ["chin down 45 and turned 60", neck(45, 0, 60)], ["looking up 50 and turned 65", neck(-50, 0, 65)], ["tilted 30 and turned 70", neck(0, 30, 70)], ["all of the turn in the top of the neck 60", { Head: { go: [0, 0, 60] } }], ["all of the tilt in the head 35", { Head: { go: [0, 35, 0] } }], ["neck to the left, head to the right (a kink)", { Neck: { go: [0, 30, 0] }, Head: { go: [0, -20, 0] } }], ["neck twisted one way, head the other", { Neck: { go: [0, 0, -32] }, Head: { go: [0, 0, 44] } }], ["waist turned 40 in the lower back", { Spine: { go: [0, 0, 40] } }], ["back turned 60", spine(0, 0, 60)], ["back 60 backward", spine(-60, 0, 0)], ["leaning to the side 60", spine(0, 60, 0)]
    ],
  }, SIDES = {
    right: [
      ["hand behind the head", reach([.07, -.08, 1.52], [1, .25, .2], { up: 18, fingers: [-1, -.1, .15], palm: ahead }), "one"],
      ["hand on the hip, fingers forward", reach([.185, .0, .95], [1, -.5, .1], { fingers: [-.35, .7, -.6], palm: [-.8, -.1, -.6] })],
      ["back of the hand on the hip", reach([.20, -.03, .97], [1, -.35, .1], { fingers: [-.75, -.6, -.35], palm: [.3, -1, .2], along: .2 })],
      ["arms crossed", reach([-.08, .15, 1.12], [1, -.1, -.8], { fingers: [-1, .05, .1], palm: bk }), "one"],
      ["hand on the own shoulder", reach([.16, .14, 1.36], [.3, 1, -1.5], { up: 8, fingers: [-.1, -1, .3], palm: [0, -.3, -1], along: .3 })],
      ["hand on the other shoulder", reach([-.10, .13, 1.27], [.2, 1, -.3], { fwd: 8, up: 5, fingers: [-.6, -.6, .35], palm: [-.3, -.6, -.9] }), "one"],
      ["phone at the ear", reach([.12, .13, 1.40], [.8, .3, -1], { up: 4, fingers: [-.1, -.35, 1], palm: inn, along: .4 })],
      ["cup at the mouth", reach([.07, .20, 1.40], [.8, .2, -1], { up: 4, fingers: [-.75, .0, .6], palm: [-.4, -.9, 0], along: .4 })],
      ["hand behind the back at the waist", reach([.03, -.15, 1.03], [1, -.6, .1], { fingers: [-1, -.05, .1], palm: bk, along: .4 }), "one"],
      ["clapping above the head", reach([.03, .06, 1.80], [1, .4, 0], { up: 26, fingers: up, palm: inn })],
      ["both arms straight up", { upper: T(168, 60), fore: T(172, 60), front: [-1, -.5, 0], palm: ahead, collar: [C(24), 0, S(24)] }],
      ["waving", { upper: T(35, 10), fore: [S(20), .15, C(20)], palm: ahead, foreFront: inn }],
      ["wave, forearm swung in, wrist 12 to the thumb", { upper: T(40, 15), fore: [-S(8), .2, C(8)], fingers: [-S(20), .2, C(20)], palm: ahead, foreFront: inn }],
      ["arm straight to the side, palm up", { upper: T(90), fore: T(90), front: up, palm: up, foreFront: up, collar: [C(6), 0, S(6)] }],
      ["arm straight to the side, palm down", { upper: T(90), fore: T(90), front: ahead, palm: down, collar: [C(6), 0, S(6)] }],
      ["arm straight ahead, palm up", { upper: T(85, 90), fore: T(88, 90), front: up, palm: up }],
      ["arm straight ahead, palm down", { upper: T(85, 85), fore: T(88, 88), front: [-.6, 0, .8], palm: down }],
      ["arm hangs, palm to the back", { upper: T(8, 30), fore: T(10, 60), front: [-.5, 1, 0], palm: bk }],
      ["arm hangs, palm to the front", { upper: T(10, 20), fore: T(14, 30), front: [.5, 1, 0], palm: ahead }],
      ["arm hangs, palm turned outward", { upper: T(12, 20), fore: T(14, 30), front: [-1, .2, 0], palm: [.9, -.4, 0] }],
      ["running: arm back", { upper: [.18, -S(45), -C(45)], fore: [-.05, S(40), -C(40)], palm: inn }],
      ["running: arm front", { upper: [.12, S(25), -C(25)], fore: [-.35, S(60), C(60)], palm: [-.8, -.3, 0] }],
      ["pushing a door", { upper: T(60, 80), fore: T(82, 88), fingers: [0, .55, 1], palm: [0, 1, -.5] }],
      ["leaning on a table with a straight arm", { upper: T(12, 80), fore: T(14, 85), front: ahead, fingers: [0, 1, -.05], palm: down }],
      ["typing", { upper: T(12, 70), fore: [-.15, 1, -.05], palm: down, foreFront: up }],
      ["scratching between the shoulder blades", reach([.05, -.12, 1.40], [.5, .3, 1], { up: 26, fingers: [-.15, -.1, -1], palm: ahead })],
      ["reaching across for a belt", reach([-.22, .22, 1.05], [.5, .4, -1], { fwd: 10, fingers: [-1, .2, -.3], palm: bk }), "one"],
      ["chin in the hand", reach([.03, .13, 1.33], [.4, .9, -1], { fingers: [-.1, -.35, .95], palm: [0, -1, -.4] })],
      ["hands in front of the eyes (peek-a-boo)", reach([.07, .17, 1.40], [.8, .3, -1], { up: 6, fingers: [-.15, -.05, 1], palm: [-.1, -1, 0], along: .4 })],
      ["a fist on a straight wrist", { ...bent }, fist()], ["pointing", { ...bent }, fist(75, ["Index"])], ["the middle finger out of a fist", { ...bent }, fist(75, ["Middle"])], ["little finger out of a fist", { ...bent }, fist(75, ["Little"])],
      ["deep squat, heels down", leg(118, 146, 36, 14, 14), "floor"], ["deep squat, heels up", leg(100, 150, 12, 10, 10, 50), "floor"], ["kneeling, sitting on the heels", leg(95, 152, -50), "floor"],
      ["sitting on a chair", leg(88, 88)], ["knee over knee", leg(100, 85, -15, -18, 0), "one"], ["ankle on the other knee", leg(85, 100, -5, 32, 42)], ["cross-legged on the floor", leg(95, 128, -15, 46, 42), "one"], ["sitting on the floor, legs straight", leg(74, 6, -10)],
      ["running: knee in front", leg(55, 100, 5)], ["running: heel at the bottom", leg(15, 118, -20)], ["running: push off", leg(-20, 12, -35, 0, 0, 35), { Hips: { go: [8, 0, 0] } }],
      ["lunge: front", leg(92, 95, 8)], ["lunge: back leg on the toes", leg(-20, 45, 15, 0, 0, 55), { Hips: { go: [6, 0, 0] } }, "floor"], ["one knee on the floor, toes tucked", leg(-3, 92, 5, 0, 0, 62), "floor"],
      ["feet turned out 40", { ...leg(0, 0, 0, 6, 33), foot: [S(42), C(42), 0], toe: [S(42), C(42), 0], sole: up, toeUp: up }], ["leg 38 to the side", leg(0, 3, 0, 38, 5)], ["crossing step in front of the other leg", leg(24, 14, 0, -14, 0), "one"], ["kicking a ball: leg up straight", leg(60, 8, -40)], ["step up a high stair", leg(80, 95, 8)], ["tie a shoe, foot on a stool", leg(105, 112, 5)], ["swing in the walk", leg(28, 62, 2)], ["tiptoe", leg(0, 2, -45, 0, 0, 50), "floor"]
    ],
    wrong: [
      ["elbow 25 the wrong way, arm to the side, palm up", { upper: T(85), fore: unit([1, 0, -.45]), front: up, foreFront: up, palm: up }],
      ["elbow 25 the wrong way, arm ahead, palm up", { upper: T(90, 90), fore: T(65, 90), front: up, foreFront: up, palm: up }],
      ["elbow 40 the wrong way, arm lifted 45 in front", { upper: T(45, 90), fore: T(5, 90), front: [0, C(45), S(45)], palm: inn }],
      ["elbow 12 the wrong way, arm hangs", { upper: down, fore: [0, -S(12), -C(12)], front: ahead, palm: inn }],
      ["elbow 90 to the outside and back", { upper: down, fore: [C(25), -S(25), 0], palm: down }],
      ["elbow 70 sideways through the body and back", { upper: T(10), fore: [-S(70) * C(35), -S(70) * S(35), -C(70)], palm: bk }],
      ["arm to the side, forearm folded back", { upper: T(90), fore: [.1, -1, 0], palm: down }],
      ["arm ahead, forearm folded outward", { upper: T(90, 90), fore: [1, .1, -.2], palm: down }],
      ["palm up 135, elbow at 90", { ...bent, palm: [S(135) * .7, 0, .7] }], ["palm turned down and outward 130", { ...bent, palm: [C(40), 0, -S(40)] }], ["the other hand on this arm (thumb below)", { ...bent, palm: out }],
      ["the hand on back to front, arm bent 40", { upper: T(10, 60), fore: T(48, 88), palm: out }],
      ["wrist 90 back in the air", { ...bent, fingers: out, palm: bk }], ["wrist 95 to the palm", { ...bent, fingers: [-C(5), -S(5), 0], palm: [S(5), -1, 0] }], ["wrist 40 to the thumb", { ...bent, fingers: [0, C(40), S(40)] }], ["wrist 55 to the little finger", { ...bent, fingers: [0, C(55), -S(55)] }], ["wrist 60 to the palm and 30 to the little finger", { ...bent, fingers: unit([-S(60), C(60) * C(30), -S(30)]), palm: [-C(60), -S(60), 0] }],
      ["fist and wrist 72 to the palm", { ...bent, fingers: [-S(72), C(72), 0], palm: [-C(72), -S(72), 0] }, fist()],
      ["arm 75 back", { upper: [.1, -S(75), -C(75)], fore: [.1, -S(75), -C(75)], front: [0, .3, -1] }], ["arm level to the side and 50 behind", { upper: [C(50), -S(50), 0], fore: [C(50), -S(50), 0], front: [.5, .5, 0] }], ["elbow behind the back, across the middle", reach([-.1, -.18, 1.05], [-.5, -1, 0], { fingers: inn, palm: bk })],
      ["forearm through the belly", { upper: down, fore: [-S(85), -S(10), -.1], palm: down }], ["elbow through the chest", { upper: [-S(40), .1, -C(40)], fore: [-1, .2, 0] }],
      ["hand inside the chest", reach([.03, .0, 1.18], [1, .1, -.3], { fingers: inn, palm: down })], ["hand pushed 7 cm into the belly", reach([.03, .045, 1.08], [1, -.2, -.3], { fingers: inn, palm: bk })], ["arms crossed through the chest", reach([-.10, .03, 1.14], [1, .3, -.6], { fingers: inn, palm: bk })], ["hand through the head", reach([.02, .0, 1.50], [1, .2, .1], { up: 18, fingers: inn, palm: ahead })],
      ["arm up at the side, palm down, elbow to the front", { upper: T(140), fore: [.3, .9, -.3], palm: down, collar: [C(20), 0, S(20)] }], ["arm straight up, elbow folded as far as it goes to the outside", { upper: T(172, 60), fore: [S(140), 0, C(140)], palm: out, collar: [C(25), 0, S(25)] }], ["arm straight up, shoulder low", { upper: T(172, 60), fore: T(172, 60), front: [-1, -.5, 0], palm: inn }],
      ["shoulder at the ear 50", { ...hang, collar: [C(50), 0, S(50)] }], ["shoulder pulled 35 to the front", { ...hang, collar: [C(35), S(35), 0] }], ["elbow bent 165", { upper: down, fore: [0, S(165), -C(165)], palm: inn }],
      ["finger root 50 back", { ...bent }, fingers({ Index1: [0, 50, 0] })], ["finger middle joint 30 back", { ...bent }, fingers({ Middle2: [0, 45, 0] })], ["finger tip 100", { ...bent }, fingers({ Index3: [0, -100, 0] })], ["finger tip bent 60 on a straight finger", { ...bent }, fingers({ Index3: [0, -60, 0] })], ["fingers 45 apart", { ...bent }, fingers({ Index1: [45, 0, 0] })], ["ring finger straight out of a fist", { ...bent }, fist(80, ["Ring"])], ["thumb folded back 60", { ...bent }, fingers({ Thumb1: [0, 70, 0] })], ["fingers spread wide in a fist", { ...bent }, { ...fist(), ...fingers({ Index1: [30, -75, 0] }) }],
      ["knee 20 forward, thigh lifted 50", leg(50, -20)], ["knee 8 forward, standing", leg(0, -8)], ["knee 40 to the outside", leg(0, 40, 0, 0, -90)], ["knee 40 to the inside", leg(0, 40, 0, 0, 90)], ["knee 90 to the side, sitting", leg(90, 90, 0, 0, 80)], ["knee 160 in the air", leg(60, 160)],
      ["straight leg 100 forward", leg(100, 2)], ["knee 15 and the thigh 105 forward", leg(105, 15)], ["thigh 145 forward", leg(145, 130)], ["thigh 45 back", leg(-45, 10)], ["thigh 60 out, kneecap to the front", leg(0, 5, 0, 60, 0)], ["thigh 45 across", leg(0, 5, 0, -45, 0)], ["heel at the bottom with the thigh 30 back", leg(-34, 125)],
      ["foot turned to the back", { thigh: down, shin: down, foot: bk }], ["foot 78 outward, hip and ankle share it", { ...leg(0, 0, 0, 6, 41), foot: [S(78), C(78), 0], toe: [S(78), C(78), 0], sole: up, toeUp: up }], ["foot 60 inward", { thigh: down, shin: down, foot: [-S(60), C(60), 0] }], ["foot 70 outward, knee bent in the air", { ...leg(40, 70), foot: away, toe: away }], ["foot 45 up in the air", leg(30, 40, 45)], ["foot 80 down", leg(0, 5, -80)], ["sole 50 inward", { thigh: down, shin: down, foot: ahead, sole: [S(50), 0, C(50)] }], ["sole 40 outward", { thigh: down, shin: down, foot: ahead, sole: [-S(40), 0, C(40)] }], ["toes 90 up in the air", leg(20, 30, 0, 0, 0, 90)], ["toes 60 down", leg(0, 5, 0, 0, 0, -60)], ["a leg through the other leg", leg(4, 20, 0, -14, 0), "one"], ["both kneecaps turned 50 in", { ...leg(0, 0, 0, 0, -50) }]
    ],
  };
  // two hands that meet: [name, what the left does, what the right does], and once more the other way round
  const hip = at("Thigh.L"), sit = leg(88, 88), toes = (o, by) => ({ ...leg(0, 0, 0, 6, by), foot: [S(o), C(o), 0], toe: [S(o), C(o), 0], sole: up, toeUp: up }), PAIRS = {
    right: [
      ["arms crossed, one hand under the other arm, one on it", reach([-.10, .11, 1.10], [1, .8, -.8], { fingers: [-1, -.6, .1], palm: bk, along: .2 }), reach([-.10, .205, 1.15], [1, .8, -.8], { fingers: [-1, -.3, .1], palm: bk, along: .3 })],
      ["two hands on the heart, one on the other", reach([-.02, .14, 1.17], [1, .1, -.9], { fingers: [-1, .05, .25], palm: bk }), reach([.03, .185, 1.17], [1, .1, -.9], { fingers: [-1, 0, .25], palm: bk })],
      ["palms together", reach([.024, .20, 1.17], [1, -.2, -.6], { fingers: [0, .3, 1], palm: inn }), reach([.024, .20, 1.17], [1, -.2, -.6], { fingers: [0, .3, 1], palm: inn })],
      ["one hand holds the other in front of the belly", reach([.04, .19, .98], [1, -.3, .2], { fingers: [-.8, .3, -.4], palm: [-.3, -1, 0] }), reach([.05, .155, .98], [1, -.3, .2], { fingers: [-.8, .3, -.4], palm: [-.3, -1, 0] })],
      ["sitting, the hands on the thighs", { ...reach([hip[0] + .02, .22, hip[2] + .085], [1, -.7, 0], { fingers: [-.2, 1, 0], palm: down }), ...sit }, { ...reach([hip[0] + .02, .22, hip[2] + .085], [1, -.7, 0], { fingers: [-.2, 1, 0], palm: down }), ...sit }],
      ["heels together, the feet 90 apart", toes(45, 30), toes(45, 30)], ["one foot straight ahead, the other 58 out", toes(8, 4), toes(58, 38)],
      ["a hand in the pocket", reach([.17, .05, .90], [.7, -1, .1], { fingers: [-.2, .1, -1], palm: [-.8, -.6, 0], along: .4 }), hang],
    ],
    wrong: [
      ["arms crossed in the same place, through each other", reach([-.08, .15, 1.12], [1, -.1, -.8], { fingers: [-1, .05, .1], palm: bk }), reach([-.08, .15, 1.12], [1, -.1, -.8], { fingers: [-1, .05, .1], palm: bk })],
      ["a clap that goes through the other hand", reach([-.04, .26, 1.15], [1, -.2, -.6], { fingers: [-.4, 1, .5], palm: inn }), reach([-.04, .26, 1.15], [1, -.2, -.6], { fingers: [-.4, 1, .5], palm: inn })],
      ["a hand through the other forearm", reach([-.13, .17, 1.01], [1, -.1, -.8], { fingers: [-1, .1, 0], palm: bk }), { upper: down, fore: ahead, foreFront: up, palm: inn }],
      ["sitting, a hand in the thigh", { ...reach([hip[0], .24, hip[2] + .005], [1, -.7, 0], { fingers: [-.1, 1, 0], palm: down }), ...sit }, { ...hang, ...sit }],
      ["feet 126 apart like a ballet dancer, every joint within its limit", toes(63, 39), toes(63, 39)],
      ["a hand swings through the hip", reach([hip[0] + .02, .01, .90], [1, -.8, .1], { fingers: [-.2, .1, -1], palm: [-1, 0, 0] }), hang],
    ],
  };
  const only = (p, s, keep = {}) => ({ ...keep, ...Object.fromEntries(Object.entries(p).filter(([k]) => !/\.[LR]$/.test(k) || k.endsWith("." + s))) }), can = p => Joints.wrong(p).filter(r => r.impossible), fooled = []; let n = 0;
  const judge = (kind, name, ok, res) => { n++; if (!ok) fooled.push([kind === "right" ? "can be" : "can NOT be", name, [...new Set(res.map(r => `${r.side || ""} ${r.joint} ${r.movement} ${r.angle ?? r.speed ?? r.by}`))].slice(0, 4).join(", ") || "nothing reported"]); };
  for (const kind of ["right", "wrong"]) {
    for (const [name, p] of MIDDLE[kind]) { const bad = can(p); judge(kind, name, kind === "right" ? !bad.length : bad.length, bad); }
    for (const [name, want, ...more] of SIDES[kind]) {
      const extra = more.find(q => typeof q === "object") || {}, where = more.find(q => typeof q === "string"), p = { ...pose(want, extra.Hips ? extra : {}), ...extra };
      if (where === "floor") p.Hips = { ...p.Hips, move: [0, -Joints.measure(p).L.foot.height, 0] };
      const L = can(only(p, "L")), Q = can(only(p, "R")), both = where === "one" ? null : can(p), all = [L, Q, ...both ? [both] : []];
      judge(kind, name, kind === "right" ? all.every(b => !b.length) : all.every(b => b.length) && L.every(r => r.side !== "R") && Q.every(r => r.side !== "L"), all.flat());
    }
  }
  for (const kind of ["right", "wrong"]) for (const [name, a, b] of PAIRS[kind]) for (const [l, q] of a === b ? [[a, b]] : [[a, b], [b, a]]) { const bad = can({ ...only(pose(l), "L"), ...only(pose(q), "R") }); judge(kind, name, kind === "right" ? !bad.length : bad.length, bad); }
  // ---- in time, 24 pictures a second. It stands, is somewhere else in the next picture and stands again: always wrong, even when both poses are fine
  const run = poses => { const w = poses.map(Joints.measure), res = []; for (let i = 1; i < w.length; i++) { res.push(...Joints.quick(w[i - 1], w[i], 1 / FPS).filter(r => r.impossible)); if (i > 1 && i < w.length - 1) res.push(...Joints.jumps(w[i - 2], w[i - 1], w[i], w[i + 1])); } return res; };
  const cut = (name, p, q) => { const res = run([p, p, p, q, q, q]); judge("wrong", "in one picture: " + name, res.length, res); }, each = (name, p, q) => { for (const s of ["L", "R"]) cut(name + " " + s, p, { ...p, ...Object.fromEntries(Object.entries(q).filter(([k]) => k.endsWith("." + s))) }); };
  const A = o => pose({ ...bent, ...o }), a0 = A({}), l0 = pose(leg(0, 2)), feet = (o = {}, l = [.1, 0, .099], r = [-.1, 0, .099]) => ({ Legs: { L: { ankle: l }, R: { ankle: r } }, ...o });
  each("elbow 60", a0, A({ fore: T(150, 90) })); each("elbow 15", a0, A({ fore: T(105, 90) })); each("forearm 60 outward", a0, A({ fore: [S(60), C(60), 0], palm: [-C(60), S(60), 0] })); each("forearm 14 outward", a0, A({ fore: [S(14), C(14), 0], palm: [-C(14), S(14), 0] })); each("the palm flips", a0, A({ palm: out })); each("the palm flips, straight arm", pose({ upper: down, fore: down, front: ahead, palm: inn }), pose({ upper: down, fore: down, front: ahead, palm: out }));
  each("wrist 30", a0, A({ fingers: [S(30), C(30), 0], palm: [-C(30), S(30), 0] })); each("the hand closes", a0, { ...a0, ...fist() }); each("shoulder up 20", a0, A({ collar: [C(20), 0, S(20)] })); each("arm 30 up", a0, A({ upper: T(30, 90), fore: T(120, 90) }));
  each("the foot turns 40", l0, pose({ ...leg(0, 2), foot: [S(40), C(40), 0], toe: [S(40), C(40), 0] })); each("the knee swings 30 to the side", pose(leg(40, 50)), pose(leg(40, 50, 0, 0, 30))); each("knee 20", pose(leg(40, 50)), pose(leg(40, 70))); each("the foot tips 25", l0, pose(leg(0, 2, -25))); each("toes 40", l0, pose(leg(0, 2, 0, 0, 0, 40)));
  cut("head turns 60", {}, neck(0, 0, 60)); cut("head turns 12", {}, neck(0, 0, 12)); cut("head from left to right through the back", neck(0, 0, 170), neck(0, 0, -170)); cut("trunk bends 30", {}, spine(30, 0, 0)); cut("the hips turn 40", feet(), feet({ Hips: { go: [0, 0, 40] } })); cut("the hips drop 8 cm", feet(), feet({ Hips: { move: [0, -.08, 0] } })); cut("left foot 12 cm forward", feet(), feet({}, [.1, -.12, .099]));
  cut("the feet change places", feet({}, [.1, -.2, .099], [-.1, .2, .099]), feet({}, [.1, .2, .099], [-.1, -.2, .099])); { const bad = can(feet({}, [-.1, 0, .099], [.1, 0, .099])); judge("wrong", "the left foot in the place of the right one", bad.length, bad); }
  // quick, but a person can: nothing may be said
  const quickly = (name, f, sec) => { const poses = []; for (let i = -3; i <= sec * FPS + 3; i++) poses.push(f(Math.max(0, Math.min(1, i / FPS / sec)))); const res = run(poses); judge("right", "quickly: " + name, !res.length, res); }, E = t => t * t * (3 - 2 * t);
  quickly("arm up beside the head in half a second", t => pose({ upper: T(8 + E(t) * 150, 70), fore: T(8 + E(t) * 152, 70), front: [-.8, .6, 0], palm: inn, collar: [C(24 * E(t)), 0, S(24 * E(t))] }), .5); quickly("head 60 in .3 seconds", t => neck(0, 0, 60 * E(t)), .3); quickly("small nod", t => neck(12 * Math.sin(t * Math.PI), 0, 0), .3); quickly("waving twice a second", t => A({ upper: T(35, 10), fore: [S(20 * Math.sin(t * 12.57)), .15, C(20 * Math.sin(t * 12.57))], palm: ahead, foreFront: inn }), 1);
  quickly("a fist in .2 seconds", t => ({ ...a0, ...fist(75 * E(t)) }), .2); quickly("palm up to palm down in .35 seconds", t => A({ palm: [-S(180 * E(t)), 0, C(180 * E(t))] }), .35); quickly("elbow 20 to 130 in .3 seconds", t => A({ fore: T(20 + 110 * E(t), 90) }), .3); quickly("a flinch: shoulders up in .15 seconds", t => A({ collar: [C(20 * E(t)), 0, S(20 * E(t))] }), .15);
  quickly("knee up in .3 seconds", t => pose(leg(80 * E(t), 90 * E(t))), .3); quickly("a kick: knee 80 to 10 in .25 seconds", t => pose(leg(20 + 40 * E(t), 80 - 70 * E(t), -30)), .25);
  console.log((fooled.length ? table(fooled, ["", "FOOLS THE CHECK", "reported"]) + "\n\n" : "") + `${n} more: hard ones, wrong and right, on the left, on the right and on both sides, and in time. ${fooled.length} fool the check.`);
  return fooled.length;
}

// ---- the words. People.CHOICES is what the app and the docs show: it must say the same as the tables the drawings read, or somebody picks a word that does not exist
function listed() {
  vm.runInContext(["drawing/face.js", "drawing/engine.js", "drawing/hand.js", "drawing/flat.js", "drawing/people.js"].map(f => fs.readFileSync(path.join(root, "src", f), "utf8")).join("\n") + "\n;Object.assign(globalThis, { Face, Hand, Flat, People });", box);
  const { Face, Hand, People } = box, C = People.CHOICES, bad = [], of = k => C[k].of.map(q => q[0]), same = (what, a, b) => { const x = a.map(String).sort().join(", "), y = b.map(String).sort().join(", "); if (x !== y) bad.push(`${what}: the list says ${x}. The table says ${y}`); };
  same("hold", of("hold"), Object.keys(Hand.THINGS)); same("rest", of("rest").slice(1), Object.keys(Act.rests)); same("style", of("style"), Object.keys(Act.styles)); same("mood", of("mood"), Object.keys(Face.FEELINGS)); same("move", of("move"), [...Moves.names]);
  same("act", of("act"), [...Object.keys(Act.ARM), ...Object.keys(Act.TWO), "nod", "chin", "tiptoe", "tilt", "hi", "laugh"]); same("the measures of a face", Object.keys(C).filter(k => /size\./.test(k)).map(k => k.replace(/.*size\./, "")), [...Face.MEASURES]);
  // every choice of a person, one after the other: it must be a person without a mistake. And a word that is not in the list must be one
  let n = 0; const put = (k, v) => { const o = JSON.parse(JSON.stringify(People.make({}))), way = k.split("."), end = way.pop(); let q = o; for (const w of way) q = q[w] = q[w] || {}; q[end] = v; return o; };
  for (const k in C) if (!/^(act|arm|hold|rest|style|mood|move)\b/.test(k) && C[k].of) { for (const v of of(k)) { n++; const w = People.wrong(put(k, v)); if (w.length) bad.push(`${k} "${v}": ${w[0]}`); } if (!People.wrong(put(k, "no such word")).length) bad.push(`${k} takes a word that does not exist`); }
  console.log((bad.length ? "WRONG WORDS\n  " + bad.join("\n  ") : `People.CHOICES: ${Object.keys(C).length} settings, ${n} choices of a person tried. All the words are known.`) + "\n");
  return bad.length;
}

if (require.main === module) Rig.ready.then(() => { if (prove) { const k = known(); process.exitCode = listed() + k.wrong + tricky(k.pose) ? 1 : 0; } else process.exitCode = check() ? 1 : 0; }); else module.exports = { Rig, Act, Moves, Keys, Joints, known, tricky, movements, slides };
