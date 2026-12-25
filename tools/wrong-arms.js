#!/usr/bin/env node
// Arms that no person can make: does the code stop with a sentence that says what to do instead? And does an arm from the ordinary list still pass? (docs/arms.md)
//   node tools/wrong-arms.js        every wrong arm with the message it gets. Ends with an error when one of them gets through
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), box = { console, Response, Blob, DecompressionStream, atob, URL, OffscreenCanvas: class {} }; vm.createContext(box);
vm.runInContext(["rig-data.js", "rig.js", "acting.js", "keys.js", "joints.js", "reach.js"].map((f) => fs.readFileSync(path.join(__dirname, "../src/skeleton", f), "utf8")).join("\n") + "\n;Object.assign(globalThis, { Act, Joints, Reach });", box);
const { Act, Joints, Reach } = box, still = Act.play({ size: 1, rest: "quiet", look: [[0, 0]] }, 5).at(1).pose;

const WRONG = [ // what it is, and the arm: angles for Reach.angles, or { to } for Reach.arm
  ["the elbow bends backwards", { lift: 20, bend: -40 }],
  ["the arm straight back, level", { lift: 90, towards: -90, bend: 0, twist: 0 }],
  ["the forearm turned right round", { lift: 15, bend: 90, palmUp: 180 }],
  ["the upper arm turned 150 inward", { lift: 40, towards: 90, bend: 100, twist: -150 }],
  ["the straight arm behind the head", { lift: 165, towards: -80, bend: 5 }],
  ["the hand through the chest", { to: { at: [-.05, 0, -.12], point: [-1, 0, 0], palm: [0, -1, 0] } }],
  ["the hand through the head", { to: { on: "head", at: [0, -.08, .05], point: [-1, 0, 0], palm: [0, -1, 0] } }],
  ["the elbow folded further than it can", { lift: 60, towards: 90, bend: 165 }],
  ["the arm up at the side, palm down", { lift: 150, towards: 0, twist: -30, bend: 8 }],
  ["the arm too far across the chest", { lift: 90, towards: 160, bend: 20 }],
  ["the hand folded back flat on the forearm", { bend: 90, back: 110 }],
  ["the hand tilted 60 to the thumb", { bend: 90, thumb: 60 }],
  ["the arm wound round behind the neck", { lift: 178, towards: -30, bend: 5 }],
];
const RIGHT = [["hangs", {}], ["straight up beside the ear", { lift: 168, towards: 85, bend: 4 }], ["up at the side, palm turned up", { lift: 158, towards: 10, twist: 84, bend: 8, palmUp: 48 }], ["back as far as it goes", { lift: 48, towards: -88, twist: 0, bend: 5 }], ["hand to the shoulder", { lift: 30, towards: 75, twist: 0, bend: 145, palmUp: 78, back: -30 }], ["the hand of somebody who thinks", { to: "chin" in Reach.TARGETS ? "chin" : Object.keys(Reach.TARGETS)[0] }]];
const make = (a, how) => a.to ? Reach.arm(still, "R", a.to, 1, how) : Reach.angles(still, "R", a, how), said = (a, how) => { try { make(a, how); return ""; } catch (e) { if (!e.message.includes("funnyArms")) throw e; return e.message; } }, show = (a) => a.to ? `Reach.arm(pose, "R", ${JSON.stringify(a.to)})` : `Reach.angles(pose, "R", ${JSON.stringify(a)})`;
let bad = 0;
WRONG.forEach(([what, a], i) => { const text = said(a); if (!text) bad++; console.log(`${i + 1}. ${what}\n   ${show(a)}\n   ${text ? "REFUSED: " + text.split("\n").join("\n            ") : "GOT THROUGH, and it should not"}\n`); });
console.log("The switch, only by name: the same arms with { funnyArms: true }"); { const through = WRONG.filter(([, a]) => !said(a, { funnyArms: true })).length; if (through !== WRONG.length) bad++; console.log(`   ${through} of ${WRONG.length} are drawn\n`); }
console.log("Arms at the end of what a person can do, these must pass"); for (const [what, a] of RIGHT) { const text = said(a); if (text) bad++; console.log(`   ${text ? "REFUSED " : "passes  "} ${what} ${text}`); }
console.log(bad ? `\n${bad} wrong` : "\nAll is well."); process.exit(bad ? 1 : 0);
