// Makes the tables ELBOW in src/skeleton/acting.js (acts) and moves.js (recorded moves): how far the elbow turns out of the way when a forearm would point straight at us.
//   node tools/make-elbows.js                  every act, 3 to 15 minutes. Writes the table
//   node tools/make-elbows.js clap "read book" only these; the others stay as they are
//   node tools/make-elbows.js clap --look      shows what it found and writes nothing
//   node tools/make-elbows.js clap --json      prints the lists and writes nothing
// Run it again after a change of a pose in ARM, TWO or USE, or of the place of a thing in flat.js. Then look at the act yourself, and run tools/check-joints.js.
//
// How: the hand stays where it is. For every 15 degrees that the chest is turned to us, and for the way up, the hold and the way down, it tries every turn of the elbow and takes the smallest one, out rather than in (an elbow that goes in lies on the body), that shows a third of the forearm.
// A real body comes first. A turn that brings a shoulder, elbow, forearm or wrist (joints.js) further past its limit than it is without the turn costs more than any stub: then the forearm stays short. The same for a turn
//   that throws the elbow up (a wing), lays the forearm on its own upper arm, turns the thing in the hand away from where it looked, or changes a cuff that lay under the hand into a round disc over it (flat.js, sleeve).
// It looks at four people, slim to broad, and at the act the other way round. Neighbours in the table lie near each other, so an elbow never jumps while somebody turns.
const fs = require("fs"), path = require("path"), Kit = require("./kit.js"), args = process.argv.slice(2), only = args.filter(a => !a.startsWith("--")), FILE = path.join(__dirname, "..", "src", "skeleton", "acting.js");
const kit = Kit.load(), { Act, Moves, Joints, People, look } = kit, R = Math.PI / 180;
const WANT = .40, LEAST = 1 / 3, FPS = 24, N = 12, TRY = Array.from({ length: 19 }, (_, i) => (i - 9) * 7.5), PHASES = 3; // WANT is a little more than a third: people differ, and somebody at the edge of the picture is seen a little from the side
const CAP = { peek: 22, hearts: 15, write: 20 }, STILL = /^show /, SKIP = /^cross$/; // chosen by eye: more than this and the elbows stand out like short wings. STILL: somebody who shows a thing holds it as posed, or we no longer see it. SKIP: in crossed arms a turn only shows a hidden hand or cuff behind the other arm, for 3 parts of 100 more

const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, lim = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const flat = (d, f) => unit(d.map((v, i) => v - f[i] * dot(d, f))), turn = (a, b) => Math.acos(lim(dot(a, b), -1, 1)) / R;
// how far a point lies from the line a-b, in the picture
const off = (p, a, b) => { const d = sub(b, a), t = lim(dot(sub(p, a), d) / (dot(d, d) || 1), 0, 1); return Math.hypot(...p.map((v, i) => v - a[i] - d[i] * t)); };
// how much the cuff lies as a disc over the hand (flat.js: turnAt, front, fz). Only an arm that holds something keeps its cuff over the hand
const disc = (held, toUs, seen) => { if (!held || toUs <= 0) return 0; const at = held === "type" ? .42 : /mugHandle|pen/.test(held) ? .8 : .3, by = held === "type" ? .05 : .1 + .1 * at * at; return ss(-1, 1, (seen / toUs - at) / by) * ss(.25, .6, toUs * ss(.7, .98, toUs)); };

function solve([key, plan, arms, role]) {
  // for once the table holds its own names, so every picture tells how much each part counts in it
  const move = plan.move, kept = Act.ELBOW[key], PART = ["up", "on", "down"], still = !plan.act && !move; if (move) Moves.ELBOW[move].forEach((q, i) => { q[2] = { L: PART[i * 2], R: PART[i * 2] }; }); else Act.ELBOW[key] = { L: PART, R: PART };
  const cap = CAP[key] || 45, DEG = Array.from({ length: 19 }, (_, i) => (i - 9) * 5).filter(d => Math.abs(d) <= cap), VARIANTS = [["bun", 0], ["quiff", 0], ["strong", 0], ["silver", 0], ["bun", 1], ["quiff", 1]], res = {};
  const plays = VARIANTS.map(([name, other]) => { const who = People.cast[name], [, p, on] = other ? Kit.turned([key, plan, arms]) : [key, plan, arms]; return { who, other, on, go: (move ? Moves : Act).play({ size: who.tall, style: "calm", ...(move ? { face: 0 } : { rest: 0 }), look: [[0, 0]], ...p }, 9) }; });
  for (const s of arms) {
    const F = [];
    for (const { who, other, on, go } of plays) { const o = s === "L" ? "R" : "L", arm = !other ? s : arms.length > 1 ? o : on[0], m = arm === "L" ? 1 : -1;
      for (let i = 0; i <= (still ? 3 : 8.5) * FPS; i++) {
        const p = go.at(i / FPS), own = p.pose.Elbow[arm], w = PART.map(n => own.reduce((v, [l, k]) => l === n ? v + k : v, 0)), others = own.filter(([l]) => typeof l !== "string"); if (!w.some(v => v > .02) || i % (w[1] > .999 ? 3 : 1)) continue; // in the hold every third picture is enough
        const q = { ...p, pose: { ...p.pose, Elbow: {} } }, T = kit.box.Rig.where(q.pose, "Chest")[0], r = T.rest, front = [0, 1, 2].map(k => -(T.m[k] * r[1] + T.m[4 + k] * r[5] + T.m[8 + k] * r[9])), face = Math.atan2(front[0], -front[1]), known = Joints.measure(q.pose);
        // flat.js itself turns the elbow, so the hand of an arm that holds nothing comes along as it will in the drawing
        const all = TRY.map(d => look(who, d ? { ...q, pose: { ...q.pose, Elbow: { [arm]: [[Array(N).fill(d), 1]] } } } : q)), A0 = all[(TRY.length - 1) / 2][arm], d0 = flat(A0.d, A0.f), past = all.map(b => Joints.past(Joints.drawn(q.pose, b, known), arm)), was = past[(TRY.length - 1) / 2];
        const body = all.map((b, j) => { const A = b[arm]; let v = 0; for (const n in past[j]) { const more = past[j][n] - Math.max(0, was[n] || 0); if (more > .5) v += 5000 + 60 * more; } const up = A.E[2] - A0.E[2], d = turn(flat(A.d, A.f), d0); return v + 1500 * Math.max(0, up - .04) ** 2 + .8 * Math.max(0, d - (A.held ? 10 : 35)); });
        // what the picture shows when the chest is turned to `az`, on the arm's own side. One place in the table is for two sides, front and back: a cuff is looked at from the front
        const at = Array.from({ length: N }, (_, n) => { const a = -m * n * 15 * R - face, cam = [-Math.sin(a), -Math.cos(a), 0], flat2 = v => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[2]], S2 = flat2(A0.S), H2 = flat2(A0.H), see = all.map(b => { const A = b[arm], c = dot(unit(sub(A.H, A.E)), cam), E2 = flat2(A.E), seen = Math.sqrt(Math.max(0, 1 - c * c)); return { seen, disc: disc(A.held, Math.cos(a) < 0 ? -c : c, seen), on: off(H2, S2, E2) + off(H2.map((v, i) => (v + E2[i]) / 2), S2, E2) }; }), Z = see[(TRY.length - 1) / 2];
          return { seen: see.map(v => v.seen), bad: see.map((v, j) => body[j] + 400 * Math.max(0, v.disc - Math.max(Z.disc, .15)) + 150 * Math.max(0, Math.min(Z.on, .09) - v.on - .012)) }; });
        F.push({ w, others, at });
      } }
    const on = (list, v) => { const x = (v - TRY[0]) / 7.5, j = lim(Math.floor(x), 0, TRY.length - 2), k = lim(x - j, 0, 1); return list[j] * (1 - k) + list[j + 1] * k; };
    const pulls = / |^type$/.test(key) ? 2.5 : .12; // with something in the hand an elbow that goes in pulls the thing along
    const inward = az => ({ 0: key === "peek" ? 200 : 12, 15: 12, 30: 4, 45: 4, 150: 1, 165: 12 })[az] || .35; // seen from the front an elbow that goes in makes a narrow, hugging person, most of all in the hold.
    const swing = (f, d, n) => f.others.reduce((v, [l, k]) => v + l[n] * k, d[0] * f.w[0] + d[1] * f.w[1] + d[2] * f.w[2]);
    const short = Array.from({ length: N }, (_, n) => F.some(f => on(f.at[n].seen, swing(f, [0, 0, 0], n)) < .3)); // where nearly a third is to be seen anyway nothing has to change, it only may not get less
    const cost = (d, n) => { let v = 0; for (const f of F) { const deg = swing(f, d, n), s = on(f.at[n].seen, deg), need = short[n] ? WANT : Math.min(WANT, on(f.at[n].seen, swing(f, [0, 0, 0], n))), k = f.w[1] > .98 ? .4 : 1; v += k * (400 * Math.max(0, need - s) ** 2 + 150 * Math.max(0, Math.min(LEAST + .02, need) - s) + pulls * Math.max(0, -deg) + on(f.at[n].bad, deg)); } return v / plays.length + .002 * d.reduce((t, q) => t + q * q, 0) + inward(n * 15) * d.reduce((t, q, i) => t + Math.max(0, -q) * (i === 1 ? 1 : .2), 0) + .015 * d[1] ** 2 + .003 * ((d[0] - d[1]) ** 2 + (d[1] - d[2]) ** 2) + .1 * (Math.max(0, -d[0] * d[1]) + Math.max(0, -d[1] * d[2])); };
    // the best few of all combinations for every direction (way up and way down do not touch each other: given the hold, each is chosen alone), then the ring of 12 directions with small steps between neighbours
    const holds = STILL.test(key) ? [0] : DEG, cand = Array.from({ length: N }, (_, n) => { const L = []; for (const h of holds) { const ups = still ? [0] : DEG, one = p => ups.map(u => [cost(p === 0 ? [u, h, 0] : [0, h, u], n), u]); const base = cost([0, h, 0], n), U = one(0), D = one(2); for (const [cu, u] of U.sort((a, b) => a[0] - b[0]).slice(0, 6)) for (const [cd, d] of D.sort((a, b) => a[0] - b[0]).slice(0, 6)) L.push([cu + cd - base, [u, h, d]]); } return L.sort((a, b) => a[0] - b[0]).slice(0, 120); });
    const step = (p, q) => p.reduce((t, v, i) => t + ((v - q[i]) / 15) ** 2 + (Math.abs(v - q[i]) > 30 ? 30 * (Math.abs(v - q[i]) - 30) / 10 : 0), 0);
    let best = [Infinity]; const start = cand.reduce((b, c, i) => c[0][0] < cand[b][0][0] ? i : b, 0); // begin where it is easiest
    for (const first of cand[start].slice(0, 6)) { let row = cand[start].map(c => c === first ? [c[0], [c[1]]] : [Infinity, [c[1]]]); for (let k = 1; k < N; k++) row = cand[(start + k) % N].map(c => { let b = [Infinity]; for (const r of row) { const v = r[0] + step(r[1].at(-1), c[1]); if (v < b[0]) b = [v, r[1]]; } return [b[0] + c[0], [...(b[1] || []), c[1]]]; }); for (const r of row) { const v = r[0] + step(r[1].at(-1), first[1]); if (v < best[0]) best = [v, r[1]]; } }
    const ring = Array(N); best[1].forEach((d, k) => ring[(start + k) % N] = d); const name = role || s;
    res[name] = Array.from({ length: PHASES }, (_, p) => ring.map(d => d[p])).map(l => l.some(v => v) ? l : 0);
    if (args.includes("--look")) for (const [n, d] of ring.entries()) { const az = n * 15, least = z => Math.round(100 * Math.min(...F.map(f => on(f.at[n].seen, z ? swing(f, d, n) : 0)))); if (least(0) < 34 || d.some(v => v)) console.log(key, name, String(az > 180 ? az - 360 : az).padStart(5), "seen", least(0), "->", least(1), "elbow", d.join(" "), "body", +Math.max(...F.map(f => on(f.at[n].bad, swing(f, d, n)))).toFixed(1)); }
  }
  // straight from the front both arms are seen alike: one elbow may not stand out much more than the other
  if (res.L && res.R) for (let p = 0; p < PHASES; p++) { const l = res.L[p]?.[0] || 0, r = res.R[p]?.[0] || 0; if (l > r + 5 && l > 0) res.L[p][0] = Math.max(0, r + 5); if (r > l + 5 && r > 0) res.R[p][0] = Math.max(0, l + 5); }
  if (kept) Act.ELBOW[key] = kept; else delete Act.ELBOW[key]; const some = Object.values(res).some(v => v.some(l => l)); return some ? { R: res.R || [0, 0, 0], ...(res.L ? { L: res.L } : {}) } : null;
}
// the two parts of a move are the way up and the way down of its table
function result(key, move, r) { if (!move) return r ? (table[key] = r) : delete table[key]; Moves.ELBOW[move].forEach((q, i) => { q[2] = {}; for (const s of ["L", "R"]) if (r?.[s]?.[i * 2]) q[2][s] = r[s][i * 2]; }); }
const table = Act.ELBOW; for (const k in table) if (SKIP.test(k)) delete table[k];
const asked = Kit.acts(kit).filter(a => !SKIP.test(a[0])).filter(a => !only.length || only.includes(a[0]) || !args.includes("--json") && only.includes(a[0].split(" ")[0]));
if (args.includes("--look")) asked.forEach(solve);
else if (args.includes("--json")) for (const a of asked) console.log(JSON.stringify([a[0], solve(a)]));
else (async () => { // some acts at the same time, each in its own program
  const todo = [...asked]; await Promise.all(Array.from({ length: Math.max(1, Math.min(4, require("os").cpus().length >> 2)) }, async () => { for (let a; a = todo.shift();) { const out = await new Promise((ok, no) => require("child_process").execFile(process.execPath, [__filename, a[0], "--json"], (e, s) => e ? no(e) : ok(s))), [key, r] = JSON.parse(out); result(key, a[1].move, r); console.log(key, r ? "done" : "nothing to do"); } }));
  save();
})();
const write = (file, was, text) => { const code = fs.readFileSync(file, "utf8"); if (!was.test(code)) throw Error("the table ELBOW is no longer in " + file); fs.writeFileSync(file, code.replace(was, () => text)); }, short = v => JSON.stringify(v).replace(/"/g, "").replace(/\b0\./g, ".");
function save() {
  write(FILE, / const ELBOW=\{[^;]*\};/, ` const ELBOW={${Object.entries(table).map(([k, v]) => `\n  ${/^\w+$/.test(k) ? k : JSON.stringify(k)}:${short(v)}`).join(",")}};`);
  write(path.join(path.dirname(FILE), "moves.js"), / const ELBOW=\{[^;]*\};/, ` const ELBOW={${Object.entries(Moves.ELBOW).map(([k, v]) => `${/^\w+$/.test(k) ? k : JSON.stringify(k)}:${short(v)}`).join(",")}};`);
}
