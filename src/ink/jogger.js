// The jogger. Kilometre one of ten. All legs, tongue out, very new shoes. He looks to our right. His right arm (R, on our left) is in front.
Ink.add("jogger", {
 colours: { skin: "#f0b590", vest: "#f2c230", number: "#ffffff", shorts: "#d8473f", shoes: "#3f8fd0", socks: "#ffffff", hair: "#a8642e", band: "#d8473f" },
 draw(all, colours, K) {
 const { el, part, line } = K, G = {}, B = K.blush(all), { skin: SK, vest: VE, number: NU, shorts: ST, shoes: SO, socks: SC, hair: HA, band: BA } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 610, cy: 1213, rx: 200, ry: 19, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 for (const [x, k] of [[656, 1], [520, 1]]) { part(lg, [[x, 840], [x + 58, 840], [x + 54, 940], [x + 62, 976], [x + 50, 1010], [x + 54, 1080], [x + 46, 1140], [x + 6, 1140], [x + 2, 1080], [x + 8, 1010], [x - 2, 976], [x + 4, 940]], SK, { tone: K.LINE, w: 8.5, rim: [10, 0], inside: (c) => { line(c, [[x + 14, 966], [x + 32, 958], [x + 48, 968]], 5); line(c, [[x + 16, 992], [x + 32, 1000], [x + 46, 992]], 5); } }); part(lg, [[x, 1084], [x + 54, 1084], [x + 50, 1170], [x + 2, 1170]], SC, { w: 8, rim: [8, 0], inside: (c) => { for (const y of [1098, 1112]) line(c, [[x - 6, y], [x + 60, y]], 6, "#d8473f"); } }); K.shoe(lg, x - 12, 1213, 168, SO, 1, { sole: "#f6f2e6", laces: "#fff", high: .56 }); }
 part(lg, [[616, 780], [736, 780], [748, 900], [738, 932], [636, 936], [622, 880]], ST, { rim: [10, -8], inside: (c) => line(c, [[728, 790], [736, 930]], 8, "#fff") }); part(lg, [[496, 780], [630, 780], [620, 880], [602, 936], [500, 932], [486, 900]], ST, { rim: [14, -8], inside: (c) => line(c, [[516, 790], [506, 930]], 8, "#fff") });
 const bd = g("body", up);
 part(bd, [[572, 470], [650, 470], [660, 580], [700, 610], [612, 660], [520, 610], [562, 580]], SK, { tone: K.LINE, dark: .32, w: 8.5, shade: [[[540, 460], [690, 460], [690, 556], [540, 580]]], inside: (c) => line(c, [[628, 530], [636, 556], [626, 580]], 5) });
 part(bd, [[540, 590], [562, 640], [612, 672], [664, 640], [684, 590], [716, 600], [714, 660], [738, 730], [730, 840], [612, 858], [496, 840], [488, 730], [512, 660], [508, 600]], VE, { rim: [16, -10], inside: (c) => { line(c, [[512, 780], [524, 800], [518, 830]], 5); line(c, [[720, 780], [708, 806]], 5); } });
 part(bd, [[556, 706, 1], [676, 700, 1], [680, 794, 1], [560, 800, 1]], NU, { w: 6.5 }); line(bd, [[584, 736], [598, 726], [600, 774]], 11); el("ellipse", { cx: 642, cy: 749, rx: 15, ry: 23, fill: "none", stroke: K.INK, "stroke-width": 9 }, bd);
 g("armR", up);
 const hd = g("head", up);
 K.ear(hd, 504, 420, 40, SK);
 part(hd, [[524, 280], [612, 250], [704, 280], [730, 370], [726, 460], [700, 540], [632, 580], [560, 550], [518, 466], [508, 370]], SK, { tone: K.LINE, rim: [16, -12], inside: (c) => { el("ellipse", { cx: 562, cy: 458, rx: 44, ry: 38, fill: B }, c); el("ellipse", { cx: 714, cy: 454, rx: 24, ry: 36, fill: B }, c); } });
 const face = g("face", hd);
 K.eye(G, face, "eL", 578, 398, 38, 42, SK, { pupil: 12 }); K.eye(G, face, "eR", 686, 396, 32, 40, SK, { pupil: 12 });
 K.brows(G, face, [[572, 330], [694, 328]], 34, 9, HA);
 const mo = g("mouth", face); // the tongue has its own plans
 { const q = el("g", { "data-mouth": "own" }, mo); part(q, [[596, 510], [650, 520], [706, 504], [700, 540], [652, 556], [606, 542]], "#6d1826", { w: 7.5, inside: (c) => el("path", { d: "M586 500L650 510L716 494V514L650 530L588 520Z", fill: "#fffdf4" }, c) }); part(q, [[614, 536], [664, 534], [676, 570], [664, 612], [636, 618], [618, 590]], "#ee7b86", { w: 7, rim: [6, -6], inside: (c) => line(c, [[640, 540], [646, 590]], 4.5, "#b8434f") }); }
 K.nose(G, face, 652, 452, 36, SK, B, 1, 1.9);
 const cap = g("cap", hd);
 part(cap, [[506, 350], [488, 290], [500, 230], [476, 200], [530, 204], [540, 160], [586, 188], [626, 144], [654, 190], [706, 164], [704, 212], [754, 214], [730, 254], [742, 330], [620, 300]], HA, { w: 9, rim: [12, -10], inside: (c) => { for (const p of [[[540, 260], [548, 220], [560, 200]], [[610, 260], [622, 210], [630, 180]], [[676, 260], [686, 220], [700, 200]]]) line(c, p, 5, "#d99a5c"); } });
 part(cap, [[494, 296], [610, 264], [738, 292], [742, 336], [612, 308], [494, 344]], BA, { w: 9, rim: [8, -6], inside: (c) => line(c, [[490, 320], [612, 286], [746, 314]], 7, "#fff") });
 const dr = g("sweat", hd); for (const [x, y, r] of [[462, 300, 16], [440, 364, 13], [476, 240, 12], [776, 300, 14]]) part(dr, [[x, y - r * 1.5, 1], [x + r * .8, y], [x + r * .5, y + r * .8], [x - r * .5, y + r * .8], [x - r * .8, y]], "#bfe6f2", { w: 5 });
 return G;
 },
 mouth: .8, chin: [578], stands: [610, 1213], head: 140,
 spots: { up: [612, 850], legs: [612, 1212], head: [612, 572], sweat: [600, 300], cap: [612, 310], eL: [578, 398], eR: [686, 396], eLp: [578, 398], eRp: [686, 396], brows: [632, 330], browR: [572, 330], browL: [694, 328], mouth: [652, 528], nose: [652, 440] },
 arms: {
  R: { shoulder: [508, 640], out: -1, upper: 150, fore: 142, wide: [64, 54, 46], hand: .86, colour: "skin", cuff: "band", loose: "rest", raised: "palm", places: { hip: [456, 800], heart: [588, 750], mouth: [566, 590] } },
  L: { shoulder: [716, 638], out: 1, upper: 148, fore: 138, wide: [62, 52, 44], hand: .84, colour: "skin", cuff: "band", line: 8.5, loose: "rest", raised: "palm", places: { hip: [796, 764], heart: [650, 750], mouth: [694, 590] } },
 },
 shut: { eL: 36, eR: 30 },
 controls: Ink.usual({ far: [12, 10] }),
 marks: (G, v) => G.sweat.setAttribute("opacity", v.mouth === "own" || v.eyes > .1 ? 1 : 0),
 rest: { browTurn: 1.4, armR: 34, elbowR: 100, wristR: 0, handR: "fist", holdR: "bottle", armL: 36, elbowL: 96, wristL: 0, handL: "punch", holdL: "", mouth: "own" },
 poses: {
  start: {},
  "how far is it?": { eyes: .2, brows: -12, mouth: "o", armL: 60, elbowL: 80, handL: "palm" },
  "I can do this": { armR: 70, elbowR: 100, armL: 70, elbowL: 100, holdR: "", handR: "punch", mouth: "laugh", browTurn: .5, lean: -3 },
  "just resting": { toL: "hip", handL: "rest back", lean: 8, headDown: 8, blink: 1, armR: 16, elbowR: 0, mouth: "own" },
  "hello, neighbour": { armL: 64, elbowL: 108, handL: "palm", mouth: "smile", eyes: -.1 },
 },
 film: { do: [[0, "start"], [.9, "hello, neighbour", .2], [2.2, "how far is it?", .15], [3.6, "just resting", .4], [5, "I can do this", .2]], blink: [.4, 1.8, 5.8], loop: 6.4 },
});
