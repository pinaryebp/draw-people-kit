#!/usr/bin/env node
// What a computer can see about the ink people, without a browser (Node 22+, about half a minute for all of them).
//   node tools/check-ink.js            everybody and all the lists
//   node tools/check-ink.js noor       one person, also with the small remarks
//   node tools/check-ink.js --prove    arms of which we know the answer: does the check see what no body can do?
// WRONG stops (exit 1). "look" = it may be fine, but look at that pose yourself. Only an eye sees if a hand, a face or a mood is right:
// node tools/look.js noor --out noor.jpg. The real alarm, picture by picture in Chrome, is tools/check.js.
const fs = require("fs"), path = require("path"), joints = require("./check-ink-joints.js"), { El, load, everybody } = require("./look.js"), at = (f) => path.join(__dirname, "..", f);
const wrong = [], looks = [], small = [];

// ---------- where a drawing is: all points of a part, in the picture (what is inside a mask or not shown does not count)
const turn = (e, m) => {
  for (const [, how, v] of (e.a.transform || "").matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [a, b = how === "scale" ? a : 0] = v.split(/[ ,]+/).map(Number), c = Math.cos(a / 57.29578), s = Math.sin(a / 57.29578), n = how === "translate" ? [1, 0, 0, 1, a, b] : how === "scale" ? [a, 0, 0, b, 0, 0] : [c, s, -s, c, 0, 0];
    m = [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }
  return m;
}, above = (e) => e ? turn(e, above(e.parentNode)) : [1, 0, 0, 1, 0, 0]; // everything it hangs on turns it too: a leaning body, an arm
function points(e, m = above(e.parentNode), out = [], top = true) {
  if (e.style.display === "none" || e.a.opacity === "0" || /^(clipPath|mask|defs|text)$/.test(e.name) || (!top && e.a["clip-path"])) return out;
  m = turn(e, m);
  const add = (x, y) => isFinite(x + y) && out.push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
  if (e.a.d) for (const [x, y] of e.measure().p) add(x, y);
  if (e.name === "circle" || e.name === "ellipse") { const { cx = 0, cy = 0, r = 0, rx = r, ry = r } = e.a; for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) add(+cx + x * rx, +cy + y * ry); }
  for (const c of e.children) points(c, m, out, false);
  return out;
}
const low = (e) => Math.max(...points(e).map((p) => p[1])), high = (e) => Math.min(...points(e).map((p) => p[1]));
const rgb = (c) => { const h = c.slice(1), l = h.length === 3 ? [...h].map((x) => x + x) : h.match(/../g); return l.map((x) => parseInt(x, 16)); };
const lab = (c) => { const [r, g, b] = rgb(c).map((v) => (v /= 255) > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92), f = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };

// ---------- one person
function person(Ink, name) {
  const spec = Ink.cast[name], tall = spec.stands[1] - spec.head, floor = spec.stands[1], make = (o = {}) => Ink.person(name, new El("g"), { x: spec.stands[0], y: floor, tall, ...o }), who = make(); // tall like this = the numbers of their own drawing
  const say = (list, what) => list.push(`${name}: ${what}`), pic = (w) => w.all.outerHTML.replace(/ink\d+/g, "id"), seen = new Set();
  who.pose("stand");
  const top = high(who.parts.up); if (Math.abs(top - spec.head) > 40) say(Math.abs(top - spec.head) > 80 ? looks : small, `"head" says the highest point is at y ${spec.head}, the drawing says ${Math.round(top)}. "tall" in a scene counts from "head", so hair that sticks out may come on top of it`);
  const foot = Math.max(...who.all.children.filter((e) => e !== who.parts.up && e.name !== "ellipse").map(low).filter(isFinite)); if (Math.abs(foot - floor) > 30) say(looks, `the feet end at y ${Math.round(foot)} and the floor is at ${floor}: they fly or sink`);
  for (const s of ["R", "L"]) { const a = spec.arms[s], long = (a.upper + a.fore) / tall; if (long < .17 || long > .34) say(looks, `arm ${s} is ${long.toFixed(2)} of the height. The others are .22 to .30`); }
  // every pose: it can be drawn, hands and things stay above the floor, a wrist gets where toR or toL sends it
  for (const pose of who.poses) {
    try { who.pose(pose, .06); } catch (e) { say(wrong, `pose "${pose}": ${e.message}`); continue; }
    seen.add(pic(who)); const v = spec.poses[pose] || (spec.front !== "L" || / [LR]$/.test(pose) ? Ink.poses[pose] : {}); // front: "L" changes the arms in the poses for everybody
    for (const s of ["R", "L"]) {
      const y = low(who.parts["arm" + s]); if (y > floor + 22) say(looks, `pose "${pose}": arm ${s} or the thing in it is ${Math.round(y - floor)} below the floor (a little is right: a bag stands nearer to us than the feet). armR: "carry" lifts a bag`);
      const spot = v["to" + s], near = who.now["near" + s] > .02, to = typeof spot === "string" ? spec.arms[s].places[spot] : spot; if (!to || who.now.shake || who.now.tremble) continue; // near = a hand at the face: a bit lower is fine there
      const w = who.wrist(s), off = Math.hypot(w[0] - to[0], w[1] - to[1]); if (off > 15) say(near ? small : looks, `pose "${pose}": wrist ${s} stays ${Math.round(off)} away from the spot. The arm is too short, or the spot is too close to the shoulder`);
    }
  }
  if (spec.poses.start && seen.size < who.poses.length) say(small, `${who.poses.length - seen.size} poses are the same picture as another pose`);
  // the controls at their ends
  for (const k in who.controls) for (const x of who.controls[k]) try { who.pose({ pose: "stand", [k]: x }); } catch (e) { say(wrong, `${k}: ${x}: ${e.message}`); }
  // the film: every picture can be drawn, the loop closes, the same second gives the same picture
  if (spec.film) try {
    const film = who.play(spec.film), loop = spec.film.loop || 6; for (let t = 0; t < loop; t += 1 / 24) film.at(t);
    const wrists = (t) => { film.at(t); return [who.wrist("R"), who.wrist("L")].flat(); }, a = wrists(0), b = wrists(loop - 1e-4), jump = Math.max(...a.map((q, i) => Math.abs(q - b[i]))); if (jump > 3) say(wrong, `the film jumps ${Math.round(jump)} where it starts again`);
    film.at(1.3); const once = pic(who); film.at(loop * .7); film.at(1.3); if (pic(who) !== once) say(wrong, "second 1.3 of the film gives two different pictures");
  } catch (e) { say(wrong, "film: " + e.message); }
  // the colours: each one does something, and cloth does not melt into the skin
  const views = (o) => { const w = make(o); return ["start", "stand", "wave L", "wave R"].map((p) => pic(w.pose(p, .06))).join(""); }, plain = views();
  for (const c in spec.colours) {
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(spec.colours[c])) { say(wrong, `the colour "${c}" is "${spec.colours[c]}". Write it like "#d9882b"`); continue; }
    if (views({ colours: { [c]: "#12fe34" } }) === plain) say(looks, `the colour "${c}" changes nothing in start, stand and wave. Is it still used?`);
    if (c !== "skin") { const [a, b] = [lab(spec.colours.skin), lab(spec.colours[c])], d = Math.hypot(...a.map((q, i) => q - b[i])); if (d < 30) say(small, `the colour "${c}" is close to the skin (${Math.round(d)}, better over 30): fine if they never touch`); }
  }
  if (!Object.keys(spec.poses).length) say(looks, "has no poses of their own yet");
}

// ---------- the lists: everybody is in every one of them
function lists(names, all) {
  const has = { "sheets/ink-people.html": (n) => `src/ink/${n}.js>`, "examples/ink-everybody.html": (n) => `src/ink/${n}.js>`, "tools/check.js": (n) => `"ink/${n}.js"`, "src/ink/index.mjs": (n) => `"./${n}.js"`, "docs/ink-people.md": (n) => "| `" + n + "`" };
  for (const f in has) {
    const text = fs.readFileSync(at(f), "utf8"); for (const n of names) if (!text.includes(has[f](n))) wrong.push(`${n} is not in ${f}`);
    for (const [, n] of text.matchAll(/(?:ink|import "\.)\/(\w+)\.js[>"]/g)) if (n !== "ink" && !all.includes(n)) wrong.push(`${f} asks for src/ink/${n}.js, and that file is not there`);
  }
  const rows = fs.readFileSync(at("examples/ink-everybody.html"), "utf8").match(/const rows=(\[\[.*?\]\]),/); for (const n of names) if (!rows?.[1].includes(`"${n}"`)) wrong.push(`${n} is not in the rows of examples/ink-everybody.html`);
}

// ---------- arms and hands that no body can do, in every pose and in the film. The same thing in many poses is one line
function arms(Ink, name) {
  const lines = new Map(); for (const q of joints.check(Ink, [name])) { const key = q.rule + q.arm + q.bad, l = lines.get(key) || { ...q, poses: [], worst: -1 }; if (!l.poses.includes(q.pose)) l.poses.push(q.pose); if (q.size > l.worst) Object.assign(l, { worst: q.size, what: q.what, at: q.pose }); lines.set(key, l); }
  for (const l of lines.values()) (l.bad ? looks : small).push(`${name}: arm ${l.arm}, ${l.what} ("${l.at}"${l.poses.length > 1 ? ` and ${l.poses.length - 1} more: ${l.poses.filter((p) => p !== l.at).slice(0, 3).join(", ")}` : ""}). ${l.rule}: ${joints.RULES[l.rule]}`);
}

if (process.argv.includes("--prove")) process.exit(joints.prove(load().Ink) ? 1 : 0);
const all = everybody(), asked = process.argv.slice(2), stranger = asked.find((n) => !all.includes(n));
if (stranger) { console.error(`check-ink: there is no "${stranger}". There is: ${all.join(", ")}`); process.exit(1); }
const names = asked.length ? asked : all;
for (const n of names) { let page; try { page = load({ people: [n] }); if (!page.Ink.cast[n]) throw Error(`src/ink/${n}.js adds somebody with another name: ${Object.keys(page.Ink.cast)}`); person(page.Ink, n); arms(page.Ink, n); } catch (e) { wrong.push(`${n}: ${e.message}`); } }
lists(names, all);
for (const w of wrong) console.log("WRONG  " + w); for (const l of looks) console.log("look   " + l); if (asked.length) for (const s of small) console.log("small  " + s);
console.log(`${names.length === 1 ? names[0] : names.length + " people"}: ${wrong.length} wrong, ${looks.length} to look at${asked.length ? "" : `, ${small.length} small remarks (give a name to read them)`}. Hands, faces and moods: only your eyes.`);
process.exit(wrong.length ? 1 : 0);
