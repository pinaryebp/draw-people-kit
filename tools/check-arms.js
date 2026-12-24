#!/usr/bin/env node
// Looks at every act of the kit from seven sides, on the way up, in the hold and on the way down: is there a forearm that points straight at us, so that only a stub is left?
// And do the arms as they are DRAWN (hands together, a mug at the lips) still do what a shoulder, an elbow and a wrist can do? Draws nothing. tools/check-joints.js runs it too.
//   node tools/check-arms.js                    every act, some minutes
//   node tools/check-arms.js clap "read phone"  only these
//   node tools/check-arms.js clap --table       how much of the forearm is seen at the worst moment, in parts of 100, one column for each side
//   node tools/check-arms.js "move salsa" --table   a recorded move. Of the moves only those in Moves.ELBOW are guarded, the others are as they were recorded
//   node tools/check-arms.js --who quiff --table   the same for somebody else of the cast
//   node tools/check-arms.js --in ../other-copy   the same check on another copy of this project
// A stub? tools/make-elbows.js turns the elbow out of the way. Where a third of the forearm is only possible with a false arm, the act stands in KNOWN with what it shows: less than that is an error
"use strict";
const Kit = require("./kit.js"), SIDES = [0, 30, 60, 90, -30, -60, -90], LEAST = 33, FPS = 24;
// act: the least there is, parts of 100, for bun and for the others (the least of quiff, silver, broad and strong). More would send the arm through the body, a wrist past its limits, a cuff over the hand or an elbow out like a wing
const KNOWN = { wave: [32, 30], smallwave: [33, 31], heart: [21, 21], show: [27, 26], clap: [19, 18], pray: [29, 23], cross: [16, 12], fold: [32, 21], hearts: [13, 12], peek: [19, 19], cheeks: [22, 20], "carry cup": [33, 31], "look cup": [33, 31], "drink cup": [33, 31], "carry mug": [33, 31], "look mug": [33, 31], "drink mug": [33, 31], "carry mugByHandle": [33, 31], "look mugByHandle": [33, 31], "drink mugByHandle": [33, 31], "carry apple": [18, 13], "look apple": [18, 13], "eat apple": [18, 13], "carry phone": [19, 16], "show phone": [9, 8], "look phone": [24, 17], "read phone": [24, 17], "carry card": [19, 16], "show card": [9, 8], "look card": [19, 16], "carry book": [19, 16], "show book": [9, 8], "look book": [21, 14], "read book": [21, 14], "carry openBook": [32, 31], "show openBook": [32, 31], "look openBook": [32, 31], "read openBook": [32, 31], "carry pad": [19, 16], "show pad": [9, 8], "look pad": [23, 16], "read pad": [23, 16], write: [30, 26], "read under a pen": [17, 15], type: [25, 23], "move jump": [14, 13] };
// how far a wrist or a forearm goes past its limit in the poses themselves, in degrees, for whoever has it worst. The turn of the elbow adds nothing to it. More than this is an error
const OLD = { cross: 13, "carry cup": 7, "look cup": 7, "drink cup": 18, "carry mug": 7, "look mug": 7, "drink mug": 17, "carry mugByHandle": 9, "look mugByHandle": 9, "drink mugByHandle": 34, "carry phone": 8, "carry book": 18, "show book": 10, "carry pad": 18, "show pad": 18, write: 24, "show phone": 5 };

// one act -> [{ side, arm, seen, t }] the worst moment for every side, and what a joint cannot do
function look(kit, who, [key, plan, arms], sides = SIDES) {
  const { Act, Moves, Joints } = kit, list = plan.move && Moves.list.find(m => m.name === plan.move), sec = list ? list.seconds + .6 : plan.act ? 8.5 : 3, hurt = {}, worse = {};
  const go = (plan.move ? Moves : Act).play({ size: who.tall, style: "calm", ...(plan.move ? {} : { rest: 0 }), ...plan }, sec + .5), worst = {};
  for (let i = 0; i < sec * FPS; i++) { const q = go.at(i / FPS), turn = q.turn || 0, swings = arms.filter(s => q.pose.Elbow?.[s]?.length), known = i % 6 && !(swings.length && i % 2) ? null : Joints.measure(q.pose);
    for (const a of sides) { const A = kit.look(who, { ...q, turn: turn + a }); for (const s of arms) { const w = worst[a + s] ??= { side: a, arm: s, seen: 9 }; if (A[s].seen < w.seen) Object.assign(w, { seen: A[s].seen, t: i / FPS }); }
      if (known) for (const r of Joints.wrong(Joints.drawn(q.pose, A, known))) if (r.impossible && (arms.includes(r.side) && /shoulder|elbow|forearm|wrist/.test(r.joint) || r.joint === "arms")) { const k = `${r.side || ""} ${r.joint} ${r.movement}`.trim(); if (!hurt[k] || hurt[k].over < r.over) hurt[k] = { over: r.over, angle: r.angle, side: a, t: i / FPS }; }
      // the same picture without the turn of the elbow: is a joint further past its limit because of the turn?
      if (known && swings.length) { const B = kit.look(who, { ...q, turn: turn + a, pose: { ...q.pose, Elbow: {} } }), moved = swings.filter(s => Math.hypot(...A[s].E.map((v, k) => v - B[s].E[k])) > .001), D = moved.length && Joints.drawn(q.pose, A, known), Z = moved.length && Joints.drawn(q.pose, B, known); for (const s of moved) { const now = Joints.past(D, s), was = Joints.past(Z, s); for (const n in now) { const by = now[n] - (was[n] || 0), k = s + " " + n; if (by > 1 && !(worse[k]?.by > by)) worse[k] = { by, side: a, t: i / FPS }; } } } } }
  return { key, rows: Object.values(worst).map(w => ({ ...w, seen: Math.round(100 * w.seen) })), hurt, worse };
}
function check(words = [], say = () => {}, root, name = "bun") {
  const kit = Kit.load(root), who = kit.People.cast[name], all = Kit.acts(kit), asked = words.filter(w => /^move /.test(w) && !all.some(a => a[0] === w)).map(w => [w, { move: w.slice(5), start: 0 }, ["L", "R"]]), bad = [], fits = k => !words.length || words.some(w => k.toLowerCase().includes(w.toLowerCase()));
  for (const a of [...all.filter(a => fits(a[0])), ...asked]) for (const r of [look(kit, who, a), look(kit, who, Kit.turned(a), [0, 30, -30])]) { say(r); const plain = a[0];
    for (const w of r.rows) if (w.seen < Math.min(LEAST, (KNOWN[plain]?.[+(name !== "bun")] ?? 100) - 1)) bad.push(`${r.key}: at ${w.t.toFixed(2)} s, seen from ${w.side} degrees, only ${w.seen} of 100 parts of the ${w.arm === "L" ? "left" : "right"} forearm are to be seen`);
    for (const k in r.worse) bad.push(`${r.key}: at ${r.worse[k].t.toFixed(2)} s, seen from ${r.worse[k].side} degrees, the turned elbow brings ${k} ${r.worse[k].by.toFixed(1)} further past its limit. A real body comes first: turn it less`);
    for (const k in r.hurt) if (r.hurt[k].over > (OLD[plain] ?? 0) + .5) bad.push(`${r.key}: at ${r.hurt[k].t.toFixed(2)} s, seen from ${r.hurt[k].side} degrees, ${k} is ${r.hurt[k].over.toFixed(0)} past what a body can do (${r.hurt[k].angle})`); }
  return bad;
}
if (require.main === module) {
  const args = process.argv.slice(2), at = args.indexOf("--in"), root = at < 0 ? undefined : require("path").resolve(args.splice(at, 2)[1]), table = args.includes("--table"), i = args.indexOf("--who"), name = i < 0 ? "bun" : args.splice(i, 2)[1], words = args.filter(a => !a.startsWith("--")); if (table) console.log("".padEnd(36) + SIDES.map(a => String(a).padStart(10)).join(""));
  const bad = check(words, r => table && console.log(r.key.padEnd(36) + SIDES.map(a => r.rows.filter(w => w.side === a).map(w => w.arm + w.seen).join(" ").padStart(10)).join("") + Object.entries(r.hurt).map(([k, h]) => `  ${k} +${h.over.toFixed(0)}`).join("") + Object.entries(r.worse).map(([k, h]) => `  WORSE ${k} ${h.by.toFixed(1)}`).join("")), root, name);
  console.log(bad.length ? `STUBS AND FALSE ARMS: ${bad.length}\n  ${bad.join("\n  ")}\nRun tools/make-elbows.js for the act, then look at it.` : "Every forearm is to be seen, and every drawn arm is one a body can make."); process.exitCode = bad.length ? 1 : 0;
}
module.exports = { check, look, KNOWN };
