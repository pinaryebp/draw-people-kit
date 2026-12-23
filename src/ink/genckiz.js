// Genç Kız, the young woman of the street: a cloud of curls, sunglasses on top, a loud jacket and always her phone. She looks to our right. Her right arm (R, on our left) is in front of everything, so a raised hand is never lost in the hair.
Ink.add("genckiz", {
 colours: { skin: "#e3a07a", jacket: "#7a4fa0", stripe: "#ef5d92", cuffs: "#35a7a8", zigzag: "#f6c445", top: "#fdf3e1", jeans: "#4c79a6", shoes: "#ef5d92", hair: "#3a2229", glasses: "#ef5d92" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, jacket: JA, stripe: ST, cuffs: CU, zigzag: ZZ, top: TO, jeans: JE, shoes: SO, hair: HA, glasses: GL } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 604, cy: 1213, rx: 190, ry: 19, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"), back = g("hair", up); g("armL", up); // the curls behind everything
 // ---- narrow jeans, big trainers
 const boots = { sole: "#fdf6ea", toe: "#fdf6ea", laces: true, high: .5 };
 K.shoe(lg, 632, 1213, 148, SO, 1, boots); K.shoe(lg, 500, 1214, 154, SO, 1, boots);
 part(lg, [[606, 870], [706, 870], [712, 1000], [684, 1136], [634, 1140], [624, 1010]], JE, { rim: [14, -8], tone: "#1c2f55", inside: (c) => { line(c, [[634, 1022], [664, 1034], [698, 1024]], 4.5); line(c, [[630, 1112], [664, 1122], [696, 1112]], 4.5); } });
 part(lg, [[494, 870], [628, 870], [608, 1000], [566, 1140], [508, 1138], [502, 1010]], JE, { rim: [18, -8], tone: "#1c2f55", inside: (c) => { line(c, [[508, 1022], [544, 1036], [584, 1024]], 4.5); line(c, [[506, 1110], [540, 1122], [578, 1110]], 4.5); } });
 // ---- top and jacket
 const bd = g("body", up);
 part(bd, [[566, 500], [656, 500], [662, 600], [610, 630], [554, 600]], SK, { tone: K.LINE, dark: .34, shade: [[[540, 490], [680, 490], [680, 576], [540, 600]]], w: 8 });
 part(bd, [[530, 606], [580, 620], [612, 634], [644, 620], [690, 606], [700, 760], [698, 890], [516, 890], [520, 760]], TO, { inside: (c) => { part(c, [[612, 784, 1], [574, 742], [576, 716], [596, 710], [612, 726], [628, 710], [648, 716], [650, 742]], ST, { w: 5.5 }); } });
 const bands = (c, s) => { el("path", { d: "M420 560H800V700L760 724L720 700L680 724L640 700L600 724L560 700L520 724L480 700L440 724V560Z", fill: JA }, c); el("path", { d: "M420 712L440 724L480 700L520 724L560 700L600 724L640 700L680 724L720 700L760 724L800 700V738L760 762L720 738L680 762L640 738L600 762L560 738L520 762L480 738L440 762Z", fill: ZZ }, c); };
 for (const h of [[[546, 584], [500, 604], [464, 660], [466, 780], [452, 906], [556, 930], [574, 820], [566, 700], [574, 614]], [[660, 606], [700, 596], [742, 650], [742, 780], [760, 900], [668, 926], [650, 820], [658, 700]]]) part(bd, h, CU, { rim: [16, -10], pattern: bands });
 part(bd, [[452, 890], [556, 914], [554, 940], [452, 918]], ST, { w: 7 }); part(bd, [[668, 912], [762, 886], [764, 912], [670, 938]], ST, { w: 7 });
 part(bd, [[546, 574], [586, 604], [584, 650], [548, 660], [512, 612]], ST, { w: 7.5, rim: [8, -8] }); part(bd, [[676, 584], [652, 606], [648, 652], [680, 658], [712, 614]], ST, { w: 7.5, rim: [8, -8] });
 // ---- the curls behind the face
 const hd = g("head", up);
 part(back, K.cloud(604, 412, 232, 256, 17, .13), HA, { w: 10, rim: [26, -16], tone: "#12060c", dark: .4, inside: (c) => { for (const [x, y, r] of [[420, 330, 26], [410, 430, 24], [436, 530, 26], [480, 600, 22], [790, 330, 26], [800, 440, 24], [776, 540, 26], [730, 606, 20], [470, 246, 26], [560, 196, 24], [660, 196, 26], [744, 250, 24]]) line(c, [[x - r, y + r * .4], [x - r * .5, y - r * .8], [x + r * .6, y - r * .6], [x + r * .7, y + r * .3], [x, y + r * .4]], 6, "#7d4c50"); } });
 K.ear(hd, 504, 440, 30, SK); el("circle", { cx: 494, cy: 500, r: 27, fill: "none", stroke: INK, "stroke-width": 15 }, hd); el("circle", { cx: 494, cy: 500, r: 27, fill: "none", stroke: "#f4c84a", "stroke-width": 7 }, hd);
 part(hd, [[508, 340], [560, 280], [680, 278], [730, 340], [740, 430], [724, 506], [680, 560], [630, 576], [566, 546], [520, 486]], SK, { tone: K.LINE, rim: [14, -10], inside: (c) => { el("ellipse", { cx: 560, cy: 478, rx: 38, ry: 28, fill: B }, c); el("ellipse", { cx: 716, cy: 474, rx: 22, ry: 28, fill: B }, c); } });
 const face = g("face", hd);
 K.eye(G, face, "eL", 578, 414, 34, 36, SK, { lashes: -1, lid: .26, pupil: 16 }); K.eye(G, face, "eR", 688, 412, 28, 34, SK, { lashes: 1, lid: .26, pupil: 15 });
 K.brows(G, face, [[572, 350], [692, 348]], 36, 9, HA);
 const mo = g("mouth", face); // red lips, a bit to one side: "hm, really?"
 part(el("g", { "data-mouth": "own" }, mo), [[606, 520], [630, 508], [644, 514], [660, 506], [688, 514], [664, 532], [640, 538]], "#cf3f4f", { w: 6, inside: (c) => line(c, [[610, 520], [644, 522], [684, 514]], 5) });
 K.nose(G, face, 650, 462, 23, SK, B, 1, 1.5);
 // ---- the curls on the forehead, and the sunglasses
 const cap = g("cap", hd);
 part(cap, [[494, 392], [480, 340], [496, 280], [540, 250], [610, 236], [690, 246], [742, 290], [760, 350], [742, 392], [722, 360], [728, 330], [700, 342], [672, 318], [650, 338], [618, 312], [596, 340], [566, 318], [548, 352], [524, 346], [520, 380]], HA, { w: 8.5, tone: "#12060c", inside: (c) => { for (const [x, y] of [[520, 300], [580, 280], [650, 280], [712, 306]]) line(c, [[x - 20, y + 14], [x - 8, y - 12], [x + 16, y - 6], [x + 14, y + 14]], 5.5, "#7d4c50"); } });
 line(cap, [[470, 262], [540, 232], [620, 222], [700, 232], [752, 262]], 17); for (const [x, y, a] of [[548, 238, -10], [682, 238, 8]]) { const q = el("g", { transform: `translate(${x} ${y}) rotate(${a})` }, cap); part(q, [[-56, -26], [0, -34], [54, -24], [52, 14], [20, 38], [-26, 36], [-54, 12]], "#4b2a55", { w: 8, inside: (c) => el("path", { d: "M-40 -40L-8 -40L-36 40L-70 40Z", fill: "#fff", "fill-opacity": .35 }, c) }); K.brush(K.P([[-56, -26], [0, -34], [54, -24], [52, 14], [20, 38], [-26, 36], [-54, 12]]), 9, true, q, GL); }
 g("armR", up);
 return G;
 },
 mouth: .74, chin: [574, 538], stands: [604, 1213], head: 130,
 spots: { up: [604, 900], legs: [604, 1212], head: [610, 580], hair: [610, 580], cap: [620, 300], eL: [578, 412], eR: [688, 410], eLp: [578, 412], eRp: [688, 410], brows: [632, 348], browR: [572, 350], browL: [692, 348], mouth: [646, 518], nose: [650, 456] },
 arms: {
  R: { shoulder: [494, 648], out: -1, upper: 142, fore: 136, wide: [82, 78, 68], hand: .82, colour: "jacket", cuff: "cuffs", band: "stripe", loose: "rest", raised: "palm", places: { hip: [452, 836], heart: [580, 760], mouth: [560, 590] } },
  L: { shoulder: [716, 644], out: 1, upper: 140, fore: 132, wide: [80, 74, 64], hand: .8, colour: "jacket", cuff: "cuffs", band: "stripe", line: 8.5, loose: "rest", raised: "palm", places: { hip: [762, 836], heart: [650, 760], mouth: [700, 590] } },
 },
 shut: { eL: 34, eR: 28 },
 controls: Ink.usual({ far: [11, 8], more: { head: [["hair", { turn: 1 }]], headDown: [["hair", { y: 1 }]], shake: [["hair", { turn: 2 }]] } }),
 rest: { browTurn: 1, armR: 40, elbowR: 110, wristR: 0, handR: "phone", holdR: "phone", toL: "hip", wristL: 0, handL: "rest back", holdL: "", mouth: "smile", lookX: -1, lookY: .3 },
 poses: {
  start: {},
  "oh no you didn't": { armR: 60, elbowR: 60, wristR: -16, handR: "palm", holdR: "", mouth: "own", brows: -6, browTurn: .5, head: 5, lookX: .3, lookY: 0 },
  "what?!": { armR: 40, elbowR: 110, mouth: "o", eyes: .22, brows: -18, browTurn: 1.3, armL: 40, elbowL: 90, handL: "palm" }, // the message on the phone
  selfie: { armR: 62, elbowR: 74, mouth: "own", head: -6, lookX: -.9, lookY: -.4, brows: -8, armL: 50, elbowL: 118, handL: "peace" },
  hm: { mouth: "own", eyes: -.35, browTurn: .5, lookX: .9, lookY: 0 },
 },
 film: { do: [[0, "start"], [1, "what?!", .12], [2.4, "oh no you didn't", .25], [3.8, "selfie", .35], [5, "hm", .3]], blink: [.6, 3.4, 5.4], loop: 6 },
});
