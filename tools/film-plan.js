// Runs a film page, or a plan without a page, and draws nothing: it only writes down who stands where and how. tools/check-film.js reads the film with it.
//   const film = await load("examples/start-here.html");   await film.rows(i)  ->  everybody in picture i
//   one row: { id, who, x, y, k (pixels a metre), turn, head, chest (where they look, degrees, 0 = to us), move, L, R: arms, feet }
//   one arm: { s, e, h = shoulder, elbow, wrist in the picture (metres from the spot on the floor), seen = how much of the forearm we see (0 = it points at us), f, d = where the fingers point and the back of the hand looks, in the picture (x right, y up, z to us) }
// A page needs frame(i), the same as for tools/render.js. /kit/... in a page means this folder.
// A plan is a .json or .js file: { seconds: 6, people: [{ who: "bun", plan: { act: [[1, "clap"]] } }, { who: "quiff", move: "jump", x: 1 }] }. A .js file may also give a function: kit => ({ seconds, people: [{ who, at: t => state }] })
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), Kit = require("./kit.js"), ROOT = path.join(__dirname, ".."), R = Math.PI / 180;
const near = a => ((a + 180) % 360 + 360) % 360 - 180;

// one person as flat.js gets them -> one row. real = the Flat.person of the kit with the probe of tools/kit.js in it
function row(real, who, o) {
  let got; const seen = o.seen || {}; real(who, { ...o, seen, probe: v => { got = v; } });
  const { view, b, k } = got, A = Kit.arms(got, seen), rel = p => { const q = view(p); return [(q[0] - o.x) / k, (o.y - q[1]) / k, q[2]]; };
  const front = n => { const { m, rest: t } = b[n], v = [0, 1, 2].map(j => -(m[j] * t[1] + m[4 + j] * t[5] + m[8 + j] * t[9])); return near((o.turn || 0) + Math.atan2(v[0], -v[1]) / R); };
  const r = { id: o.id || "p", who: [who.skin, who.top, who.tall].join(), x: o.x, y: o.y, k, turn: o.turn || 0, head: front("Head"), chest: front("Chest"), move: o.weight > .5 && o.move || "", feet: {} };
  for (const s of ["L", "R"]) { const a = A[s], t = rel(b["Toe." + s].at); r[s] = { s: rel(a.S), e: rel(a.E), h: rel(a.H), seen: a.seen, f: seen[s].f, d: seen[s].d, wrist: a.wrist }; r.feet[s] = { at: [o.x / k + t[0], o.y / k - t[1]], z: b["Toe." + s].at[2], planned: !!o.pose?.Legs?.[s] }; }
  return r;
}

// a page that thinks it is in a browser. Anything you ask of the canvas is a function that gives itself back
function dummyPage(box, fps) {
  const soft = (own = {}) => new Proxy(function () {}, { get: (t, k) => k in own ? own[k] : k === Symbol.toPrimitive ? () => 0 : k === "then" ? undefined : k === "length" ? 0 : (own[k] = soft()), set: (t, k, v) => ((own[k] = v), true), apply: () => soft(), construct: () => soft(), has: () => true });
  const picture = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(4) }), stops = () => ({ addColorStop() {} }), none = () => {};
  const context = canvas => { const own = { canvas, getImageData: (x, y, w, h) => picture(w, h), createImageData: picture, measureText: s => ({ width: String(s).length * 10 }), createRadialGradient: stops, createLinearGradient: stops, createPattern: () => ({ setTransform() {} }), isPointInPath: () => false, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) }; return new Proxy(own, { get: (t, k) => k in t ? t[k] : typeof k === "symbol" ? undefined : none, set: (t, k, v) => ((t[k] = v), true) }); };
  const canvas = (w = 300, h = 150) => { const c = { width: w, height: h, style: {}, dataset: {}, addEventListener() {}, setAttribute() {}, appendChild: q => q, append() {}, prepend() {}, replaceChildren() {}, insertBefore: q => q, getBoundingClientRect: () => ({ left: 0, top: 0, width: w, height: h }), toDataURL: () => "data:image/jpeg;base64,AAAA", convertToBlob: async () => new Blob([]), transferToImageBitmap: () => ({ close() {} }) }; let two; c.getContext = kind => kind === "2d" ? (two ??= context(c)) : soft(); return c; };
  const element = () => ({ ...canvas(), innerHTML: "", textContent: "", children: [], classList: { add() {}, remove() {}, toggle() {} }, remove() {}, querySelector: () => element(), querySelectorAll: () => [] });
  class Pic { constructor() { this.width = this.naturalWidth = 100; this.height = this.naturalHeight = 100; this.complete = true; } set src(v) { if (this.onload) queueMicrotask(() => this.onload()); } get src() { return ""; } async decode() {} removeAttribute() {} setAttribute() {} removeEventListener() {} addEventListener(n, f) { if (n === "load") queueMicrotask(f); } }
  const known = {}, find = q => (known[q] ??= element());
  Object.assign(box, { document: { getElementById: find, querySelector: find, querySelectorAll: () => [], createElement: () => element(), createElementNS: () => element(), body: element(), head: element(), documentElement: element(), addEventListener() {}, fonts: { ready: Promise.resolve(), load: async () => [], add() {}, check: () => true } }, Image: Pic, OffscreenCanvas: class { constructor(w, h) { Object.assign(this, canvas(w, h)); } }, FontFace: class { async load() { return this; } }, DOMMatrix: class { constructor() { Object.assign(this, { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }); } translate() { return this; } scale() { return this; } rotate() { return this; } multiply() { return this; } inverse() { return this; } }, Path2D: class { constructor() { return new Proxy({}, { get: () => none }); } }, navigator: { webdriver: true, userAgent: "check" }, location: { hash: "", search: "", href: "file:///check.html", pathname: "/check.html" }, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), getComputedStyle: () => ({ getPropertyValue: () => "" }), createImageBitmap: async () => ({ width: 100, height: 100, close() {} }), XMLSerializer: class { serializeToString() { return "<svg/>"; } }, DOMParser: class { parseFromString() { return { documentElement: element(), querySelector: () => element(), querySelectorAll: () => [] }; } }, FILM: { fps } });
  box.window = box.self = box; box.devicePixelRatio = 1; box.innerWidth = 1152; box.innerHeight = 2016;
}

async function loadPage(page, fps) {
  const dir = path.dirname(page), html = fs.readFileSync(page, "utf8"), find = src => { src = src.replace(/^file:\/\//, "").split("?")[0]; return src.startsWith("/kit/") ? path.join(ROOT, src.slice(5)) : path.isAbsolute(src) && fs.existsSync(src) ? src : path.resolve(dir, src.replace(/^\//, "")); };
  const box = { console: { ...console, log() {}, warn() {} }, Response, Blob, DecompressionStream, TextDecoder, TextEncoder, atob, btoa, URL, URLSearchParams, performance, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, queueMicrotask, structuredClone, fetch: async u => { const file = find(String(u)); return { ok: true, json: async () => JSON.parse(fs.readFileSync(file, "utf8")), text: async () => fs.readFileSync(file, "utf8"), arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }, blob: async () => new Blob([fs.readFileSync(file)]) }; } };
  dummyPage(box, fps); vm.createContext(box); const run = (code, filename) => vm.runInContext(code, box, { filename }); let kit = false;
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const src = /\bsrc\s*=\s*["']?([^"'\s>]+)/i.exec(m[1]); let code = m[2], name = page; if (/type\s*=\s*["']?(module|application)/i.test(m[1])) continue; if (src) { name = find(src[1]); code = fs.readFileSync(name, "utf8"); }
    if (/\bconst Flat\s*=/.test(code)) { code = Kit.patched(code); kit = true; } // also a page with its own copy of flat.js, or with the kit in one file
    run(code, name); if (/drawing\/hand\.js$/.test(name)) run(`Hand.image=()=>"";`, "check"); if (/film\/shots\.js$/.test(name)) run(`{const page=Shots.page;Shots.page=s=>globalThis.__film=page(s);}`, "check"); // a story knows its own length
  }
  if (!kit) throw Error("This page does not load the kit's src/drawing/flat.js. Ink people have their own check: tools/check-ink-joints.js");
  run("globalThis.__get=n=>{try{return eval(n)}catch{return undefined}};", "check"); const get = box.__get, Flat = get("Flat"), real = Flat.person; let rows = [];
  Flat.person = (who, o) => { if (o.hands === false) return real(who, o); try { rows.push(row(real, who, o)); } catch (e) { rows.push({ id: o.id || "p", error: String(e.message || e) }); } return ""; }; // hands: false = the page only asks where a hand is
  Flat.parts = (who, o) => { Flat.person(who, o); return { defs: "", pieces: new Proxy({}, { get: () => ({ svg: "", z: 0 }) }), joints: {}, bones: "", limbs: {} }; };
  const frame = get("frame") || box.frame; if (typeof frame !== "function") throw Error("The page has no frame(i). tools/render.js needs it too: docs/film.md");
  const number = (list, most) => list.map(get).find(v => typeof v === "number" && v > 1 && v < most), n = number(["FRAMES", "N_FRAMES"], 1e5), sec = number(["SECONDS", "END", "LEN", "DUR", "DURATION", "TOTAL"], 600) || box.__film?.seconds;
  await frame(0); for (let n = -1, k = 0; n !== rows.length && k < 50; k++) { n = rows.length; await new Promise(ok => setTimeout(ok, 5)); } // a page often draws itself once when it opens: wait till that is over
  const once = list => list.filter((r, i) => list.findIndex(q => q.who === r.who && q.x === r.x && q.y === r.y && q.turn === r.turn && !q.error) === i || r.error); // somebody who is drawn twice in one picture (an arm in front of a table) counts once
  return { frames: n || (sec ? Math.round(sec * fps) : 0), rows: async i => { rows = []; await frame(i); return once(rows); } };
}

function loadPlan(file, fps) {
  const kit = Kit.load(), given = require(file), film = typeof given === "function" ? given(kit) : given, list = Array.isArray(film) ? film : film.people || [film]; let last = 0;
  const people = list.map((p, i) => { const who = typeof p.who === "object" ? p.who : kit.People.cast[p.who || "bun"]; if (!who) throw Error(`Nobody is called "${p.who}". There are: ${Object.keys(kit.People.cast).join(", ")}`);
    if (p.at) return { ...p, who, id: p.id || p.who || "person " + (i + 1) };
    const { who: _, id, x, seconds, plan, move, ...rest } = p, size = who.tall, words = plan || rest, ends = [...(words.act || []).map(([t, , o]) => t + (o?.for || 4) + 1.5), ...(words.look || []).map(q => q[0] + 1.5), ...(words.walk ? [(words.walk.start || 0) + 5] : [])], ready = move && kit.Moves.list.find(m => m.name === move), sec = seconds || film.seconds || (ready ? (words.start || 0) + ready.seconds + 1 : Math.max(4, ...ends)); last = Math.max(last, sec);
    const go = move ? kit.Moves.play({ size, move, ...words }, sec) : kit.Act.play({ size, ...words }, sec); return { who, id: id || (typeof p.who === "string" ? p.who : "person") + (list.filter(q => q.who === p.who).length > 1 ? " " + (i + 1) : ""), at: go.at, x: x || 0 }; });
  return { frames: Math.round((film.seconds || last || 6) * fps), rows: async i => people.map(p => { const s = p.at(i / fps), k = 170 * (s.size || p.who.tall); try { return row(kit.box.Flat.person, p.who, { ...s, x: 640 + ((s.x || 0) + (p.x || 0)) * 170, y: 900, size: k, id: p.id, eye: { x: 640, y: 900 - 1.3 * k, far: 7 } }); } catch (e) { return { id: p.id, error: String(e.message || e) }; } }) };
}
const load = async (file, { fps = 24 } = {}) => { file = path.resolve(file); return /\.html?$/i.test(file) ? loadPage(file, fps) : loadPlan(file, fps); };
module.exports = { load, near };
