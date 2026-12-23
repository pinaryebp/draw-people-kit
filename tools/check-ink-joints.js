// Looks at every pose and the film of an ink person and says where an arm or a hand does what no person can.
//
// This is a part of node tools/check-ink.js (that one gives it the engine and shows the answer). node tools/check-ink.js --prove = poses of which
// we know the answer: does the check see them? What each word means is at RULES below. The numbers come from docs/joints.md.
//
// How it works. An ink arm is flat: two lengths and two angles. A real arm is not. So for every picture we ask: is there a real arm (shoulder,
// turned upper arm, elbow, turned forearm, all inside their limits) on a body that is turned as much as this one, that looks like this from here?
// We try about a hundred thousand real arms once, and keep the best one for every pair of angles. "length" says how much of the arm we would really see:
// 1 = the picture is exactly right, .6 = a real arm would look 40 percent shorter there, 0 = there is no such arm.
const { El } = require("./look.js"), RAD = Math.PI / 180;

const RULES = {
  arm: "no real arm looks like this from here, or it would look much shorter (error under .5, note under .7)",
  side: "the arm can be there, but the hand can not show this side (palm or back): the forearm turns 88 to one side and 80 to the other",
  wrist: "the hand bends sideways: 20 to the thumb, 35 to the little finger. Only that is seen when we look at a palm or a back",
  elbow: "the elbow is folded further than 147",
  hidden: "more than 70 percent of the hand (note: 30) is behind the body or the head. A hand on a hip or a far arm that hangs may be",
  floor: "the wrist or the held thing is under the floor",
  fast: "the hand or the arm turns faster than an arm can in a jump or a fright (1000 degrees a second)",
};

// ---------- from the drawing to shapes in the order they are painted
const I = [1, 0, 0, 1, 0, 0], mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]], go = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
function matrix(t) { let m = I; for (const [, k, v] of (t || "").matchAll(/(\w+)\(([^)]*)\)/g)) { const n = v.trim().split(/[\s,]+/).map(Number); if (k === "translate") m = mul(m, [1, 0, 0, 1, n[0], n[1] || 0]); else if (k === "scale") m = mul(m, [n[0], 0, 0, n[1] ?? n[0], 0, 0]); else if (k === "rotate") { const c = Math.cos(n[0] * RAD), s = Math.sin(n[0] * RAD), [x, y] = [n[1] || 0, n[2] || 0]; m = mul(mul(mul(m, [1, 0, 0, 1, x, y]), [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -x, -y]); } } return m; }
const cache = new Map();
function outline(d) { // M, L, H, V, C, Q, Z in absolute numbers, that is all the pen writes
  if (cache.has(d)) return cache.get(d); const out = []; let p = [0, 0], cur = null;
  for (const [, c, v] of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) { const n = (v.match(/-?[\d.]+(?:e-?\d+)?/g) || []).map(Number); if (c === "M") { cur = []; out.push(cur); }
    if (c === "M" || c === "L") for (let i = 0; i < n.length; i += 2) cur.push(p = [n[i], n[i + 1]]); if (c === "H") for (const x of n) cur.push(p = [x, p[1]]); if (c === "V") for (const y of n) cur.push(p = [p[0], y]);
    if (c === "C") for (let i = 0; i < n.length; i += 6) { const a = p; for (let k = 1; k <= 4; k++) { const t = k / 4, u = 1 - t; cur.push([0, 1].map((j) => u ** 3 * a[j] + 3 * u * u * t * n[i + j] + 3 * u * t * t * n[i + 2 + j] + t ** 3 * n[i + 4 + j])); } p = [n[i + 4], n[i + 5]]; }
    if (c === "Q") for (let i = 0; i < n.length; i += 4) { const a = p; for (let k = 1; k <= 3; k++) { const t = k / 3, u = 1 - t; cur.push([0, 1].map((j) => u * u * a[j] + 2 * u * t * n[i + j] + t * t * n[i + 2 + j])); } p = [n[i + 2], n[i + 3]]; } }
  if (cache.size < 60000) cache.set(d, out); return out;
}
const inside = (polys, [x, y]) => { let hit = false; for (const q of polys) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) hit = !hit; return hit; };
function shapes(who) {
  const names = new Map(Object.entries(who.parts).map(([k, v]) => [v, k])), list = [];
  (function walk(e, m, part, thing) {
    if (e.style.display === "none" || e.name === "clipPath" || e.name === "defs" || e.a["clip-path"]) return; if (names.has(e)) part = names.get(e); if (/\bthing\b/.test(e.a.class || "")) thing = true; if (+(e.a.opacity ?? 1) < .6) return; m = mul(m, matrix(e.a.transform));
    if (e.name === "path" && e.a.d && e.a.fill !== "none" && +(e.a["fill-opacity"] ?? 1) >= .6) { const polys = outline(e.a.d).map((q) => q.map((p) => go(m, p))); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of polys) for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 - x0 > 3 && y1 - y0 > 3) list.push({ part, thing: !!thing, polys, box: [x0, x1, y0, y1], hand: false, e }); }
    for (const c of e.children) walk(c, m, part, thing);
  })(who.parts.up, I, "up", false); return list;
}
const under = (e, top) => { for (; e; e = e.parentNode) if (e === top) return true; return false; }, holds = (s, p) => p[0] >= s.box[0] && p[0] <= s.box[1] && p[1] >= s.box[2] && p[1] <= s.box[3] && inside(s.polys, p);

// ---------- real arms. In the body: [out to the side of this arm, up, forward]
const ELBOW = 147, lift = (plane) => { // how high the arm goes in this direction. 0 = straight to the side, 90 = to the front, over 90 = across the chest, -90 = back
  const L = [[-90, 50], [-30, 90], [0, 165], [90, 170], [110, 125], [135, 105]]; for (let i = 1; i < L.length; i++) if (plane <= L[i][0]) { const [a, b] = [L[i - 1], L[i]]; return a[1] + (b[1] - a[1]) * (plane - a[0]) / (b[0] - a[0]); } return 0; };
const STEP = 8, N = 360 / STEP, bin = (x, y) => Math.round(((Math.atan2(x, -y) / RAD) + 360) % 360 / STEP) % N; // 0 = down, 90 = to our right, 180 = up
function table(arm, turns) { // turns: how far the body is turned, in degrees, plus = to our right
  const best = Array.from({ length: N * N }, () => [0, 0, 0]); // any side, palm to us, back to us
  const views = turns.map((t) => { const c = Math.cos(t * RAD), s = Math.sin(t * RAD), k = arm === "R" ? -1 : 1; return (v) => [k * c * v[0] + s * v[2], v[1], -k * s * v[0] + c * v[2]]; });
  for (let plane = -90; plane <= 135; plane += 15) for (let e = 0, top = lift(plane); e <= top; e += 7.5) {
    if (!e && plane) continue; const sp = Math.sin(plane * RAD), cp = Math.cos(plane * RAD), se = Math.sin(e * RAD), ce = Math.cos(e * RAD), U = [se * cp, -ce, se * sp], ax = [-sp, 0, cp]; // the axis to lift around
    const swing = (v) => { const d = v[0] * ax[0] + v[2] * ax[2], cr = [ax[1] * v[2] - ax[2] * v[1], ax[2] * v[0] - ax[0] * v[2], ax[0] * v[1] - ax[1] * v[0]]; return v.map((q, i) => q * ce + cr[i] * se + ax[i] * d * (1 - ce)); };
    const out = 70 + 20 * Math.min(1, e / 90), low = Math.max(-75 + 10 * Math.min(1, e / 90), Math.abs(plane) <= 45 ? (e > 95 ? e - 95 : -1e9) : -1e9), us = views.map((w) => w(U));
    for (let r = Math.ceil(low / 10) * 10; r <= out; r += 10) { const cr = Math.cos(r * RAD), sr = Math.sin(r * RAD), spin = ([x, y, z]) => [x * cr + z * sr, y, -x * sr + z * cr];
      for (let b = 0; b <= ELBOW; b += b < 20 ? 5 : 10) { const sb = Math.sin(b * RAD), cb = Math.cos(b * RAD), W = swing(spin([0, -cb, sb])), palm = swing(spin([-1, 0, 0])), thumb = swing(spin([0, sb, cb]));
        views.forEach((w, i) => { const u = us[i], f = w(W), len = Math.min(Math.hypot(u[0], u[1]), Math.hypot(f[0], f[1])); if (len < .15) return; const k = best[bin(u[0], u[1]) * N + bin(f[0], f[1])]; if (len > k[0]) k[0] = len; if (len <= k[1] && len <= k[2]) return;
          const p = w(palm)[2], t = w(thumb)[2]; let hi = -1, lo = 1; for (const q of [-80, -50, -20, 10, 40, 65, 88]) { const z = p * Math.cos(q * RAD) + t * Math.sin(q * RAD); hi = Math.max(hi, z); lo = Math.min(lo, z); } if (hi > .4 && len > k[1]) k[1] = len; if (lo < -.4 && len > k[2]) k[2] = len; }); } } }
  // a drawn angle may be 8 degrees off: that is one box to every side
  return (u, f) => { const a = bin(...u), b = bin(...f), out = [0, 0, 0]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) best[((a + i + N) % N) * N + (b + j + N) % N].forEach((v, n) => out[n] = Math.max(out[n], v)); return out; };
}
const tables = {}, real = (arm, spec) => { const t = spec.turn ? [spec.turn] : spec.front === "L" ? [-35, -50, -70, -90] : [25, 35, 45], k = arm + t; return tables[k] ||= table(arm, t); };

// which side of the hand a drawing shows: 1 = palm (bent fingers), 2 = back (nails, knuckles), 0 = neither, or a new hand that is not in this list yet.
// edge = seen from the thumb side: then the wrist can bend 60 up and down
const SHOWS = { open: 2, palm: 1, rest: 0, "rest back": 2, point: 1, peace: 1, punch: 1, "punch back": 2, thumb: 1, "thumb back": 2, fist: 1, pinch: 2, ok: 1, handle: 1, "handle back": 2, phone: 2, together: 2, hook: 2, "hook palm": 1 }, EDGE = new Set(["pinch", "rest"]);

function look(Ink, who, spec, geometry = true, film = false) {
  const v = who.now, found = [], say = (rule, s, what, size, bad) => found.push({ rule, arm: s, what, size: +size.toFixed(2), bad });
  const list = geometry ? shapes(who) : [];
  for (const s of ["R", "L"]) {
    const a = spec.arms[s], arm = v["arm" + s] || 0, elbow = v["elbow" + s] || 0, wrist = v["wrist" + s] || 0, kind = v["hand" + s] || "rest", dir = (d) => [a.out * Math.sin(d * RAD), -Math.cos(d * RAD)], [len, palm, back] = real(s, spec)(dir(arm), dir(arm + elbow)), side = SHOWS[kind] ? (SHOWS[kind] === 1 ? palm : back) : 1, least = v["near" + s] > .02 ? .15 : .7; // near: the arm comes towards us, so it must look shorter
    if (Math.abs(elbow) > 145 && film) continue; // in a film: the arm folds in front of the chest, the engine draws that shorter
    if (len < least) say("arm", s, `arm ${Math.round(arm)}, elbow ${Math.round(elbow)}: length ${len.toFixed(2)}`, .7 - len, len < .5);
    else if (side < least) say("side", s, `${kind} shows the ${SHOWS[kind] === 1 ? "palm" : "back"} at arm ${Math.round(arm)}, elbow ${Math.round(elbow)}: ${side.toFixed(2)}, the other side ${(SHOWS[kind] === 1 ? back : palm).toFixed(2)}`, .7 - side, side < .5);
    if (Math.abs(elbow) > ELBOW) say("elbow", s, `elbow ${Math.round(elbow)}`, Math.abs(elbow) - ELBOW, true);
    const toThumb = -a.out * wrist * (Ink.hands[kind].of === s ? 1 : -1), most = EDGE.has(kind) ? 60 : toThumb > 0 ? 20 : 35; if (Math.abs(toThumb) > most) say("wrist", s, `${Math.round(Math.abs(toThumb))} to the ${toThumb > 0 ? "thumb" : "little finger"}, ${most} is the most`, Math.abs(toThumb) - most, Math.abs(toThumb) > most + 10);
    if (!geometry) continue;
    const top = who.parts["arm" + s], hand = top.children[0], mine = list.filter((q) => under(q.e, hand) && !q.thing), last = list.findIndex((q) => under(q.e, top)), later = list.slice(last).filter((q) => !under(q.e, top));
    const x0 = Math.min(...mine.map((q) => q.box[0])), x1 = Math.max(...mine.map((q) => q.box[1])), y0 = Math.min(...mine.map((q) => q.box[2])), y1 = Math.max(...mine.map((q) => q.box[3])); let n = 0, gone = 0; const by = {};
    for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) { const p = [x0 + (i + .5) * (x1 - x0) / 14, y0 + (j + .5) * (y1 - y0) / 14]; if (!mine.some((q) => holds(q, p))) continue; n++; const c = later.find((q) => holds(q, p)); if (c) { gone++; by[c.part] = (by[c.part] || 0) + 1; } }
    if (gone > n * .3) { const at = Object.keys(by).sort((p, q) => by[q] - by[p])[0], onHip = elbow < -45 && at !== "head"; if (!onHip) say("hidden", s, `${Math.round(100 * gone / n)} percent of the hand is behind ${at}`, gone / n, gone > n * .7 && !(at !== "head" && Math.abs(arm) < 25 && Math.abs(elbow) < 25)); }
    const low = Math.max(...list.filter((q) => under(q.e, hand)).map((q) => q.box[3])) - spec.stands[1]; if (low > 12) say("floor", s, `${Math.round(low)} under the floor`, low, low > 25);
  }
  return found;
}

function check(Ink, people) {
  const rows = [];
  for (const n of people) {
    const spec = Ink.cast[n]; if (!spec) throw Error(`There is no "${n}". There is: ${Object.keys(Ink.cast).join(", ")}`); const who = Ink.person(n, new El("g")), add = (where, list) => { for (const q of list) rows.push({ who: n, pose: where, ...q }); };
    for (const p of who.poses) add(p, look(Ink, who.pose(p), spec));
    // the film: joints in every picture (quick), what is hidden four times a second. A change from one pose to the next can go through a bad place
    const long = spec.film ? spec.film.loop || Math.max(...spec.film.do.map((q) => q[0])) + 1 : 0, worst = new Map(); let was = null;
    for (let i = 0; i < long * 24; i++) { who.at(i / 24); const v = who.now, now = { ...v }; if (was) for (const s of ["R", "L"]) for (const k of ["arm", "elbow"]) { const turn = Math.abs((now[k + s] || 0) - (was[k + s] || 0)), speed = Math.min(turn, 360 - turn) * 24; if (speed > 1000 && !(k === "elbow" && Math.max(Math.abs(now[k + s] || 0), Math.abs(was[k + s] || 0)) > 110)) { // an arm that folds in front of the chest: its flat angle jumps, the real arm does not
        const key = "fast" + s + k, r = { rule: "fast", arm: s, what: `${k} ${Math.round(speed)} degrees a second at ${(i / 24).toFixed(2)} s`, size: speed / 1000, bad: speed > 1400 }; if (!(worst.get(key)?.size >= r.size)) worst.set(key, r); } }
      was = now; for (const q of look(Ink, who, spec, false, true)) { const key = q.rule + q.arm; q.what += ` at ${(i / 24).toFixed(2)} s`; if (!(worst.get(key)?.size >= q.size)) worst.set(key, q); } }
    const known = (q) => rows.some((r) => r.who === n && r.rule === q.rule && r.arm === q.arm && r.size >= q.size - .03); add("(film)", [...worst.values()].filter((q) => !known(q)));
  }
  return rows;
}

// poses a person can try in front of a mirror. [what, arm, elbow, wrist, hand, the rule it must break or ""]. The body is turned a little to our right
function prove(Ink) {
  const T = [
    ["the right arm hangs", 8, -6, 0, "rest", ""], ["waves beside the head, palm to us", 74, 100, 0, "palm", ""], ["the arm straight out to the side", 90, 0, 0, "palm", ""], ["straight up", 165, 5, 0, "palm", ""],
    ["hand on the hip, elbow out", 50, -100, 0, "rest", ""], ["hand on the heart", 25, -115, 0, "open", ""], ["fist up beside the head", 60, 118, 0, "punch", ""], ["the forearm bends back over the head", 150, 80, 0, "palm", ""],
    ["the hand on the other shoulder", -30, -110, 0, "open", ""], ["arm half up and the forearm folds down and out", 130, -80, 0, "palm", "arm"], ["elbow up at the side, forearm across to the back of the neck and down the other side", 120, 145, 0, "palm", ""], ["elbow folded past its end", 60, 160, 0, "palm", "elbow"],
    ["the palm tips 50 to the thumb", 74, 100, 50, "palm", "wrist"], ["the palm tips 15 to the thumb", 74, 100, 15, "palm", ""], ["the palm tips 50 to the little finger", 74, 100, -50, "palm", "wrist"], ["the back of the hand tips 30 to the little finger", 74, 100, 30, "open", ""],
  ], spec = Ink.cast.teyze, who = Ink.person("teyze", new El("g")); let wrong = 0;
  for (const [what, arm, elbow, wrist, hand, must] of T) { who.pose("stand"); Object.assign(who.now, { armR: arm, elbowR: elbow, wristR: wrist, handR: hand }); const got = look(Ink, who, spec, false).filter((q) => q.arm === "R" && q.bad).map((q) => q.rule), ok = must ? got.includes(must) : !got.length; if (!ok) wrong++; console.log(`${ok ? "right" : "WRONG"}  ${what}: ${got.join(", ") || "possible"}${ok ? "" : ", it should be " + (must || "possible")}`); }
  // the same for what hides what: [what, who, pose, the rule or ""]
  const G = [["both hands hang", "boss", "stand", ""], ["the far hand hangs behind the coat", "redhead", "stand", "hidden"], ["a hand at the mouth, behind the chin", "teyze", { pose: "oh no", nearR: 0 }, "hidden"], ["the same, in front of the face", "teyze", "oh no", ""], ["hand on the hip, elbow seen", "chef", "hips", ""], ["a bag on an arm that hangs low", "granny", { pose: "stand", armR: 5, elbowR: 0, handR: "hook", holdR: "bag" }, "floor"]];
  for (const [what, n, pose, must] of G) { const w = Ink.person(n, new El("g")); w.pose(pose); const got = look(Ink, w, Ink.cast[n]).map((q) => q.rule), ok = must ? got.includes(must) : !got.length; if (!ok) wrong++; T.push(0); console.log(`${ok ? "right" : "WRONG"}  ${what}: ${got.join(", ") || "nothing"}${ok ? "" : ", it should be " + (must || "nothing")}`); }
  console.log(`\n${T.length - wrong} of ${T.length} right.`); return wrong;
}

module.exports = { RULES, check, prove };
