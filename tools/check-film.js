#!/usr/bin/env node
// Looks through a whole film WITHOUT drawing it (a film of 40 s takes about 20 to 60 s) and says, for every person, where arms and heads do what people do not.
// Only for pages you made or trust: it runs the scripts of the page on this computer, and nothing fences them in.
//   node tools/check-film.js examples/start-here.html                 a page with frame(i), the same as for tools/render.js
//   node tools/check-film.js my-plan.json                             a plan without a page: { "seconds": 6, "people": [{ "who": "bun", "act": [[1, "clap"]] }, { "who": "quiff", "move": "jump" }] }
//   ... --frames 720          how long the film is, when the page has no SECONDS, END or FRAMES     --fps 24
//   ... --from 240 --to 330   only these pictures      --only bun,quiff   only these people (the id the page gives to Flat.person)
//   ... --all                 also the small things ("look")      --json out.json   everything as data      --parts 4   how many processes
// What it finds:
//   hand jumps     the wrist is somewhere else in the next picture: more than 20 cm (a real jump of a person stays under it), or more than 7 cm while it hardly moved before and after
//   stub           less than a third of a forearm is to be seen for 3 pictures or more: it points straight at us. Between 28 and 33 of 100 parts it is a small thing (--all)
//   palm flips     back and palm of a hand change places within 2 pictures
//   head too fast  more than 8 degrees in one picture
//   head rests     a head that stays between 41 and 57 degrees for half a second: neither the three quarter view nor the side view
//   look (--all)   a body that makes a half turn in less than .6 s, a big gesture in less than .6 s, a standing foot that slides
// MISTAKE = repair it. Ends with 1 when there is one, and with 2 when somebody could not be read. It does not see beauty, a hand that misses the thing it should touch, or an arm that goes through a table.
"use strict";
const fs = require("fs"), path = require("path"), { fork } = require("child_process"), { load, near } = require("./film-plan.js");
const LIMIT = { jump: .20, hop: .07, seen: 1 / 3, seenFor: 3, nearly: .28, palm: .45, head: 8, rest: [41, 57], restFor: .5, body: 12.5, far: .45, big: .6, foot: .03 }; // metres and degrees a picture (at 24 a second), seconds. seenFor is 3 because 2 pictures (1/12 second, an arm on its way) are too short to notice, and only a wrist bent too far would repair them; --all still lists them
const REPAIR = {
  "hand jumps": "two poses follow each other without a way between them. Give the act more time (`for`), let the next one begin .5 s after it, or put a key between them (Keys.over).",
  stub: "turn the body 15 to 30 degrees, or use the other arm (`arm`, `mirror: true`). Your own pose: elbow 8 cm further out, or the hand higher or lower than the elbow. An act of the kit: run tools/make-elbows.js for it.",
  "palm flips": "let the hand turn over 6 pictures or more, on its way and not at the end. Own keys: the same `d` (back of the hand) in both keys, or a key between them. Or do it while the forearm is seen from the side.",
  "head too fast": "the body and the look turn the same way at the same moment, and that adds up: let the look start .3 s earlier or later. Own keys: at least .7 s for 90 degrees.",
  "head rests": "let the look end at 35 degrees or less, or at 75 or more: `look: [[t, 35]]` or `[[t, 75]]`. The head goes 9 parts of 10 of the way, and a resting body stands a few degrees turned.",
  "body too fast": "a half turn takes at least .6 s, with small steps. Give the turn a later end.",
  "gesture too fast": "a big gesture takes .6 to 1 s.", "foot slides": "plan the steps with `walk`, or keep x and z still while a foot stands." };
const len = v => Math.hypot(...v), WHO = { L: "left", R: "right" };

// ---- reading, in some processes at once
async function part(o) { const film = await load(o.file, { fps: o.fps }), out = []; for (let i = o.from; i < o.to; i++) out.push(await film.rows(i)); return out; }
if (process.env.CHECK_FILM_PART) process.once("message", async o => { try { process.send({ rows: await part(o) }, () => process.exit(0)); } catch (e) { process.send({ error: String(e.stack || e).slice(0, 900) }, () => process.exit(1)); } });
async function read(file, { from = 0, to, fps = 24, parts = 4 }) {
  const n = to - from, many = Math.max(1, Math.min(parts, Math.ceil(n / 60))); if (many === 1) return part({ file, from, to, fps });
  return (await Promise.all(Array.from({ length: many }, (_, k) => new Promise((ok, no) => { const c = fork(__filename, [], { env: { ...process.env, CHECK_FILM_PART: "1" }, serialization: "advanced" }); c.once("message", m => m.error ? no(Error(m.error)) : ok(m.rows)); c.once("error", no); c.once("exit", x => x && no(Error("a part stopped: " + x))); c.send({ file, fps, from: from + Math.floor(n * k / many), to: from + Math.floor(n * (k + 1) / many) }); })))).flat();
}

// ---- the same person from picture to picture. A cut (another camera, another scene) begins a new track
function tracks(rows, from = 0) {
  const done = []; let live = [];
  rows.forEach((list, j) => { const now = [], free = new Set(live);
    for (const r of list) { if (r.error) continue; let best = null, cost = 1;
      for (const t of free) { const p = t.rows.at(-1); if (p.id !== r.id || p.who !== r.who) continue; const c = Math.abs(Math.log(r.k / p.k)) * 12 + Math.hypot(r.x - p.x, r.y - p.y) / r.k * 3; if (c < cost) { cost = c; best = t; } }
      if (best) { free.delete(best); best.rows.push(r); now.push(best); } else { const t = { id: r.id, from: from + j, rows: [r] }; done.push(t); now.push(t); } }
    live = now; });
  return done;
}

// what is wrong in one track: [{ id, kind, from, to (pictures), part, words, look }]
function judge(track, fps = 24) {
  const T = track.rows, n = T.length, out = [], pic = 24 / fps, say = (kind, a, b, part, words, size, look = false) => { const q = out.findLast(o => o.kind === kind && o.part === part && o.look === look); if (q && track.from + a <= q.to + 2) { q.to = Math.max(q.to, track.from + b); if (size > q.size) Object.assign(q, { words, size }); } else out.push({ id: track.id, kind, from: track.from + a, to: track.from + b, part, words, size, look }); };
  const runs = (ok, f) => { for (let i = 0; i < n;) { if (!ok(i)) { i++; continue; } let b = i; while (b + 1 < n && ok(b + 1)) b++; f(i, b); i = b + 1; } };
  for (const s of ["L", "R"]) {
    const arm = `${WHO[s]} forearm`, hand = `${WHO[s]} hand`, P = T.map(r => r[s].h.map((v, k) => v - (r.L.s[k] + r.R.s[k]) / 2)), v = P.map((p, i) => i ? len(p.map((q, k) => q - P[i - 1][k])) : 0); // from the middle between the shoulders, so somebody who walks does not count
    for (let i = 1; i < n; i++) { const by = Math.max(v[i - 1] || 0, v[i + 1] || 0), cm = Math.round(100 * v[i]);
      if (v[i] > LIMIT.jump * pic) say("hand jumps", i, i, hand, `jumps ${cm} cm in one picture`, cm); else if (v[i] > LIMIT.hop * pic && by < v[i] / 3) say("hand jumps", i, i, hand, `stands nearly still and jumps ${cm} cm in one picture`, cm);
      for (const d of [1, 2]) { const o = T[i - d]?.[s], q = T[i][s]; if (o && o.d[2] * q.d[2] < 0 && Math.min(Math.abs(o.d[2]), Math.abs(q.d[2])) > LIMIT.palm) { say("palm flips", i - d, i, hand, `shows its ${o.d[2] > 0 ? "back" : "palm"} and ${d === 1 ? "one picture" : "two pictures"} later its ${o.d[2] > 0 ? "palm" : "back"}`, 3 - d); break; } } }
    runs(i => T[i][s].seen < LIMIT.seen, (a, b) => { const least = Math.min(...T.slice(a, b + 1).map(r => r[s].seen)), long = b - a + 1; say("stub", a, b, arm, `points at us: only ${Math.round(100 * least)} of 100 parts of it are to be seen, for ${long} picture${long > 1 ? "s" : ""}`, 1 - least, long < LIMIT.seenFor / pic || least >= LIMIT.nearly); });
    runs(i => v[i] > .008 * pic, (a, b) => { const all = v.slice(a, b + 1).reduce((t, q) => t + q, 0), far = len(P[b].map((q, k) => q - P[a - 1 >= 0 ? a - 1 : 0][k])), sec = (b - a + 1) / fps; if (far > LIMIT.far && all < far * 1.4 && sec < LIMIT.big) say("gesture too fast", a, b, hand, `goes ${Math.round(far * 100)} cm in ${sec.toFixed(2)} s`, far, true); });
    runs(i => T[i].feet[s].planned && T[i].feet[s].z < .036, (a, b) => { let way = 0; for (let j = a + 3; j <= b - 2; j++) way += len(T[j].feet[s].at.map((q, k) => q - T[j - 1].feet[s].at[k])); if (way > LIMIT.foot) say("foot slides", a, b, `${WHO[s]} foot`, `stands and slides ${Math.round(way * 100)} cm`, way, true); });
  }
  const turned = key => T.map((r, i) => i ? near(r[key] - T[i - 1][key]) : 0), head = turned("head"), body = turned("turn");
  head.forEach((d, i) => { if (Math.abs(d) > LIMIT.head * pic) say("head too fast", i - 1, i, "head", `turns ${Math.abs(d).toFixed(1)} degrees in one picture (8 at most)`, Math.abs(d)); });
  body.forEach((d, i) => { if (Math.abs(d) > LIMIT.body * pic) say("body too fast", i - 1, i, "body", `turns ${Math.abs(d).toFixed(0)} degrees in one picture: a half turn in ${(180 / Math.abs(d) / fps).toFixed(2)} s`, Math.abs(d), true); });
  runs(i => Math.abs(T[i].head) > LIMIT.rest[0] && Math.abs(T[i].head) < LIMIT.rest[1] && Math.abs(head[i]) < .5 * pic, (a, b) => { if (b - a + 1 >= LIMIT.restFor * fps) say("head rests", a, b, "head", `stays at ${Math.round(Math.abs(T[a + b >> 1].head))} degrees for ${((b - a + 1) / fps).toFixed(1)} s`, b - a); });
  return out;
}
const check = (rows, { from = 0, fps = 24 } = {}) => tracks(rows, from).flatMap(t => judge(t, fps)).sort((a, b) => a.from - b.from || (a.id < b.id ? -1 : 1));

// ---- the report
async function main() {
  const args = process.argv.slice(2), opt = {}; let file; for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[i + 1] !== undefined && !args[i + 1].startsWith("--") && args[i] !== "--all" ? args[++i] : true; else file = args[i];
  if (!file) { const text = fs.readFileSync(__filename, "utf8").split("\n").slice(1); console.log(text.slice(0, text.findIndex(l => !l.startsWith("//"))).map(l => l.replace(/^\/\/ ?/, "")).join("\n")); process.exitCode = 2; return; }
  const fps = +opt.fps || 24, t0 = Date.now(), from = +opt.from || 0, to = +opt.to || +opt.frames || (await load(file, { fps })).frames; if (!to) throw Error("How long is the film? Say it with --frames 720");
  const rows = await read(file, { from, to, fps, parts: +opt.parts || 4 }), all = rows.flat(), broken = all.filter(r => r.error), only = opt.only && String(opt.only).split(","), found = check(rows, { from, fps }).filter(f => !only || only.includes(f.id)), bad = found.filter(f => !f.look), show = opt.all ? found : bad;
  const sec = i => (i / fps).toFixed(2), kinds = [...new Set(show.map(f => f.kind))], w = Math.max(0, ...show.map(f => f.id.length));
  console.log(`${path.basename(file)}: ${rows.length} pictures, ${(rows.length / fps).toFixed(1)} s, ${new Set(all.map(r => r.id)).size} people. Nothing was drawn (${((Date.now() - t0) / 1000).toFixed(0)} s).\n`);
  for (const k of kinds) { console.log(k.toUpperCase()); for (const f of show.filter(f => f.kind === k)) console.log(`  ${f.look ? "look   " : "MISTAKE"}  ${sec(f.from).padStart(6)} to ${sec(f.to).padStart(6)} s  ${f.id.padEnd(w)}  ${f.part} ${f.words}`); console.log(`  Repair: ${REPAIR[k]}\n`); }
  if (broken.length) console.log(`NOT CHECKED: ${broken.length} of ${all.length} could not be read (${broken[0].error}).`); if (!all.length) console.log("NOT CHECKED: nobody of the kit is in these pictures.");
  console.log(`${bad.length ? bad.length + " to repair" : "Nothing to repair"}${found.length > bad.length && !opt.all ? `, ${found.length - bad.length} small things to look at (--all)` : ""}. Look at a place yourself: node tools/render.js page.html --stills ${bad[0] ? `${bad[0].from},${bad[0].to}` : "10,40"} --out look.jpg`);
  if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(found, null, 1)); process.exitCode = broken.length || !all.length ? 2 : bad.length ? 1 : 0;
}
if (require.main === module && !process.env.CHECK_FILM_PART) main().catch(e => { console.error(String(e.message || e)); process.exitCode = 2; });
module.exports = { judge, tracks, read, check, LIMIT };
