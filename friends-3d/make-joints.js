// Makes joints.json and JOINTS.md: where the joints of our four people are, for whoever models a body or a head for them. Run it again after a change of the skeleton, of the cast or of the drawn heads.
//   node friends-3d/make-joints.js          writes both files          --check   says whether they are still right, changes nothing
const fs = require("fs"), path = require("path"), { load, person, PEOPLE, vec } = require("./person.js"), { add, dot, len, unit } = vec;
const K = load(), { Rig, Joints } = K, r = (v, n = 4) => Array.isArray(v) ? v.map(a => r(a, n)) : +(+v).toFixed(n) + 0, R = Math.PI / 180, people = Object.fromEntries(PEOPLE.map(n => [n, person(K, n)]));

// the turn between a bone at rest and after go: [axis, degrees], right hand rule
const turn = (m, q) => { const M = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M.push(m[i] * q[j] + m[4 + i] * q[4 + j] + m[8 + i] * q[8 + j]); const a = Math.acos(Math.max(-1, Math.min(1, (M[0] + M[4] + M[8] - 1) / 2))), s = 2 * Math.sin(a); return [[M[7] - M[5], M[2] - M[6], M[3] - M[1]].map(v => r(v / s, 2)), a / R]; };
const axisOf = (bone, i) => { const go = [0, 0, 0]; go[i] = 10; const [w] = Rig.where({ [bone]: { go } }, bone); return turn(w.m, w.rest)[0]; };
const L = Joints.LIMITS, most = (j, m) => L[j][m].most;
// what each joint does: [bones, which of the three numbers of go, what a plus does, how far a body goes (Joints.LIMITS; a minus turns the pair round, because there the joint counts the other way)]
const flip = ([a, b]) => [-b, -a], BENDS = [
  ["Spine", 0, "the back bends to the front", most("lowerBack", "forward")], ["Spine", 1, "leans to the person's own left", most("lowerBack", "side")], ["Spine", 2, "turns to the person's own left", most("lowerBack", "turn")],
  ["Chest", 0, "the ribs bend to the front", most("ribs", "forward")], ["Chest", 1, "lean to their own left", most("ribs", "side")], ["Chest", 2, "turn to their own left", most("ribs", "turn")],
  ["Neck", 0, "the low part of the neck bends to the front", most("neckLow", "forward")], ["Neck", 1, "leans to their own left", most("neckLow", "side")], ["Neck", 2, "turns to their own left", most("neckLow", "turn")],
  ["Head", 0, "nods down, on the neck", most("neckTop", "forward")], ["Head", 1, "leans to their own left", most("neckTop", "side")], ["Head", 2, "turns to their own left", most("neckTop", "turn")],
  ["Clavicle", 1, "the shoulder end goes up", most("collar", "up")], ["Clavicle", 2, "the shoulder end goes back", flip(most("collar", "forward"))],
  ["UpperArm", 0, "the arm goes to the front and up", flip(most("shoulder", "back"))], ["UpperArm", 1, "the arm goes out to the side and up, a minus brings it to the body", flip(most("shoulder", "across"))], ["UpperArm", 2, "the arm turns round its own length, its front outward", most("shoulder", "twist")],
  ["Forearm", 0, "the elbow bends, the hand comes up in front. Never a minus: an elbow does not bend back", most("elbow", "bend")], ["Forearm", 2, "arm hanging: the palm turns to the front, thumb outward. Elbow bent: the forearm swings outward", most("forearm", "palmUp")],
  ["Hand", 0, "the hand goes to the front, seen from the hanging arm", null], ["Hand", 1, "the hand goes outward", null],
  ["Index1", 1, "the finger opens outward, a MINUS closes it into the palm (the palm looks at the leg). The same for every finger joint", null],
  ["Thigh", 0, "the leg goes to the front and up", most("hip", "forward")], ["Thigh", 1, "the leg goes out to the side", most("hip", "out")], ["Thigh", 2, "the leg turns round its own length, its front outward", most("hip", "twist")],
  ["Shin", 0, "NEVER a plus: a MINUS bends the knee, the foot goes back", flip(most("knee", "bend"))],
  ["Foot", 0, "the toes come up, a minus points the foot down", most("ankle", "up")], ["Toe", 0, "the toes bend up", most("toes", "up")]];
const bends = BENDS.map(([bone, i, plus, range]) => { const side = !Rig.bones.includes(bone), name = s => side ? bone + "." + s : bone; return { bone, number: ["forward", "out", "twist"][i], plus, axis: side ? { L: axisOf(name("L"), i), R: axisOf(name("R"), i) } : axisOf(bone, i), range }; });

const angles = p => { const j = p.joints, dir = n => unit(add(j[n].end, j[n].start, -1)), a = (u, v) => Math.acos(dot(u, v)) / R; return { upperArmOut: r(a(dir("UpperArm.L"), [0, 0, -1]), 1), elbow: r(a(dir("UpperArm.L"), dir("Forearm.L")), 1), knee: r(a(dir("Thigh.L"), dir("Shin.L")), 1) }; };
const M = Joints.measure({}), OWN = { FACE: "ours only: a place for our face controls, no body part", Root: "the spot on the floor between the feet" };
const helpers = K.bones.filter(b => b.h).map(b => ({ name: b.n, parent: K.bones[b.p].n, start: r(b.m.slice(12, 15)), kind: "helper" }));
const kind = n => OWN[n] ? "control" : /^Thumb3/.test(n) ? "extra" : "joint";
const json = {
  about: "Joints of the four people in our rest pose. Made by friends-3d/make-joints.js, do not edit. JOINTS.md explains it.",
  axes: { front: "-Y", up: "+Z", left: "+X, the person's own left", right: "-X, the person's own right (.R)", note: "the same axes as Blender with the person looking at us in the front view: their .L is on the right of the picture" },
  units: { metres: "start, end: metres, 0 = the floor between the feet, the size of the person (tall) is in it", sheet: "sheetStart, sheetEnd: Blender metres of the head files (100 sheet pixels), 0 = the axis of the head at the height of the eyes" },
  rest: { skeleton: { upperArmOut: r(M.L.shoulder.lift, 1), elbow: r(M.L.elbow.bend, 1), knee: r(M.L.knee.bend, 1) } }, bends,
  bones: [...Object.entries(people.bun.joints).map(([name, j]) => ({ name, parent: j.parent, side: name.endsWith(".L") ? "the person's own left" : name.endsWith(".R") ? "the person's own right" : "middle", kind: kind(name), ...(OWN[name] ? { note: OWN[name] } : {}) })), ...helpers.map(h => ({ ...h, side: h.name.endsWith(".L") ? "the person's own left" : h.name.endsWith(".R") ? "the person's own right" : "middle", note: "ours only: spreads a bend or a twist over the cloth. Nothing to model for", start: undefined }))],
  people: Object.fromEntries(PEOPLE.map(n => {
    const p = people[n], S = v => r(add(v, p.head.eyes, -1).map(a => a / p.head.scale), 3);
    return [n, { tall: p.tall, rest: angles(p), head: { metresPerBlenderMetre: r(p.head.scale), eyes: r(p.head.eyes), chin: r(p.head.chin), topOfHair: r(p.head.top), height: r(p.head.tall) }, floorInSheet: r((0 - p.head.eyes[2]) / p.head.scale, 3),
      palms: Object.fromEntries(["L", "R"].map(s => [s, { palmLooks: r(p.hands[s].back.map(v => -v), 2), fingersPoint: r(p.hands[s].fingers, 2), thumbSide: r(p.hands[s].thumb, 2) }])),
      joints: Object.fromEntries(Object.entries(p.joints).map(([name, j]) => [name, { start: r(j.start), end: r(j.end), length: r(len(add(j.end, j.start, -1))), sheetStart: S(j.start), sheetEnd: S(j.end) }])) }];
  }))
};

const c = v => v.map(a => a.toFixed(3).replace(/^-(0\.0+)$/, "$1")).join(", "), px = v => v.map(a => String(Math.round(a * 100) + 0)).join(", "), P = json.people, line = a => "| " + a.join(" | ") + " |", table = (head, rows) => [line(head), line(head.map(() => "---")), ...rows.map(line)].join("\n");
const SHOW = Object.keys(people.bun.joints).filter(n => !n.endsWith(".R") && !OWN[n]), range = q => q ? `${q[0]} to ${q[1]}` : "", ax = v => { const i = v.findIndex(a => Math.abs(a) > .9); return (v[i] < 0 ? "-" : "+") + "XYZ"[i]; };
const md = `# The joints of our four people

Made by \`node friends-3d/make-joints.js\` from \`src/skeleton\` and the cast. Do not edit: change the skeleton and run it again.
The same numbers for a program, all bones, both sides: [joints.json](joints.json).

## Directions
- Blender's axes: **the person looks to -Y, up is +Z**. +X is the person's **own left**.
- \`.L\` and \`.R\` are the person's own left and right. In the front view \`.L\` is on the right of the picture.
- **Metres:** 0 is the floor between the feet, and the size of the person is already in it.
- **Sheet pixels:** the space of the head files (100 pixels = 1 Blender metre). 0 is the axis of the head at the height of the eyes, so a body built with these numbers fits under the head as it is.

## The rest pose
The skeleton: upper arm **${json.rest.skeleton.upperArmOut}** out from hanging, elbow bent **${json.rest.skeleton.elbow}** (to the front), knee bent **${json.rest.skeleton.knee}**. So 26, 14 and 8 is right.
Our people are drawn with narrower shoulders and a little shorter arms than the bare skeleton. The tables here have the arms as drawn. That changes the angles a little:

${table(["", "upper arm out", "elbow", "knee"], PEOPLE.map(n => [n, P[n].rest.upperArmOut, P[n].rest.elbow, P[n].rest.knee]))}

- The feet are flat on the floor and look straight to the front, the ankles ${r(P.bun.joints["Foot.L"].start[0] * 200, 0)} cm apart (Bun). The head looks straight to the front, not tilted.
- The hand goes on in the line of the forearm. The palm looks at the leg, the thumb is in front. The fingers are nearly straight and a little apart.

## The heads: how big, and where
${table(["", "chin to top of the hair, ours", "the same, theirs", "1 Blender metre of the head = ours", "eyes at (metres)", "floor below the eyes (sheet pixels)"], PEOPLE.map(n => { const h = P[n].head; return [n, h.height.toFixed(3) + " m", Math.round(h.height / h.metresPerBlenderMetre * 100) + " pixels", h.metresPerBlenderMetre.toFixed(4) + " m", c(h.eyes), Math.round(-P[n].floorInSheet * 100)]; }))}

How it was worked out: chin to top of the hair in the front view (without the knot of the bun), in our drawn head (\`face.js\`, with the head size of the person) and in the 3D head (not in this repo). Ours divided by theirs is the scale.
For Bun the width of the hair and the way from eyes to chin give the same scale within 1 %. The eyes of both lie on one line. To make a body in the size of the heads: use the sheet pixels below. To bring a head to our size: scale it with the third number.

## Joints, in metres
Start = the joint itself, where the bone turns. End = the next joint. The right side is the same with a minus before x.

${PEOPLE.map(n => `### ${n}${P[n].tall === 1 ? "" : ` (size ${P[n].tall}, in the numbers)`}\n\n` + table(["bone", "hangs on", "start x, y, z", "end x, y, z", "long", "start, sheet pixels", "end, sheet pixels"], SHOW.map(b => { const j = P[n].joints[b]; return [b, people[n].joints[b].parent, c(j.start), c(j.end), j.length.toFixed(3), px(j.sheetStart), px(j.sheetEnd)]; }))).join("\n\n")}

- The end of a last finger bone is the middle of the finger tip: the skin goes 4 to 6 mm further. The end of Toe is the tip of the shoe, the end of Head the top of the hair.
- \`Thumb3\` is new: our skeleton has two thumb joints, but a thumb needs a third one to lie across a fist.
- \`Root\` and \`FACE\` (in the json) are controls, not body parts.
- **Ours only, nothing to model for:** the hidden helpers ${helpers.map(h => "`" + h.name + "`").join(", ")}. They spread a bend or a twist over the cloth.

## Which way each joint bends
Three numbers in degrees, \`go: [forward, out, twist]\`, 0 = the rest pose, done in this order, round the axes of the parent bone at rest (so they go along with it). The axis is the one of the rest pose; the right hand rule gives the plus (thumb along the axis, the fingers show the turn). Range = where a normal adult stops, from \`joints.js\`, measured from a straight joint and a hanging arm, not from the rest pose.

${table(["bone", "number", "a plus does", "axis for the plus, left side", "right side", "range"], bends.map(b => [b.bone, b.number, b.plus, ax(b.axis.L || b.axis), ax(b.axis.R || b.axis), range(b.range)]))}

## What we ask for
1. **The mesh in our rest pose**, with its joints on the table above. The arms stand far enough from the body for a clean armpit, so nothing has to be posed again before it is bound. A second, relaxed pose is not needed.
2. **One \`.blend\` for each person**, with the script that makes it beside it. A \`.blend\` keeps the materials, the colours on the points, the flow of the hair and shape keys; a \`.glb\` loses most of a material.
3. At every joint three or more rings of points: shoulder, elbow, wrist, each finger joint, hip, knee, ankle, neck. Fingers apart from each other, not grown together.
4. Head, hair, eyes, body, clothes, hands and shoes as separate objects, named, scale applied. No bones and no weights: those are ours.
5. The skin under the clothes only where it can be seen (neck, wrists), a few centimetres further in.
`;
const files = { "joints.json": JSON.stringify(json, null, 1).replace(/\[\s+(-?[\d.]+(?:,\s+-?[\d.]+)*)\s+\]/g, (_, v) => "[" + v.replace(/\s+/g, " ") + "]") + "\n", "JOINTS.md": md };
let old = 0; for (const f in files) { const p = path.join(__dirname, f); if (process.argv.includes("--check")) { if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== files[f]) { old++; console.log(`${f} is not right any more: run node friends-3d/make-joints.js`); } } else { fs.writeFileSync(p, files[f]); console.log("written:", f); } }
process.exitCode = old ? 1 : 0;
