// Dede, the oldest man of the street. His back is bent, his moustache is longer than his patience. He looks to our right and leans on his stick with his left hand (L, on our right). His right arm (R, on our left) is in front.
Ink.add("dede", {
 colours: { skin: "#e8b28c", cardigan: "#8a5636", shirt: "#e8e2d2", trousers: "#5b5348", shoes: "#3f2c28", hair: "#f1eee9", cap: "#6d6a63", check: "#4b4944" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, cardigan: CA, shirt: SH, trousers: TR, shoes: SO, hair: HA, cap: CP, check: CH } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 640, cy: 1213, rx: 270, ry: 21, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 // ---- knees that are always a little bent
 K.shoe(lg, 640, 1212, 140, SO); K.shoe(lg, 476, 1214, 146, SO);
 part(lg, [[590, 890], [720, 890], [738, 980], [736, 1050], [712, 1160], [636, 1164], [650, 1060], [620, 980]], TR, { rim: [14, -8], inside: (c) => { line(c, [[664, 1040], [696, 1052], [732, 1036]], 4.5); line(c, [[642, 1130], [672, 1140], [708, 1130]], 4.5); } });
 part(lg, [[446, 890], [620, 890], [604, 980], [600, 1050], [562, 1164], [470, 1160], [482, 1060], [452, 980]], TR, { rim: [20, -8], inside: (c) => { line(c, [[492, 1040], [540, 1056], [592, 1036]], 4.5); line(c, [[476, 1128], [514, 1142], [560, 1130]], 4.5); } });
 // ---- a round back in a cardigan
 const bd = g("body", up);
 part(bd, [[600, 560], [700, 560], [742, 640], [748, 780], [736, 930], [600, 940], [590, 760]], SH, { w: 8, inside: (c) => { line(c, [[690, 640], [694, 780], [690, 930]], 5); for (const y of [690, 770, 850]) el("circle", { cx: 704, cy: y, r: 7, fill: "#a99f8c", stroke: INK, "stroke-width": 3.5 }, c); } });
 part(bd, [[660, 556], [590, 520], [500, 550], [436, 630], [412, 740], [430, 860], [440, 946], [560, 968], [664, 950], [660, 860], [672, 760], [668, 660], [690, 600]], CA, { w: 9.5, rim: [26, -14], pattern: (c) => { for (let i = 0; i < 11; i++) el("path", { d: `M${430 + i * 26} 520Q${400 + i * 27} 740 ${436 + i * 24} 980`, stroke: "#5d3520", "stroke-width": 4, "stroke-opacity": .5, fill: "none" }, c); }, inside: (c) => { part(c, [[486, 830, 1], [600, 838, 1], [598, 926], [488, 918]], CA, { w: 6, rim: [6, -6] }); line(c, [[438, 700], [470, 690], [500, 700]], 5); } });
 part(bd, [[430, 924], [560, 948], [668, 930], [670, 962], [560, 982], [432, 956]], "#6f4228", { w: 7.5, inside: (c) => { for (let i = 0; i < 13; i++) line(c, [[446 + i * 18, 930], [447 + i * 18, 950], [446 + i * 18, 980]], 3.5); } });
 g("armR", up);
 // ---- the head comes forward
 const hd = g("head", up);
 part(hd, [[596, 520], [680, 540], [690, 612], [640, 640], [580, 604]], SK, { tone: K.LINE, w: 8, dark: .34, shade: [[[560, 500], [720, 500], [720, 640], [650, 596], [560, 590]]] });
 K.ear(hd, 588, 440, 46, SK);
 part(hd, [[604, 320], [720, 300], [826, 322], [846, 400], [856, 490], [834, 566], [770, 606], [690, 600], [630, 560], [600, 480], [590, 400]], SK, { tone: K.LINE, rim: [16, -14], shade: [[[580, 290], [870, 290], [856, 360], [720, 350], [596, 372]]], inside: (c) => { el("ellipse", { cx: 652, cy: 482, rx: 42, ry: 34, fill: B }, c); el("ellipse", { cx: 838, cy: 478, rx: 24, ry: 34, fill: B }, c); line(c, [[630, 500], [646, 540], [676, 562]], 5); line(c, [[710, 366], [750, 360], [800, 366]], 4); } });
 part(hd, [[594, 340], [624, 340], [628, 390], [614, 424], [596, 420], [586, 380]], HA, { w: 6.5 });
 const face = g("face", hd);
 K.eye(G, face, "eL", 686, 424, 31, 28, SK, { lid: .38 }); K.eye(G, face, "eR", 798, 422, 26, 26, SK, { lid: .38 });
 for (const p of [[[652, 420], [632, 410]], [[650, 432], [628, 434]], [[656, 446], [636, 460]], [[660, 458], [688, 470], [716, 460]], [[784, 456], [804, 462], [824, 450]]]) line(face, p, 4.5);
 K.brows(G, face, [[680, 380], [802, 378]], 46, 20, HA);
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[706, 552], [752, 560], [802, 550], [794, 580], [752, 590], [716, 580]], "#6d1826", { w: 7, inside: (c) => { el("ellipse", { cx: 754, cy: 592, rx: 32, ry: 13, fill: "#e8707a" }, c); part(c, [[738, 540, 1], [760, 540, 1], [760, 568], [738, 568]], "#fffdf4", { w: 4 }); } }); // one tooth
 part(g("tache", face), [[756, 508], [706, 500], [656, 522], [626, 566], [606, 632], [596, 672], [622, 660], [646, 616], [672, 576], [712, 556], [756, 544], [794, 554], [826, 576], [846, 616], [866, 652], [884, 660], [880, 616], [866, 560], [838, 520], [798, 500]], HA, { w: 8, tone: "#4a3f5a", rim: [10, -10], inside: (c) => { for (const p of [[[736, 516], [684, 530], [640, 590]], [[742, 532], [694, 546], [656, 590]], [[776, 516], [824, 530], [858, 590]], [[772, 532], [812, 546], [840, 588]]]) line(c, p, 4); } });
 K.nose(G, face, 760, 480, 46, SK, B, 1, 1.6);
 // ---- a flat cap with a check
 const cap = g("cap", hd), check = (c) => { for (let i = 0; i < 16; i++) { el("path", { d: `M${540 + i * 26} 160L${500 + i * 26} 400M520 ${170 + i * 26}L920 ${190 + i * 26}`, stroke: CH, "stroke-width": 5, "stroke-opacity": .55 }, c); } };
 part(cap, [[572, 356], [560, 290], [600, 226], [690, 196], [790, 212], [860, 268], [876, 330], [800, 340], [700, 336]], CP, { w: 9.5, tone: "#1c0a14", rim: [18, -14], pattern: check, inside: (c) => { line(c, [[580, 320], [640, 292], [700, 300]], 5); line(c, [[850, 280], [800, 290], [770, 310]], 5); } });
 part(cap, [[690, 318], [790, 306], [880, 312], [926, 344], [900, 362], [820, 352], [740, 356], [690, 350]], CP, { w: 9, tone: "#1c0a14", rim: [0, -12], pattern: check });
 return G;
 },
 mouth: .74, chin: [606, 590], stands: [620, 1213], head: 190,
 spots: { up: [580, 920], legs: [600, 1212], head: [660, 590], cap: [720, 340], eL: [686, 424], eR: [798, 422], eLp: [686, 424], eRp: [798, 422], brows: [742, 380], browR: [680, 380], browL: [802, 378], mouth: [752, 568], tache: [756, 526], nose: [760, 470] },
 arms: {
  R: { shoulder: [500, 660], out: -1, upper: 146, fore: 142, wide: [96, 88, 72], hand: .88, colour: "cardigan", cuff: "cardigan", loose: "rest", raised: "palm", places: { hip: [444, 846], heart: [610, 780], mouth: [640, 640] } },
  L: { shoulder: [718, 670], out: 1, upper: 136, fore: 124, wide: [88, 82, 68], hand: .86, colour: "cardigan", cuff: "cardigan", line: 8.5, loose: "rest", raised: "palm", places: { hip: [780, 850], heart: [660, 780], mouth: [760, 640] } },
 },
 things: { cane: { long: 458 } },
 shut: { eL: 29, eR: 24 },
 controls: Ink.usual({ far: [12, 7], more: { brows: [["cap", { y: .3 }]], mouthOpen: [["tache", { y: -8 }]], chew: [["tache", { wide: .04, y: 4 }]], talk: [["tache", { y: -4, high: .04 }]] } }),
 rest: { browTurn: .8, armL: 8, elbowL: 82, wristL: 0, handL: "by the handle", holdL: "cane", armR: 10, elbowR: -6, wristR: 0, handR: "rest", holdR: "", mouth: "own" },
 poses: {
  start: {},
  "in my day": { armR: 60, elbowR: 100, handR: "point", talk: 1, browTurn: 1.2, brows: -8, lookX: .4 },
  "get off my wall": { armR: 74, elbowR: 90, handR: "punch", browTurn: -.2, brows: 4, tremble: 1, talk: .8, lean: 3, armL: 10, elbowL: 85 },
  "my back": { toR: "hip", handR: "rest back", lean: 5, armL: 14, elbowL: 85, blink: 1, mouth: "sad", browTurn: 1.4, headDown: 6 },
  "good boy": { armR: 30, elbowR: 60, handR: "open", mouth: "smile", browTurn: 1.3, eyes: -.3 },
 },
 film: { do: [[0, "start"], [.8, "in my day", .4], [2.6, "get off my wall", .2], [4, "my back", .3], [5.2, "start", .4]], blink: [.4, 2.2, 5.6], loop: 6.4 },
});
