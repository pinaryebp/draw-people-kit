// La Doña, the grandmother everybody on the street has. She has cooked, and you will eat. She looks to our right. Her right arm (R, on our left) is in front.
Ink.add("dona", {
 colours: { skin: "#b87a52", dress: "#e8574a", dots: "#ffe3a8", apron: "#fbf3df", trim: "#2f9a8a", scarf: "#f2b82e", leaves: "#d8473f", hair: "#d7d0d6", slippers: "#3f7fc0", earring: "#f0c75a" },
 draw(all, colours, K) {
 const { el, part, line, flower, INK } = K, G = {}, B = K.blush(all), { skin: SK, dress: DR, dots: DO, apron: AP, trim: TR, scarf: SC, leaves: LE, hair: HA, slippers: SL, earring: ER } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 606, cy: 1213, rx: 260, ry: 23, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 for (const x of [652, 500]) { part(lg, [[x, 1080], [x + 64, 1080], [x + 58, 1150], [x + 100, 1176], [x + 112, 1202], [x + 2, 1204], [x - 2, 1150]], SK, { tone: K.LINE, w: 8.5, rim: [10, -6] }); part(lg, [[x - 8, 1194], [x + 122, 1194], [x + 124, 1214], [x - 10, 1214]], SL, { w: 7.5 }); part(lg, [[x + 44, 1158], [x + 90, 1160], [x + 116, 1200], [x + 40, 1202]], SL, { w: 7.5, rim: [6, -6] }); }
 const bd = g("body", up);
 part(bd, [[518, 612], [606, 596], [698, 612], [780, 690], [806, 800], [796, 880], [842, 1010], [852, 1106], [606, 1136], [362, 1106], [372, 1010], [416, 880], [406, 800], [432, 690]], DR, { w: 10, rim: [28, -16], pattern: (c) => { for (let y = 0; y < 12; y++) for (let x = 0; x < 11; x++) el("circle", { cx: 376 + x * 48 + (y % 2) * 24, cy: 610 + y * 46, r: 9, fill: DO }, c); }, inside: (c) => { line(c, [[430, 1000], [418, 1060], [424, 1120]], 5.5); line(c, [[790, 1000], [800, 1060], [794, 1120]], 5.5); } });
 part(bd, [[526, 700, 1], [690, 700, 1], [712, 800], [736, 846], [764, 960], [752, 1060], [608, 1084], [464, 1060], [452, 960], [478, 846], [504, 800]], AP, { w: 9, rim: [20, -12], tone: "#8a5a3a", inside: (c) => { part(c, [[440, 1024], [608, 1050], [776, 1024], [776, 1100], [440, 1100]], TR, { w: 5 }); part(c, [[528, 900, 1], [692, 900, 1], [686, 984], [610, 1002], [534, 984]], AP, { w: 6, tone: "#8a5a3a", shade: [[[520, 890], [700, 890], [700, 914], [520, 918]]] }); flower(c, 608, 772, 28, "#e8574a", "#f2c230"); } });
 part(bd, [[470, 838], [608, 858], [744, 838], [750, 872], [608, 892], [464, 872]], TR, { w: 7.5, rim: [8, -8] }); line(bd, [[534, 616], [528, 660], [532, 704]], 18); line(bd, [[534, 616], [528, 660], [532, 704]], 8, TR); line(bd, [[684, 616], [690, 660], [684, 704]], 18); line(bd, [[684, 616], [690, 660], [684, 704]], 8, TR);
 part(bd, [[560, 586], [606, 600], [656, 586], [650, 636], [606, 656], [566, 636]], SK, { tone: K.LINE, dark: .3, w: 7.5, shade: [[[540, 570], [676, 570], [676, 612], [540, 616]]] });
 for (let i = 0; i < 9; i++) el("circle", { cx: 562 + i * 11, cy: 628 + 30 * Math.sin((i + .5) / 9 * Math.PI), r: 9, fill: i % 2 ? "#f2c230" : "#2f9a8a", stroke: INK, "stroke-width": 4.5 }, bd);
 g("armR", up);
 const hd = g("head", up);
 K.ear(hd, 468, 446, 36, SK); el("circle", { cx: 462, cy: 510, r: 26, fill: "none", stroke: INK, "stroke-width": 15 }, hd); el("circle", { cx: 462, cy: 510, r: 26, fill: "none", stroke: ER, "stroke-width": 7.5 }, hd);
 part(hd, [[484, 340], [560, 300], [684, 300], [750, 340], [772, 430], [776, 516], [724, 584], [612, 608], [510, 584], [458, 516], [462, 430]], SK, { tone: K.LINE, rim: [20, -14], inside: (c) => { el("ellipse", { cx: 530, cy: 490, rx: 54, ry: 44, fill: B }, c); el("ellipse", { cx: 746, cy: 486, rx: 30, ry: 42, fill: B }, c); line(c, [[558, 584], [614, 594], [676, 582]], 5); } });
 const face = g("face", hd);
 K.eye(G, face, "eL", 568, 420, 33, 36, SK, { lashes: -1, lid: .1 }); K.eye(G, face, "eR", 692, 418, 28, 34, SK, { lashes: 1, lid: .1 });
 for (const p of [[[520, 424], [500, 420]], [[524, 440], [504, 446]], [[544, 464], [568, 472], [594, 464]], [[676, 460], [696, 466], [716, 456]], [[592, 500], [580, 520], [584, 540]]]) line(face, p, 4.5);
 K.brows(G, face, [[562, 366], [698, 362]], 36, 9, "#7a6a72");
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[580, 520], [622, 530], [670, 530], [724, 514], [714, 548], [672, 570], [626, 570], [592, 552]], "#6d1826", { w: 7.5, inside: (c) => { el("path", { d: "M570 510L622 522H670L734 502V524L672 544H622L574 536Z", fill: "#fffdf4" }, c); el("ellipse", { cx: 654, cy: 574, rx: 32, ry: 14, fill: "#e8707a" }, c); } });
 K.nose(G, face, 648, 470, 42, SK, B, 1, 1.4);
 // ---- the headscarf, tied in a knot on top
 const cap = g("cap", hd);
 part(cap, [[474, 400], [466, 350], [500, 330], [512, 356], [496, 400], [486, 420]], HA, { w: 6.5 });
 part(cap, [[600, 210], [540, 180], [520, 120], [560, 110], [606, 160], [622, 196]], SC, { w: 9, rim: [8, -8] }); part(cap, [[628, 210], [640, 150], [700, 106], [728, 132], [700, 186], [650, 212]], SC, { w: 9, rim: [8, -8] });
 part(cap, [[460, 372], [456, 300], [506, 230], [612, 200], [716, 228], [768, 296], [772, 366], [700, 326], [612, 314], [530, 330]], SC, { w: 10, rim: [18, -12], pattern: (c) => { for (const [x, y, r] of [[506, 296, 20], [566, 250, 20], [630, 280, 20], [690, 252, 20], [738, 308, 18]]) flower(c, x, y, r, LE, "#fff"); } });
 part(cap, [[588, 186], [636, 186], [644, 222], [612, 236], [582, 222]], SC, { w: 8, rim: [6, -6] });
 return G;
 },
 mouth: .84, chin: [605, 570], stands: [606, 1213], head: 100,
 spots: { up: [606, 1050], legs: [606, 1212], head: [612, 600], cap: [612, 340], eL: [568, 420], eR: [692, 418], eLp: [568, 420], eRp: [692, 418], brows: [630, 364], browR: [562, 366], browL: [698, 362], mouth: [650, 542], nose: [648, 460] },
 arms: {
  R: { shoulder: [464, 704], out: -1, upper: 134, fore: 130, wide: [104, 92, 74], hand: .92, colour: "dress", cuff: "trim", loose: "rest", raised: "palm", down: 28, places: { hip: [436, 868], heart: [568, 800], mouth: [560, 640] } },
  L: { shoulder: [748, 702], out: 1, upper: 132, fore: 126, wide: [100, 88, 70], hand: .88, colour: "dress", cuff: "trim", line: 8.5, loose: "rest", raised: "palm", down: 38, places: { hip: [812, 862], heart: [672, 800], mouth: [718, 640] } },
 },
 shut: { eL: 31, eR: 26 },
 controls: Ink.usual({ more: { brows: [["cap", { y: .3 }]] } }),
 rest: { browTurn: 1.2, armR: 44, elbowR: 100, wristR: 0, handR: "fist", holdR: "spoon", toL: "hip", wristL: 0, handL: "rest back", holdL: "", mouth: "own" },
 poses: {
  start: {},
  "have you eaten?": { armL: 44, elbowL: 84, handL: "palm", talk: .6, brows: -8, lean: 4 },
  "you are so thin": { toR: "heart", handR: "open", holdR: "", armL: 44, elbowL: 84, handL: "palm", mouth: "sad", browTurn: 1.7, head: 5 },
  chancla: { holdR: "slipper", armR: 84, elbowR: 92, browTurn: -.2, brows: 4, mouth: "closed", lean: -4 },
  "come here, my love": { holdR: "", handR: "palm", armR: 64, elbowR: 50, armL: 64, elbowL: 50, handL: "palm", mouth: "laugh", eyes: -.2 },
 },
 film: { do: [[0, "start"], [.9, "have you eaten?", .25], [2.4, "you are so thin", .3], [3.8, "chancla", .15], [5, "come here, my love", .3]], blink: [.4, 2.8, 5.8], loop: 6.4 },
});
