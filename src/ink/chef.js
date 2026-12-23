// The chef. One hat, two chins, and the smallest cake in the world. He looks to our right. His right arm (R, on our left) is in front.
Ink.add("chef", {
 colours: { skin: "#f2bd98", jacket: "#fbfaf6", buttons: "#3a3644", scarf: "#d8473f", apron: "#e9e4da", trousers: "#4a4658", shoes: "#2b2730", hair: "#4a2c22", hat: "#fdfcf8" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, jacket: JA, buttons: BU, scarf: SC, apron: AP, trousers: TR, shoes: SO, hair: HA, hat: HT } = colours, g = (n, p = all) => G[n] = el("g", {}, p), cloth = "#4a3f6a";
 el("ellipse", { cx: 606, cy: 1213, rx: 290, ry: 24, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 K.shoe(lg, 656, 1212, 144, SO); K.shoe(lg, 494, 1214, 150, SO);
 const check = (c) => { for (let i = 0; i < 14; i++) { el("path", { d: `M${440 + i * 26} 1000V1190M430 ${1000 + i * 24}H800`, stroke: "#8a86a0", "stroke-width": 5, "stroke-opacity": .6 }, c); } };
 part(lg, [[620, 1020], [760, 1020], [746, 1100], [730, 1166], [650, 1168], [636, 1100]], TR, { rim: [12, -8], pattern: check }); part(lg, [[454, 1020], [610, 1020], [592, 1100], [570, 1168], [488, 1166], [468, 1100]], TR, { rim: [16, -8], pattern: check });
 // ---- a body like a snowman
 const bd = g("body", up);
 part(bd, [[520, 620], [606, 600], [698, 620], [800, 700], [866, 840], [858, 980], [780, 1064], [606, 1090], [436, 1064], [352, 980], [344, 840], [412, 700]], JA, { rim: [34, -18], tone: cloth, w: 10, inside: (c) => { line(c, [[560, 640], [540, 780], [560, 960]], 5.5); line(c, [[380, 800], [420, 790], [450, 806]], 5); line(c, [[820, 780], [800, 800]], 5); } });
 for (const x of [588, 688]) for (const y of [706, 782, 858]) { el("circle", { cx: x + (y - 700) * .04 * (x < 640 ? -1 : 1), cy: y, r: 13, fill: BU, stroke: INK, "stroke-width": 5 }, bd); el("circle", { cx: x - 3, cy: y - 4, r: 3.5, fill: "#fff", "fill-opacity": .8 }, bd); }
 part(bd, [[350, 906], [606, 954], [860, 906], [868, 990], [800, 1100], [606, 1124], [416, 1100], [342, 990]], AP, { rim: [28, -14], tone: cloth, w: 9.5, inside: (c) => { line(c, [[344, 936], [606, 984], [866, 936]], 5.5); line(c, [[500, 1010], [494, 1060], [502, 1110]], 5); line(c, [[720, 1010], [728, 1060], [720, 1110]], 5); part(c, [[640, 990, 1], [720, 984, 1], [724, 1070], [646, 1076]], "#d9e6e8", { w: 5.5, pattern: (k) => { el("path", { d: "M630 1040L740 1030V1046L630 1056Z", fill: "#4f9aa8" }, k); } }); } });
 part(bd, [[504, 606], [606, 632], [708, 606], [716, 644], [650, 676], [668, 726], [622, 700], [592, 740], [578, 684], [500, 644]], SC, { w: 8, rim: [12, -10] });
 g("armR", up);
 const hd = g("head", up);
 K.ear(hd, 460, 444, 40, SK);
 part(hd, [[480, 340], [560, 304], [688, 304], [758, 344], [776, 430], [790, 510], [756, 584], [680, 622], [606, 630], [530, 622], [456, 586], [432, 510], [452, 430]], SK, { tone: K.LINE, rim: [20, -14], inside: (c) => { el("ellipse", { cx: 508, cy: 506, rx: 54, ry: 44, fill: B }, c); el("ellipse", { cx: 756, cy: 502, rx: 32, ry: 42, fill: B }, c); line(c, [[520, 596], [606, 612], [700, 594]], 6); } });
 part(hd, [[466, 360], [500, 344], [506, 396], [490, 440], [470, 432], [458, 396]], HA, { w: 7 });
 const face = g("face", hd);
 K.eye(G, face, "eL", 568, 420, 30, 34, SK); K.eye(G, face, "eR", 688, 418, 26, 32, SK);
 K.brows(G, face, [[562, 362], [694, 358]], 34, 10, HA);
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[590, 540], [644, 552], [706, 536], [696, 572], [648, 588], [604, 574]], "#6d1826", { w: 7, inside: (c) => el("ellipse", { cx: 650, cy: 590, rx: 34, ry: 16, fill: "#e8707a" }, c) });
 part(g("tache", face), [[642, 506], [604, 500], [566, 520], [536, 514], [520, 492], [506, 500], [512, 530], [546, 548], [598, 544], [642, 526], [684, 544], [734, 546], [766, 528], [772, 498], [758, 490], [744, 512], [716, 518], [680, 500]], HA, { w: 7.5, inside: (c) => { for (const p of [[[624, 514], [580, 530], [544, 530]], [[660, 514], [704, 528], [738, 528]]]) line(c, p, 4.5, "#a06a50"); } });
 K.nose(G, face, 644, 472, 42, SK, B, 1, 1.4);
 // ---- the hat is a cloud
 const cap = g("cap", hd);
 part(cap, [[494, 260], [440, 230], [424, 170], [460, 114], [520, 104], [556, 54], [630, 34], [700, 58], [730, 108], [790, 122], [818, 176], [796, 236], [738, 262], [616, 284]], HT, { w: 10, rim: [22, -16], tone: cloth, inside: (c) => { for (const p of [[[540, 250], [534, 190], [500, 150]], [[616, 270], [620, 190], [604, 120]], [[694, 250], [700, 190], [736, 150]]]) line(c, p, 5.5); } });
 part(cap, [[478, 244], [616, 270], [754, 244], [758, 344], [616, 326], [474, 348]], HT, { w: 9.5, rim: [16, -10], tone: cloth, inside: (c) => { for (const x of [520, 570, 666, 714]) line(c, [[x, 262], [x + 2, 300], [x, 326]], 4.5); } });
 return G;
 },
 mouth: .82, chin: [626, 588], stands: [606, 1213], head: 20,
 spots: { up: [606, 1040], legs: [606, 1212], head: [612, 620], cap: [616, 330], eL: [568, 420], eR: [688, 418], eLp: [568, 420], eRp: [688, 418], brows: [630, 360], browR: [562, 362], browL: [694, 358], mouth: [648, 562], tache: [642, 520], nose: [644, 462] },
 arms: {
  R: { shoulder: [446, 726], out: -1, upper: 148, fore: 140, wide: [116, 104, 84], hand: .96, colour: "jacket", cuff: "jacket", loose: "rest", raised: "palm", down: 30, places: { hip: [388, 920], heart: [570, 850], mouth: [566, 670] } },
  L: { shoulder: [768, 724], out: 1, upper: 146, fore: 136, wide: [110, 100, 80], hand: .92, colour: "jacket", cuff: "jacket", line: 8.5, loose: "rest", raised: "palm", down: 32, places: { hip: [838, 920], heart: [676, 850], mouth: [720, 670] } },
 },
 shut: { eL: 28, eR: 24 },
 controls: Ink.usual({ more: { brows: [["cap", { y: .3 }]], mouthOpen: [["tache", { y: -8 }]], mouthWide: [["tache", { wide: .5 }]], talk: [["tache", { y: -4 }]], chew: [["tache", { wide: .05, y: 4 }]] } }),
 rest: { browTurn: 1.2, armR: 40, elbowR: 56, wristR: 0, handR: "pinch", holdR: "cupcake", armL: 44, elbowL: 86, wristL: 0, handL: "palm", holdL: "", mouth: "own" },
 poses: {
  start: {},
  perfect: { armR: 56, elbowR: 118, handR: "ok", holdR: "", mouth: "smile", blink: 1, brows: -8, head: -4, toL: "hip", handL: "rest back" },
  "who put salt in it?!": { armR: 62, elbowR: 112, handR: "punch", holdR: "", browTurn: -.2, brows: 4, mouth: "own", mouthOpen: .3, tremble: 1, talk: 1 },
  "one tiny bite": { chew: 1, mouth: "closed", blink: 1, browTurn: 1.3, toL: "hip", handL: "rest back" },
  "it fell": { holdR: "", armR: 34, elbowR: 74, handR: "palm", armL: 34, elbowL: 74, mouth: "o", eyes: .2, brows: -14, browTurn: 1.5, lookX: -1, lookY: 1 },
 },
 film: { do: [[0, "start"], [.9, "one tiny bite", .3], [2.2, "who put salt in it?!", .12], [3.8, "it fell", .2], [5, "perfect", .4]], blink: [.4, 3.4, 4.6], loop: 6.4 },
});
