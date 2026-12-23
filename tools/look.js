#!/usr/bin/env node
// A quick look at the ink people WITHOUT a browser (Node 22+ and ffmpeg). One picture takes about a second.
//   node tools/look.js dona --out dona.jpg                                  every pose of one person
//   node tools/look.js dona kid cayci --pose "wave R" --out row.jpg         people next to each other in one pose ("everybody" = all of them)
//   node tools/look.js dona --big --pose bag --out big.jpg                  the whole person large: for hands and faces
//   node tools/look.js dona --film --from 1 --every .125 --out film.jpg     moments of the own film, one every so many seconds (--life 0: only the poses)
//   node tools/look.js sheets/ink-people.html --eval "frame(0)" --out a.jpg any page with only ink people in it
// Options: --width 2000 (of the picture)   --columns 6   --tall 420 (one person)
//
// What is NOT the same as in Chrome: the length of a line is measured in 24 straight steps a curve, so the wobble of the ink can differ by a hair, and the
// colours are mixed by another program (librsvg), so soft edges and round blushes differ a little. Letters come out in another font. It is for looking while you
// draw. The alarm (tools/check.js) and every picture you show to somebody are made with Chrome: tools/render.js. A page with flat people does not work here.
const fs = require("fs"), vm = require("vm"), path = require("path"), os = require("os"), { spawnSync } = require("child_process");
const INK = path.join(__dirname, "../src/ink");

// ---------- just enough of a page: elements, attributes, the length of a path
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
class El {
  constructor(name) { this.name = name; this.a = {}; this.children = []; this.style = {}; this.dataset = {}; this.parentNode = null; this.textContent = ""; }
  get id() { return this.a.id || ""; }
  set id(v) { this.a.id = v; }
  get firstChild() { return this.children[0] ?? null; }
  get lastChild() { return this.children.at(-1) ?? null; }
  get childNodes() { return this.children; }
  get viewBox() { const [x, y, width, height] = this.a.viewBox.split(/[ ,]+/).map(Number); return { baseVal: { x, y, width, height } }; }
  setAttribute(k, v) {
    v = this.a[k] = String(v); if (k === "d") this.way = null;
    if (/NaN|undefined|Infinity/.test(v)) throw Error(`a drawing with a wrong number: <${this.name} ${k}="${v.slice(0, 80)}">`); // Chrome says nothing and leaves the piece out
    if (k.startsWith("data-")) this.dataset[k.slice(5).replace(/-(.)/g, (_, c) => c.toUpperCase())] = v;
  }
  getAttribute(k) { return this.a[k] ?? null; }
  removeAttribute(k) { delete this.a[k]; }
  remove() { const p = this.parentNode; if (p) p.children.splice(p.children.indexOf(this), 1); this.parentNode = null; }
  appendChild(e) { e.remove(); e.parentNode = this; this.children.push(e); return e; }
  insertBefore(e, at) { e.remove(); e.parentNode = this; this.children.splice(this.children.indexOf(at), 0, e); return e; }
  append(...l) { for (const e of l) this.appendChild(e); }
  replaceChildren(...l) { for (const e of this.children) e.parentNode = null; this.children = []; this.append(...l); }
  querySelector(q) { for (const e of this.children) { if ((e.a.class || "").split(" ").includes(q.slice(1))) return e; const f = e.querySelector(q); if (f) return f; } return null; }
  measure() {
    if (this.way) return this.way;
    const p = [], L = [0], go = (x, y) => { if (p.length) L.push(L.at(-1) + Math.hypot(x - p.at(-1)[0], y - p.at(-1)[1])); p.push([x, y]); };
    for (const [, c, r] of this.a.d.matchAll(/([MCLZ])([^MCLZ]*)/g)) {
      const v = (r.match(/-?[\d.]+/g) || []).map(Number);
      if (c === "Z") go(...p[0]); else if (c !== "C") for (let i = 0; i < v.length; i += 2) go(v[i], v[i + 1]);
      else { const a = p.at(-1); for (let i = 1; i <= 24; i++) { const t = i / 24, u = 1 - t, at = (k) => u ** 3 * a[k] + 3 * u * u * t * v[k] + 3 * u * t * t * v[2 + k] + t ** 3 * v[4 + k]; go(at(0), at(1)); } }
    }
    return this.way = { p, L };
  }
  getTotalLength() { return this.measure().L.at(-1); }
  getPointAtLength(d) { const { p, L } = this.measure(); let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= d) a = m; else b = m; } const k = Math.min(1, Math.max(0, (d - L[a]) / (L[b] - L[a] || 1))); return { x: p[a][0] + (p[b][0] - p[a][0]) * k, y: p[a][1] + (p[b][1] - p[a][1]) * k }; }
  get outerHTML() {
    if (this.style.display === "none") return "";
    const style = Object.entries(this.style).filter(([, v]) => v !== "").map(([k, v]) => k + ":" + v).join(";"), a = { ...this.a, ...(style ? { style } : {}), ...(this.name === "svg" ? { xmlns: "http://www.w3.org/2000/svg" } : {}) };
    return `<${this.name}${Object.entries(a).map(([k, v]) => ` ${k}="${esc(v)}"`).join("")}>${esc(this.textContent)}${this.children.map((c) => c.outerHTML).join("")}</${this.name}>`;
  }
}

// ---------- the ink engine with its people in Node. people: names of files in src/ink, or nothing for all of them. engine: another ink.js, to compare
const everybody = () => fs.readdirSync(INK).filter((f) => f.endsWith(".js") && f !== "ink.js").map((f) => f.slice(0, -3));
function load({ people = everybody(), engine = path.join(INK, "ink.js"), folder = INK } = {}) {
  const body = new El("body"), shots = [], page = { console, Math, setTimeout, El, shots, navigator: { webdriver: true }, location: {}, addEventListener() {},
    document: { body, documentElement: body, createElementNS: (_, n) => new El(n), createElement: () => ({ getContext: () => ({ drawImage() {}, fillRect() {} }), toDataURL: () => "," }) },
    XMLSerializer: class { serializeToString(e) { return e.outerHTML; } }, Engine: { picture: async (svg) => { shots.push(svg); } } };
  page.window = page; vm.createContext(page);
  page.run = (file) => vm.runInContext(fs.readFileSync(file, "utf8").replace(/^const (Ink|Talk)\s*=/m, "var $1 ="), page, { filename: file });
  page.run(engine); for (const n of people) page.run(path.join(folder, n + ".js"));
  return page;
}
function save(svg, out, width) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "ink-look-")), file = path.join(folder, "a.svg");
  try { fs.writeFileSync(file, svg); const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", file, "-frames:v", "1", "-vf", `scale=${width}:-2`, "-q:v", "2", out], { encoding: "utf8" }); if (r.error || r.status) throw Error("ffmpeg could not make the picture (it needs librsvg): " + (r.error?.message || r.stderr)); }
  finally { fs.rmSync(folder, { recursive: true, force: true }); }
}
module.exports = { El, load, save, everybody };

async function main() {
  const words = [], opt = {}, args = process.argv.slice(2), alone = ["big", "film"];
  for (let i = 0; i < args.length; i++) if (!args[i].startsWith("--")) words.push(args[i]); else { const k = args[i].slice(2); opt[k] = alone.includes(k) ? true : args[++i]; }
  const known = ["out", "pose", "big", "film", "from", "every", "life", "eval", "width", "columns", "tall"], wrong = Object.keys(opt).find((k) => !known.includes(k));
  if (wrong) throw Error(`there is no --${wrong}. There is: ${known.map((k) => "--" + k).join(", ")}`);
  if (!words.length || !opt.out) { console.log(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 12).map((l) => l.replace(/^\/\/ ?/, "")).join("\n")); process.exit(1); }
  const width = +opt.width || 2000;
  if (words[0].endsWith(".html")) {
    const file = path.resolve(words[0]), html = fs.readFileSync(file, "utf8"), page = load({ people: [] });
    for (const [, src] of html.matchAll(/<script src="?([^\s">]+)"?>/g)) if (/src\/(ink|skeleton\/talk)|words/.test(src) && !src.endsWith("/ink.js")) page.run(path.resolve(path.dirname(file), src));
    vm.runInContext([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n"), page, { filename: file });
    page.shots.length = 0; await vm.runInContext(opt.eval || "frame(0)", page);
    if (!page.shots.length) throw Error("the page made no picture: it has to use Engine.picture(svg)");
    page.shots.forEach((svg, i) => save(svg, i ? opt.out.replace(/(\.\w+)$/, `-${i + 1}$1`) : opt.out, width));
  } else {
    const page = load(), { Ink } = page, names = words[0] === "everybody" ? Object.keys(Ink.cast) : words, tall = +opt.tall || (opt.big ? 1100 : 420), cw = tall * (opt.big ? 1 : .92), ch = tall * 1.22, list = [];
    for (const n of names) {
      const who = Ink.person(n, new El("g")), film = Ink.cast[n].film;
      if (opt.film) { const from = +(opt.from || 0), every = +(opt.every || .25); for (let t = from; t < (film.loop || 6) - 1e-6 && t < from + every * 23.5; t += every) list.push([n, `${n} ${t.toFixed(2)}`, (w) => w.play({ ...film, ...(opt.life === undefined ? {} : { life: +opt.life }) }).at(t)]); }
      else for (const p of opt.pose ? [opt.pose] : names.length > 1 ? ["start"] : who.poses) list.push([n, names.length > 1 && opt.pose ? n : p, (w) => w.pose(p, .06)]);
    }
    const columns = Math.min(list.length, +opt.columns || (opt.big ? 2 : 6)), W = columns * cw, H = Math.ceil(list.length / columns) * ch, svg = new El("svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H);
    Ink.el("rect", { width: W, height: H, fill: "#fbf6ea" }, svg);
    list.forEach(([n, title, put], i) => { const x = (i % columns + .5) * cw, y = (Math.floor(i / columns) + 1) * ch; put(Ink.person(n, svg, { x, y: y - tall * .1, tall })); Ink.el("text", { x, y: y - tall * .02, "font-size": tall * .045, "text-anchor": "middle", fill: "#3a2a30", "font-family": "sans-serif" }, svg).textContent = title; });
    save(svg.outerHTML, opt.out, width);
  }
  console.log("Made " + opt.out + " (without Chrome: for looking, not for the alarm)");
}
if (require.main === module) main().catch((e) => { console.error(e.message.startsWith("Ink:") ? e.message : "look: " + e.message); process.exit(1); });
