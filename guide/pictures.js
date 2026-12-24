// Draws every picture of the field guide, straight from the code. One part at a time:
//   await pictures("hands")   ->  { "hand/fist palm": { w, h, jpg }, ... }      Object.keys(PARTS) = all parts
// Lists (hands, movements, feelings, settings) are read from the code, so something new gets its picture by itself.
const MINT = "#e9f3f1", CREAM = "#fbf6ea", INKED = "#21161a", CAST = People.cast, R = Math.PI / 180;
let OUT = {}, count = 0;

// one picture. svg = its drawing in w x h, over = what is painted on top of it (names, lines), sharp = pixels for one unit
async function shot(name, w, h, svg, { bg = MINT, over, sharp = 2, q = .86 } = {}) {
  const c = document.createElement("canvas"); c.width = w * sharp; c.height = h * sharp; const g = c.getContext("2d", { willReadFrequently: true }); // without this Chrome sometimes leaves a thin line at the edge of a drawing
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  if (svg) g.drawImage(await Engine.picture(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * sharp}" height="${h * sharp}" viewBox="0 0 ${w} ${h}">${svg}</svg>`), 0, 0);
  if (over) { g.scale(sharp, sharp); g.lineCap = g.lineJoin = "round"; await over(g); }
  OUT[name] = { w, h, jpg: c.toDataURL("image/jpeg", q).split(",")[1] };
}
const cell = (x, w, h, svg) => `<svg x="${x}" y="0" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`;
const write = (g, text, x, y, size = 15, align = "center", col = INKED) => { g.font = `400 ${size}px Grandstander, Arial`; g.textAlign = align; g.fillStyle = col; g.fillText(text, x, y); };

// ---- people
const awake = (s) => ({ ...s, face: { ...s.face, "blink.L": 0, "blink.R": 0 } });
const plain = (who, more = {}) => Act.play({ size: who.tall, style: "calm", rest: 0, walk: { face: 0 }, look: [[0, 0]], act: [], mood: [[0, { smile: .45 }]], tune: { seed: 3 }, ...more }, 8);
const still = (who, more, t = 1) => awake(plain(who, more).at(t));
// a whole person of 1 metre = K pixels, feet at x, y
const whole = (who, x, y, K, s, more = {}) => { const k = K * who.tall; return Flat.person(who, { x, y, size: k, turn: s.turn, pose: s.pose, face: s.face, id: "p" + count++, eye: { y: y - 1.2 * k, far: 7, x }, sharp: 3, ...(s.tuck ? { tuck: s.tuck } : {}), ...more }); };
// only the head. tall = how many metres fit in the height of the picture, turn = the whole person turns
const head = (who, w, h, s, { turn = 0, tall = .46, up = 1.5, more = {} } = {}) => { const K = h / tall * who.tall, a = turn * R; return Flat.person(who, { x: w / 2 - Math.sin(a) * .06 * K, y: h * .5 + up * K, size: K, turn: s.turn + turn, pose: s.pose, face: s.face, id: "h" + count++, hands: false, sharp: 2, ...more }); };
const change = (who, key, value) => { const q = JSON.parse(JSON.stringify(who)), K = key.split("."), z = K.pop(); K.reduce((a, k) => (a[k] ??= {}), q)[z] = value; return People.make(q); };

// ---- hands
const mixed = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const SKIN = { skin: "#f0bd97", dark: "#cb8a63", light: "#f8d3b6" }; SKIN.ink = SKIN.line = mixed(mixed(SKIN.skin, Face.tones(SKIN.skin).edge, .62), "#3a1a1c", .38); // the same warm line as on a whole person (src/drawing/flat.js)
const hand = (g, x, y, size, pose, view, { half = 1.25, centre } = {}) => { const v = HandRig.view(view), c = Hand.draw(pose, { ...v, armLength: 3, half, centre: centre || [v.f[0] * .72, v.f[1] * .72], px: Math.round(size * 2) * 3, fine: 3, unit: 60, line: 2.6, colours: SKIN }); g.imageSmoothingQuality = "high"; g.drawImage(c, x, y, size, size); };
// only a right arm with its sleeve, the wrist on a fixed spot of the picture. The hand goes to a place by itself (src/skeleton/reach.js). No target: it waves
const arm = async (name, p, target, { turn = 0, K = 470, w = 150, h = 170, at = [75, 98], spots, over }) => { const s = target ? still(p) : still(p, { act: [[0, "wave", { arm: "R" }]] }, 1.6), pose = target ? Reach.arm(s.pose, "R", target).pose : s.pose, k = K * p.tall, o = (x, y, spots) => ({ x, y, size: k, turn, pose, face: s.face, eye: { y: y - 1.2 * k, far: 7, x }, id: "w" + count++, sharp: 4, ...(spots ? { spots } : {}) }), [x, y] = Flat.parts(p, o(0, 0)).joints["wrist-right"], L = Flat.parts(p, o(at[0] - x, at[1] - y, spots)); await shot(name, w, h, L.defs + L.arms.right.svg, { over }); };

// ---- a movement as a row of moments
async function strip(name, times, { w = 118, h = 212, K = 100, side = 0, follow = true, floor = h - 14, extra = () => ({}), who }, play) {
  let q = ""; times.forEach((t, i) => { const s = play.at(t); q += cell(i * w, w, h, whole(who, w / 2 + (follow ? 0 : s.x * K) + side, floor + (follow ? 0 : s.z * K * .2), K, s, extra(s, w / 2 + side, floor))); });
  await shot(name, w * times.length, h, q, { sharp: 1.6, over: (g) => { g.strokeStyle = "#ffffff"; g.lineWidth = 3; for (let i = 1; i < times.length; i++) { g.beginPath(); g.moveTo(i * w, 0); g.lineTo(i * w, h); g.stroke(); } } });
}
const spread = (from, long, n = 6) => Array.from({ length: n }, (_, i) => from + long * (i + .35) / n);

// ---- what is on a page
const FRIENDS = Object.entries(CAST), who = (i) => FRIENDS[i % FRIENDS.length][1];
const PARTS = {
  async people() {
    const w = 1000, h = 360, K = 175; await shot("friends", w, h, FRIENDS.map(([, p], i) => whole(p, w * (i + .5) / FRIENDS.length, h - 22, K, still(p, { rest: 1 + i, look: [[0, (3 - i) * 8]], act: i === 1 ? [[0, "wave", { for: 9, arm: "R" }]] : [] }, 1.6))).join(""));
    for (const [n, p] of FRIENDS) await shot("friend/" + n, 150, 330, whole(p, 75, 312, 165, still(p, { rest: "easy" }, 1.6)));
  },
  async body() {
    const p = CAST.bun, s = still(p), w = 430, h = 560, K = 300, at = { x: w / 2, y: h - 22, size: K, turn: 0, pose: s.pose, face: s.face, eye: { y: h - 22 - 1.2 * K, far: 7 }, sharp: 3 }, P = Flat.parts(p, { ...at, id: "b" }), J = P.joints;
    const names = ["head", "neck", "chest", "shoulder-left", "elbow-left", "wrist-left", "hips", "hip-left", "knee-left", "ankle-left", "toe-left"];
    await shot("joints", w, h, `<g opacity=".5">${Flat.person(p, { ...at, id: "b2" })}</g>${P.bones}`, { over: (g) => { for (const n of names) { const [x, y] = J[n], Y = y + (n === "toe-left" ? 12 : n === "hips" ? -6 : n === "hip-left" ? 15 : n === "wrist-left" ? -3 : 0), left = ["head", "neck", "chest", "hips"].includes(n), X = left ? 96 : w - 92; g.strokeStyle = "#e8503a"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + (left ? -7 : 7), y); g.lineTo(X + (left ? 4 : -4), Y); g.stroke(); write(g, n.replace("-left", ""), X, Y + 5, 15, left ? "right" : "left"); } } });
    // the same person against a ruler, from the front and from the side
    const W = 560, H = 520, k = 270, floor = H - 24;
    const flat = (x, turn, id) => Flat.person(p, { x, y: floor, size: k, turn, pose: s.pose, face: s.face, id, sharp: 3 });
    // how tall somebody of size 1 really is: the highest dot of paint without a camera, hair and scarf included
    const tall = {}; for (const [n, q] of FRIENDS) { const c = document.createElement("canvas"); c.width = 800; c.height = 1000; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(await Engine.picture(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000">${Flat.person(q, { x: 400, y: 980, size: 500, turn: 0, pose: still({ ...q, tall: 1 }).pose, face: still(q).face, id: "t" + count++, hands: false })}</svg>`), 0, 0); const D = g.getImageData(0, 0, 800, 1000).data; let y = 0; while (y < 980 && !D.slice(y * 3200, y * 3200 + 3200).some((v, i) => i % 4 === 3 && v > 60)) y++; tall[n] = Math.round((980 - y) / 5); }
    OUT.tall = tall;
    await shot("ruler", W, H, flat(230, 0, "r1") + flat(420, 90, "r2"), { over: (g) => { for (let cm = 0; cm <= 180; cm += 10) { const y = floor - cm / 100 * k; g.strokeStyle = cm % 50 ? "#c9dbd6" : "#8fb3ab"; g.lineWidth = 1; g.globalAlpha = .55; g.beginPath(); g.moveTo(62, y); g.lineTo(W - 14, y); g.stroke(); g.globalAlpha = 1; write(g, cm + "", 52, y + 5, 13, "right", "#6a5a58"); } } });
    const D = { torso: [0, 0], neck: [0, -10], hips: [0, 30], head: [0, -44], upperarm: [48, 8], forearm: [80, 42], hand: [102, 68], thigh: [24, 60], shin: [28, 94], shoe: [34, 122] }, w3 = 520, h3 = 656, o = { x: w3 / 2, y: 514, size: 270, turn: 0, pose: s.pose, face: s.face, eye: { y: 514 - 1.2 * 270, far: 7 }, sharp: 3 }, L = Flat.parts(p, { ...o, id: "l" }), show = Object.keys(L.pieces).filter((n) => !/^hair/.test(n));
    const off = (n) => { const [a, side] = n.split("-"), d = D[a]; return [d[0] * (side === "right" ? -1 : 1), d[1]]; };
    await shot("loose", w3, h3, L.defs + show.map((n) => `<g transform="translate(${off(n)})">${L.pieces[n].svg}</g>`).join(""), { over: (g) => { for (const n of show) { const [x, y] = L.pieces[n].at, d = off(n), X = x + d[0], Y = y + d[1]; g.strokeStyle = "#e8503a"; g.lineWidth = 1.6; g.beginPath(); g.arc(X, Y, 5, 0, 7); g.moveTo(X - 9, Y); g.lineTo(X + 9, Y); g.moveTo(X, Y - 9); g.lineTo(X, Y + 9); g.stroke(); } } });
  },
  // the same person from the 8 main sides
  async sides() { for (const n of ["bun", "scarf", "broad"]) { const p = CAST[n], s = still(p, { rest: "easy" }, 1.6); for (const turn of [0, 45, 90, 135, 180, -135, -90, -45]) await shot(`side/${n} ${turn}`, 116, 196, whole(p, 58, 184, 96, { ...s, turn: s.turn + turn }), { sharp: 2 }); } },
  // every slider at its two ends and every choice there is, from People.CHOICES. Whole person for the body, half for clothes, the head for the rest
  async settings() {
    const base = CAST.long, from = { "portrait.hair": CAST.long, hijab: CAST.scarf, bun: CAST.bun, beard: change(CAST.quiff, "portrait.beard", "full") };
    for (const [key, c] of Object.entries(People.CHOICES)) {
      if (!["Hair", "Face", "Body", "Clothes", "Shape"].includes(c.tab)) continue;
      const need = c.only, p = !need ? /beard/.test(key) ? CAST.quiff : key === "portrait.age" || key === "portrait.freckles" ? change(CAST.bun, "portrait.freckles", 0) : key === "portrait.loose" ? CAST.bun : key === "waist" || key === "hips" ? CAST.long : base : need[1].includes("hijab") && need[1].length === 1 ? from.hijab : need[0] === "portrait.beard" ? from.beard : need[0] === "portrait.glasses" ? change(base, "portrait.glasses", "round") : need[1].length === 1 && need[1][0] === "bun" ? from.bun : base;
      const values = c.type === "slide" ? [c.from, c.to] : c.type === "dots" ? [] : c.of.map((q) => q[0]);
      for (const v of values) {
        const q = change(p, key, v), name = `set/${key}/${v}`, turn = /noseOut/.test(key) ? 90 : /noseLong|portrait\.knot/.test(key) ? 40 : 0;
        if (/^(hand|thumb)/.test(key)) await arm(name, q, null, { K: 540, at: [72, 121] }); // a hand that waves: only a free hand shows all four
        else if (c.tab === "Body" && key !== "headSize") await shot(name, 120, 236, whole(q, 60, 224, 116, still(q)), { sharp: 1.8 });
        else if (c.tab === "Clothes") { const low = key !== "knit", K = 300; await shot(name, 150, 190, whole(q, 75, low ? 172 : 172 + 150 * 1.62, low ? (key === "turnup" ? 330 : 178) : 300 * .95, still(q))); }
        else await shot(name, 130, 130, head(q, 130, 130, still(q), { turn, tall: c.tab === "Shape" ? .36 : .46, up: c.tab === "Shape" ? 1.52 : 1.5 }));
      }
    }
  },
  async heads() {
    for (const [n, p] of [["bun", CAST.bun], ["scarf", CAST.scarf], ["broad", CAST.broad]]) for (const turn of [0, 20, 40, 60, 135, 180]) await shot(`head/${n} ${turn}`, 150, 160, head(p, 150, 160, still(p), { turn, tall: .49, up: 1.525 }));
    for (const [n, look] of [["down", [0, -30]], ["up", [0, 24]]]) await shot("head/nod " + n, 150, 160, head(CAST.bun, 150, 160, still(CAST.bun, { look: [[0, ...look]] }, 4)));
    await shot("head/tilt", 150, 160, head(CAST.bun, 150, 160, still(CAST.bun, { act: [[1, "tilt", { for: 6 }]] }, 2.2)));
    // the dots of the lines that can be pulled, as in Toonbox
    for (const turn of [0, 35, 90]) { const dots = [], svg = head(CAST.long, 240, 230, still(CAST.long), { turn, tall: .4, up: 1.51, more: { points: dots } }); await shot("pull/" + turn, 240, 230, svg, { over: (g) => { for (const d of dots) { g.beginPath(); g.arc(d.at[0], d.at[1], 3, 0, 7); g.fillStyle = "#e8503a"; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1; g.stroke(); } } }); }
    // the dots of a whole person, from the front and from the side, and the four dots of a hand
    const red = (g, at, r = 2.6) => { g.beginPath(); g.arc(at[0], at[1], r, 0, 7); g.fillStyle = "#e8503a"; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1; g.stroke(); };
    for (const turn of [0, 90]) { const p = CAST.long, dots = [], s = still(p); await shot("pull/body " + turn, 240, 520, whole(p, 120, 505, 290, { ...s, turn: s.turn + turn }, { points: dots }), { over: (g) => { for (const d of dots) if (Face.LINES[d.line].body || /^(neck|nape)$/.test(d.line)) red(g, d.at, 2.4); } }); }
    { const p = CAST.long, spots = [], w = 300; await arm("pull/hand", p, { at: [.31, .1, .45], elbow: [.6, 1, -.2], point: [0, 0, 1], palm: [0, 1, 0], hand: "open" }, { K: 760, w, h: 230, at: [150, 170], spots, over: (g) => { for (const { hand: side, does: [n], at: [x, y] } of spots) if (side === "R") { red(g, [x, y], 5); const left = n === "handThick"; write(g, n, n === "handSize" ? x - 8 : x + (left ? -11 : 11), n === "handSize" ? y - 11 : y + 5, 15, left ? "right" : n === "handSize" ? "center" : "left"); } } }); }
    // the pieces of a head, each alone in its own place
    // somebody who has that piece: loose hair behind the ears for some, a beard for another
    const of = { "hair-back": CAST.long, beard: change(CAST.quiff, "portrait.beard", "full") }, w = 150, h = 150, o = { x: w / 2, y: h * .57, unit: .5, line: 1.6 };
    for (const n of Face.PIECES) { const look = { ...(of[n] || CAST.bun).portrait, glasses: "round" }, face = { eyes: 1, smile: .3, turn: n === "hair-shadow" ? 60 : 0 }, all = Face.draw(face, look, { ...o, id: "fa" + count++ }), one = Face.draw(face, look, { ...o, id: "fo" + count++, only: [n] }); await shot("piece/" + n, w, h, `<g opacity=".16">${all.back}${all.front}</g>${one.back}${one.front}`); }
  },
  // every control of a face at its two ends
  async controls() {
    const look = { ...CAST.bun.portrait, freckles: 0 }, w = 120, h = 120, o = { x: w / 2, y: h * .5, unit: .5, line: 1.6 };
    for (const [n, ends] of Object.entries(CONTROLS)) for (const v of ends) { const near = !["turn", "nod", "tilt", "eyes"].includes(n), f = Face.draw({ eyes: 1, smile: 0, ...(n === "tongue" ? { jaw: .5 } : {}), [n]: v }, look, near ? { ...o, unit: .62, y: h * .42, id: "c" + count++ } : { ...o, unit: .44, y: h * .54, id: "c" + count++ }); await shot(`control/${n} ${v}`, w, h, f.back + f.front); }
  },
  async feelings() {
    let i = 0; for (const name of Object.keys(Face.FEELINGS)) { const p = who(i++); for (const turn of [0, 35]) await shot(`feeling/${name} ${turn}`, 150, 160, head(p, 150, 160, still(p, { mood: [[0, name, { mirror: turn > 20 }]] }, 3), { turn, tall: .43, up: 1.53 })); }
    for (const [list, all] of [["still", Face.MOUTHS], ["film", Talk.SHAPES]]) for (const [n, m] of Object.entries(all)) { const p = CAST.long, s = still(p, { mood: [] }), face = list === "still" ? { ...m } : (() => { const f = { ...s.face }; Talk.onto(f, [[0, { cues: [[0, n], [9, "X"]] }]], 3); return f; })(); await shot(`mouth/${list} ${n}`, 130, 120, head(p, 130, 120, { ...s, face }, { tall: .2, up: 1.475 })); }
  },
  async hands() {
    for (const n of HandRig.names()) { const pose = HandRig.pose(n); await shot("hand/" + n, 206, 96, "", { over: (g) => { for (const [i, turn] of [[0, 180], [1, 0]]) hand(g, i * 104, 0, 102, pose, { turn }, { half: 1.36, centre: [0, .76] }); } }); }
    for (const turn of [0, 45, 90, 135, 180, -135, -90, -45]) await shot("hand turn/" + turn, 130, 130, "", { over: (g) => hand(g, 0, 0, 130, HandRig.pose("relax"), { turn }, { half: 1.42, centre: [0, .72] }) });
    for (let i = 0; i <= 5; i++) await shot("count/" + i, 130, 130, "", { over: (g) => hand(g, 0, 0, 130, HandRig.count(i), { turn: 180 }, { half: 1.42, centre: [0, .72] }) });
    for (const [k, slim] of [[0, -.6], [.1, .55], [.4, .55], [1, .55]]) await shot("knuckles/" + k, 206, 96, "", { over: (g) => { for (const [i, n] of [[0, "open"], [1, "fist"]]) hand(g, i * 104, 0, 102, HandRig.pose(n, slim), { turn: 0, slim, knuckles: k, age: k === 1 ? .9 : k === .4 ? .5 : 0 }, { half: 1.36, centre: [0, i ? .55 : .76] }); } });
    const B = HandRig.LIMITS; for (const [n, vals, turn] of [["bend", [B.bend[0], 0, B.bend[1]], 90], ["sideways", [B.sideways[0], 0, B.sideways[1]], 0]]) for (const v of vals) await shot(`wrist/${n} ${v}`, 150, 150, "", { over: (g) => hand(g, 0, 0, 150, HandRig.pose("wave"), { turn, [n]: v }, { half: 1.7, centre: [n === "bend" ? Math.sin(v * R) * -.6 : 0, .35] }) });
    // the bones of the fingers on top of the hand: joint 0 of a finger is its root, then 1, 2 and the tip
    await shot("hand bones", 330, 330, "", { over: (g) => { const pose = HandRig.pose("open"), S = 330, half = 1.32, up = .8, at = (i) => { const q = Hand.joint(pose, i, { ...HandRig.view({ turn: 180 }), unit: 1 }); return [S / 2 + q[0] * S / 2 / half, S / 2 + (q[1] + up) * S / 2 / half]; }; hand(g, 0, 0, S, pose, { turn: 180 }, { half, centre: [0, up] });
      g.globalAlpha = .55; g.fillStyle = MINT; g.fillRect(0, 0, S, S); g.globalAlpha = 1;
      for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) { const a = at(f * 4 + k), b = at(f * 4 + k + 1); g.strokeStyle = "#e8503a"; g.lineWidth = 3; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); for (const q of [a, b]) { g.beginPath(); g.arc(...q, 4, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2; g.stroke(); } const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]); write(g, k + 1, x - (b[1] - a[1]) / l * 11, y + (b[0] - a[0]) / l * 11 + 5, 15); } } });
    for (const [thing, q] of Object.entries(HandRig.HOLD)) await shot("hold/" + thing, 170, 170, "", { over: (g) => { const o = { side: "R", thing, turn: q.turn, tilt: 10 }, pose = HandRig.pose(q.pose), v = HandRig.view(o), [x, y] = Hand.spot(pose, v.thing, [0, 0, 0], { ...v, unit: 1 }); hand(g, 0, 0, 170, pose, o, { half: 1.7, centre: [x * .6, -y * .6 + .1] }); } });
  },
  // the same wrists on whole arms with sleeves, and how people stand
  async arms() {
    const near = async (name, p, plan, t, turn = 0, tall = 1.2, up = 1.18, w = 200, h = 230) => { const s = still(p, plan, t), K = h / tall; await shot(name, w, h, whole(p, w / 2, h * .5 + up * K * p.tall, K, { ...s, turn: s.turn + turn })); };
    let i = 0; for (const n of ["wave", "show", "hip", "heart", "front", "cross", "fold", "cheeks"]) await near("arm/" + n, who(i++), { act: [[0, n, { arm: "R", for: 9 }]] }, 2.4);
    // the forearm stands up and we see its edge. As far as a wrist bends easily
    { const [palm, back] = Joints.LIMITS.wrist.back.easy; for (const [n, b] of [["to the back", back], ["straight", 0], ["to the palm", palm]]) await arm("sleeve/" + n, CAST.quiff, { at: [.27, .24, .42], elbow: [.3, 1, -.4], point: [0, -Math.sin(b * R), Math.cos(b * R)], palm: [0, Math.cos(b * R), Math.sin(b * R)], hand: "wave" }, { turn: 75, K: 420, w: 170, at: [85, 92] }); }
    // every kind of cuff and sleeve: the forearm stands up, the palm to us
    for (const [n, p, more] of [["knit", CAST.long, {}], ["hoodie", CAST.quiff, { knit: "hoodie" }], ["hem", CAST.long, { knit: "none" }], ["normal", CAST.long, {}], ["long", CAST.long, {}], ["pushed", CAST.long, {}]]) await arm("cuffs/" + n, { ...p, ...more, [/^(knit|hoodie|hem)$/.test(n) ? "cuff" : "sleeve"]: n }, { at: [.31, .1, .45], elbow: [.6, 1, -.2], point: [0, 0, 1], palm: [0, 1, 0], hand: "open" }, {});
    // every place a hand can go to by its name
    for (const [n, t] of Object.entries(Reach.TARGETS)) { const p = who(i++), s = still(p, {}, 1.6), both = REACH[n] === "both", turn = /^(reachOut|shake)$/.test(n) ? 60 : 0, K = 150, k = K * p.tall; let pose = Reach.arm(s.pose, "R", n).pose; if (both) pose = Reach.arm(pose, "L", n).pose; await shot("reach/" + n, 180, 170, whole(p, /^(point|thisWay)$/.test(n) ? 118 : turn ? 66 : 92, n === "high" ? 10 + 2.08 * k : 50 + 1.42 * k, K, { ...s, pose, turn: s.turn + turn })); }
    for (const n of Object.keys(Act.rests)) { const p = who(i++); await shot("rest/" + n, 140, 300, whole(p, 70, 284, 150, still(p, { rest: n }, 2))); }
  },
  async legs() {
    for (const n of Object.keys(Act.styles)) { const p = who(Object.keys(Act.styles).indexOf(n)), s = Act.styles[n], play = Act.play({ size: p.tall, style: n, walk: { from: [-6, 0], to: [6, 0] }, look: [], act: [], mood: [[0, { smile: .5 }]], tune: { seed: 3 } }, 14); await strip("walk/" + n, Array.from({ length: 7 }, (_, i) => 4 + 2 * s.time * i / 6), { who: p, w: 116 }, play); }
    const p = CAST.bun, K = 400; for (const [n, turn] of [["front", 0], ["half", 40], ["side", 90], ["back", 180]]) await shot("shoes/" + n, 200, 170, whole(p, n === "half" || n === "side" ? 84 : 100, 134, K, { ...still(p), turn }, { hands: false }));
  },
  async gestures() {
    const HOLD = { write: { R: "pen", L: "pad" }, read: "openBook", look: "phone", drink: "mug", eat: "apple", carry: "mug", show: "mug" }; let i = 0;
    for (const [n] of Act.CHOICES.act.of) { const p = who(i++), long = SECONDS[n] || 3, hold = HOLD[n]; const near = ["hi", "nod", "tilt", "chin", "laugh"].includes(n) ? { K: 330, floor: 90 + 1.52 * 330 * p.tall } : n === "tiptoe" ? { K: 300, floor: 136, face: 90 } : { K: 128, side: 12, floor: 96 + 1.22 * 128 * p.tall }; // close enough to see what moves
      await strip("move/" + n, spread(1, long, 5), { who: p, w: 150, h: 156, ...near }, { at: (t) => awake(Act.play({ size: p.tall, style: "calm", rest: 0, walk: { face: near.face || 0 }, look: [[0, near.face || 0]], mood: [[0, { smile: .45 }]], tune: { seed: 3 }, act: [[1, n, { arm: "R" }]], ...(hold ? { hold } : {}) }, 12).at(t)) }); }
  },
  async moves() { await recorded(0, 11); },
  async moves2() { await recorded(11, 99); },
  async things() {
    for (const [what] of Act.CHOICES.hold.of) { const p = CAST.long, bag = ["bag"].includes(what), act = { phone: "look", card: "show", book: "read", pad: "read", pen: "write" }[what], hold = what === "pen" ? { R: "pen", L: "pad" } : what, s = still(p, { hold, act: act ? [[0, act, { arm: "R", for: 9 }]] : [] }, 2.4), K = 245; await shot("thing/" + what, 170, 230, whole(p, what === "card" ? 118 : 85, bag ? 330 : 90 + 1.18 * K, bag ? K : K, s)); }
  },
  async ink() {
    for (const n of Object.keys(Ink.cast)) await inked("ink/" + n, 200, 190, (s) => Ink.person(n, s, { x: 100, y: 178, tall: 146 }).pose("start", .06));
    const names = Object.keys(Ink.cast); let i = 0; for (const p of Object.keys(Ink.poses)) await inked("ink pose/" + p, 200, 180, (s) => Ink.person(names[i++ % names.length], s, { x: 100, y: 168, tall: 138 }).pose(p, .06));
    // the poses that only one person has: the first one after start
    for (const n of names) { const own = Object.keys(Ink.cast[n].poses).filter((q) => q !== "start")[0]; if (own) await inked("ink own/" + n, 200, 180, (s) => Ink.person(n, s, { x: 100, y: 168, tall: 138 }).pose(own, .06)); }
    const k0 = (s, h, t, x, y, z) => { const k = Ink.hands[h], g = Ink.el("g", { transform: `translate(${x + (Math.abs(k.seen) === 90 ? -Math.sign(k.seen) * (k.of === "R" ? 70 : -70) * z : 0)} ${k.seen === 180 ? y - 370 * z : k.seen === 90 && t ? y - 300 * z : k.seen ? y - 230 * z : y - 90 * z}) scale(${k.of === "R" ? z : -z} ${z}) rotate(${k.seen || 0})` }, s); k.draw(g, "#f3b68a", t ? (q) => Ink.things[t].draw(q) : null); };
    for (const h of Object.keys(Ink.hands)) await inked("ink hand/" + h, 120, 130, (s) => k0(s, h, "", 60, 150, .36));
    for (const [t, q] of Object.entries(Ink.things)) await inked("ink thing/" + t, 120, 150, (s) => k0(s, q.hand, t, t === "mug" ? 74 : 60, t === "cane" ? 92 : 156, /cane|long/.test(t) ? .15 : .26));
  },
  async film() {
    const f = Shots.film(STORY), draw = async (name, t, shape, w) => { const c = document.createElement("canvas"); await f.draw(c, t, { shape }); const h = Math.round(w * c.height / c.width), z = document.createElement("canvas"); z.width = w * 2; z.height = h * 2; const g = z.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, z.width, z.height); OUT[name] = { w, h, jpg: z.toDataURL("image/jpeg", .86).split(",")[1] }; };
    for (const s of STORY.shots) await draw("shot/" + s.at, s.at + (s === STORY.shots[0] ? 2.05 : 1.2), STORY.shape, 170);
    for (const shape of ["tall", "wide", "square"]) await draw("shape/" + shape, 2.05, shape, { tall: 170, wide: 380, square: 240 }[shape]);
  },
};
async function recorded(a, b) {
  const FACE = { walk: 90, run: 90, bow: 50, "pick up": 60, "sit down": 45, "kick a ball": 65, "show the way": 0 }; let i = a;
  for (const m of Moves.list.slice(a, b)) { const p = who(i++), face = FACE[m.name] || 0, seat = !!m.seat, stay = !!m.loop, play = Moves.play({ move: m.name, start: .4, size: p.tall, face, ...(stay ? { stay: true } : {}) }, m.seconds + 1.2);
    await strip("recorded/" + m.name, spread(stay ? .6 : .4, m.seconds, 5), { who: p, w: 146, h: 190, K: 86, side: 0, extra: (s, X, Y) => { const more = {}; if (seat) { more.seat = Moves.stool(m.name, { x: X, y: Y, size: 86, tall: p.tall, turn: face, eye: { y: Y - 1.2 * 86 * p.tall, far: 7, x: X } }); } return more; } }, { at: (t) => awake(play.at(t)) }); }
}
async function inked(name, w, h, make) { const s = Ink.el("svg", { viewBox: `0 0 ${w} ${h}`, width: w, height: h }); document.body.appendChild(s); make(s); const q = new XMLSerializer().serializeToString(s); s.remove(); await shot(name, w, h, `<g>${q}</g>`, { bg: CREAM }); }

// CONTROLS (the ends of every face control) SECONDS (how long every gesture takes) and REACH (one arm or both) come from guide/tables.js, through the tool
let CONTROLS = {}, SECONDS = {}, REACH = {}, STORY = null;
async function pictures(part, given = {}) {
  ({ CONTROLS = {}, SECONDS = {}, REACH = {}, STORY = null } = given); OUT = {};
  await Rig.ready; const f = new FontFace("Grandstander", "url(font/grandstander.woff2)", { weight: "100 900" }); document.fonts.add(await f.load());
  await PARTS[part](); return btoa(unescape(encodeURIComponent(JSON.stringify(OUT))));
}
// every loose part of a person: its own drawing, tight round it, and where it belongs
async function loose(name) {
  await Rig.ready; const who = CAST[name], W = 1200, H = 1900, size = 900, y = 1780, s = still(who), P = Flat.parts(who, { x: W / 2, y, size: size * who.tall, turn: 0, pose: s.pose, face: s.face, eye: { y: y - 1.2 * size * who.tall, far: 7 }, sharp: 6, id: name }), r1 = (v) => Math.round(v * 10) / 10;
  const box = document.createElementNS("http://www.w3.org/2000/svg", "svg"); box.setAttribute("width", W); box.setAttribute("height", H); document.body.appendChild(box);
  const defs = new Map(); box.innerHTML = P.defs; for (const d of box.querySelectorAll("defs > *")) defs.set(d.id, d.outerHTML);
  const needed = (svg) => { const got = new Set(), todo = [svg]; while (todo.length) for (const m of todo.pop().matchAll(/(?:url\(["']?#|href=["']#)([^)"']+)/g)) if (defs.has(m[1]) && !got.has(m[1])) { got.add(m[1]); todo.push(defs.get(m[1])); } return [...got].map((k) => defs.get(k)).join(""); };
  const files = {}, order = [];
  for (const [n, p] of Object.entries(P.pieces)) {
    const [x, y0, w, h] = await ink(p.svg, needed(p.svg)); if (!w) continue;
    files[n + ".svg"] = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="${x} ${y0} ${w} ${h}"><defs>${needed(p.svg)}</defs><g id="${n}">${p.svg.replace(/ href="data:/g, ' xlink:href="data:')}</g></svg>\n`;
    order.push({ name: n, file: n + ".svg", x, y: y0, width: w, height: h, turns_around: p.at.map(r1) });
  }
  box.remove(); return btoa(unescape(encodeURIComponent(JSON.stringify({ files, order, joints: P.joints, width: W, height: H, floor: y, metre: r1(size * who.tall) }))));
  // where there is paint: the drawing is painted once and its own edge is read from the pixels (a clipped line counts only where one sees it)
  async function ink(svg, d) { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(await Engine.picture(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${d}</defs>${svg}</svg>`), 0, 0); const D = g.getImageData(0, 0, W, H).data; let a = W, b = H, z = -1, e = -1; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (D[(j * W + i) * 4 + 3] > 8) { if (i < a) a = i; if (i > z) z = i; if (j < b) b = j; if (j > e) e = j; } return z < 0 ? [0, 0, 0, 0] : [a - 3, b - 3, z - a + 7, e - b + 7]; }
}
