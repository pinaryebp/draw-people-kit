// Dondurmacı, the ice cream man with the old trick: you nearly have it, and then you do not. Red fez, gold on the waistcoat, a moustache like a bicycle. He looks to our right. His right arm (R, on our left) is in front.
Ink.add("dondurmaci", {
 colours: { skin: "#eab087", shirt: "#fbf6ea", waistcoat: "#b3282f", gold: "#f2c14e", sash: "#5b3f86", trousers: "#2f4a78", shoes: "#8a4a2c", fez: "#b3282f", hair: "#2c1f26" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, shirt: SH, waistcoat: WA, gold: GO, sash: SA, trousers: TR, shoes: SO, fez: FE, hair: HA } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 606, cy: 1213, rx: 270, ry: 23, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 K.shoe(lg, 660, 1212, 156, SO); K.shoe(lg, 470, 1214, 162, SO);
 part(lg, [[606, 980], [810, 960], [826, 1060], [780, 1140], [716, 1178], [652, 1172], [620, 1110]], TR, { rim: [16, -10], tone: "#101c3c", inside: (c) => { line(c, [[700, 1040], [716, 1110], [700, 1160]], 5); line(c, [[760, 1040], [756, 1100], [730, 1150]], 5); } });
 part(lg, [[396, 960], [630, 980], [612, 1110], [566, 1172], [500, 1178], [432, 1140], [384, 1060]], TR, { rim: [22, -10], tone: "#101c3c", inside: (c) => { line(c, [[470, 1040], [480, 1110], [510, 1160]], 5); line(c, [[540, 1050], [540, 1110], [530, 1160]], 5); } });
 const bd = g("body", up);
 part(bd, [[506, 610], [600, 586], [704, 610], [788, 710], [830, 850], [812, 980], [700, 1016], [604, 1022], [500, 1016], [394, 980], [374, 850], [418, 710]], SH, { rim: [26, -14], inside: (c) => { line(c, [[604, 640], [612, 760], [606, 900]], 5); for (const y of [700, 770, 840]) el("circle", { cx: 616, cy: y, r: 6, fill: "#b9ab95" }, c); } });
 const swirl = (c, x, y, k) => { line(c, [[x, y], [x + 26 * k, y - 26], [x + 44 * k, y - 4], [x + 28 * k, y + 14], [x + 20 * k, y]], 8, GO); line(c, [[x, y], [x - 6 * k, y + 36], [x + 14 * k, y + 60]], 8, GO); };
 part(bd, [[524, 596], [444, 670], [388, 800], [376, 950], [480, 986], [528, 900], [552, 760], [546, 660]], WA, { rim: [22, -12], inside: (c) => { line(c, [[534, 600], [532, 760], [508, 890], [466, 976]], 13, GO); swirl(c, 440, 760, 1); swirl(c, 424, 880, 1); } });
 part(bd, [[690, 596], [766, 670], [818, 800], [830, 950], [736, 986], [692, 900], [666, 760], [670, 660]], WA, { rim: [10, -12], inside: (c) => { line(c, [[682, 600], [686, 760], [712, 890], [750, 976]], 13, GO); swirl(c, 776, 760, -1); swirl(c, 796, 880, -1); } });
 part(bd, [[372, 930], [500, 966], [606, 974], [710, 966], [834, 930], [828, 996], [706, 1034], [606, 1040], [500, 1034], [382, 996]], SA, { w: 9, rim: [12, -12], inside: (c) => { line(c, [[380, 962], [600, 1006], [830, 962]], 5); line(c, [[420, 960], [600, 990], [790, 958]], 3.5); } }); part(bd, [[470, 1000], [520, 1004], [532, 1090], [486, 1096]], SA, { w: 7.5, rim: [10, -6], inside: (c) => { for (const x of [492, 506, 520]) line(c, [[x, 1070], [x + 2, 1100]], 4.5, GO); } });
 g("armR", up);
 const hd = g("head", up);
 K.ear(hd, 458, 436, 44, SK);
 part(hd, [[474, 330], [560, 290], [684, 290], [762, 336], [782, 430], [770, 516], [706, 576], [610, 590], [524, 574], [470, 516], [454, 430]], SK, { tone: K.LINE, rim: [18, -14], inside: (c) => { el("ellipse", { cx: 524, cy: 470, rx: 52, ry: 42, fill: B }, c); el("ellipse", { cx: 752, cy: 466, rx: 30, ry: 40, fill: B }, c); line(c, [[570, 566], [620, 576], [680, 564]], 4.5); } });
 part(hd, [[458, 420], [456, 340], [500, 310], [520, 340], [500, 380], [492, 440], [476, 450]], HA, { w: 7 });
 const face = g("face", hd);
 K.eye(G, face, "eL", 566, 408, 36, 34, SK, { lid: .3 }); K.eye(G, face, "eR", 692, 406, 31, 32, SK, { lid: .3 });
 K.brows(G, face, [[560, 354], [698, 350]], 48, 15, HA);
 const mo = g("mouth", face); // the smile of somebody who has done this ten thousand times
 part(el("g", { "data-mouth": "own" }, mo), [[590, 532], [640, 546], [716, 524], [702, 556], [650, 570], [606, 558]], "#6d1826", { w: 7, inside: (c) => el("path", { d: "M580 520L640 540L726 512V534L644 558L580 544Z", fill: "#fffdf4" }, c) });
 part(g("tache", face), [[640, 492], [590, 484], [534, 508], [488, 500], [458, 452], [444, 420], [430, 436], [434, 490], [470, 540], [530, 556], [596, 542], [640, 518], [686, 542], [750, 554], [806, 538], [840, 488], [844, 436], [830, 420], [816, 452], [788, 498], [742, 506], [692, 484]], HA, { w: 8, inside: (c) => { for (const p of [[[620, 500], [560, 516], [500, 520]], [[660, 500], [716, 516], [776, 518]]]) line(c, p, 5, "#7a5d6a"); } });
 K.nose(G, face, 644, 462, 45, SK, B, 1, 1.6);
 const cap = g("cap", hd);
 part(cap, [[484, 338], [512, 160], [612, 144], [712, 160], [764, 344], [700, 320], [612, 312], [540, 318]], FE, { w: 9.5, rim: [20, -12], light: [[[640, 160], [670, 160], [684, 310], [654, 310]]] }); el("ellipse", { cx: 612, cy: 164, rx: 96, ry: 18, fill: "#8f1f27", stroke: INK, "stroke-width": 7 }, cap);
 line(cap, [[612, 162], [540, 168], [500, 200], [488, 250]], 10); part(cap, [[476, 246], [500, 246], [508, 320], [468, 320]], INK, { w: 6, inside: (c) => { for (const x of [482, 490, 498]) line(c, [[x, 262], [x, 326]], 3.5, "#7a6d78"); } });
 return G;
 },
 mouth: .84, chin: [587, 570], stands: [606, 1213], head: 140,
 spots: { up: [606, 980], legs: [606, 1212], head: [612, 586], cap: [612, 330], eL: [566, 408], eR: [692, 406], eLp: [566, 408], eRp: [692, 406], brows: [630, 352], browR: [560, 354], browL: [698, 350], mouth: [648, 550], tache: [642, 506], nose: [644, 450] },
 arms: {
  R: { shoulder: [444, 706], out: -1, upper: 144, fore: 138, wide: [108, 104, 88], hand: .96, colour: "shirt", cuff: "shirt", loose: "rest", raised: "palm", down: 22, places: { hip: [404, 900], heart: [570, 830], mouth: [566, 640] } },
  L: { shoulder: [768, 704], out: 1, upper: 142, fore: 134, wide: [104, 98, 82], hand: .92, colour: "shirt", cuff: "shirt", line: 8.5, loose: "rest", raised: "palm", down: 24, places: { hip: [842, 896], heart: [670, 830], mouth: [716, 640] } },
 },
 shut: { eL: 34, eR: 29 },
 controls: Ink.usual({ more: { brows: [["cap", { y: .3 }]], mouthOpen: [["tache", { y: -8 }]], mouthWide: [["tache", { wide: .5 }]], talk: [["tache", { y: -4 }]] } }),
 rest: { browTurn: 1, armR: 64, elbowR: 64, wristR: 0, handR: "fist", holdR: "long ice cream", toL: "hip", wristL: 0, handL: "rest back", holdL: "", mouth: "own" },
 poses: {
  start: {},
  "here you are": { armR: 74, elbowR: 14, mouth: "smile", brows: -8, browTurn: 1.2, lookX: -1, lean: -4 },
  "or not!": { armR: 62, elbowR: 108, mouth: "laugh", eyes: -.35, talk: 1, brows: -6, lean: 5, armL: 60, elbowL: 90, handL: "palm" },
  "ding ding": { armR: 60, elbowR: 96, shake: 1, mouth: "own", brows: -10 },
  "what ice cream?": { holdR: "", handR: "palm", armR: 34, elbowR: 74, armL: 34, elbowL: 74, handL: "palm", mouth: "own", brows: -10, browTurn: 1.3, lookX: 1, lookY: -.8 },
 },
 film: { do: [[0, "start"], [.8, "ding ding", .15], [2, "here you are", .3], [3, "or not!", .12], [4.6, "what ice cream?", .25]], blink: [.4, 2.6, 5.4], loop: 6.2 },
});
