// El Tintero, who sells small black coffees from flasks in every colour. Short, round and he knows everybody. He looks to our right. His right arm (R, on our left) is in front and carries the flasks, his left hand (L) has a cup for you.
Ink.add("tintero", {
 colours: { skin: "#c98a5e", shirt: "#f0e3c8", check: "#cf6a4a", apron: "#2f7f8c", trousers: "#5c5148", shoes: "#4a2f28", cap: "#f3efe4", band: "#d8473f", hair: "#4a3f46" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, shirt: SH, check: CH, apron: AP, trousers: TR, shoes: SO, cap: CP, band: BA, hair: HA } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 606, cy: 1213, rx: 240, ry: 22, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 K.shoe(lg, 660, 1212, 150, SO); K.shoe(lg, 486, 1214, 156, SO);
 part(lg, [[606, 960], [778, 960], [774, 1070], [756, 1162], [650, 1166], [632, 1070]], TR, { rim: [16, -8], inside: (c) => { line(c, [[656, 1122], [700, 1136], [750, 1124]], 4.5); } });
 part(lg, [[434, 960], [630, 960], [618, 1070], [586, 1166], [480, 1162], [448, 1070]], TR, { rim: [20, -8], inside: (c) => { line(c, [[482, 1122], [530, 1138], [584, 1124]], 4.5); } });
 const bd = g("body", up);
 part(bd, [[510, 622], [606, 602], [704, 622], [782, 720], [806, 860], [786, 1010], [606, 1040], [426, 1010], [406, 860], [430, 720]], SH, { rim: [24, -14], pattern: (c) => { for (let i = 0; i < 13; i++) { el("path", { d: `M${396 + i * 36} 590V1050`, stroke: CH, "stroke-width": 10, "stroke-opacity": .55 }, c); el("path", { d: `M390 ${600 + i * 36}H830`, stroke: CH, "stroke-width": 10, "stroke-opacity": .55 }, c); } } });
 line(bd, [[536, 612], [530, 680], [536, 744]], 17); line(bd, [[536, 612], [530, 680], [536, 744]], 8, AP); line(bd, [[680, 612], [688, 680], [684, 744]], 17); line(bd, [[680, 612], [688, 680], [684, 744]], 8, AP);
 part(bd, [[520, 730, 1], [700, 730, 1], [722, 820], [776, 860], [790, 980], [772, 1080], [608, 1100], [444, 1080], [424, 980], [438, 860], [498, 820]], AP, { rim: [24, -14], tone: "#0f2f3a", inside: (c) => { part(c, [[520, 910, 1], [700, 910, 1], [694, 1000], [610, 1016], [526, 1000]], AP, { w: 5.5, tone: "#0f2f3a", shade: [[[510, 900], [710, 900], [710, 926], [510, 930]]] }); const m = el("g", { transform: "translate(610 812)" }, c); part(m, [[-34, -22], [22, -22], [18, 22], [-28, 22]], "#fbf3df", { w: 5 }); line(m, [[22, -12], [40, -4], [20, 10]], 6); line(m, [[-14, -34], [-20, -46], [-12, -58]], 4.5, "#fbf3df"); line(m, [[8, -34], [2, -46], [10, -58]], 4.5, "#fbf3df"); } });
 part(bd, [[532, 596], [604, 616], [594, 660], [546, 660], [512, 626]], SH, { w: 7.5, rim: [8, -8] }); part(bd, [[684, 596], [616, 616], [628, 660], [674, 660], [706, 626]], SH, { w: 7.5, rim: [8, -8] });
 g("armR", up);
 const hd = g("head", up);
 K.ear(hd, 464, 444, 42, SK);
 part(hd, [[478, 330], [560, 296], [684, 296], [752, 336], [772, 420], [776, 510], [728, 582], [612, 606], [508, 584], [456, 512], [460, 420]], SK, { tone: K.LINE, rim: [18, -14], inside: (c) => { el("ellipse", { cx: 528, cy: 480, rx: 50, ry: 42, fill: B }, c); el("ellipse", { cx: 746, cy: 476, rx: 30, ry: 40, fill: B }, c); line(c, [[560, 582], [614, 592], [676, 580]], 4.5); } });
 part(hd, [[470, 350], [500, 340], [506, 390], [492, 436], [472, 430], [462, 390]], HA, { w: 6.5 });
 const face = g("face", hd);
 K.eye(G, face, "eL", 568, 414, 32, 36, SK, { lid: .14 }); K.eye(G, face, "eR", 690, 412, 28, 34, SK, { lid: .14 });
 for (const p of [[[528, 412], [506, 402]], [[528, 426], [504, 428]], [[534, 440], [514, 454]], [[540, 456], [568, 466], [596, 458]], [[676, 454], [696, 460], [716, 450]]]) line(face, p, 4.5);
 K.brows(G, face, [[562, 356], [696, 352]], 38, 12, HA);
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[566, 530], [612, 540], [660, 540], [722, 524], [716, 560], [676, 584], [622, 586], [580, 568]], "#6d1826", { w: 7.5, inside: (c) => { el("path", { d: "M556 520L612 534H660L730 514V534L664 556H610L560 546Z", fill: "#fffdf4" }, c); part(c, [[676, 526, 1], [696, 522, 1], [698, 546, 1], [678, 550, 1]], "#f0c75a", { w: 3 }); el("ellipse", { cx: 648, cy: 590, rx: 36, ry: 14, fill: "#e8707a" }, c); } }); // one gold tooth
 part(g("tache", face), [[644, 500], [600, 494], [554, 512], [536, 538], [564, 540], [606, 530], [644, 522], [686, 530], [728, 536], [752, 530], [736, 508], [690, 494]], HA, { w: 7.5, inside: (c) => { for (const p of [[[624, 506], [586, 516], [560, 530]], [[664, 506], [702, 514], [730, 526]]]) line(c, p, 4, "#978a94"); } });
 K.nose(G, face, 646, 466, 46, SK, B, 1, 1.5);
 const cap = g("cap", hd);
 part(cap, [[462, 352], [452, 280], [500, 216], [600, 192], [704, 212], [762, 270], [770, 330], [690, 316], [560, 320]], CP, { w: 9.5, rim: [16, -12], tone: "#4a3f5a", inside: (c) => { part(c, [[440, 300], [600, 270], [780, 290], [780, 340], [600, 322], [440, 360]], BA, { w: 5 }); line(c, [[600, 192], [606, 240], [602, 272]], 5); } });
 part(cap, [[570, 322], [690, 306], [800, 320], [856, 354], [830, 370], [740, 354], [640, 350], [576, 346]], CP, { w: 9, rim: [0, -12], tone: "#4a3f5a" });
 return G;
 },
 mouth: .86, chin: [602, 586], stands: [606, 1213], head: 186,
 spots: { up: [606, 980], legs: [606, 1212], head: [612, 600], cap: [630, 336], eL: [568, 414], eR: [690, 412], eLp: [568, 414], eRp: [690, 412], brows: [630, 354], browR: [562, 356], browL: [696, 352], mouth: [646, 556], tache: [644, 514], nose: [646, 456] },
 arms: {
  R: { shoulder: [466, 716], out: -1, upper: 138, fore: 132, wide: [100, 92, 76], hand: .9, colour: "shirt", cuff: "apron", loose: "rest", raised: "palm", down: 18, places: { hip: [424, 900], heart: [570, 836], mouth: [566, 650] } },
  L: { shoulder: [746, 714], out: 1, upper: 136, fore: 128, wide: [96, 88, 72], hand: .88, colour: "shirt", cuff: "apron", line: 8.5, loose: "rest", raised: "palm", down: 30, places: { hip: [800, 900], heart: [670, 836], mouth: [716, 650] } },
 },
 shut: { eL: 30, eR: 26 },
 controls: Ink.usual({ more: { brows: [["cap", { y: .3 }]], mouthOpen: [["tache", { y: -8 }]], mouthWide: [["tache", { wide: .5 }]], talk: [["tache", { y: -4 }]] } }),
 rest: { browTurn: 1.1, armR: 46, elbowR: 30, wristR: 0, handR: "hook", holdR: "flasks", armL: 26, elbowL: 64, wristL: 0, handL: "pinch", holdL: "cup", mouth: "own" },
 poses: {
  start: {},
  "tinto, tinto!": { talk: 1, mouth: "laugh", brows: -8, head: -5, lean: -3, armL: 60, elbowL: 90, handL: "palm", holdL: "" },
  "for you": { armL: 60, elbowL: 34, mouth: "smile", lean: 4, brows: -4 },
  "do you know what I heard?": { armL: 56, elbowL: 122, handL: "palm", holdL: "", mouth: "closed", lookX: 1, brows: -10, browTurn: 1.3, lean: 6 },
  "no coffee left": { mouth: "sad", browTurn: 1.5, eyes: -.15, lookX: -1, lookY: 1, headDown: 8, armL: 20, elbowL: -6, handL: "rest", holdL: "" },
 },
 film: { do: [[0, "start"], [.8, "tinto, tinto!", .25], [2.4, "for you", .3], [3.8, "do you know what I heard?", .3], [5.2, "start", .3]], blink: [.4, 2.2, 5], loop: 6.4 },
});
