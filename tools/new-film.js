#!/usr/bin/env node
// A film with the people of the new look (quiff, bun, long, broad, headscarf; the children six, ten, toddler, baby): one plan in, one film out. Examples to start from: examples/new-people/
//
//   node tools/new-film.js plan.js --out film.mp4                       the film
//   node tools/new-film.js plan.js --strip look.jpg                     the whole film as rows of small pictures: use this to CHECK
//   node tools/new-film.js plan.js --stills 0,1.5,4 --out look.jpg      the pictures at these seconds, large, side by side
//   node tools/new-film.js plan.js --out film.mp4 --audio voice.wav     with sound. More: --audio ding.wav@0.9 --audio pop.wav@1.3
//   node tools/new-film.js plan.js --alpha --out people.webm            see-through, without the background, to lay over another film
//   (--out film.mp4 --strip look.jpg together: both)     --parts 2 = how many browsers draw at once     --move film.json = keep the movement too
//
// The plan is a file: module.exports = { seconds: 6, size: "16:9", background: "#e9efe9", people: [{ who: "bun", plan: { act: [[1, "wave"]] } }] }
//   seconds, fps    how long, and how many pictures a second (24)
//   size            "16:9", "9:16", "1:1", "4:5" or [wide, high]
//   background      a colour, an SVG as text, or a file (svg, png, jpg, webp; its place counts from the plan). It fills the picture and stands still
//   camera          { turn, above, size, at } or keys, see friends-3d/MOVEMENT-FILE.md. Left out: from the front, everybody whole in the picture where they stand at the end
//   people          [{ who, plan, arms, sits, person, funnyArms, x, z, face, id }]
//     who           quiff, bun, long, broad, headscarf, six, ten, toddler, baby
//     plan          what he does: walk, act, look, mood, style ..., the words of src/skeleton/acting.js (docs/make-a-film.md)
//     x, z, face    where he stands (metres, x to the right, z to us) and where he looks (degrees, 90 = to the right), when he does not walk
//     arms          [[0, "book"], [4, "cup"], [7, "hang"]]: what the arms do from this second on, with the thing in the hand: friends-3d/everyday.js says all of it
//     person        his own colours and face: { top: "#7a5c8e", skin, colours: { trousers: "#374355" }, features: { nose: "wide", lips: "full" } }
// An arm that no person can make stops the film and says which, when and why. funnyArms: true beside a person lets all his arms through, for funny characters.
// Faces do not move yet: no blinking, and the lips do not follow `talk`.
"use strict";
const { spawnSync } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path"), HERE = path.resolve(__dirname, ".."), SRC = path.join(HERE, "src");
const [file, ...rest] = process.argv.slice(2), opt = {}, sounds = [], stop = (text) => { console.error(text); process.exit(1); }, KNOWN = ["out", "strip", "stills", "audio", "audio-at", "alpha", "parts", "move", "columns", "width"];
for (let i = 0; i < rest.length; i++) { const n = rest[i].replace(/^--/, ""); if (!rest[i].startsWith("--") || !KNOWN.includes(n)) stop(`new-film.js does not know "${rest[i]}". It knows ${KNOWN.map((k) => "--" + k).join(", ")}`); if (n === "alpha") { opt.alpha = true; continue; } if (rest[i + 1] === undefined || rest[i + 1].startsWith("--")) stop(`--${n} needs something behind it`); opt[n] = rest[++i]; if (n === "audio") sounds.push(opt.audio); }
if (!file || !opt.out && !opt.strip) { const text = fs.readFileSync(__filename, "utf8").split("\n").slice(1); console.log(text.slice(0, text.findIndex((l) => !l.startsWith("//"))).join("\n")); process.exit(1); }
if (opt.stills && !opt.out) stop("--stills needs --out look.jpg"); if (opt.alpha && (opt.stills || !/\.webm$/i.test(opt.out || ""))) stop("--alpha is for a film that ends in .webm: --alpha --out people.webm");

const P = require("../friends-3d/person.js"), Move = require("../friends-3d/move.js"), K = P.load(), { People } = K.box, CAST = { quiff: "quiff", bun: "bun", long: "long", broad: "broad", headscarf: "scarf", six: "six", ten: "ten", toddler: "toddler", baby: "baby" };
let plan, film, cast; try { plan = require(path.resolve(file)); if (typeof plan === "function") plan = plan({ ...K, Talk: K.Talk }); cast = check(plan); film = Move.film(K, plan, { look: "new" }); colours(film); } catch (e) { stop(e.message || String(e)); }

// the people of the plan with their own colours and faces. Wrong words stop the film: a colour that is quietly left out costs an hour
function check(plan) {
  if (!plan || !(plan.seconds > 0) || !Array.isArray(plan.people) || !plan.people.length) throw Error(`A plan needs seconds and people: { seconds: 6, people: [{ who: "bun", plan: { act: [[1, "wave"]] } }] }`);
  const strange = (o, known, no) => { const k = Object.keys(o).find((k) => !known.includes(k)); if (k) no(`it does not know "${k}". It knows ${known.join(", ")}.`); };
  strange(plan, ["seconds", "fps", "size", "background", "camera", "people", "look"], (text) => { throw Error("The plan: " + text); }); if (plan.fps !== undefined && !(Number.isInteger(plan.fps) && plan.fps > 0 && plan.fps <= 60)) throw Error(`fps is ${JSON.stringify(plan.fps)}. It is a whole number up to 60; left out it is 24.`); if (Math.round(plan.seconds * (plan.fps || 24)) < 1) throw Error(`seconds: ${plan.seconds} is shorter than one picture.`);
  return plan.people.map((p, i) => {
    if (!p || typeof p !== "object") throw Error(`Person ${i + 1} is ${JSON.stringify(p)}. A person is { who: "bun", plan: { act: [[1, "wave"]] } }.`); const name = p.id || p.who, no = (text) => { throw Error(`Person ${i + 1} (${name}): ${text}`); }; if (!Object.hasOwn(CAST, p.who)) no(`who is ${JSON.stringify(p.who)}. In the new look there are: ${Object.keys(CAST).join(", ")}.`);
    strange(p, ["who", "id", "person", "plan", "arms", "sits", "funnyArms", "x", "z", "face", "keys", "move", "moves", "meet", "play", "at", "anchor"], no);
    if (p.plan?.hold || p.plan?.Hold) no(`"hold" is not drawn with the new people. Say it with arms: arms: [[0, "book"]] (book, phone, write, cup, give, carry ...).`);
    const own = p.person || {}, wrong = People.wrong(own); if (wrong.length) no("person: " + wrong.join("\n")); const base = People.young[p.who] || People.cast[CAST[p.who]]; return { ...base, ...own, portrait: { ...base.portrait, ...own.portrait, colours: { ...base.portrait.colours, ...own.portrait?.colours } } };
  });
}
// the colours of what they hold. The page looks at the names ("tomato"); the baby mixes its colours itself and needs the numbers
function colours(film) { for (const p of film.people) for (const t of p.things || []) if (t.form === "baby") for (const [k, v] of [...Object.entries(t.who), ["cap colour", t.who.cap?.colour]]) if (["skin", "hair", "iris", "top", "trousers", "cap colour"].includes(k) && v !== undefined && !/^#[0-9a-f]{6}$/i.test(v)) throw Error(`${p.name}, the baby: ${k} is ${JSON.stringify(v)}. A colour is written like "#8dbccb".`); }
// the background as something the page can use
function ground(b) {
  if (b === undefined || opt.alpha) return opt.alpha ? {} : { colour: "#e9efe9" }; if (typeof b !== "string") stop("background: a colour like \"#e9efe9\", an SVG as text, or the name of a file");
  if (/^#[0-9a-f]{3,8}$/i.test(b) || /^[a-z]+$/i.test(b)) return { colour: b }; if (/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(b)) return { url: "data:image/svg+xml;base64," + Buffer.from(b).toString("base64") };
  const at = path.resolve(path.dirname(path.resolve(file)), b), type = { ".svg": "svg+xml", ".png": "png", ".jpg": "jpeg", ".jpeg": "jpeg", ".webp": "webp" }[path.extname(b).toLowerCase()]; if (!type || !fs.existsSync(at)) stop(`background: there is no picture ${at} (svg, png, jpg or webp)`); return { url: `data:image/${type};base64,` + fs.readFileSync(at).toString("base64") };
}
// ---- this part runs in the page
function inPage(film, cast, ground) {
  const ready = (async () => { for (const [what, v] of [["background", ground.colour], ...film.people.flatMap((p) => (p.things || []).filter((t) => t.colour).map((t) => [p.name + ", what the hands hold", t.colour]))]) if (v !== undefined && !CSS.supports("color", v)) throw Error(`${what}: "${v}" is not a colour. A colour is written like "#e9efe9".`);
    const back = ground.colour ? { colour: ground.colour } : {}; if (ground.url) { const im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(Error("the background did not load: is the SVG whole, and has it a width and a height or a viewBox?")); im.src = ground.url; }); back.picture = im; } return SkinFilm.open(film, { cast, back }); })();
  window.frame = async (i) => { const c = await (await ready).frame(i); return window.FILM?.alpha ? c.toDataURL("image/png").split(",")[1] : c.toDataURL("image/jpeg", .95).split(",")[1]; };
}

const whom = [...new Set(film.people.map((p) => p.who))], LIST = ["skeleton/rig-data.js", "skeleton/rig.js", "drawing/face.js", "drawing/people.js", "drawing/baby.js", "skin/skin.js", "skin/body.js", "skin/live.js", "skin/things.js", "skin/film.js", ...whom.flatMap((w) => [`skin/heads/${w}.js`, `skin/bodies/${w}.js`])];
const behind = ground(plan.background), times = opt.stills && opt.stills.split(",").map(Number); if (times && times.some((n) => !isFinite(n))) stop("--stills: seconds with a comma between them, like 0,1.5,4"); // everything that can be wrong is asked before the folder is made
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "new-film-")), html = path.join(tmp, "page.html"), text = (v) => JSON.stringify(v).replace(/</g, "\\u003c"); let bad = 0;
if (opt.move) fs.writeFileSync(opt.move, JSON.stringify(film));
const render = (...how) => { if (!bad) bad = spawnSync(process.execPath, [path.join(__dirname, "render.js"), html, ...how.map(String), "--fps", String(film.fps), "--software"], { stdio: "inherit" }).status ?? 1; }; // --software: a graphics card leaves thin lines at the edge of a picture
try {
  fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><body>${LIST.map((f) => `<script src="${require("url").pathToFileURL(path.join(SRC, f))}"></script>`).join("")}<script>(${inPage})(${text(film)}, ${text(cast)}, ${text(behind)});</script>`);
  const [w, h] = film.camera.picture, at = (s) => Math.max(0, Math.min(film.frames - 1, Math.round(s * film.fps)));
  if (opt.stills) { const list = times; render("--stills", list.map(at).join(","), "--columns", opt.columns || Math.min(list.length, w > h ? 2 : 4), "--width", opt.width || Math.min(w, 960), "--out", opt.out); }
  else if (opt.out) render("--frames", film.frames, "--parts", opt.parts || 2, ...sounds.flatMap((s) => ["--audio", s]), ...(opt["audio-at"] ? ["--audio-at", opt["audio-at"]] : []), ...(opt.alpha ? ["--alpha"] : []), "--out", opt.out);
  if (opt.strip) { const row = +opt.columns || (w > h ? 6 : 8), many = row * Math.min(8, Math.max(2, Math.ceil(film.frames / film.fps * 4 / row))); render("--stills", Array.from({ length: many }, (_, i) => Math.round(i * (film.frames - 1) / (many - 1))).join(","), "--columns", row, "--width", opt.width || (w > h ? 400 : 270), "--out", opt.strip); }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
process.exit(bad);
