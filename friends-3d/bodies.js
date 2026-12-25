// The bones of the people of the new look, five grown-ups and four children, for move.js: the same bones as in the body that is drawn (src/skin/bodies/<who>.js), so arms and hands land on the drawn body.
//   Bodies.table(["quiff", "bun"])     a table like the one for --joints: { people: { quiff: { joints, head, trunk } } }
//   Bodies.names                       who there is
// A plan with look: "new" gets this by itself, and so does every film of tools/new-film.js. Nothing is typed by hand but the chest (TRUNK).
"use strict";
const fs = require("fs"), path = require("path"), DIR = path.join(__dirname, "../src/skin/bodies"), { HEAD_SIZE } = require("../src/skin/live.js");
// How far the clothes stand out from the bones of the chest, in metres: beside, in front, behind. Measured on the 3D people; it is not in the body file. Without it a hand sinks into the sweater
const TRUNK = {
  quiff: { side: .1808, front: .1357, back: .1391 }, bun: { side: .1419, front: .1581, back: .1022 }, long: { side: .1495, front: .1607, back: .0866 },
  broad: { side: .1995, front: .1642, back: .1486 }, headscarf: { side: .1544, front: .153, back: .0814 },
  six: { side: .1242, front: .1486, back: .0335 }, ten: { side: .1188, front: .1067, back: .0703 }, toddler: { side: .1275, front: .123, back: .0624 }, baby: { side: .1103, front: .0694, back: .0737 },
};
const names = Object.keys(TRUNK), made = {};
function file(who) { let B; new Function("SkinLive", fs.readFileSync(path.join(DIR, who + ".js"), "utf8"))({ add: b => { B = b; } }); return B; }
function one(who) {
  if (!names.includes(who)) throw Error(`There is no "${who}" in the new look. There are: ${names.join(", ")}.`);
  if (made[who]) return made[who]; const B = file(who), joints = {};
  for (const [name, parent, start, end, helper] of B.bones) if (!helper) joints[name] = { parent: parent || null, start, end };
  const neck = joints.Head.start, smaller = p => p.map((v, i) => neck[i] + (v - neck[i]) * HEAD_SIZE); joints.Head.end = smaller(joints.Head.end); // the head is drawn smaller than in the 3D person, so his eyes, his ears and the top of his hair are lower
  return made[who] = { joints, head: { metresPerBlenderMetre: B.unit * 100 * HEAD_SIZE, eyes: smaller(B.head.zero) }, trunk: TRUNK[who] };
}
const table = whom => ({ people: Object.fromEntries(whom.map(w => [w, one(w)])) });
module.exports = { names, table, TRUNK };
