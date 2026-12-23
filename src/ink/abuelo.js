// El Abuelo, the grandfather from the coffee hills. A straw hat, a woollen ruana (a cape with a hole for the head) and one coffee too many. He looks to our right. His right arm (R, on our left) is in front.
Ink.add("abuelo", {
 colours: { skin: "#d99a6c", ruana: "#d9bf93", stripes: "#6e4a32", shirt: "#eef0ee", trousers: "#6f6552", shoes: "#6b4128", hair: "#efece6", hat: "#ecd394", band: "#2c2228", bag: "#a5532f" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, ruana: RU, stripes: ST, trousers: TR, shoes: SO, hair: HA, hat: HT, band: BA, bag: BG } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 600, cy: 1213, rx: 280, ry: 24, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);

 // ---- sandals and trousers that are a bit short
 for (const [x, w] of [[676, 150], [482, 156]]) { part(lg, [[x - 2, 1120], [x + 60, 1120], [x + 62, 1180], [x + 4, 1186]], SK, { w: 7.5, tone: K.LINE, shade: [[[x - 20, 1110], [x + 80, 1110], [x + 80, 1150], [x - 20, 1154]]] });
   part(lg, [[x - 10, 1186], [x + 30, 1166], [x + 90, 1172], [x + w - 10, 1190], [x + w, 1206], [x + 60, 1212], [x - 12, 1210]], SK, { w: 8, tone: K.LINE, inside: (c) => { for (const k of [.62, .74, .86]) line(c, [[x + w * k, 1184], [x + w * k + 4, 1198]], 4); part(c, [[x + 36, 1160], [x + 64, 1160], [x + 84, 1216], [x + 48, 1216]], SO, { w: 6 }); part(c, [[x - 16, 1174], [x + 20, 1164], [x + 24, 1182], [x - 16, 1192]], SO, { w: 6 }); } });
   part(lg, [[x - 18, 1204], [x + 70, 1206], [x + w + 8, 1200], [x + w + 8, 1216], [x + 60, 1220], [x - 18, 1218]], SO, { w: 6 }); }
 part(lg, [[606, 900], [770, 900], [772, 1030], [756, 1134], [660, 1138], [640, 1040]], TR, { rim: [16, -8], inside: (c) => { line(c, [[668, 1100], [706, 1112], [746, 1102]], 4.5); line(c, [[660, 1030], [690, 1046], [730, 1042]], 4.5); } });
 part(lg, [[424, 900], [640, 900], [626, 1030], [572, 1140], [462, 1138], [436, 1030]], TR, { rim: [20, -8], inside: (c) => { line(c, [[470, 1100], [510, 1114], [560, 1102]], 4.5); line(c, [[450, 1030], [490, 1046], [540, 1040]], 4.5); } });

 // ---- the ruana: one big triangle of wool with stripes and a fringe
 const bd = g("body", up), wool = (c, x0, x1, lean = 0) => { for (const [x, w] of [[430, 9], [462, 20], [494, 9], [690, 9], [722, 20], [754, 9]]) if (x > x0 && x < x1) el("path", { d: `M${600 + (x - 600) * .42} 520Q${600 + (x - 600) * .9} 740 ${600 + (x - 600) * 1.3 + lean} 1000`, stroke: ST, "stroke-width": w, fill: "none" }, c); };
 part(bd, [[520, 556], [600, 540], [690, 556], [776, 640], [830, 780], [860, 930], [740, 962], [600, 974], [460, 962], [340, 930], [370, 780], [430, 640]], RU, { rim: [24, -14], tone: "#5a2f2a", w: 9.5, pattern: (c) => wool(c, 0, 999), inside: (c) => { line(c, [[600, 700], [606, 800], [600, 940]], 5); line(c, [[520, 760], [506, 850], [510, 940]], 5); line(c, [[690, 760], [706, 850], [700, 940]], 5); } });
 for (let i = 0; i < 26; i++) { const x = 352 + i * 20, y = 934 + 40 * Math.sin((x - 340) / 520 * Math.PI); line(bd, [[x, y - 4], [x - 2 + (i % 3) * 2, y + 14], [x, y + 30]], 6); } // the fringe
 // the strap and the leather bag at his side
 line(bd, [[500, 590], [610, 720], [730, 850]], 15); line(bd, [[500, 590], [610, 720], [730, 850]], 7, BG);
 part(bd, [[690, 830, 1], [830, 824, 1], [842, 910], [826, 966], [700, 970], [686, 910]], BG, { w: 8.5, rim: [14, -10], inside: (c) => { part(c, [[680, 820], [842, 816], [840, 880], [764, 908], [684, 884]], BG, { w: 6.5, rim: [8, -8] }); for (const x of [716, 752, 788]) el("path", { d: `M${x} 842l14 12l-14 12l-14 -12Z`, fill: "#f0cf8a" }, c); el("circle", { cx: 764, cy: 898, r: 8, fill: "#f0cf8a", stroke: INK, "stroke-width": 4 }, c); } });
 // a red neck scarf
 part(bd, [[520, 548], [600, 572], [690, 548], [686, 586], [640, 616], [650, 668], [606, 640], [572, 672], [572, 616], [524, 588]], "#b8322f", { w: 7.5, rim: [10, -8] });

 g("armR", up);
 // the wool over his right shoulder lies on top of the arm
 part(g("cape", up), [[486, 566], [540, 580], [548, 680], [530, 770], [470, 800], [392, 786], [350, 756], [380, 680], [424, 610]], RU, { rim: [18, -12], tone: "#5a2f2a", w: 9, pattern: (c) => { for (const [d, w] of [[0, 9], [34, 20], [68, 9]]) el("path", { d: `M${520 - d * .3} 570Q${476 - d} 680 ${456 - d * 1.1} 810`, stroke: ST, "stroke-width": w, fill: "none" }, c); } });

 // ---- a square, sun-brown face with a big white moustache
 const hd = g("head", up);
 K.ear(hd, 474, 400, 42, SK);
 part(hd, [[492, 280], [610, 262], [734, 280], [752, 370], [766, 460], [744, 530], [670, 572], [586, 570], [516, 530], [486, 460], [480, 370]], SK, { tone: K.LINE, rim: [18, -14], shade: [[[470, 250], [780, 250], [760, 326], [620, 318], [484, 336]]], inside: (c) => { el("ellipse", { cx: 546, cy: 436, rx: 50, ry: 40, fill: B }, c); el("ellipse", { cx: 738, cy: 432, rx: 28, ry: 38, fill: B }, c); line(c, [[584, 550], [630, 560], [680, 548]], 4.5); } });
 part(hd, [[482, 280], [520, 284], [522, 340], [512, 386], [494, 392], [478, 350]], HA, { w: 6.5 });
 const face = g("face", hd);
 K.eye(G, face, "eL", 582, 386, 34, 30, SK, { lid: .3 }); K.eye(G, face, "eR", 702, 384, 29, 28, SK, { lid: .3 });
 for (const p of [[[546, 384], [526, 372]], [[544, 396], [520, 396]], [[548, 408], [528, 420]], [[552, 426], [582, 440], [612, 430]], [[688, 428], [710, 434], [730, 422]]]) line(face, p, 4.5);
 K.brows(G, face, [[578, 338], [706, 336]], 44, 17, HA);
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[600, 516], [652, 524], [710, 514], [702, 544], [654, 554], [612, 544]], "#6d1826", { w: 7, inside: (c) => el("ellipse", { cx: 656, cy: 556, rx: 34, ry: 14, fill: "#e8707a" }, c) });
 part(g("tache", face), [[660, 470], [610, 464], [556, 486], [518, 524], [506, 552], [534, 548], [566, 532], [610, 524], [660, 506], [704, 522], [744, 530], [776, 548], [790, 540], [772, 508], [744, 480], [706, 464]], HA, { w: 8, tone: "#4a3f5a", rim: [10, -10], inside: (c) => { for (const p of [[[640, 478], [590, 490], [548, 524]], [[646, 492], [606, 504], [576, 520]], [[684, 478], [728, 492], [762, 524]], [[680, 492], [710, 504], [734, 518]]]) line(c, p, 4); } });
 K.nose(G, face, 662, 440, 44, SK, B, 1, 1.7);

 // ---- the straw hat
 const hat = el("g", { transform: "translate(0 -24)" }, g("cap", hd)), straw = (c) => { for (let i = 0; i < 9; i++) el("path", { d: `M330 ${150 + i * 18}Q620 ${120 + i * 20} 920 ${150 + i * 18}`, stroke: "#b8924a", "stroke-width": 3.5, "stroke-opacity": .55, fill: "none" }, c); };
 part(hat, [[346, 282], [430, 300], [620, 316], [800, 300], [896, 276], [880, 306], [800, 340], [620, 350], [440, 344], [360, 318]], "#c49a52", { w: 8, tone: "#3a1c14", dark: .3, rim: [0, -14] }); // under the brim
 part(hat, [[474, 262], [492, 170], [540, 128], [600, 142], [650, 126], [712, 150], [746, 262], [612, 284]], HT, { pattern: straw, rim: [18, -10], tone: "#6a3a1a", w: 9, inside: (c) => { line(c, [[600, 144], [606, 176], [600, 204]], 5.5); part(c, [[460, 218], [610, 240], [760, 218], [764, 284], [610, 300], [456, 284]], BA, { w: 5 }); } });
 part(hat, [[332, 270], [400, 246], [476, 252], [612, 280], [748, 252], [830, 240], [908, 262], [884, 290], [800, 314], [620, 326], [440, 316], [356, 296]], HT, { pattern: (c) => { for (let i = 0; i < 4; i++) el("path", { d: `M330 ${266 + i * 9}Q620 ${306 + i * 9} 910 ${260 + i * 9}`, stroke: "#b8924a", "stroke-width": 3.5, "stroke-opacity": .6, fill: "none" }, c); }, w: 9, tone: "#6a3a1a", shade: [[[330, 288], [620, 312], [910, 282], [910, 340], [330, 340]]] });
 return G;
 },
 mouth: .8, chin: [572, 554], stands: [600, 1213], head: 126,
 spots: { up: [600, 920], legs: [600, 1212], cape: [470, 600], head: [612, 562], cap: [620, 300], eL: [582, 386], eR: [702, 384], eLp: [582, 386], eRp: [702, 384], brows: [644, 336], browR: [578, 338], browL: [706, 336], mouth: [656, 532], tache: [660, 486], nose: [662, 430] },
 arms: {
  R: { shoulder: [452, 668], out: -1, upper: 150, fore: 150, wide: [104, 96, 78], hand: .96, colour: "shirt", cuff: "shirt", loose: "rest", raised: "palm", places: { hip: [388, 838], heart: [560, 800], mouth: [560, 610] } },
  L: { shoulder: [750, 666], out: 1, upper: 148, fore: 144, wide: [98, 92, 74], hand: .92, colour: "shirt", cuff: "shirt", line: 8.5, loose: "rest", raised: "palm", places: { hip: [826, 838], heart: [680, 780], mouth: [740, 600] } },
 },
 shut: { eL: 32, eR: 27 },
 controls: Ink.usual({ far: [14, 7], more: { brows: [["cap", { y: .3 }]], mouthOpen: [["tache", { y: -8 }]], mouthWide: [["tache", { wide: .4 }]], chew: [["tache", { wide: .05, y: 4 }]], talk: [["tache", { y: -4, high: .06 }]] } }),
 rest: { browTurn: 1, armR: 16, elbowR: 74, wristR: 0, handR: "handle", holdR: "mug", armL: 10, elbowL: -6, wristL: 0, handL: "rest", holdL: "", mouth: "smile" },
 poses: {
  start: {},
  sniff: { armR: 34, elbowR: 100, blink: 1, brows: -10, head: 4, mouth: "smile", lean: -2 }, // how good that smells
  hello: { armL: 74, elbowL: 100, handL: "palm", mouth: "laugh", eyes: -.3, brows: -8, talk: .6 },
  story: { armL: 40, elbowL: 70, handL: "palm", mouth: "own", talk: 1, brows: -10, browTurn: 1.3, lookX: .4 }, // when I was young ...
  "too much coffee": { eyes: .25, brows: -20, tremble: 1, mouth: "o", browTurn: 1.2 },
 },
 film: { do: [[0, "start"], [.8, "sniff", .3], [2, "too much coffee", .12], [3.2, "story", .3], [4.8, "hello", .3]], blink: [.5, 3.4, 5.4], loop: 6 },
});
