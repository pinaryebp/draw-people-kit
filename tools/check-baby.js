// The joints of the baby and the toddler (src/drawing/baby.js): every pose of Baby.POSES at five ages. No browser, one second.
//   node tools/check-baby.js            0 = every pose can be, 1 = something is wrong. tools/check-joints.js runs it too
//   node tools/check-baby.js --prove    first breaks poses on purpose, on both sides: each one must be caught
// It looks at: elbows and knees that bend the wrong way or too far, hands and feet that are turned too far at the wrist and the ankle, a hand or a foot that cannot reach
// its place, anything under the floor, and what has to touch the floor (or the stool, or its own leg) and does not. A NEW POSE needs its line in TOUCH.
global.Face = require("../src/drawing/face.js"); // baby.js needs its colours
const Baby = require("../src/drawing/baby.js"), { sub, dot, cross, unit, len, R } = Baby, AGES = [0, 4, 8, 12, 18];
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) / R;

// what stands or lies on what. L and R apart where the two sides do different things. seat, back, tummy, knee, foot (flat), heel (the lower end of the shin lies on the floor), hand; table = the hand on the stool; leg = the hand on its own leg; air = off the floor; held: true = in the arms of somebody, so there is no floor
const TOUCH = {
  sit: { body: "seat", L: ["heel", "leg"], R: ["heel", "leg"] }, crawl: { L: ["knee", "heel", "hand"], R: ["knee", "heel", "hand"] }, lie: { body: "back", L: ["air"], R: [] }, tummy: { body: "tummy", L: ["heel", "hand"], R: ["air", "hand"] },
  hold: { L: ["foot", "table"], R: ["foot", "table"] }, stand: { L: ["foot"], R: ["foot"] }, steps: { L: ["foot"], R: ["air"] }, carried: { L: [], R: [], held: true },
};
const NEAR = 1.2; // so many centimetres it may be off: the soft parts give way, and the drawing does not show it

// everything that is wrong with one pose of one child, in words
function wrong(p, S, touch) {
  const J = Baby.bones(p, S), bad = [], fat = S.fat, spot = (what, is, want, off = NEAR) => { if (!(Math.abs(is - want) <= off)) bad.push(`${what} is ${Math.abs(is - want).toFixed(1)} cm ${is > want ? "too high" : "too low"}`); };
  for (const s of ["L", "R"]) {
    const g = s === "L" ? 1 : -1, side = s === "L" ? "left" : "right", [hip, knee, ankle] = J["leg" + s], [sh, el, wr] = J["arm" + s], [toes, top] = J["foot" + s].box, [fingers, palm] = J["hand" + s].box;
    // ---- a knee and an elbow are hinges. turn = the way the hinge turns the lower half; along = the way it has to turn, from the hip or the shoulder out
    const thigh = unit(sub(knee, hip)), shin = unit(sub(ankle, knee)), upper = unit(sub(el, sh)), fore = unit(sub(wr, el)), kneeBend = angle(thigh, shin), elbowBend = angle(upper, fore);
    if (kneeBend > 150) bad.push(`${side} knee: bent ${kneeBend.toFixed(0)}, a soft leg stops at 150`); if (elbowBend > 150) bad.push(`${side} elbow: bent ${elbowBend.toFixed(0)}, a soft arm stops at 150`);
    // of a limb that hangs straight down the kneecap looks to the front and the tip of the elbow to the back. When the limb is lifted they go along, the short way.
    // From there they turn only a part of the way round. The seven poses stay within 79 out (knee) and 113 in (elbow). Bent backwards on purpose a knee was at 99 in or more and an elbow at 135 in or more
    for (const [what, how, a, b, box, face, most] of [["knee", kneeBend, thigh, shin, J.box(.1), 1, { out: 85, in: 40 }], ["elbow", elbowBend, upper, fore, J.chest, -1, { out: 60, in: 115 }]]) if (how > 6) {
      const down = box[1].map(v => -v), go = v => { const k = dot(a, v) / (1 + dot(down, a)); return v.map((q, i) => q - (down[i] + a[i]) * k); }, tip = sub(sub(a, b), a.map(v => v * dot(sub(a, b), a))), off = angle(tip, go(box[2].map(v => v * face))), way = dot(tip, go(box[0])) * g > 0 ? "out" : "in";
      if (off > most[way]) bad.push(`${side} ${what}: bends the wrong way (turned ${off.toFixed(0)} ${way}, it stops at ${most[way]})`); }
    // ---- the wrist and the ankle: how far the hand is off the lower arm, and the foot off its place square to the shin
    // (70 down = the ankle and the soft middle of the foot together, as on the floor behind a child that crawls)
    const wrist = angle(fore, fingers), ankleBend = 90 - angle(shin, toes); if (wrist > 95) bad.push(`${side} wrist: turned ${wrist.toFixed(0)}`); if (ankleBend > 70 || ankleBend < -60) bad.push(`${side} foot: turned ${ankleBend.toFixed(0)} at the ankle`);
    if (kneeBend > 25) { const twist = angle(unit(sub(toes, shin.map(v => v * dot(toes, shin)))), unit(sub(sub(thigh, shin), shin.map(v => v * dot(sub(thigh, shin), shin))))); if (Math.abs(ankleBend) < 60 && twist > 95) bad.push(`${side} foot: its toes look ${twist.toFixed(0)} away from the knee`); }
    // ---- can it get there? bones() stops a limb that is too short, so the drawing would show the hand or the foot somewhere else
    for (const [what, l, from, at] of [["hand", p.arm[s], sh, wr], ["foot", p.leg[s], hip, ankle]]) { const want = typeof l.to === "function" ? l.to(from, S, J) : l.to, miss = len(sub(want, at)); if (miss > .6) bad.push(`${side} ${what}: cannot reach its place, ${miss.toFixed(1)} cm are missing`); }
    // ---- what touches what
    const does = new Set(touch[s]), sole = ankle[1] - .28 * S.foot, onFloor = (what, y, r) => spot(`${side} ${what}`, y - r, 0);
    if (does.has("foot")) { spot(`${side} foot`, sole, 0, .5); if (top[1] < .9) bad.push(`${side} foot: does not stand flat (${angle(top, [0, 1, 0]).toFixed(0)} off)`); }
    if (does.has("knee")) onFloor("knee", knee[1], 3.4 * fat); if (does.has("heel")) onFloor("lower leg", ankle[1], 2.2 * fat);
    if (does.has("hand") || does.has("table")) { spot(`${side} hand`, wr[1] - .26 * S.hand - (does.has("table") ? p.table.top : 0), 0, .5); if (palm[1] > -.85) bad.push(`${side} hand: the palm does not lie flat`); if (does.has("table") && Math.abs(wr[2] + fingers[2] * .5 * S.hand - p.table.z) > p.table.deep / 2) bad.push(`${side} hand: beside the stool`); }
    if (does.has("leg")) { const t = Math.max(0, Math.min(1, dot(sub(wr, hip), sub(knee, hip)) / dot(sub(knee, hip), sub(knee, hip)))), d = Math.min(len(sub(wr, hip.map((v, i) => v + (knee[i] - v) * t))), len(sub(wr, knee.map((v, i) => v + (ankle[i] - v) * .3)))); if (d > 6.5 * fat) bad.push(`${side} hand: ${d.toFixed(1)} cm from its own leg`); }
    if (does.has("air") && sole < 1.5) bad.push(`${side} foot: should be off the floor`);
    if (!touch.held) for (const [what, y, r] of [["hand", wr[1], .2 * S.hand], ["elbow", el[1], 2.2 * fat], ["knee", knee[1], 3 * fat], ["foot", ankle[1], .2 * S.foot], ["toe", ankle[1] + toes[1] * .7 * S.foot, .13 * S.foot]]) if (y - r < -NEAR) bad.push(`${side} ${what}: ${(r - y).toFixed(1)} cm under the floor`);
  }
  // the body: how round it is there, by the numbers of baby.js
  if (touch.body === "seat") spot("the seat", p.at[1] - 5.3 * S.belly, 0); if (touch.body === "back" || touch.body === "tummy") spot("the " + touch.body, p.at[1] - 5 * fat, 0, 1.5);
  if (!touch.held && J.head[1] < .3 * S.head) bad.push("the head is in the floor");
  return bad;
}
const child = (name, age, change) => { const S = Baby.sizes(age), p = Baby.POSES[name](S); return wrong(change ? change(p, S) || p : p, S, TOUCH[name] || { L: [], R: [] }); };

function check() {
  const bad = []; let n = 0; for (const name in Baby.POSES) { if (!TOUCH[name]) bad.push(`${name}: say in TOUCH (tools/check-baby.js) what touches the floor`); for (const age of AGES) { n++; for (const w of child(name, age)) bad.push(`${name}, ${age} months: ${w}`); } }
  console.log(`The baby: ${n} times a pose at an age (${Object.keys(Baby.POSES).length} poses, ${AGES.length} ages). ` + (bad.length ? `${bad.length} WRONG\n  ` + bad.join("\n  ") : "Every joint can do it, and what should touch the floor does.")); return bad.length;
}

// ---- poses broken on purpose: [what, pose, how, what the check has to say]. Left and right each on their own
function proof() {
  const move = (l, by) => { const to = l.to; l.to = typeof to === "function" ? (...q) => to(...q).map((v, i) => v + by[i]) : to.map((v, i) => v + by[i]); }, flip = l => { l.pole = l.pole.map(v => -v); };
  const BREAK = [
    ["knee to the back", "stand", (p, s) => flip(p.leg[s]), /knee: bends the wrong way/], ["knee to the back", "hold", (p, s) => flip(p.leg[s]), /knee: bends the wrong way/], ["knee to the back", "steps", (p, s) => flip(p.leg[s]), /knee: bends the wrong way/],
    ["knee under the leg", "sit", (p, s) => flip(p.leg[s]), /knee: bends the wrong way/], ["knee up behind", "crawl", (p, s) => flip(p.leg[s]), /knee: bends the wrong way/], ["knee into the floor", "lie", (p, s) => flip(p.leg[s]), /knee: bends the wrong way/], ["knee up behind", "tummy", (p, s) => flip(p.leg[s]), /knee: bends the wrong way/],
    ["elbow to the front", "stand", (p, s) => flip(p.arm[s]), /elbow: bends the wrong way/], ["elbow to the front", "sit", (p, s) => flip(p.arm[s]), /elbow: bends the wrong way/], ["elbow up and in", "hold", (p, s) => flip(p.arm[s]), /elbow: bends the wrong way/], ["elbow up and in", "steps", (p, s) => flip(p.arm[s]), /elbow: bends the wrong way/], ["elbow to the front", "crawl", (p, s) => flip(p.arm[s]), /elbow: bends the wrong way/],
    ["foot 2 cm over the floor", "stand", (p, s) => move(p.leg[s], [0, 2, 0]), /foot is 2\.0 cm too high/], ["foot 2 cm in the floor", "hold", (p, s) => move(p.leg[s], [0, -2, 0]), /foot is .* too low/], ["hand 2 cm over the floor", "crawl", (p, s) => move(p.arm[s], [0, 2, 0]), /hand is .* too high/], ["hand 2 cm over the floor", "tummy", (p, s) => move(p.arm[s], [0, 2, 0]), /hand is .* too high/],
    ["hand over the stool", "hold", (p, s) => move(p.arm[s], [0, 2, 0]), /hand is .* too high/], ["lower leg 3 cm over the floor", "sit", (p, s) => move(p.leg[s], [0, 3, 0]), /lower leg is .* too high/], ["hand in the air, not on its leg", "sit", (p, s) => move(p.arm[s], [0, 9, 0]), /from its own leg/], ["toes to the back", "stand", (p, s) => { p.leg[s].toes = p.leg[s].toes.map((v, i) => i === 2 ? -v : v); }, /foot: its toes look|foot: turned/],
    ["a hand folded back on its arm", "steps", (p, s) => { p.arm[s].fingers = [0, -1, -1]; }, /wrist: turned/], ["a hand too far away", "stand", (p, s) => move(p.arm[s], [s === "L" ? 12 : -12, 0, 0]), /cannot reach/], ["on its toes", "stand", (p, s) => { p.leg[s].toes = [0, -.8, 1]; }, /does not stand flat/],
    ["the whole child 3 cm in the air", "sit", p => { p.at = [p.at[0], p.at[1] + 3, p.at[2]]; }, /seat is 3\.0 cm too high/], ["the whole child 3 cm in the air", "lie", p => { p.at = [p.at[0], p.at[1] + 3, p.at[2]]; }, /back is .* too high/], ["the whole child 3 cm in the air", "tummy", p => { p.at = [p.at[0], p.at[1] + 3, p.at[2]]; }, /tummy is .* too high/],
  ]; let n = 0; const missed = [];
  for (const [what, name, how, says] of BREAK) { const seen = []; for (const s of ["L", "R"]) for (const age of AGES) { n++; const S = Baby.sizes(age), p = Baby.POSES[name](S); how(p, s); const w = wrong(p, S, TOUCH[name]), hit = w.find(q => says.test(q)); if (hit) seen.push(hit); else missed.push(`${name}, ${age} months, ${s}: ${what}. It said: ${w.join("; ") || "nothing"}`); } console.log(`  ${name.padEnd(6)} ${what.padEnd(34)} ${seen.length} of 10 caught${seen[0] ? `   "${seen[0]}"` : ""}`); }
  console.log(`${n} times broken on purpose, ${missed.length} NOT caught${missed.length ? "\n  " + missed.join("\n  ") : "."}\n`); return missed.length;
}
if (require.main === module) { const bad = (process.argv.includes("--prove") ? proof() : 0) + check(); process.exitCode = bad ? 1 : 0; } else module.exports = { check, proof, wrong };
