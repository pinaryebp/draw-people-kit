// The whole kit in Node, without a browser and without drawing: where every arm lies in the picture as flat.js would draw it.
//   const Kit = require("./kit.js"), { Act, People, look } = Kit.load();
//   look(People.cast.bun, Act.play(plan, 5).at(2)).L  ->  { S, E, H, seen, f, d, wrist }
//     S, E, H = shoulder, elbow, wrist; f = where the fingers point, d = where the back of the hand looks. All in the person's own space (their left, behind them, up), in metres of somebody of size 1
//     seen = how much of the forearm we see: its length in the picture as a part of its real length. 1 = all of it, 0 = it points straight at us. wrist = how far the wrist is bent, degrees
// Hands that hold each other, the face or a thing get their place in flat.js, and the elbows follow. So the pose alone does not know where an arm is drawn: this does.
const fs = require("fs"), path = require("path"), vm = require("vm");
const FILES = ["skeleton/rig-data", "skeleton/rig", "skeleton/acting", "skeleton/moves-data", "skeleton/moves", "skeleton/keys", "skeleton/joints", "drawing/face", "drawing/engine", "drawing/hand", "drawing/flat", "drawing/people"];
const NAMES = ["Rig", "Act", "Moves", "Keys", "Joints", "Face", "Engine", "Hand", "Flat", "People"];

// flat.js stops where the arms are known and the drawing would begin, when somebody asks for it with o.probe. That makes it about 20 times as fast
const DRAWS = /\b(?:const|let) T\s*=\s*who\.top,\s*TI\s*=\s*ink\(T\)/;
const patched = code => {
  if (!DRAWS.test(code)) throw Error("tools/kit.js no longer finds the place in flat.js where the drawing of the arms begins. Look for `const T=who.top,TI=ink(T)`.");
  return code.replace(DRAWS, m => `if(o.probe){o.hands=false;hand("L");hand("R");o.probe({ARM3,view,b,k,c,n});return"";}${m}`);
};
const read = (root, f) => { const p = path.join(root, "src", f + ".js"), c = fs.readFileSync(p, "utf8"); return [f === "drawing/flat" ? patched(c) : c, p]; };

function load(root = path.join(__dirname, "..")) {
  const box = { console, Response, Blob, DecompressionStream, atob, URL, setTimeout, OffscreenCanvas: class {} }; box.window = box; vm.createContext(box);
  for (const f of FILES) { const [code, filename] = read(root, f); vm.runInContext(code, box, { filename }); }
  vm.runInContext(`for(const[n,v]of Object.entries({${NAMES.filter(n => n !== "Engine").join(",")}}))window[n]=v;`, box);
  const look = (who, s, o = {}) => {
    const k = 170 * (s.size || 1), seen = {}; let g;
    box.Flat.person(who, { x: 0, y: 0, size: k, turn: s.turn || 0, pose: s.pose, face: s.face, id: "kit", eye: { y: -1.2 * k, far: 7 }, ...o, seen, probe: v => { g = v; } });
    return arms(g, seen);
  };
  return { ...Object.fromEntries(NAMES.map(n => [n, box[n]])), look, box };
}
// what the probe gives, as { L: { S, E, H, seen, f, d, wrist }, R: ... }
function arms({ ARM3, view, c, n }, seen) {
  const own = q => [c * q[0] - n * q[2], -n * q[0] - c * q[2], q[1]];
  return Object.fromEntries(["L", "R"].map(s => { const { S, E, H } = ARM3[s]; return [s, { S, E, H, f: own(seen[s].f), d: own(seen[s].d), wrist: seen[s].wrist, held: seen[s].held, seen: share(view, E, H) }]; }));
}
// the camera is near, so the picture makes near things larger: the length is measured in the scale of the middle of the forearm
function share(view, E, H) {
  const l = Math.hypot(...H.map((v, i) => v - E[i])), m = H.map((v, i) => (v + E[i]) / 2), at = view(m), a = view(E), b = view(H), up = view([m[0], m[1], m[2] + .1]), unit = Math.hypot(up[0] - at[0], up[1] - at[1]) / .1;
  return Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1]) / unit / l);
}
// every act, with every kind of thing it is done with: [key, plan, arms]
function acts({ Act, Moves }) {
  const L = []; for (const a of ["wave", "smallwave", "heart", "hip", "front", "show"]) L.push([a, { act: [[1, a, { arm: "R" }]] }, ["R"]]);
  for (const a in Act.TWO) L.push([a, { act: [[1, a]] }, ["L", "R"]]);
  for (const t of ["cup", "mug", "mugByHandle", "apple"]) for (const a of ["carry", "look", "drink", "eat"]) if (!(a === "drink" && t === "apple" || a === "eat" && t !== "apple")) L.push([a + " " + t, { hold: { R: t }, act: [[1, a]] }, ["R"]]);
  for (const t of ["phone", "card", "book", "openBook", "pad"]) for (const a of ["carry", "show", "look", "read"]) if (!(a === "read" && t === "card")) L.push([a + " " + t, { hold: { R: t }, act: [[1, a]] }, ["R"]]);
  L.push(["write", { hold: { R: "pen" }, act: [[1, "write"]] }, ["R"]], ["read under a pen", { hold: { L: "pad", R: "pen" } }, ["L"], "R"], ["type", { hold: { L: "phone", R: "phone" } }, ["L", "R"]]);
  for (const move in Moves.ELBOW || {}) L.push(["move " + move, { move, start: 0 }, ["L", "R"]]);
  return L;
}
// the same act the other way round
const turned = ([key, plan, arms]) => { const o = { ...plan }, other = arms.length > 1 ? null : arms[0] === "R" ? "L" : "R"; if (plan.move) o.mirror = true; else if (other) { if (plan.hold) o.hold = plan.hold.L && plan.hold.R ? { L: plan.hold.R, R: plan.hold.L } : { [other]: plan.hold[arms[0]] }; if (plan.act) o.act = plan.act.map(([t, a]) => [t, a, { arm: other }]); } else if (plan.act) o.act = plan.act.map(([t, a]) => [t, a, { mirror: true }]); return [key + ", other way round", o, other ? [other] : arms]; };
module.exports = { load, acts, turned, arms, share, patched, FILES, NAMES };
