// Çaycı, who brings tea to the whole market. Thin, always late, never spills a drop. He looks to our right. His right arm (R, on our left) is in front and carries the hanging tray.
Ink.add("cayci", {
 colours: { skin: "#dc9d70", shirt: "#f4f1ea", waistcoat: "#3c3a4c", trousers: "#2f2c3a", shoes: "#1f1a22", hair: "#2a2029", bow: "#b8322f", towel: "#ffffff", stripes: "#cf4a3e" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, shirt: SH, waistcoat: WA, trousers: TR, shoes: SO, hair: HA, bow: BO, towel: TO, stripes: ST } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 610, cy: 1213, rx: 200, ry: 19, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 K.shoe(lg, 640, 1212, 156, SO); K.shoe(lg, 500, 1214, 162, SO);
 part(lg, [[610, 880], [718, 880], [712, 1030], [704, 1156], [640, 1160], [628, 1030]], TR, { rim: [12, -6], tone: "#000", inside: (c) => { line(c, [[634, 1030], [666, 1042], [702, 1032]], 4.5, "#6b6678"); } });
 part(lg, [[498, 880], [622, 880], [604, 1030], [572, 1160], [506, 1156], [504, 1030]], TR, { rim: [16, -6], tone: "#000", inside: (c) => { line(c, [[512, 1030], [548, 1044], [590, 1032]], 4.5, "#6b6678"); line(c, [[508, 1120], [538, 1132], [568, 1122]], 4.5, "#6b6678"); } });
 const bd = g("body", up);
 part(bd, [[572, 490], [648, 490], [656, 590], [612, 616], [564, 590]], SK, { tone: K.LINE, dark: .34, w: 8, shade: [[[540, 480], [680, 480], [680, 566], [540, 588]]], inside: (c) => line(c, [[628, 540], [636, 562], [626, 584]], 5) });
 part(bd, [[496, 612], [556, 590], [612, 604], [668, 590], [722, 612], [730, 740], [718, 916], [504, 916], [490, 740]], SH, { rim: [16, -8] });
 part(bd, [[540, 598], [504, 630], [494, 760], [488, 908], [598, 950], [614, 780], [576, 660]], WA, { rim: [16, -10], tone: "#000", inside: (c) => { part(c, [[516, 830, 1], [570, 838, 1], [568, 852, 1], [514, 844, 1]], "#25232f", { w: 4 }); } }); part(bd, [[684, 598], [720, 630], [730, 760], [734, 908], [622, 950], [614, 780], [652, 660]], WA, { rim: [8, -10], tone: "#000" });
 for (const y of [806, 850, 894]) el("circle", { cx: 602, cy: y, r: 7, fill: "#f0c75a", stroke: INK, "stroke-width": 3.5 }, bd); line(bd, [[606, 850], [650, 890], [704, 850]], 8); line(bd, [[606, 850], [650, 890], [704, 850]], 4, "#f0c75a"); part(bd, [[670, 840, 1], [722, 832, 1], [724, 847, 1], [672, 855, 1]], "#25232f", { w: 4 }); // the chain goes into his pocket
 part(bd, [[558, 590], [608, 612], [586, 648], [548, 622]], SH, { w: 7 }); part(bd, [[664, 590], [616, 612], [640, 648], [676, 622]], SH, { w: 7 });
 part(bd, [[612, 630], [572, 606], [560, 632], [572, 660], [612, 642], [652, 660], [664, 632], [652, 606]], BO, { w: 7.5, rim: [6, -6] }); el("circle", { cx: 612, cy: 635, r: 10, fill: BO, stroke: INK, "stroke-width": 6 }, bd);
 part(bd, [[668, 588], [704, 578], [744, 606], [762, 700], [768, 790], [712, 798], [704, 700], [690, 630]], TO, { w: 8, rim: [10, -8], pattern: (c) => { for (const y of [740, 764]) el("path", { d: `M680 ${y}L790 ${y - 8}V${y + 4}L680 ${y + 12}Z`, fill: ST }, c); } });
 g("armR", up);
 const hd = g("head", up);
 K.ear(hd, 512, 420, 44, SK); K.ear(hd, 728, 414, 30, SK, 1);
 part(hd, [[530, 270], [614, 232], [700, 268], [726, 370], [724, 460], [696, 536], [630, 572], [562, 544], [524, 464], [514, 370]], SK, { tone: K.LINE, rim: [14, -12], inside: (c) => { el("ellipse", { cx: 566, cy: 446, rx: 36, ry: 32, fill: B }, c); el("ellipse", { cx: 712, cy: 442, rx: 20, ry: 30, fill: B }, c); part(c, [[500, 500], [570, 552], [630, 560], [720, 500], [740, 620], [500, 620]], "#5a4a58", { w: 0 }).setAttribute("opacity", ".2"); for (const y of [308, 324]) line(c, [[588, y], [630, y - 6], [672, y]], 4); } });
 part(hd, [[520, 384], [506, 320], [520, 262], [566, 224], [630, 206], [690, 226], [726, 270], [734, 330], [716, 318], [700, 284], [650, 268], [664, 246], [630, 262], [580, 268], [548, 300], [540, 372]], HA, { w: 8, inside: (c) => { for (const p of [[[540, 300], [560, 254], [610, 232]], [[690, 276], [676, 246], [640, 226]]]) line(c, p, 4, "#6d5c68"); } });
 const face = g("face", hd);
 K.eye(G, face, "eL", 584, 394, 30, 36, SK); K.eye(G, face, "eR", 680, 392, 26, 34, SK, { look: .5 });
 K.brows(G, face, [[580, 336], [686, 334]], 34, 10, HA);
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[600, 516], [650, 508], [684, 513], [686, 536], [650, 546], [602, 540]], "#fffdf4", { w: 7, inside: (c) => { line(c, [[596, 528], [650, 526], [692, 526]], 3.5); for (const x of [622, 644, 666]) line(c, [[x, 504], [x + 1, 526], [x, 550]], 3.5); } }); // teeth together: nearly there!
 part(g("tache", face), [[652, 470], [616, 468], [586, 486], [578, 508], [610, 506], [652, 496], [692, 504], [718, 502], [712, 482], [686, 468]], HA, { w: 7, inside: (c) => { for (const x of [606, 634, 668, 694]) line(c, [[x, 476], [x - 3, 500]], 3.5, "#6d5c68"); } });
 K.nose(G, face, 654, 438, 36, SK, B, 1, 1.8);
 const dr = g("sweat", hd); for (const [x, y, r] of [[470, 300, 15], [452, 356, 12], [494, 246, 11]]) part(dr, [[x, y - r * 1.5, 1], [x + r * .8, y], [x + r * .5, y + r * .8], [x - r * .5, y + r * .8], [x - r * .8, y]], "#bfe6f2", { w: 5 });
 return G;
 },
 mouth: .66, chin: [570, 546], stands: [606, 1213], head: 190,
 spots: { up: [606, 910], legs: [606, 1212], head: [612, 560], sweat: [470, 320], eL: [584, 394], eR: [680, 392], eLp: [584, 394], eRp: [680, 392], brows: [634, 336], browR: [580, 336], browL: [686, 334], mouth: [644, 526], tache: [652, 482], nose: [654, 430] },
 arms: {
  R: { shoulder: [508, 654], out: -1, upper: 156, fore: 146, wide: [84, 76, 64], hand: .88, colour: "shirt", cuff: "shirt", loose: "rest", raised: "palm", places: { hip: [448, 840], heart: [586, 780], mouth: [566, 600] } },
  L: { shoulder: [712, 652], out: 1, upper: 154, fore: 142, wide: [82, 72, 62], hand: .86, colour: "shirt", cuff: "shirt", line: 8.5, loose: "rest", raised: "palm", places: { hip: [776, 840], heart: [660, 780], mouth: [700, 600] } },
 },
 shut: { eL: 28, eR: 24 },
 controls: Ink.usual({ more: { mouthOpen: [["tache", { y: -8 }]], talk: [["tache", { y: -4 }]] } }),
 marks: (G, v) => G.sweat.setAttribute("opacity", v.eyes > .05 || v.shake > .1 ? 1 : 0), // sweat when he hurries
 rest: { browTurn: 1.1, armR: 62, elbowR: -34, wristR: 0, handR: "hook", holdR: "tea tray", armL: 20, elbowL: 20, wristL: 0, handL: "rest", holdL: "", mouth: "smile" },
 poses: {
  start: {},
  hurry: { lean: 8, armR: 76, elbowR: -40, armL: 96, elbowL: 30, handL: "palm", mouth: "own", eyes: .2, brows: -10, browTurn: 1.3 },
  "tea?": { armL: 40, elbowL: 60, handL: "palm", mouth: "laugh", brows: -8, lean: -3, talk: .5 },
  "one more?": { armL: 40, elbowL: 100, handL: "point", mouth: "smile", brows: -10, browTurn: 1.3, head: -4 },
  "oh, my tray": { armR: 84, elbowR: -20, tremble: 1, eyes: .25, brows: -16, mouth: "o", lookX: -.7, lookY: .5, armL: 110, elbowL: 40, handL: "palm" },
 },
 film: { do: [[0, "start"], [.8, "hurry", .2], [2.4, "oh, my tray", .12], [3.8, "tea?", .3], [5, "one more?", .3]], blink: [.4, 3.4, 5.8], loop: 6.4 },
});
