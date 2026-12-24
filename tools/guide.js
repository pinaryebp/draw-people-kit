#!/usr/bin/env node
// Makes the field guide, the tables and the loose body parts from the code itself, so they always say what the code does.
//
//   node tools/guide.js                  everything below, one after the other (about 15 minutes, a big drawing job)
//   node tools/guide.js data             data/       the tables (CSV) and their README. No browser, 5 seconds
//   node tools/guide.js parts [name]     parts/      every body part of a person as its own SVG, with an order file (usual: bun)
//   node tools/guide.js pictures [parts] guide/made/pictures/   the pictures of the guide, all or some parts (hands, moves, ink ...)
//   node tools/guide.js page             guide/made/field-guide.html   one page that works without internet
//   node tools/guide.js pdf              guide/made/field-guide.pdf    the same pages on paper (A4, lying down)
//   node tools/guide.js check            is data/ still what the code says, does every link and every small example work, is no page too full
//
// The words of the pages are in guide/pages.js, the meaning of every name in guide/tables.js, the look in guide/look.css.
// Changed something in src/? Run data and check. A new name in the code without a meaning stops the tool and says which one.
// Needs what tools/render.js needs: Node 22 or newer and Chrome (or set CHROME=/path/to/it).
const fs = require("fs"), path = require("path");
const { tables, ROOT } = require("../guide/tables.js"), here = (...p) => path.join(ROOT, ...p);
const say = (text) => console.log(text), stop = (why) => { console.error("guide: " + why); process.exit(1); };
const save = (file, text) => { fs.mkdirSync(path.dirname(here(file)), { recursive: true }); fs.writeFileSync(here(file), text); };

// ---- data/
const cell = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (t) => [t.columns.map((c) => c[0]), ...t.rows].map((row) => row.map(cell).join(",")).join("\n") + "\n";
const safe = (s) => String(s).replace(/\|/g, "\\|");
function dataFiles({ list, people }) {
  const files = Object.fromEntries(list.map((t) => ["data/" + t.file, csv(t)]));
  files["data/people.json"] = JSON.stringify(Object.fromEntries(Object.entries(people).map(([n, p]) => [n, p])), null, 1) + "\n";
  files["data/README.md"] = `# The numbers

Made by \`node tools/guide.js data\` from the code in src/. Do not change a file here by hand: change the code, then run it again.

- CSV, comma between the cells, a point in 1.5. The first row has the names of the columns. It opens in any sheet program.
- A person of size 1. Lengths are in centimetres, unless a column says palms or units.
- Left and right are the person's own.

| File | What is in it | Rows |
|---|---|---|
${list.map((t) => `| [${t.file}](${t.file}) | ${safe(t.title)} | ${t.rows.length} |`).join("\n")}
| [people.json](people.json) | The ready people with all their settings: People.cast | ${Object.keys(people).length} |

# What every column means
${list.map((t) => `
## ${t.file}

${safe(t.about)}

| Column | Unit | What it is |
|---|---|---|
${groups(t.columns).map(([n, u, w]) => `| ${n} | ${u} | ${safe(w)} |`).join("\n")}
`).join("")}`;
  return files;
}
// columns without words of their own belong to the column before them
function groups(columns) {
  const out = []; for (const [n, u, w] of columns) { const last = out[out.length - 1]; if (!w && last && last[1] === u && last[2]) last[0].push(n); else out.push([[n], u, w]); }
  return out.map(([n, u, w]) => [n.length > 4 ? `${n[0]}, ${n[1]} ... ${n[n.length - 1]}` : n.join(", "), u, w || n[0].replace(/_/g, " ")]);
}
async function data() {
  const files = dataFiles(await tables()); for (const old of fs.existsSync(here("data")) ? fs.readdirSync(here("data")) : []) if (!("data/" + old in files)) fs.rmSync(here("data", old));
  for (const [f, text] of Object.entries(files)) save(f, text); say(`data/: ${Object.keys(files).length} files`);
}

// ---- pictures, through tools/render.js (it opens a browser, asks for one thing and closes it again)
const { spawnSync } = require("child_process"), os = require("os");
// a folder of our own for one file, gone afterwards, also when it fails
const inOwnFolder = (job) => { const own = fs.mkdtempSync(path.join(os.tmpdir(), "guide-")); try { return job(own); } finally { fs.rmSync(own, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } };
function ask(expression) {
  return inOwnFolder((own) => { const file = path.join(own, "got.json"), r = spawnSync(process.execPath, [here("tools/render.js"), here("guide/pictures.html"), "--eval", expression, "--out", file], { encoding: "utf8" });
    if (r.status !== 0) throw Error("the pictures failed: " + (r.stderr || "no words")); return JSON.parse(fs.readFileSync(file, "utf8")); });
}
const MADE = "guide/made", kinds = () => ["small", ...fs.readFileSync(here("guide/pictures.js"), "utf8").split("const PARTS = {")[1].split("\n};")[0].matchAll(/^  async (\w+)\(/gm).map((m) => m[1])];
// what the small examples draw
function small() {
  const out = {}, dir = "examples/small"; for (const f of fs.readdirSync(here(dir)).filter((n) => n.endsWith(".html"))) {
    inOwnFolder((own) => { const jpg = path.join(own, "one.jpg"), r = spawnSync(process.execPath, [here("tools/render.js"), here(dir, f), "--eval", "frame()", "--out", jpg], { encoding: "utf8" }); if (r.status !== 0) throw Error(`${dir}/${f} does not run: ${r.stderr}`);
    const [, w, h] = /width=(\d+) height=(\d+)/.exec(fs.readFileSync(here(dir, f), "utf8")); out["small/" + f.replace(".html", "")] = { w: +w, h: +h, jpg: fs.readFileSync(jpg, "base64") }; });
  }
  save(`${MADE}/pictures/small.json`, JSON.stringify(out)); say(`small: ${Object.keys(out).length} examples run`);
}
async function pictures(...some) {
  const all = kinds(); const no = some.find((p) => !all.includes(p)); if (no) stop(`there is no part "${no}". There is: ${all.join(", ")}`);
  const { list } = await tables(), rows = (f) => list.find((t) => t.file === f).rows, STORY = new Function(fs.readFileSync(here("examples/story-flat.js"), "utf8") + ";return STORY")();
  const CONTROLS = Object.fromEntries(rows("face-controls.csv").map(([n, a, b]) => [n, n in ENDS ? ENDS[n] : [a === "" ? -1 : a, b === "" ? 1 : b]])), SECONDS = Object.fromEntries(rows("movements.csv").filter((q) => q[2] === "gesture").map((q) => [q[0], q[3]])), REACH = Object.fromEntries(rows("reach.csv").map((q) => [q[0], q[3]]));
  for (const p of some.length ? some : all) { if (p === "small") { small(); continue; } const from = Date.now(), got = ask(`pictures(${JSON.stringify(p)}, ${JSON.stringify({ CONTROLS, SECONDS, REACH, STORY })})`); save(`${MADE}/pictures/${p}.json`, JSON.stringify(got)); say(`${p}: ${Object.keys(got).length} pictures, ${Math.round((Date.now() - from) / 1000)} s`); }
}
// what a control shows on its two pictures, where the code names no end or where the ends are too wild to read
const ENDS = { turn: [-60, 60], nod: [-24, 24], tilt: [-14, 14], gaze: [[-16, 0], [16, 0]], eyes: [0, 1.4] };

// ---- parts/: every loose part of one person
async function parts(name = "bun") {
  const { people } = await tables(); if (!people[name]) stop(`there is no "${name}". There is: ${Object.keys(people).join(", ")}`);
  const got = ask(`loose(${JSON.stringify(name)})`), dir = `parts/${name}`; fs.rmSync(here(dir), { recursive: true, force: true });
  for (const [f, svg] of Object.entries(got.files)) save(`${dir}/${f}`, svg);
  const { files, ...order } = got; save(`${dir}/order.json`, JSON.stringify({ person: name, ...order }).replace(/(\{"name"|"joints"|"width":\d+,"height":\d+,"floor")/g, "\n$1") + "\n");
  save(`${dir}/together.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${got.width / 2}" height="${got.height / 2}" viewBox="0 0 ${got.width} ${got.height}">\n${got.order.map((o) => `<image href="${o.file}" x="${o.x}" y="${o.y}" width="${o.width}" height="${o.height}"/>`).join("\n")}\n</svg>\n`);
  say(`${dir}/: ${got.order.length} parts`);
}

// ---- the page and the PDF
const exists = (f) => fs.existsSync(here(f)), file = (f, how = "utf8") => fs.readFileSync(here(f), how), read = (f) => (exists(f) ? JSON.parse(file(f)) : null);
async function build() {
  const { list, it } = await tables(), pics = {}, dir = `${MADE}/pictures`; if (!exists(dir)) stop("draw the pictures first: node tools/guide.js pictures");
  for (const f of fs.readdirSync(here(dir))) Object.assign(pics, read(`${dir}/${f}`));
  return { it, ...require("../guide/pages.js").make({ list, it, pics, order: read("parts/bun/order.json"), exists, file }) };
}
const PAGE = `${MADE}/field-guide.html`, PDF = `${MADE}/field-guide.pdf`, mb = (f) => (fs.statSync(here(f)).size / 1e6).toFixed(1) + " MB";
async function page() { const b = await build(); save(PAGE, b.html); for (const w of b.warnings) console.error("look: " + w); say(`${PAGE}: ${b.pages.length} pages, ${mb(PAGE)}`); return b; }
function chrome(args) {
  // look for it in the folders of PATH, start nothing to find out
  const places = (process.env.PATH || "").split(path.delimiter), names = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"];
  const which = process.env.CHROME || names.flatMap((n) => places.map((p) => path.join(p, n))).concat("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome").find((f) => fs.existsSync(f)); if (!which) stop("no Chrome found. Set CHROME=/path/to/it");
  return inOwnFolder((own) => { const r = spawnSync(which, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${own}`, "--virtual-time-budget=20000", ...args], { encoding: "utf8", timeout: 170000 }); if (r.status !== 0) throw Error("Chrome stopped: " + (r.stderr || r.error?.message || r.signal)); return r.stdout; });
}
async function pdf() { if (!exists(PAGE)) await page(); chrome(["--no-pdf-header-footer", `--print-to-pdf=${here(PDF)}`, "file://" + here(PAGE)]); const n = (fs.readFileSync(here(PDF), "latin1").match(/\/Type\s*\/Page\b/g) || []).length; say(`${PDF}: ${n} pages, ${mb(PDF)}`); }

// ---- is everything still true?
async function check() {
  const wrong = [], bad = (t) => wrong.push(t), files = dataFiles(await tables());
  for (const [f, text] of Object.entries(files)) if (!exists(f) || file(f) !== text) bad(`${f} is not what the code says. Run: node tools/guide.js data`);
  // links: every file and every heading that a page of the kit points to
  const pages = ["README.md", "AGENTS.md", "SKILL.md", "THIRD-PARTY.md", "data/README.md", "parts/README.md", "src/README.md", "app/README.md", ...fs.readdirSync(here("docs")).filter((f) => f.endsWith(".md")).map((f) => "docs/" + f)].filter(exists); let links = 0;
  const heads = (f) => new Set([...file(f).matchAll(/^#+ (.+)$/gm)].map((m) => m[1].toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, "").replace(/ /g, "-")));
  for (const p of pages) for (const m of file(p).replace(/```[\s\S]*?```/g, "").matchAll(/\]\(([^)\s]+)\)/g)) { if (/^[a-z]+:/i.test(m[1])) continue; links++; const [f, head] = m[1].split("#"), to = f ? path.join(path.dirname(p), f) : p; if (!exists(to)) bad(`${p}: the link ${m[1]} goes nowhere`); else if (head && to.endsWith(".md") && !heads(to).has(head)) bad(`${p}: there is no heading #${head} in ${to}`); }
  // the commands of the README: is every file in them there?
  for (const m of file("README.md").matchAll(/^node (tools\/\S+)(?: ((?:examples|sheets|app)\/\S+))?/gm)) for (const f of m.slice(1)) if (f && !exists(f)) bad(`README.md: there is no ${f}`);
  // the page: do its small lines of code run, is there a picture for everything, is a page too full
  let lines = 0, full = 0;
  if (exists(`${MADE}/pictures`)) {
    const b = await build(); b.warnings.forEach(bad); const vm = require("vm"), box = vm.createContext({ ...b.it }); b.it.People.CHOICES;
    for (const t of b.tries) { lines++; try { if (vm.runInContext(t, box) === undefined) throw Error("it gives nothing"); } catch (e) { bad(`the page says "${t}": ${e.message}`); } }
    if (/[\u2013\u2014]/.test(b.html.replace(/base64,[^)"]*/g, ""))) bad("a long dash in the guide");
    save(`${MADE}/look.html`, b.html.replace("</body>", `<script>document.fonts.ready.then(()=>{const out=[];for(const p of document.querySelectorAll(".page")){const R=p.getBoundingClientRect(),low=R.bottom-14,far=R.right-20,b=p.querySelector(".body"),t=p.querySelector(".tip")?.getBoundingClientRect().top??low;let worst=0,side=0;for(const e of p.querySelectorAll(".body *")){const q=e.getBoundingClientRect();if(!q.width)continue;worst=Math.max(worst,q.bottom-t);side=Math.max(side,q.right-far)}for(const e of p.querySelectorAll(".two>.side")){const next=e.parentNode.nextElementSibling;if(next&&e.getBoundingClientRect().width)worst=Math.max(worst,e.getBoundingClientRect().bottom-next.getBoundingClientRect().top)}if(worst>1||side>1||p.scrollHeight>p.clientHeight+1)out.push(p.id+": "+Math.round(worst)+" px too low, "+Math.round(side)+" px too wide");}document.body.innerHTML="<pre id=got>"+JSON.stringify(out)+"</pre>"})</script></body>`));
    const got = /<pre id="got">(.*?)<\/pre>/.exec(chrome(["--window-size=1300,900", "--dump-dom", "file://" + here(`${MADE}/look.html`)])); fs.rmSync(here(`${MADE}/look.html`)); if (!got) bad("could not measure the pages"); else for (const q of JSON.parse(got[1])) { full++; bad("page " + q); }
  }
  const some = exists(`${MADE}/pictures`); wrong.forEach((w) => console.error("  " + w)); say(`${Object.keys(files).length} tables, ${links} links, ${some ? lines + " lines of code" : "pages NOT checked (no pictures yet: node tools/guide.js)"}: ${wrong.length ? wrong.length + " mistakes" : some ? "all good" : "the rest is good"}`);
  say("Not compared: parts/ and the pictures. Changed how a person looks? Run node tools/guide.js parts, and pictures."); if (wrong.length) process.exitCode = 1;
}

const JOBS = { data, parts, pictures, page, pdf, check };
module.exports = { dataFiles, here };
if (require.main === module) (async () => {
  const [what, ...rest] = process.argv.slice(2); if (what && !JOBS[what]) stop(`there is no "${what}". There is: ${Object.keys(JOBS).join(", ")}`);
  if (what) await JOBS[what](...rest); else for (const job of Object.values(JOBS)) await job();
})().catch((e) => stop(e.message));
