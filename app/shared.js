// What both pages of Toonbox share: small helpers, the two groups of people, the check of a saved person, talking to the server, and the red pen.
const $ = q => document.getElementById(q);
// make("button", { className: "pill", onclick: f }, "words") = one piece of the page
const make = (tag, more = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(more)) k.startsWith("on") ? e.addEventListener(k.slice(2), v) : k in e ? e[k] = v : e.setAttribute(k, v); e.append(...kids); return e; };
const get = (o, p) => p.split(".").reduce((a, k) => a?.[k], o), put = (o, p, v) => { const K = p.split("."), z = K.pop(); K.reduce((a, k) => a[k] ??= {}, o)[z] = v; }, copy = v => JSON.parse(JSON.stringify(v));
const HEX = /^#[0-9a-f]{6}$/i, obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {}, short = (v, most) => typeof v === "string" ? v.slice(0, most) : "";
const PICTURES = { plus: "M12 5v14M5 12h14", minus: "M5 12h14", person: "M9 11a4 4 0 100-8 4 4 0 000 8M2 21c0-5 3-7 7-7 1.500 0 2.700.300 3.700.900M17.500 13.500v7M14 17h7", undo: "M9 7L5 11l4 4M5 11h9a5 5 0 010 10h-2", pen: "M4 20l4-1L19 8l-3-3L5 16z", play: "M8 5l11 7-11 7z", pause: "M8 5v14M16 5v14", film: "M4 5h16v14H4zM8 5v14M16 5v14M4 12h4M16 12h4", more: "M5 12h.01M12 12h.01M19 12h.01", close: "M6 6l12 12M18 6L6 18", help: "M9 9.5a3 3 0 1 1 4.4 2.6c-1 .6-1.4 1.2-1.4 2.2M12 17.5h.01", back: "M14 6l-6 6 6 6", next: "M10 6l6 6-6 6", down: "M6 10l6 6 6-6", all: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" };
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PICTURES[n]}"${n === "more" ? ' stroke-width="3.4"' : ""}/></svg>`;
const button = (look, name, onclick, more = {}) => { const b = make("button", { className: "round" + (look === "pen" ? " red" : ""), "aria-label": name, title: name, onclick, ...more }); b.innerHTML = icon(look); return b; };
const say = t => { $("say").textContent = t; $("say").classList.add("on"); clearTimeout(say.t); say.t = setTimeout(() => $("say").classList.remove("on"), 2800); };

// ---- THE PEOPLE. Two groups, drawn in two ways: the calm ones (src/drawing) and the funny ones in ink (src/ink). A new ink person needs no line here, only a nicer name if you want one
const GROUPS = { flat: "The Friends", ink: "The Neighbours" };
const CALLED = { nephew: "Nephew", simitci: "Simitçi", genckiz: "Genç kız", dona: "Doña", bigman: "Big man", bluehair: "Blue hair", cayci: "Çaycı", delikanli: "Delikanlı", dondurmaci: "Dondurmacı" }, inkName = k => CALLED[k] || k[0].toUpperCase() + k.slice(1);
// the settings of a calm person come from one list in src/drawing/people.js (People.CHOICES): the words, the choices and the ends of every slider
const SETTINGS = Object.fromEntries(Object.entries(People.CHOICES).filter(([, c]) => ["Hair", "Face", "Body", "Clothes", "Shape"].includes(c.tab)));
const LIMITS = Object.fromEntries(Object.entries(SETTINGS).filter(([p]) => p.startsWith("portrait.size.")).map(([p, c]) => [p.slice(14), [c.from, c.to]]));
const measures = q => { const only = o => { const w = {}; for (const m in LIMITS) { const v = +(obj(o)[m] ?? 1); if (isFinite(v) && v !== 1) w[m] = Math.min(LIMITS[m][1], Math.max(LIMITS[m][0], v)); } return w; }, views = {}; for (const v of ["front", "half", "side", "down", "little"]) { const w = only(obj(obj(q).views)[v]); if (Object.keys(w).length) views[v] = w; } return { size: only(obj(q).size), views, points: Face.cleanPoints(obj(q).points) }; };
// a saved person is only trusted after this: known words, real colours, numbers between their ends (People.clean does the work)
const cleanWho = q => Object.assign(People.clean(q), { name: short(obj(q).name, 30) });
// an ink person: { kind: "ink", ink: "teyze", name, colours: { cardigan: "#..." }, layers: { armL: 1 } (parts that many places forward or back), does: "film" | "mine" | the name of a pose, tweaks: { pose: { armR: 30 } }, steps: [[pose, seconds], ...], flip }
const INK_TALL = { kid: .84, boss: .9, granny: .92, bigman: .95, simitci: .92 };
const inkOf = {}, inkFacts = k => inkOf[k] ??= (q => ({ controls: q.controls, poses: q.poses, order: q.order }))(Ink.person(k, document.createElementNS("http://www.w3.org/2000/svg", "svg")));
function cleanInk(q) {
  q = obj(q); const ink = Object.hasOwn(Ink.cast, q.ink) ? q.ink : "teyze", { controls, poses, order } = inkFacts(ink), own = Ink.cast[ink].colours, w = { kind: "ink", ink, name: short(q.name, 30) || inkName(ink), colours: {}, does: "film", tweaks: {}, steps: [], flip: !!q.flip };
  for (const k in own) if (HEX.test(obj(q.colours)[k]) && q.colours[k].toLowerCase() !== own[k].toLowerCase()) w.colours[k] = q.colours[k];
  for (const n in order) { const v = obj(q.layers)[n], most = order[n].of; if (Number.isInteger(v) && v) (w.layers ??= {})[n] = Math.min(most, Math.max(-most, v)); }
  for (const p of poses) { const t = {}; for (const k in controls) { const v = obj(obj(q.tweaks)[p])[k], [a, z] = controls[k]; if (Number.isFinite(v)) t[k] = Math.min(z, Math.max(a, v)); } if (Object.keys(t).length) w.tweaks[p] = t; }
  if (Array.isArray(q.steps)) w.steps = q.steps.filter(s => Array.isArray(s) && poses.includes(s[0])).slice(0, 20).map(([p, s]) => [p, Math.min(6, Math.max(.3, +s || 1))]);
  if (poses.includes(q.does) || (q.does === "mine" && w.steps.length)) w.does = q.does; return w; }
const isInk = q => obj(q).kind === "ink";

// ---- THE WHITE CARD of both pages. One setting = a knob: tiles with pictures, pills or a slider
const NS = "http://www.w3.org/2000/svg";
const pills = (list, on, click) => make("div", { className: "row" }, ...list.map(([v, t]) => make("button", { className: "pill", textContent: t, "aria-pressed": String(v) === String(on), onclick: () => click(v) })));
const knob = (words, ...kids) => { const b = make("div", { className: "knob" }); if (words) b.append(make("span", {}, words)); b.append(...kids.filter(Boolean)); return b; };
const slider = (words, c, v, oninput, show) => { const o = make("output", {}, show ? show(v) : ""); return make("div", { className: "knob" }, make("span", {}, words, o), make("input", { type: "range", min: c.from, max: c.to, step: c.step || .01, value: v, "aria-label": `${words}, ${c.low || c.from} to ${c.high || c.to}`, oninput: e => { oninput(+e.target.value); if (show) o.textContent = show(+e.target.value); } }), c.low ? make("div", { className: "ends" }, make("span", {}, c.low), make("span", {}, c.high)) : ""); };
// small pictures are drawn one after the other when the page has nothing else to do
const lazy = (() => { const queue = [], idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 30); let on = false; const next = () => { const j = queue.shift(); if (!j) { on = false; return; } if (j.e.isConnected) try { j.f(j.e); } catch (e) { console.error(e); } idle(next); }; return (e, f) => { queue.push({ e, f }); if (!on) { on = true; idle(next); } return e; }; })();
const tile = (words, on, click, paint) => { const b = make("button", { className: "tile", "aria-pressed": !!on, title: words, onclick: click }), p = document.createElementNS(NS, "svg"); p.setAttribute("aria-hidden", "true"); b.append(p, make("span", {}, words)); lazy(p, paint); return b; };
const tiles = (list, look = "") => { const b = make("div", { className: "tiles " + look }, ...list); requestAnimationFrame(() => { const on = b.querySelector("[aria-pressed=true]"); if (on) b.scrollLeft = on.offsetLeft - b.offsetLeft - (b.clientWidth - on.offsetWidth) / 2; }); return b; };
let ids = 0; const headIn = (e, w, face = { turn: 14, smile: .5 }) => { const q = Face.draw(face, { ...w.portrait, broad: w.broad }, { x: 0, y: 0, unit: 1, line: 3, id: "hd" + ids++ }); e.setAttribute("viewBox", "-112 -178 224 300"); e.innerHTML = q.back + q.front; };
// the card keeps its place and the button that was just pressed stays the chosen one for a keyboard
function fill(title, kids, step, close, help) { const all = () => [...$("knobs").querySelectorAll("button,input,summary,textarea")], at = all().indexOf(document.activeElement), top = $("knobs").scrollTop, rows = [...$("knobs").querySelectorAll(".tiles")].map(t => t.scrollLeft), same = fill.title === title; fill.title = title; const h = $("tray").firstChild, arrow = h.contains(document.activeElement) && document.activeElement.title; h.replaceChildren(make("h2", {}, title)); const add = (n, words, f) => { const b = make("button", { "aria-label": words, title: words, onclick: f }); b.innerHTML = icon(n); h.append(b); }; if (help) add("help", "How it works", help); if (step) { add("back", "The part before", () => step(-1)); add("next", "The next part", () => step(1)); } if (close) add("close", "Close", close); if (arrow) [...h.children].find(b => b.title === arrow)?.focus({ preventScroll: true });
  $("knobs").replaceChildren(...kids); if (same) { $("knobs").scrollTop = top; requestAnimationFrame(() => [...$("knobs").querySelectorAll(".tiles")].forEach((t, i) => { if (rows[i] !== undefined) t.scrollLeft = rows[i]; })); if (at >= 0) all()[at]?.focus({ preventScroll: true }); } }

// ---- A SHEET lies over the whole page. It is a step in the browser's history: Back closes it and never leaves the page
const CREDIT = "Use what you make anywhere, also in paid work, but say who made the people: People drawn with Draw People by Pınar and Lupa (https://github.com/pinaryebp/draw-people-kit), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Some movements come from real recordings: mocap.cs.cmu.edu, made with funding from NSF EIA-0196217, files by Bruce Hahne (cgspeed.com), trimmed and changed to fit these people.";
function sheet(title, kids) { const s = $("sheet"), fresh = sheet.on !== title; if (!sheet.on) sheet.from = document.activeElement; sheet.on = title; s.replaceChildren(make("div", {}, make("header", {}, make("h1", {}, title), button("close", "Close", () => shut())), ...kids)); s.hidden = false; if (fresh) { s.scrollTop = 0; s.querySelector("button").focus({ preventScroll: true }); } if (!history.state?.sheet) history.pushState({ ...history.state, sheet: 1 }, ""); }
const hide = () => { sheet.on = ""; $("sheet").hidden = true; $("sheet").replaceChildren(); if (sheet.from?.isConnected) sheet.from.focus({ preventScroll: true }); }, shut = () => { if (!sheet.on) return; hide(); if (history.state?.sheet) history.back(); };
addEventListener("popstate", e => { if (e.state?.door) return location.replace("/"); if (sheet.on && !e.state?.sheet) hide(); }); if (history.state?.sheet) history.replaceState({ ...history.state, sheet: 0 }, "");

// ---- A SERVER of your own, not in this repo. Opened as a file, without a server, everything is kept in this browser
const APP = !!document.documentElement.dataset.app;
async function server(how, url, data) { const r = await fetch(url, { method: how, headers: { "content-type": "application/json" }, body: data && JSON.stringify(data), signal: AbortSignal.timeout(40000) }); if (r.ok) return r.json(); if (r.status === 401 && !$("again")) $("say").after(make("a", { href: location.pathname, textContent: "Sign in again", className: "pill", id: "again" })); throw Object.assign(Error((await r.json().catch(() => ({}))).error || "That did not work"), { code: r.status }); }
const local = { read: (k, none) => { try { return JSON.parse(localStorage.getItem(k)) ?? none; } catch { return none; } }, write: (k, v) => { if (v !== null && goodbye.now) return false; try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };

// signed out: what was not saved leaves this browser too
const goodbye = () => { goodbye.now = true; for (const k of ["draft", "film"]) local.write(k, null); location.replace("/"); };

// ---- ZOOM, for both pages: two fingers, the wheel or the round buttons. It is only for looking closer, nothing of a person or a film changes.
// zoom.eye = null (the page picks the window itself) or { x, y, k }: the middle of the window in the drawing, and how much of the drawing lies in one pixel
//   host.el        the place that is touched              host.frame()  the rectangle of the picture on the screen       host.words    the name of the button back to everything
//   host.whole()   the window with everything in it       host.auto()   the window the page would pick now              host.heart()  the place where the plus button goes first
//   host.drop()    a second finger came: take back what the first one was doing                                        host.see(now) the window changed. now = follow at once, else glide there
//   host.settle()  the fingers are up
function zoomer(host) {
  const MOST = 12, el = host.el, zoom = { eye: null, busy: false, space: false, used: false }, fingers = new Map(), hold = (v, a, z) => Math.min(z, Math.max(a, v)); let two = null, hand = null, last = null;
  const per = b => { const r = host.frame(); return Math.max(b[2] / (r.width || 1), b[3] / (r.height || 1)); };
  // never closer than 12 times, never further than everything, and never past the edge of the picture
  const fix = (q, all) => { const r = host.frame(), most = per(all), k = hold(q.k, most / MOST, most), side = (v, a, long, seen) => seen >= long ? a + long / 2 : hold(v, a + seen / 2, a + long - seen / 2); return { x: side(q.x, all[0], all[2], r.width * k), y: side(q.y, all[1], all[3], r.height * k), k, own: q.own }; };
  zoom.box = (all = host.whole()) => { if (!zoom.eye) return host.auto(); const r = host.frame(), q = fix(zoom.eye, all); return [q.x - r.width * q.k / 2, q.y - r.height * q.k / 2, r.width * q.k, r.height * q.k]; };
  zoom.from = () => { const b = zoom.box(); return { x: b[0] + b[2] / 2, y: b[1] + b[3] / 2, k: per(b), own: zoom.eye?.own }; };
  zoom.times = () => per(host.whole()) / per(zoom.box()); zoom.on = () => zoom.times() > 1.03;
  zoom.look = (q, now) => { zoom.eye = fix(q, host.whole()); zoom.show(); host.see(now); };
  // what lies under the point (x, y) of the screen stays there
  zoom.at = (times, x, y, now, q = zoom.from(), to = [x, y]) => { const r = host.frame(), most = per(host.whole()), k = hold(q.k / times, most / MOST, most), X = r.left + r.width / 2, Y = r.top + r.height / 2; zoom.look({ x: q.x + (x - X) * q.k - (to[0] - X) * k, y: q.y + (y - Y) * q.k - (to[1] - Y) * k, k, own: true }, now); };
  zoom.pan = (dx, dy, q) => zoom.look({ x: q.x - dx * q.k, y: q.y - dy * q.k, k: q.k, own: q.own }, true);
  zoom.free = () => { zoom.eye = null; zoom.show(); host.see(); };
  zoom.whole = () => { zoom.eye = null; if (zoom.on()) { const b = host.whole(); zoom.eye = { x: b[0] + b[2] / 2, y: b[1] + b[3] / 2, k: per(b), own: true }; } zoom.show(); host.see(); };
  // go to a piece of the drawing [x, y, wide, high] when it is out of sight. Still too big for the window: a little further away
  zoom.seek = q => { if (!zoom.eye || !q) return; const b = zoom.box(), over = (a, x, y, z) => Math.max(0, Math.min(a + x, y + z) - Math.max(a, y)); if (over(b[0], b[2], q[0], q[2]) * over(b[1], b[3], q[1], q[3]) > .4 * Math.min(q[2] * q[3], b[2] * b[3])) return; const r = host.frame(); zoom.look({ x: q[0] + q[2] / 2, y: q[1] + q[3] / 2, k: Math.max(per(b), 1.15 * q[2] / r.width, 1.15 * q[3] / r.height), own: true }); };
  // an old note opens with the window it was made in
  zoom.open = b => { zoom.eye = null; if (Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0 && per(b) < per(host.auto()) * .97) zoom.eye = fix({ x: b[0] + b[2] / 2, y: b[1] + b[3] / 2, k: per(b), own: true }, host.whole()); zoom.show(); };
  // a tap on an empty spot. The second one shows everything again
  zoom.tap = e => { const was = last, now = e.timeStamp; last = { t: now, x: e.clientX, y: e.clientY }; if (!was || now - was.t > 400 || Math.hypot(was.x - e.clientX, was.y - e.clientY) > 30 || !zoom.on()) return false; last = null; zoom.whole(); return true; };
  const step = n => { const r = host.frame(), h = zoom.on() ? null : host.heart?.(), b = zoom.box(), k = per(b), X = r.left + r.width / 2, Y = r.top + r.height / 2; if (h) zoom.at(n, X + (h[0] - b[0] - b[2] / 2) / k, Y + (h[1] - b[1] - b[3] / 2) / k, false, undefined, [X, Y]); else zoom.at(n, X, Y); };
  const plus = button("plus", "Zoom in", () => step(1.7)), minus = button("minus", "Zoom out", () => step(1 / 1.7)), all = button("all", host.words, () => zoom.whole()), box = make("div", { className: "zoom", role: "group", "aria-label": "Zoom" }, all, plus, minus); el.append(box); zoom.buttons = box;
  zoom.show = () => { const n = zoom.times(); all.hidden = n <= 1.03; minus.disabled = n <= 1.03; plus.disabled = n >= MOST * .99; };
  // the fingers. This listens before the page does: as soon as there are two, the page hears nothing more until all of them are up
  const middle = () => { const [a, b] = [...fingers.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, far: Math.max(24, Math.hypot(a[0] - b[0], a[1] - b[1])) }; }, quiet = e => e.stopImmediatePropagation();
  el.addEventListener("pointerdown", e => {
    if (e.pointerType === "touch") { if (e.isPrimary) { fingers.clear(); zoom.busy = false; two = null; } fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size > 1) { if (!zoom.busy) host.drop(); zoom.busy = true; try { for (const id of fingers.keys()) el.setPointerCapture(id); } catch { } two = { ...middle(), from: zoom.from() }; } if (zoom.busy) quiet(e); return; }
    if (e.button === 1 || e.button === 0 && zoom.space && zoom.on()) { quiet(e); e.preventDefault(); if (!zoom.on()) return; zoom.used = true; hand = { id: e.pointerId, x: e.clientX, y: e.clientY, from: zoom.from() }; el.setPointerCapture(e.pointerId); el.classList.add("grab"); } }, true);
  addEventListener("pointermove", e => { if (hand?.id === e.pointerId) { quiet(e); return zoom.pan(e.clientX - hand.x, e.clientY - hand.y, hand.from); } if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); if (!zoom.busy) return; quiet(e); if (!two || fingers.size < 2) return; const m = middle(); zoom.at(m.far / two.far, two.x, two.y, true, two.from, [m.x, m.y]); }, true);
  for (const how of ["pointerup", "pointercancel"]) addEventListener(how, e => { if (hand?.id === e.pointerId) { quiet(e); hand = null; el.classList.remove("grab"); return host.settle?.(); } if (!fingers.delete(e.pointerId) || !zoom.busy) return; quiet(e); two = fingers.size > 1 ? { ...middle(), from: zoom.from() } : null; if (!fingers.size) { zoom.busy = false; host.settle?.(); } }, true);
  el.addEventListener("wheel", e => { e.preventDefault(); const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1); zoom.at(Math.exp(hold(-d * (e.ctrlKey ? .01 : .002), -.5, .5)), e.clientX, e.clientY, true); clearTimeout(zoom.t); zoom.t = setTimeout(() => host.settle?.(), 250); }, { passive: false });
  el.addEventListener("mousedown", e => { if (e.button === 1) e.preventDefault(); });
  // Space in the hand: the mouse moves the picture. A button that has the focus must not be pressed by it
  addEventListener("keydown", e => { if (e.key !== " " || e.target.matches?.("textarea,input[type=text]")) return; if (!zoom.space) zoom.used = false; zoom.space = true; if (zoom.on() && e.target === document.body) e.preventDefault(); }, true);
  addEventListener("keyup", e => { if (e.key !== " " || !zoom.space) return; zoom.space = false; if (zoom.used) e.preventDefault(); }, true); addEventListener("blur", () => { zoom.space = false; });
  return zoom; }

// ---- THE RED PEN. Draw on the picture, write what is wrong and keep it. A note knows the person, the movement, the second and the lines, so everybody can open the same moment again.
//   host.box()      the window of the drawing [x, y, wide, high]        host.picture(w)   a canvas with what is on the screen, w wide
//   host.what()     { who, name, group, kind, doing, second, ... }      host.show(note)   opens the person, the movement and the second of a note
//   host.pause()    stops the film                                      host.fill(title, pieces)  fills the white card          host.changed(on)  the pen is taken up or put down
function redPen(over, host) {
  const pen = { on: false, lines: [], words: "", notes: [], open: "" }; let line = null;
  const place = e => { const m = over.getScreenCTM().inverse(); return [m.a * e.clientX + m.e, m.d * e.clientY + m.f].map(v => Math.round(v * 10) / 10); }, step = () => host.box()[2] / (over.clientWidth || 1);
  const path = l => l.length < 2 ? `M${l[0]}l.1 0` : "M" + l.map(p => p.join(" ")).join("L"), later = ms => new Promise(r => setTimeout(r, ms));
  pen.draw = () => { for (const l of over.querySelectorAll(".line")) l.remove(); for (const l of pen.lines) { const p = document.createElementNS(NS, "path"); p.setAttribute("class", "line"); p.setAttribute("d", path(l)); over.append(p); } if (pen.on) $("undo").disabled = !pen.lines.length; };
  pen.back = () => { pen.open = ""; pen.lines.pop(); pen.draw(); pen.panel(); }; // Undo takes back a line while the pen is in the hand
  over.addEventListener("pointerdown", e => { if (!pen.on || e.isPrimary === false) return; over.setPointerCapture(e.pointerId); line = [place(e)]; pen.lines.push(line); pen.draw(); e.preventDefault(); });
  over.addEventListener("pointermove", e => { if (!line || e.isPrimary === false) return; const p = place(e), q = line.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 3 * step() && line.length < 400) { line.push(p); pen.draw(); } });
  for (const how of ["pointerup", "pointercancel"]) over.addEventListener(how, e => { if (!line || e.isPrimary === false) return; line = null; pen.open = ""; pen.panel(); });
  pen.drop = () => { if (line) { pen.lines.pop(); line = null; pen.draw(); } }; // a second finger came: it was a zoom, not a line
  pen.take = on => { pen.on = on; over.classList.toggle("pen", on); if (on) host.pause(); else { pen.lines = []; pen.words = ""; pen.open = ""; pen.draw(); } host.changed(on); };
  pen.clear = () => { pen.lines = []; pen.open = ""; pen.draw(); };
  // the marked picture, small enough to send
  pen.jpeg = async () => { const c = await host.picture(720), g = c.getContext("2d"), b = host.box(), k = c.width / b[2]; g.setTransform(k, 0, 0, k, -b[0] * k, -b[1] * k); g.strokeStyle = "#e8503a"; g.lineWidth = 6 / k; g.lineCap = g.lineJoin = "round"; for (const l of pen.lines) g.stroke(new Path2D(path(l))); for (const q of [.82, .6, .4]) { const u = c.toDataURL("image/jpeg", q); if (u.length < 15e4) return u; } return ""; };
  const keep = () => APP || local.write("notes", pen.notes);
  pen.load = async () => { try { pen.notes = APP ? await server("GET", "/api/notes") : local.read("notes", []); } catch { say("The notes could not be loaded"); } pen.notes.sort((a, b) => a.at < b.at ? 1 : -1); };
  async function save() {
    if (!pen.lines.length && !pen.words.trim()) return say("Draw on the picture or write what is wrong");
    const id = "n" + Date.now().toString(36), note = { ...host.what(), words: pen.words.trim(), lines: thin(pen.lines), page: host.box().map(v => Math.round(v * 10) / 10), at: new Date().toISOString(), state: "open" };
    try { const picture = await pen.jpeg(); if (APP) await server("PUT", "/api/notes/" + id, { note, picture }); pen.notes.unshift(APP ? { id, ...note } : { id, ...note, picture }); keep(); pen.lines = []; pen.words = ""; pen.draw(); pen.panel(); say("The note is kept"); } catch (e) { say(e.code === 409 ? e.message : "Could not keep it, please try again"); } }
  // a note stays small enough to send: a long line keeps every second point, again and again
  const thin = L => { L = copy(L); while (L.reduce((n, l) => n + l.length, 0) > 900) L = L.map(l => l.filter((p, i) => i % 2 === 0 || i === l.length - 1)); return L; };
  const src = n => APP ? `/api/notes/${n.id}.jpg` : n.picture || "";
  // everything somebody needs to find and fix it, as words for a chat
  const facts = n => [n.name || "No name", n.doing, n.kind === "drawing" || !Number.isFinite(n.second) ? "" : n.second.toFixed(1) + " s"].filter(Boolean).join(", ");
  const told = n => [`Toonbox note ${n.id}: ${facts(n)}${n.group ? " (" + n.group + ")" : ""}${n.turn === undefined ? "" : ", turned " + n.turn}`, `What is wrong: ${n.words || "see the red lines"}`, "Settings: " + JSON.stringify({ who: n.who, film: n.film, lines: n.lines, page: n.page })].join("\n");
  // opens an old note again. One of the other page is opened there
  pen.see = async n => { const film = n.kind === "film"; if (film !== !!host.film) { location.href = (film ? APP ? "/film" : "film.html" : APP ? "/" : "toonbox.html") + "?note=" + n.id; return; } await host.show(n); pen.lines = copy(n.lines || []); pen.words = ""; pen.open = n.id; await later(60); pen.draw(); pen.panel(); };
  // the page was opened with ?note=... in its address
  pen.asked = async () => { const id = new URLSearchParams(location.search).get("note"), n = id && pen.notes.find(q => q.id === id); if (!id) return; history.replaceState(history.state, "", location.pathname); if (n) { pen.take(true); await pen.see(n); } };
  const row = n => { let sure = false; return make("div", { className: "note" + (n.state === "fixed" ? " fixed" : "") }, make("img", { src: src(n) || "data:,", alt: "", loading: "lazy", onerror: e => e.target.style.visibility = "hidden" }), make("div", {}, make("p", {}, n.words || "Only lines"), make("p", { className: "hint" + (n.state === "fixed" ? " good" : "") }, n.state === "fixed" ? "Fixed" + (n.answer ? ": " + n.answer : "") : facts(n)), make("div", { className: "row" },
    make("button", { className: "pill", textContent: "Show", onclick: () => pen.see(n) }), make("button", { className: "pill", textContent: "Copy", onclick: async () => { try { await navigator.clipboard.writeText(told(n)); say("Copied, paste it to Claude"); } catch { say("Copying is not allowed here"); } } }),
    make("button", { className: "pill", textContent: "Remove", onclick: async e => { if (!sure) { sure = true; e.target.textContent = "Sure?"; return; } try { if (APP) await server("DELETE", "/api/notes/" + n.id, {}); pen.notes = pen.notes.filter(q => q !== n); keep(); pen.panel(); } catch { say("Could not remove it, please try again"); } } })))); };
  // the white card of the pen
  pen.panel = () => { if (!pen.on) return; const kids = [];
    if (pen.open) kids.push(make("p", { className: "hint" }, "This is an old note. Draw to start a new one."));
    kids.push(make("textarea", { value: pen.words, maxLength: 600, placeholder: "Circle it, then write what is wrong", "aria-label": "What is wrong", oninput: e => pen.words = e.target.value }),
      make("div", { className: "row" }, make("button", { className: "pill red", textContent: "Keep the note", onclick: async e => { e.target.disabled = true; await save(); e.target.disabled = false; } }), make("button", { className: "pill", textContent: "Take a line back", disabled: !pen.lines.length, onclick: pen.back })));
    if (pen.notes.length) kids.push(...pen.notes.map(row)); host.fill("Red pen", kids); };
  return pen; }
