#!/usr/bin/env node
// Draws the movements of an arm with the flat people: films, and pictures that show where a joint stops. What they show: docs/arms.md
// The movement files come from friends-3d/arm-moves.js (arm-1.json ...) and hold everything: the pose, the two views, the seconds of the ends, and the line of the arc.
//
//   node tools/arms.js film arm-1.json --out arm-1.mp4            two views next to each other, 900 wide, 24 pictures a second
//   node tools/arms.js look arm-1.json --out look.jpg             the same film as rows of 12 pictures: use this to CHECK
//   node tools/arms.js stops arm-1.json arm-2.json --out s.jpg    every stop end from close by, both views
//   node tools/arms.js hands arm-17.json --out h.jpg --at 2     every hand large, and beside it: left or right, back or palm, where the thumb is (--sides R,L  --cols 6)
//   node tools/arms.js limits limits-1.json --out limits-1.jpg    at rest, the everyday end and the stop end over each other, with the arc: mint = every day, yellow = as far as it goes, red = here it stops
//   node tools/arms.js all arm-*.json limits-*.json --out all.jpg everything small
// Options: --parts 2 (browsers at once)   --at 1.2,1.4 (look and stops: only these seconds, large)   --turns 90,30 (other views)   --zoom 2 (look and stops: closer)
"use strict";
const { spawnSync } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path"), HERE = path.resolve(__dirname, "..");
const [what, ...rest] = process.argv.slice(2), opt = {}, files = []; for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) opt[rest[i].slice(2)] = rest[++i]; else files.push(rest[i]);
if (!["film", "look", "stops", "hands", "limits", "all"].includes(what) || !files.length || !opt.out) { console.error("node tools/arms.js film|look|stops|hands|limits|all arm-1.json --out file"); process.exit(1); }
const films = files.map((f) => JSON.parse(fs.readFileSync(f, "utf8"))), whom = [...new Set(films.flatMap((f) => f.people.map((p) => p.who)))], numbers = (s) => s && s.split(",").map(Number);

// ---- this part runs in the page
function inPage(films, { at, turns, zoom, sides, cols }) {
  const PAPER = "#e9efe9", INK = "#21161a", MINT = "#7cc4b2", SUN = "#f7c844", RED = "#e8503a", canvas = document.createElement("canvas"), g = canvas.getContext("2d"), SHARP = 1.5, before = {};
  const page = (w, h) => { canvas.width = w; canvas.height = h; g.fillStyle = PAPER; g.fillRect(0, 0, w, h); }, give = (q = .93) => canvas.toDataURL("image/jpeg", q).split(",")[1];
  const { sheetOf, picture } = SkinThings;
  // the camera on one person: where a place in the room (metres: his left, back, up) lies
  function camera(film, frame, { turn, above = 0, tall }, n = 0) { const p = film.people[n], B = SkinLive.bodies[p.who]; return SkinThings.camera({ turn, above, far: B.far, c: [p.at[frame][0], p.at[frame][1], B.high / 2], k: tall / B.high }); }
  // one person as a picture on its own canvas, SHARP times as large. parts(test) = the same picture with only the parts whose name passes
  async function person(film, frame, view, id = "", n = 0) {
    const p = film.people[n], P = People.cast[p.who] || People.young[p.who] || People.cast.scarf, key = [p.who, view.turn, view.above, view.tall, film.arm.n, id] + "", M = (before[key] = SkinLive.maps(p.who, { whole: true, turn: view.turn, above: view.above || 0, tall: view.tall * SHARP, person: P, move: p, frame, old: before[key] }));
    const c = sheetOf(M.width, M.height), x = c.getContext("2d"); x.drawImage(await picture(`<svg xmlns="http://www.w3.org/2000/svg" width="${M.width}" height="${M.height}">${Skin.draw(M, P, { scale: 1, id: "a" })}</svg>`), 0, 0);
    const mask = (test, wide) => { const m = sheetOf(M.width, M.height), y = m.getContext("2d"), d = y.createImageData(M.width, M.height), yes = M.names.map((n) => test.test(n)); for (let i = 0; i < M.part.length; i++) if (yes[M.part[i]]) d.data[i * 4 + 3] = 255; y.putImageData(d, 0, 0); if (!wide) return m; const w = sheetOf(M.width, M.height), z = w.getContext("2d"); for (let i = 0; i < 8; i++) z.drawImage(m, wide * Math.cos(i * Math.PI / 4), wide * Math.sin(i * Math.PI / 4)); return w; };
    return { c, x, M, mask, spot: camera(film, frame, view, n).spot };
  }
  const put = (q, x, y, on = g) => on.drawImage(q.c, x - q.M.width / SHARP / 2, y - q.M.height / SHARP / 2, q.M.width / SHARP, q.M.height / SHARP);
  // the picture of one frame: the people and their things on one canvas of w x h pixels (SHARP times as many), the middle of person n at x[n], y
  async function paint(film, frame, view, w, h, xs, y, id = "") {
    const W = Math.round(w * SHARP), H = Math.round(h * SHARP), c = sheetOf(W, H), g2 = c.getContext("2d"), all = []; let n = 0;
    for (const x of xs) {
      const q = await person(film, frame, view, id, n), P = People.cast[film.people[n].who] || People.young[film.people[n].who] || People.cast.scarf, list = n ? [] : film.arm.things || [], { M } = q, x0 = Math.round(x * SHARP - M.width / 2), y0 = Math.round(y * SHARP - M.height / 2); all.push(q); n++;
      if (!list.length) { g2.drawImage(q.c, x0, y0); continue; }
      await SkinThings.draw(g2, { list, frame, cam: camera(film, frame, { ...view, tall: view.tall * SHARP }), x: x0 + M.width / 2, y: y0 + M.height / 2, person: { c: q.c, M, x0, y0, skin: P.skin }, tall: view.tall, sharp: SHARP });
    }
    return { c, all };
  }
  const second = (film, t) => Math.max(0, Math.min(film.frames - 1, Math.round(t * film.fps)));
  // a film that goes on without a seam: a walk shows the same two steps again and again
  const pictures = (film) => film.arm.loop ? film.arm.loop.frames * film.arm.loop.times : film.frames, frameOf = (film, i) => film.arm.loop ? film.arm.loop.from + i % film.arm.loop.frames : i;
  const views = (film) => turns || film.arm.turns, TALL = 470;
  // the box of one view. More than one person: they stand next to each other, and the two views lie under each other
  const box = (film) => film.people.length > 1 ? { WIDE: 900, HIGH: 545, FLOOR: 515, down: true } : { WIDE: 450, HIGH: 700, FLOOR: 655 };
  // one view of a film in a box. near = 1.4: closer, then the legs are cut off. (X, Y) = the corner of the box, s = how large
  async function scene(film, i, turn, X, Y, s = 1, near = film.arm.near || 1) {
    const f = frameOf(film, i), { WIDE, HIGH, FLOOR } = box(film), tall = TALL * near * s, view = { turn, tall, above: film.arm.above || 0 }, off = (film.arm.aside || 0) * Math.sin(turn * Math.PI / 180) * tall / 1.7, x = X + WIDE * s / 2 + off, y = Y + (near > 1 ? 95 * s + tall / 2 : FLOOR * s - tall / 2), L = film.arm.loop; g.save(); g.beginPath(); g.rect(X, Y, WIDE * s, HIGH * s); g.clip();
    // a walk stays in the middle, so the floor goes by: short lines that lie still in the room, three for each round
    if (L) { const p = film.people[0], spot = camera(film, f, view).spot, A = p.at[L.from], B = p.at[L.from + L.frames], way = [(B[0] - A[0]) / 3, (B[1] - A[1]) / 3], now = Math.round(Math.hypot(p.at[f][0] - A[0], p.at[f][1] - A[1]) / Math.hypot(...way)), len = Math.hypot(...way), out = [-way[1] / len * .2, way[0] / len * .2]; g.strokeStyle = "#c3cec6"; g.lineWidth = 3 * s; g.lineCap = "round"; for (const side of [-1, 1]) for (let n = now - 6; n <= now + 6; n++) { const q = [0, .5].map((h) => spot([A[0] + way[0] * (n + h) + out[0] * side, A[1] + way[1] * (n + h) + out[1] * side, 0])); g.beginPath(); g.moveTo(x + q[0][0], y + q[0][1]); g.lineTo(x + q[1][0], y + q[1][1]); g.stroke(); } }
    const many = film.people.length, q = await paint(film, f, view, WIDE * s, HIGH * s, film.people.map((_, n) => WIDE * s / 2 + off + (n - (many - 1) / 2) * 172 * s), y - Y); g.drawImage(q.c, X, Y, WIDE * s, HIGH * s); g.restore();
  }

  window.frames = () => pictures(films[0]);
  window.frame = async (i) => { const { HIGH, WIDE, down } = box(films[0]); page(900, down ? 2 * HIGH : HIGH); let n = 0; for (const turn of views(films[0])) { await scene(films[0], i, turn, down ? 0 : n * WIDE, down ? n * HIGH : 0); n++; } return give(.95); };
  const label = (t, x, y, s = 13) => { g.fillStyle = INK; g.font = `${s}px sans-serif`; g.textAlign = "left"; g.fillText(t, x, y); };
  window.look = async () => {
    const film = films[0], n = pictures(film), list = at ? at.map((t) => second(film, t)) : Array.from({ length: 12 }, (_, i) => Math.round((i + .5) * n / 12)), V = views(film), { WIDE, HIGH } = box(film), col = Math.min(6, list.length), rows = Math.ceil(list.length / col), s = at ? 1 : .56, w = Math.round(WIDE * s), h = Math.round(HIGH * s); page(col * w, rows * V.length * h);
    for (let r = 0; r < V.length; r++) for (let i = 0; i < list.length; i++) { const X = i % col * w, Y = (Math.floor(i / col) * V.length + r) * h; await scene(film, list[i], V[r], X, Y, s, zoom || film.arm.near || 1); label(`${(list[i] / film.fps).toFixed(2)} s, ${V[r]}`, X + 6, Y + 16); }
    return give();
  };
  // everything small: a row of six pictures for each film, in its best view, and below them the sheets
  window.all = async () => {
    const s = .4, w = 450 * s, h = 700 * s, F = films.filter((f) => !f.arm.panels && f.people.length < 2), Z = films.filter((f) => f.arm.panels); page(12 * w + 20, Math.ceil(F.length / 2) * h + Math.ceil(Z.length / 4) * 560); let k = 0;
    for (const film of F) { const X0 = k % 2 * (6 * w + 20), Y = Math.floor(k++ / 2) * h, n = pictures(film); for (let i = 0; i < 6; i++) await scene(film, Math.round((i + .5) * n / 6), views(film)[0], X0 + i * w, Y, s); label(`${film.arm.n} ${film.arm.name}`, X0 + 6, Y + 16); }
    const Y0 = Math.ceil(F.length / 2) * h; k = 0; for (const film of Z) { const box = [k % 4 * 545, Y0 + Math.floor(k++ / 4) * 560, 540, 555], P = film.arm.panels, c = P.length > 1 ? 2 : 1, r = Math.ceil(P.length / c), z = Math.min(box[2] / c / 640, box[3] / r / 720); for (let i = 0; i < P.length; i++) await panel(film, P[i], box[0] + i % c * 640 * z, box[1] + Math.floor(i / c) * 720 * z, z, i); label(`${film.arm.n} ${film.arm.name}`, box[0] + 6, box[1] + 16); }
    return give();
  };
  window.stops = async () => {
    const all = films.flatMap((film) => (at || Object.entries(film.arm.show || {}).filter(([k]) => /stop/.test(k)).map(([, t]) => t)).flatMap((t) => views(film).map((turn) => [film, t, turn]))), w = 450, h = 560, col = Math.min(4, all.length); page(col * w, Math.ceil(all.length / col) * h); let i = 0;
    for (const [film, t, turn] of all) { const X = i % col * w, Y = Math.floor(i++ / col) * h; g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip(); await scene(film, second(film, t), turn, X, Y + (film.arm.near ? -30 : 60), 1, zoom || film.arm.near || 1.25); label(`${film.arm.n} ${film.arm.name}, ${t} s, ${turn}`, X + 8, Y + 20, 15); g.restore(); }
    return give();
  };

  // every hand from close by, with what the bones say about it: which arm, do we see the back or the palm, on which side the thumb is
  const kind = (M, s, n = 0) => {
    const J = (k) => M.points["joint." + k + "." + s], H = J("Hand"), I = J("Index1"), Q = J("Little1"), Z = J("Thumb3") || J("Thumb2"), a = I.map((v, i) => v - H[i]), b = Q.map((v, i) => v - H[i]), c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], f = c[2] / Math.hypot(...c) * (s === "R" ? -1 : 1), mid = I.map((v, i) => (v + Q[i]) / 2), dx = Z[0] - mid[0], dy = Z[1] - mid[1];
    return `${s === "R" ? "RIGHT" : "LEFT"} hand, ${f > .5 ? "palm" : f < -.5 ? "back" : f > 0 ? "edge, a little palm" : "edge, a little back"}, thumb ${Math.hypot(dx, dy) < .02 * M.scale ? "in the middle" : Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "on our right" : "on our left" : dy < 0 ? "on top" : "below"}`;
  };
  window.hands = async () => {
    const all = []; for (const film of films) for (const t of at || Object.values(film.arm.show || {})) for (const turn of views(film)) for (let n = 0; n < film.people.length; n++) for (const s of sides || (film.arm.side === "both" ? ["R", "L"] : [film.arm.side])) all.push([film, t, turn, n, s]);
    const w = 330, h = 330, col = Math.min(cols || 6, all.length), big = 1650 * (zoom || 1); page(col * (w + 6), Math.ceil(all.length / col) * (h + 44)); let i = 0;
    for (const [film, t, turn, n, s] of all) {
      const view = { turn, tall: big, above: film.arm.above || 0 }, f = frameOf(film, second(film, t)), X = i % col * (w + 6), Y = Math.floor(i++ / col) * (h + 44), one = { ...film, people: [film.people[n]], arm: { ...film.arm, n: film.arm.n + "h" + n } }, p = one.people[0], M = SkinLive.maps(p.who, { whole: true, turn, above: view.above, tall: 700, person: People.cast[p.who] || People.young[p.who] || People.cast.scarf, move: p, frame: f }), J = (k) => M.points["joint." + k + "." + s], H = J("Hand"), K = J("Middle1"), m = [0, 1].map((k) => (H[k] * .45 + K[k] * .55 - (k ? M.height : M.width) / 2) * big / 700);
      const q = await paint(one, f, view, w, h, [w / 2 - m[0]], h / 2 - m[1], "h"); g.drawImage(q.c, X, Y, w, h); label(`${film.arm.n} ${film.arm.name}${film.people.length > 1 ? ", " + p.who : ""}, ${t} s, ${turn}`, X + 6, Y + h + 16); label(kind(M, s), X + 6, Y + h + 34);
    }
    return give();
  };

  // ---- the sheets: one arm at the end where it stops, the same arm at rest and at the everyday end pale behind it, and the arc round the real joint
  // how large, and where in the box (640 x 720) the joint lies; r = the arc, metres from the joint; say: the number of the end moves so many pixels, or it lies on the hand; big: larger numbers
  const LOOK = { 1: { tall: 690, x: .42, y: .5, r: .42, say: [-58, 14] }, 2: { tall: 690, x: .6, y: .5, r: .42, say: [-58, 8] }, 3: { tall: 740, x: .6, y: .38, r: .4, say: [6, -44] }, 4: { tall: 820, x: .36, y: .44, r: .36 }, 5: { tall: 900, x: .42, y: .6, r: .2, say: [-44, 6] }, 6: { tall: 800, x: .5, y: .5, r: .45, big: 48 }, 7: { tall: 1400, x: .42, y: .5, r: .12, big: 48 }, 8: { tall: 1300, x: .5, y: .5, r: .2, big: 48 } };
  async function panel(film, p, X, Y, s, i) {
    const L = LOOK[film.arm.n], view = { turn: p.view[0], above: p.view[1], tall: L.tall * s }, side = film.arm.side, ARM = new RegExp("^(top\\.arm|cuff|hand)\\." + side), F = p.frames, joint = p.arc.at(-1)[1], j0 = camera(film, F.stop, view)(joint), x = X + L.x * 640 * s - j0[0], y = Y + L.y * 720 * s - j0[1];
    g.save(); g.beginPath(); g.rect(X, Y, 640 * s, 720 * s); g.clip(); const stop = await person(film, F.stop, view, "stop"); put(stop, x, y); const cut = stop.mask(ARM, 1), head = stop.mask(/^(face|nose|neck|ear|eye|hair|scarf|undercap)/, 1); // the pale arms lie behind the arm at its end, and behind the head: a face stays clean
    for (const [k, pale] of [["rest", .34], ["easy", .5]]) { const q = await person(film, F[k], view, k); q.x.globalCompositeOperation = "destination-in"; q.x.drawImage(q.mask(ARM, 3), 0, 0); q.x.globalCompositeOperation = "destination-out"; for (const c of [cut, head]) q.x.drawImage(c, (q.M.width - stop.M.width) / 2, (q.M.height - stop.M.height) / 2); g.globalAlpha = pale; put(q, x, y); g.globalAlpha = 1; }
    const spot = camera(film, F.stop, view).spot, place = ([, from, dir], r) => { const q = spot(from.map((v, n) => v + dir[n] * r)); return [x + q[0], y + q[1]]; }, line = (list, colour, wide) => { g.beginPath(); list.forEach((q, n) => n ? g.lineTo(...q) : g.moveTo(...q)); g.strokeStyle = colour; g.lineWidth = wide * s; g.lineJoin = "round"; g.stroke(); };
    // the arc, from the angles in the file. The shoulder itself goes up and forward a little: the line follows that softly
    let way = p.arc.map((q) => q[1]); for (let k = 0; k < 40; k++) way = way.map((v, n) => n && n < way.length - 1 ? v.map((c, m) => (way[n - 1][m] + 2 * c + way[n + 1][m]) / 4) : v); p = { ...p, arc: p.arc.map((q, n) => [q[0], way[n], q[2]]) };
    const ends = p.arc.map((q) => q[0]), go = Math.sign(ends.at(-1) - ends[0]), at_ = (a) => { const t = (a - ends[0]) / (ends.at(-1) - ends[0]) * (ends.length - 1), n = Math.min(ends.length - 2, Math.floor(t)), w = t - n; return [a, p.arc[n][1].map((v, m) => v + (p.arc[n + 1][1][m] - v) * w), p.arc[n][2].map((v, m) => v + (p.arc[n + 1][2][m] - v) * w)]; };
    const daily = [...p.arc.filter((q) => go * (p.easy - q[0]) > 0), at_(p.easy)], more = [at_(p.easy), ...p.arc.filter((q) => go * (q[0] - p.easy) > 0)]; g.lineCap = "butt";
    line(p.arc.map((q) => place(q, L.r)), PAPER, 15); if (go * (p.stop - p.easy) > .01) line(more.map((q) => place(q, L.r)), SUN, 8); line(daily.map((q) => place(q, L.r)), MINT, 8);
    g.lineCap = "round"; const tick = (q) => { const t = [place(q, L.r - .035 * 560 / L.tall), place(q, L.r + .035 * 560 / L.tall)]; line(t, PAPER, 13); line(t, RED, 7); }; tick(p.arc.at(-1)); if (p.red) tick(p.arc[0]);
    // the numbers: outside the arc. Two that would touch go apart along the arc
    const said = [...(p.red ? [p.from] : []), ...(Math.abs(p.stop - p.easy) > 4 ? [p.easy] : []), p.stop].map((a) => { if (!L.big) return { a, q: place(at_(a), L.r + .085 * 560 / L.tall) }; const m = place(at_(a), 0), q = place(at_(a), L.r), u = q.map((v, n) => (v - m[n]) / Math.hypot(q[0] - m[0], q[1] - m[1])), out = (24 + Math.abs(u[0]) * .8 * L.big + Math.abs(u[1]) * .4 * L.big) * s; return { a, q: q.map((v, n) => v + u[n] * out) }; }), size = L.big || 32; // large numbers: so far out that the whole number is beside the arc
    for (let n = 1; n < said.length; n++) { const [A, B] = [said[n - 1].q, said[n].q], dx = B[0] - A[0], dy = B[1] - A[1], far = Math.hypot(dx / 1.7, dy), more = (size * 1.2 * s - far) / 2; if (more > 0) { const u = [dx / Math.hypot(dx, dy), dy / Math.hypot(dx, dy)], k = more * Math.hypot(dx, dy) / far; A[0] -= u[0] * k; A[1] -= u[1] * k; B[0] += u[0] * k; B[1] += u[1] * k; } }
    if (L.say) said.at(-1).q.forEach((_, m, q) => { q[m] += L.say[m] * s; });
    for (const { a, q } of said) { g.font = `${size * s}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 7 * s; g.strokeStyle = PAPER; g.lineJoin = "round"; const t = Math.round(Math.abs(a)) + "\u00b0"; g.strokeText(t, ...q); g.fillStyle = INK; g.fillText(t, ...q); g.textBaseline = "alphabetic"; }
    g.restore();
  }
  window.limits = async () => { const film = films[0], P = film.arm.panels, c = P.length > 1 ? 2 : 1, r = Math.ceil(P.length / c); page(c * 640, r * 720); for (let i = 0; i < P.length; i++) await panel(film, P[i], i % c * 640, Math.floor(i / c) * 720, 1, i); return give(.95); };
}

const LIST = ["skeleton/rig-data.js", "skeleton/rig.js", "drawing/face.js", "drawing/people.js", "drawing/baby.js", "skin/skin.js", "skin/body.js", "skin/live.js", "skin/things.js", ...whom.flatMap((w) => [`skin/heads/${w}.js`, `skin/bodies/${w}.js`])];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "arms-")), html = path.join(tmp, "page.html"), text = (v) => JSON.stringify(v).replace(/</g, "\\u003c"); let done = 1;
try {
  fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><body>${LIST.map((f) => `<script src="file://${path.join(HERE, "src", f)}"></script>`).join("")}<script>(${inPage})(${text(films)}, ${text({ at: numbers(opt.at), turns: numbers(opt.turns), zoom: +opt.zoom || 0, sides: opt.sides && opt.sides.split(","), cols: +opt.cols || 0 })});</script>`);
  const A = films[0].arm, how = what === "film" ? ["--frames", A.loop ? A.loop.frames * A.loop.times : films[0].frames, "--fps", films[0].fps] : ["--eval", what + "()"];
  done = spawnSync(process.execPath, [path.join(__dirname, "render.js"), html, ...how.map(String), "--parts", opt.parts || "2", "--software", // a graphics card leaves thin lines at the edge of a picture
     "--out", opt.out], { stdio: "inherit" }).status;
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
process.exit(done ?? 1);
