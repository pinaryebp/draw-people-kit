#!/usr/bin/env node
// Is the movement for the 3D people the movement of the flat ones? As numbers, without a picture.
//   node friends-3d/check-move.js                 every plan in friends-3d/plans, on our own bodies and on bodies of other sizes. Ends with 0 = all is well, 1 = something is not
//   node friends-3d/check-move.js --joints a.json    every plan, done by everybody who is in this table, on the bodies of the table. Our own bodies are not looked at then
//   node friends-3d/check-move.js --look new         the same with the nine bodies of the new look, five grown-ups and four children (src/skin/bodies)
//   node friends-3d/check-move.js --who quiff        every plan done by Quiff (with --joints too: only he from the table)
//   node friends-3d/check-move.js --plans friends-3d/arm-moves.js     other plans than those in friends-3d/plans: a plan, or a file with a list of films (arm-moves.js)
// It looks at: our own body stands exactly like Rig.drawn (back, head, legs) and its arms point where flat.js draws them. On every body: feet neither slide nor sink, hands that touch still touch,
// every hand reaches its place, no bone jumps between two frames, feet stand beside each other. And the file itself, read back as a stranger would: every list is as long as the film, every turn is a real turn,
// the joints worked out with the rule of MOVEMENT-FILE.md stand where they should, a part of a foot that "touches" stays where it is.
"use strict";
const fs = require("fs"), path = require("path"), P = require("./person.js"), M = require("./move.js"), Bodies = require("./bodies.js"), { dot, len, unit, add } = P.vec, K = P.load(), R = Math.PI / 180;
const far = (a, b) => len(add(a, b, -1)), angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) / R, at = process.argv.indexOf("--joints"), NEW = process.argv.indexOf("--look") > 0 && process.argv[process.argv.indexOf("--look") + 1] === "new", own = at > 0 ? JSON.parse(fs.readFileSync(process.argv[at + 1], "utf8")) : NEW && Bodies.table(Bodies.names);
const OWN = "his own body in our table", asked = process.argv.indexOf("--who"), table = own ? Object.keys(own.people || {}) : [], whom = asked > 0 ? process.argv[asked + 1].split(",") : table;
if (own && (!whom.length || whom.some(w => !table.includes(w)))) { console.error(`Not in this table: ${whom.filter(w => !table.includes(w)).join(", ") || "anybody"}. In it: ${table.join(", ") || "nobody"}`); process.exit(1); }
const BODIES = own ? whom.map(who => ["the body in the table", { joints: own, who }]) : [[OWN, {}], ["arms and legs 8 % shorter, head 10 % larger", { other: { arms: .92, legs: .92, head: 1.1 } }], ["arms and legs 8 % longer, wider shoulders", { other: { arms: 1.08, legs: 1.08, shoulders: 1.1 } }]].flatMap(([n, o]) => asked > 0 ? whom.map(who => [n, { ...o, who }]) : [[n, o]]);
const MOST = { same: .002, arm: .5, slide: .005, sink: .004, touch: .02, reach: .02, jump: 40, beside: .5 }; // metres and degrees. slide: at the last step of a walk our own foot already moves 4 mm in the frame before it stands
const AT = process.argv.indexOf("--plans"), dir = path.join(__dirname, "plans"), more = AT > 0 && require(path.resolve(process.argv[AT + 1]));
const PLANS = !more ? fs.readdirSync(dir).filter(f => f.endsWith(".js")).map(f => [f, require(path.join(dir, f))]) : more.list ? more.list.map(q => [`${q.n} ${q.name}`, more.plan(K, q.n), q.who]) : [[path.basename(process.argv[AT + 1]), more]];
// arms that go past a joint, and why they are still here: [plan, whose words, why]
const KNOWN = [["hands.js", /wrist|hand is|upper arm is turned|arm goes \d+ cm through the other|upper arm goes/, "two hands held together on a body of other lengths: move.js keeps the hands together and lets the wrists give way"], ["face.js", /hand is tilted/, "the fist at the chin of a bigger head: the hand comes out on to it and the wrist gives way"],
  ["keys.js", /^headscarf, 1\.7 to 1\.7 s: .*left hand is (tilted 2[56] degrees to the thumb|bent back and tilted at once)/, "keys written for another body, both hands at the floor: one picture in which the wrist is 1 degree past what a person does"]];
// What a small body cannot do of plans that were made for a grown-up: [plan, whose, what of it, the most that is known, why]. Only this much is let through; a child that does worse, or anything new, is still wrong.
// new-film.js and move.js stop such a film by themselves when an arm goes past a joint (this check looks past that stop). docs/make-a-film.md says what each child can do
const TWO = "two hands together: the arms of a small child do not come round the body, so hands stop short, wrists give way and an elbow turns over", KEYS = "keys written for a grown-up, both hands at the floor: short arms do not get there", FACE = "a hand at the face of a big head on short arms: the wrist gives way", LOW = "the arm comes down past a thicker body and is nearly straight: the forearm turns over in one frame";
const SMALL = [ // degrees for "arms" and "jump", metres for "reach", "touch" and "out" (how far a hand is moved out of the body)
  ["hands.js", "six", "arms", 88, TWO], ["hands.js", "six", "jump", 56, TWO], ["hands.js", "toddler", "out", .14, TWO], ["hands.js", "toddler", "touch", .022, TWO], ["hands.js", "toddler", "reach", .07, TWO], ["hands.js", "toddler", "jump", 79, TWO], ["hands.js", "baby", "reach", .021, TWO], ["hands.js", "baby", "jump", 74, TWO],
  ["keys.js", "six", "arms", 35, KEYS], ["keys.js", "six", "reach", .033, KEYS], ["keys.js", "ten", "arms", 31, KEYS], ["keys.js", "ten", "reach", .032, KEYS], ["keys.js", "toddler", "arms", 51, KEYS], ["keys.js", "toddler", "reach", .054, KEYS], ["keys.js", "toddler", "jump", 45, KEYS], ["keys.js", "baby", "arms", 33, KEYS], ["keys.js", "baby", "jump", 55, KEYS],
  ["face.js", "ten", "arms", 29, FACE], ["face.js", "toddler", "arms", 43, FACE], ["face.js", "toddler", "jump", 41, FACE], ["face.js", "baby", "arms", 45, FACE], ["face.js", "baby", "jump", 46, FACE], ["walk-wave-talk.js", "toddler", "jump", 46, LOW], ["walk-wave-talk.js", "baby", "jump", 56, LOW],
];
let wrong = 0; const small = (file, who, what, v) => SMALL.find(q => q[0] === file && q[1] === who && q[2] === what && v <= q[3]), but = q => q ? ` KNOWN: ${q[4]}` : ""; const say = (ok, text) => { if (!ok) wrong++; console.log(`  ${ok ? "ok   " : "WRONG"} ${text}`); }, cm = v => (v * 100).toFixed(1) + " cm";
for (const [file, plan, his] of PLANS) for (const [name, o] of BODIES) {
  if (his && own && o.who !== his) continue; // a film that was made for one person
  const f = M.film(K, plan, { ...o, raw: true, lenient: true }), text = JSON.parse(JSON.stringify({ ...f, people: f.people.map(({ raw, ...p }) => p) }));
  say(["turn", "above", "size", "at", "far"].every(k => text.camera[k].length === f.frames && text.camera[k].flat().every(Number.isFinite)), `${file}: the camera has every frame`);
  for (const p of f.people) {
    console.log(`${file}, ${p.name}: ${name}`); const names = K.Rig.bones.filter(n => /^(Hips|Spine|Chest|Neck|Head|Thigh|Shin|Foot|Toe)/.test(n)), worst = { same: [0], arm: [0], slide: [0], sink: [0], touch: [0], jump: [0], finger: [0] }, moved = { L: 0, R: 0, cm: 0, turn: 0 }, note = (k, v, ...w) => { if (v > worst[k][0]) worst[k] = [v, ...w]; };
    { // the file read back
      const q = text.people[f.people.indexOf(p)], J = q.joints, lists = [q.at, q.hips, q.sway, ...Object.values(q.q), ...Object.values(q.face), ...["L", "R"].flatMap(h => Object.values(q.touches[h]))], strange = Object.entries(q.q).filter(([, l]) => l.some(v => Math.abs(Math.hypot(...v) - 1) > 1e-4)).map(([n]) => n); let off = [0], slip = [0], was;
      say(lists.every(l => l.length === f.frames) && !strange.length && Object.keys(J).every(n => q.q[n]), `the file is whole: ${Object.keys(J).length} joints and ${Object.keys(q.q).length - Object.keys(J).length} helpers for the twist ${strange}`);
      for (let i = 0; i < f.frames; i++) {
        const at = {}, put = n => at[n] ||= !J[n].parent ? J[n].start : add(add(put(J[n].parent), M.go(q.q[J[n].parent][i], add(J[n].start, J[J[n].parent].start, -1))), n === "Hips" ? q.hips[i] : [0, 0, 0]);
        for (const n in J) { const d = far(put(n), p.raw[i].g.at[n]); if (d > off[0]) off = [d, n, i]; }
        // what the file does with this body: arms that are free and all fingers point where flat.js draws them, also when the rest pose of the body is a little different
        const { w } = p.raw[i], point = n => M.go(q.q[n][i], add(J[n].end, J[n].start, -1)); for (const h of P.SIDES) { const A = w.arms(h), spots = w.D["spots" + h]; const out = !(w.pushed[h] > 0 || p.raw[i].g.miss["swing" + h] > 0); if (out === false) { moved[h]++; moved.cm = Math.max(moved.cm, w.pushed[h] * 100); moved.turn = Math.max(moved.turn, p.raw[i].g.miss["swing" + h] || 0); } if (out && w.touch[h] < .01 && !w.touch.both) { note("arm", angle(point("UpperArm." + h), A.upper), h, i); note("arm", angle(point("Forearm." + h), A.fore), h, i); } for (const [n, a, e] of P.HAND) note("finger", angle(point(n + "." + h), add(spots[e], spots[a], -1)), n + "." + h, i); }
        const [X, Y, a] = q.at[i], c = Math.cos(a * R), s = Math.sin(a * R), sole = P.SIDES.map(h => { const foot = p.raw[i].w.its.side[h].sole[1][1], F = "Foot." + h, v = add(at[F], M.go(q.q[F][i], add(foot, J[F].start, -1))); return [X + c * v[0] - s * v[1], Y + s * v[0] + c * v[1]]; });
        P.SIDES.forEach((h, j) => { if (was && q.touches[h].ball[i] && q.touches[h].ball[i - 1] && q.touches[h].heel[i] && q.touches[h].heel[i - 1]) { const d = Math.hypot(sole[j][0] - was[j][0], sole[j][1] - was[j][1]); if (d > slip[0]) slip = [d, h, i]; } }); was = sole;
      }
      say(off[0] < 2e-4, `joints worked out from the file alone: at most ${(off[0] * 1000).toFixed(2)} mm off ${off.slice(1)}`); say(slip[0] < MOST.slide, `a flat foot that touches stays: at most ${cm(slip[0])} a frame ${slip.slice(1)}`);
    }
    { const bad = p.checks.arms, known = KNOWN.find(q => q[0] === file && bad.every(t => q[1].test(t))) || bad.length && (q => q && { 2: q[4] })(small(file, p.who, "arms", Math.max(...bad.map(t => +(t.match(/(\d+) degrees/) || [0, 0])[1])))); say(!bad.length || known, `arms that a person can make${bad.length ? `: ${bad.length} not. ${bad.join(" | ")}${known ? " KNOWN: " + known[2] : ""}` : ""}`); }
    if (name === OWN) { // the face of the file, given back to face.js, is the face of the flat person
      const read = K.box.Face.read, flat = v => Object.values(v).flatMap(a => Array.isArray(a) ? a : [a, a]), C = text.people[f.people.indexOf(p)].face; let off = [0];
      p.raw.forEach(({ s }, i) => { const a = flat(read(s.face || {})), b = flat(read(Object.fromEntries(Object.entries(C).map(([k, l]) => [k, l[i]])))); a.forEach((v, j) => { const d = Math.abs(v - b[j]); if (d > off[0]) off = [d, Object.keys(read({}))[j >> 1], i]; }); });
      say(off[0] < .003, `the face is the face of the flat person: at most ${off[0].toFixed(4)} off ${off.slice(1)}`);
    }
    let before; p.raw.forEach(({ w, g, s }, i) => {
      const t = (i / f.fps).toFixed(2) + " s", tall = P.person(K, p.who).tall;
      if (name === OWN) { K.Rig.drawn(s.pose, ...names).forEach((b, j) => note("same", far(b.at.map(v => v * tall), g.at[names[j]]), names[j], t)); }
      // the soles, in the room
      const [X, Y, turn] = p.at[i], c = Math.cos(turn * R), n = Math.sin(turn * R), room = q => [X + c * q[0] - n * q[1], Y + n * q[0] + c * q[1], q[2]], sole = P.SIDES.flatMap(h => w.its.side[h].sole.map(([b, q]) => room(add(g.at[b + "." + h], M.go(w.T[b + "." + h], add(q, w.its.at(b + "." + h), -1))))));
      const low = Math.min(...sole.map(q => q[2])); note("sink", Math.max(0, -low), t); if (s.feet && (s.feet.L.floor || s.feet.R.floor)) note("sink", low, t);
      if (before) sole.forEach((q, j) => { const b = before.sole[j]; if (Math.max(q[2], b[2]) < .0015) note("slide", Math.hypot(q[0] - b[0], q[1] - b[1]), P.SIDES[j < 3 ? 0 : 1], t); });
      const next = (q, b) => { const up = P.SIDES.some(h => b === "Arm0." + h || b === "Arm1." + h || b === "Arm2." + h) ? "UpperArm" + b.slice(-2) : /^Fore\d/.test(b) ? "Forearm" + b.slice(-2) : p.joints[b]?.parent; return up ? M.mul(M.back(q[up]), q[b]) : q[b]; }; // how a bone is turned next to the one it hangs on
      if (before) for (const b in g.q) { const now = next(g.q, b), then = next(before.q, b), a = Math.abs(now.reduce((v, x, j) => v + x * then[j], 0)); note("jump", 2 * Math.acos(Math.min(1, a)) / R, b, t); }
      // hands on each other: is what was between them still between them?
      if (w.touch.both > .99) { const mine = add(w.arms("L").H, w.arms("R").H, -1), its = add(g.at["Hand.L"], g.at["Hand.R"], -1), k = w.its.palm / w.mine.palm; note("touch", Math.abs(len(its) - len(mine) * k), t); }
      before = { sole, q: g.q };
    });
    if (name === OWN) { say(worst.same[0] < MOST.same, `back, head and legs are where Rig.drawn has them: at most ${cm(worst.same[0])} off ${worst.same.slice(1).join(", ")}`); }
    say(worst.arm[0] < MOST.arm && worst.finger[0] < MOST.arm && (moved.cm < 12 || small(file, p.who, "out", moved.cm / 100)), `free arms point where flat.js draws them: at most ${worst.arm[0].toFixed(2)} degrees off ${worst.arm.slice(1).join(", ")}${moved.L + moved.R ? ` (not looked at: ${moved.L} frames of the left and ${moved.R} of the right arm, moved out of a thicker body or head: at most ${moved.cm.toFixed(1)} cm, elbow ${moved.turn.toFixed(0)} degrees)` : ""}; fingers: ${worst.finger[0].toFixed(2)} ${worst.finger.slice(1).join(", ")}`);
    say(worst.slide[0] < MOST.slide, `feet on the floor stay: at most ${cm(worst.slide[0])} a frame ${worst.slide.slice(1).join(", ")}`); say(worst.sink[0] < MOST.sink, `soles on the floor: at most ${cm(worst.sink[0])} off ${worst.sink[1] || ""}`);
    const fits = (what, v, text) => { const q = v < MOST[what] ? undefined : small(file, p.who, what, v); say(v < MOST[what] || q, text + but(q)); };
    fits("touch", worst.touch[0], `hands that touch each other: at most ${cm(worst.touch[0])} off ${worst.touch[1] || ""}`); fits("reach", p.checks.reach, `hands reach their place: at most ${cm(p.checks.reach)} short`); fits("jump", worst.jump[0], `no jumps: at most ${worst.jump[0].toFixed(0)} degrees a frame, ${worst.jump.slice(1).join(", ")}`);
    { const J = p.joints, hips = far(J["Thigh.L"].start, J["Thigh.R"].start), T = p.touches, near = Math.min(9, ...p.raw.flatMap(({ g }, i) => ["heel", "ball"].every(k => T.L[k][i] && T.R[k][i]) ? [Math.hypot(g.at["Foot.L"][0] - g.at["Foot.R"][0], g.at["Foot.L"][1] - g.at["Foot.R"][1])] : [])); if (near < 9) say(near > MOST.beside * hips, `two feet that stand are beside each other, not inside: ankles at least ${cm(near)} apart, hips ${cm(hips)} wide`); }
  }
}
if (!more) { // does move.js stop with an arm that no person can make, and only let it through when somebody says so by name?
  const film = funnyArms => M.film(K, { seconds: .2, fps: 24, people: [{ who: "bun", funnyArms, play: ({ Act, Reach, size }, seconds) => { const go = Act.play({ size }, seconds); return { at: t => { const s = go.at(t); return { ...s, pose: Reach.angles(s.pose, "R", { lift: 30, bend: -60 }, { funnyArms: true }) }; } }; } }] }), said = f => { try { film(f); return ""; } catch (e) { return e.message; } }, text = said(false);
  console.log("an elbow that bends backwards"); say(/elbow bends backwards/.test(text), `move.js stops: ${text.split("\n")[1] || "it does not"}`); say(!said(true), "funnyArms: true beside the person lets it through");
}
console.log(wrong ? `${wrong} thing(s) wrong.` : "All is well."); process.exit(wrong ? 1 : 0);
