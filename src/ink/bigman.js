// The big man on holiday. Flowers on his shirt, sauce on his chin, and no plans at all. He looks to our right. His right arm (R, on our left) is in front.
Ink.add("bigman", {
 colours: { skin: "#e8a57c", shirt: "#2f9aa8", flowers: "#ffd35c", shorts: "#e9dcc0", sandals: "#8a4a2c", hair: "#6b4430", hat: "#f0d79a", band: "#e8574a" },
 draw(all, colours, K) {
 const { el, part, line, flower, INK } = K, G = {}, B = K.blush(all), { skin: SK, shirt: SH, flowers: FL, shorts: ST, sandals: SA, hair: HA, hat: HT, band: BA } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 606, cy: 1213, rx: 290, ry: 24, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 for (const x of [650, 486]) { part(lg, [[x + 4, 1080], [x + 86, 1080], [x + 76, 1150], [x + 120, 1176], [x + 134, 1200], [x + 8, 1202], [x + 2, 1150]], SK, { tone: K.LINE, w: 8.5, rim: [12, -6], inside: (c) => { for (const k of [104, 116]) line(c, [[x + k, 1184], [x + k + 2, 1200]], 4); } }); part(lg, [[x - 4, 1196], [x + 140, 1196], [x + 142, 1214], [x - 6, 1214]], SA, { w: 7.5 }); part(lg, [[x + 62, 1154], [x + 88, 1160], [x + 96, 1204], [x + 60, 1204]], SA, { w: 7 }); }
 part(lg, [[612, 960], [814, 960], [796, 1070], [780, 1124], [636, 1130], [622, 1070]], ST, { rim: [14, -10], tone: "#6a4a3a" }); part(lg, [[396, 960], [628, 960], [610, 1070], [594, 1130], [450, 1124], [424, 1070]], ST, { rim: [20, -10], tone: "#6a4a3a", inside: (c) => { line(c, [[470, 1050], [500, 1064], [540, 1056]], 4.5); } });
 const bd = g("body", up);
 part(bd, [[470, 930], [606, 960], [748, 930], [764, 1000], [690, 1040], [606, 1050], [520, 1040], [452, 1000]], SK, { tone: K.LINE, w: 9, rim: [14, -14], inside: (c) => { line(c, [[616, 1010], [622, 1020], [614, 1028]], 6); } }); // the shirt gave up here
 part(bd, [[514, 590], [606, 572], [702, 590], [800, 680], [858, 830], [850, 968], [740, 1000], [606, 990], [470, 1000], [354, 968], [348, 830], [414, 680]], SH, { rim: [34, -16], tone: "#0f2a4a", w: 10, pattern: (c) => { for (const [x, y, r] of [[410, 760, 30], [470, 660, 26], [390, 900, 28], [500, 850, 32], [560, 740, 26], [560, 940, 26], [690, 700, 28], [660, 820, 30], [770, 780, 28], [800, 910, 28], [700, 930, 28], [600, 640, 22]]) flower(c, x, y, r, FL, "#e8574a"); }, inside: (c) => { line(c, [[606, 600], [612, 760], [606, 990]], 6); } });
 for (const y of [720, 800, 880]) el("circle", { cx: 622, cy: y, r: 9, fill: "#fff", stroke: INK, "stroke-width": 4.5 }, bd);
 part(bd, [[526, 566], [606, 612], [588, 670], [534, 650], [492, 606]], SH, { w: 8, rim: [8, -8], tone: "#0f2a4a" }); part(bd, [[690, 566], [612, 612], [634, 670], [686, 650], [722, 606]], SH, { w: 8, rim: [8, -8], tone: "#0f2a4a" });
 g("armR", up);
 const hd = g("head", up);
 K.ear(hd, 456, 424, 42, SK);
 part(hd, [[474, 310], [560, 276], [688, 276], [758, 314], [780, 400], [796, 484], [764, 560], [686, 598], [606, 606], [526, 598], [450, 562], [426, 486], [448, 400]], SK, { tone: K.LINE, rim: [22, -14], inside: (c) => { part(c, [[420, 440], [480, 470], [520, 512], [600, 506], [700, 504], [752, 466], [800, 430], [820, 640], [420, 640]], "#6b4430", { w: 0 }).setAttribute("opacity", ".2"); el("ellipse", { cx: 506, cy: 474, rx: 54, ry: 42, fill: B }, c); el("ellipse", { cx: 762, cy: 470, rx: 32, ry: 40, fill: B }, c); line(c, [[516, 574], [606, 590], [704, 572]], 6); } });
 part(hd, [[460, 340], [500, 322], [506, 372], [490, 416], [468, 410], [452, 376]], HA, { w: 7 });
 const face = g("face", hd);
 K.eye(G, face, "eL", 564, 396, 34, 34, SK, { lid: .24 }); K.eye(G, face, "eR", 694, 394, 30, 32, SK, { lid: .24 });
 K.brows(G, face, [[558, 342], [700, 338]], 38, 11, HA);
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[560, 512], [612, 526], [668, 526], [736, 506], [726, 546], [680, 574], [620, 576], [574, 552]], "#6d1826", { w: 7.5, inside: (c) => { el("path", { d: "M550 500L612 518H668L746 494V518L672 542H612L552 530Z", fill: "#fffdf4" }, c); el("ellipse", { cx: 652, cy: 580, rx: 38, ry: 16, fill: "#e8707a" }, c); } });
 part(face, [[708, 556], [722, 552], [730, 566], [724, 584], [712, 578]], "#d23b2f", { w: 5 }); // sauce
 K.nose(G, face, 644, 448, 44, SK, B, 1, 1.3);
 const cap = g("cap", hd);
 part(cap, [[506, 290], [516, 210], [560, 176], [620, 190], [680, 176], [722, 208], [736, 286], [616, 306]], HT, { w: 9, rim: [16, -10], inside: (c) => { part(c, [[490, 250], [616, 272], [750, 246], [750, 320], [490, 320]], BA, { w: 6 }); for (const y of [204, 226]) line(c, [[516, y], [620, y + 10], [724, y - 2]], 3.5, "#b98f4a"); } });
 part(cap, [[420, 300], [510, 280], [616, 296], [730, 276], [826, 290], [800, 324], [700, 326], [616, 338], [520, 330], [446, 330]], HT, { w: 9, rim: [0, -10], inside: (c) => { line(c, [[440, 308], [616, 318], [806, 302]], 3.5, "#b98f4a"); } });
 return G;
 },
 mouth: .9, chin: [602, 576], stands: [606, 1213], head: 160,
 spots: { up: [606, 1000], legs: [606, 1212], head: [612, 600], cap: [616, 310], eL: [564, 396], eR: [694, 394], eLp: [564, 396], eRp: [694, 394], brows: [630, 340], browR: [558, 342], browL: [700, 338], mouth: [648, 540], nose: [644, 438] },
 arms: {
  R: { shoulder: [448, 700], out: -1, upper: 146, fore: 138, wide: [118, 106, 84], hand: .98, colour: "shirt", cuff: "shirt", loose: "rest", raised: "palm", down: 28, places: { hip: [388, 906], heart: [570, 830], mouth: [560, 640] } },
  L: { shoulder: [764, 698], out: 1, upper: 144, fore: 134, wide: [112, 102, 80], hand: .94, colour: "shirt", cuff: "shirt", line: 8.5, loose: "rest", raised: "palm", down: 30, places: { hip: [830, 906], heart: [676, 830], mouth: [722, 640] } },
 },
 shut: { eL: 32, eR: 28 },
 controls: Ink.usual({ more: { brows: [["cap", { y: .3 }]] } }),
 rest: { browTurn: 1.2, armR: 42, elbowR: 60, wristR: 0, handR: "pinch", holdR: "burger", armL: 30, elbowL: 2, wristL: 0, handL: "rest", holdL: "", mouth: "own" },
 poses: {
  start: {},
  "so good": { chew: 1, blink: 1, mouth: "closed", brows: -4, toL: "hip", handL: "rest back", head: -4 },
  "one more, please": { armL: 58, elbowL: 118, handL: "point", mouth: "smile", brows: -8, lookX: 1 },
  "is that a queue?": { eyes: .2, brows: -12, browTurn: 1.5, mouth: "o", lookX: 1, armL: 60, elbowL: 80, handL: "palm" },
  "I am full": { holdR: "", toR: "heart", handR: "open", armL: 34, elbowL: 6, mouth: "sad", browTurn: 1.6, eyes: -.3, lean: -4 },
 },
 film: { do: [[0, "start"], [.9, "so good", .3], [2.4, "one more, please", .2], [3.8, "is that a queue?", .15], [5, "I am full", .4]], blink: [.4, 3.3, 5.8], loop: 6.4 },
});
