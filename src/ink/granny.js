// The grumpy granny: very small, very wide, very big glasses. The handbag goes everywhere. She looks to our right. Her right arm (R, on our left) is in front.
Ink.add("granny", {
 colours: { skin: "#f0bd9c", dress: "#7b4a86", flowers: "#f3a3b5", lace: "#f8efe0", hair: "#d9d6dc", socks: "#e9dcc8", slippers: "#f08fb0", glasses: "#8a3a52", bag: "#7d4330" },
 draw(all, colours, K) {
 const { el, part, line, INK, rnd } = K, G = {}, B = K.blush(all), { skin: SK, dress: DR, flowers: FL, lace: LA, hair: HA, socks: SX, slippers: SL, glasses: GL } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 604, cy: 1213, rx: 270, ry: 23, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 for (const [x, w] of [[668, 74], [500, 80]]) { part(lg, [[x - 34, 1050], [x + 50, 1050], [x + 44, 1120], [x + 46, 1180], [x - 34, 1180], [x - 30, 1120]], SX, { rim: [12, -4], inside: (c) => { for (const y of [1112, 1128, 1146]) line(c, [[x - 30, y], [x + 6, y + 9], [x + 44, y]], 4.5); } }); part(lg, K.cloud(x + 26, 1180, w + 8, 34, 11, .16), SL, { w: 8.5, rim: [12, -10] }); }
 // ---- a dress like a bell
 const bd = g("body", up);
 for (let i = 0; i < 13; i++) el("circle", { cx: 372 + i * 39, cy: 1070 + 26 * Math.sin((i + .5) / 13 * Math.PI), r: 24, fill: LA, stroke: INK, "stroke-width": 7 }, bd);
 part(bd, [[508, 630], [600, 610], [706, 630], [784, 730], [830, 880], [858, 1050], [744, 1084], [606, 1094], [462, 1084], [348, 1050], [374, 880], [424, 730]], DR, { rim: [28, -14], w: 10, pattern: (c) => { for (const [x, y] of [[440, 760], [520, 720], [700, 720], [780, 790], [610, 780], [400, 880], [500, 870], [710, 870], [810, 920], [600, 930], [390, 1010], [480, 990], [560, 1050], [690, 1010], [790, 1040]]) K.flower(c, x, y, 27, FL, "#f7d46a", rnd() * 72); }, inside: (c) => { line(c, [[520, 950], [506, 1020], [508, 1080]], 5); line(c, [[690, 950], [706, 1020], [702, 1080]], 5); } });
 part(bd, [[486, 640], [540, 606], [680, 606], [732, 640], [700, 690], [660, 672], [634, 704], [606, 676], [574, 704], [546, 672], [512, 690]], LA, { w: 7.5, rim: [10, -8] });
 for (let i = 0; i < 9; i++) el("circle", { cx: 524 + i * 21, cy: 652 + 40 * Math.sin((i + .5) / 9 * Math.PI), r: 12, fill: "#fffaf0", stroke: INK, "stroke-width": 5 }, bd);
 g("armR", up);
 // ---- the head: a soft square, all of it pulled down
 const hd = g("head", up);
 part(hd, [[524, 214], [500, 150], [530, 84], [604, 58], [684, 84], [712, 150], [686, 214]], HA, { w: 9, tone: "#4a3f5a", rim: [16, -12], inside: (c) => { for (const p of [[[540, 190], [530, 130], [590, 86]], [[580, 196], [570, 140], [620, 110], [650, 140]], [[640, 196], [676, 160], [666, 110]]]) line(c, p, 5); } });
 for (const p of [[[560, 78], [540, 44], [510, 36]], [[640, 70], [664, 34], [700, 32]], [[760, 270], [804, 250], [826, 262]]]) line(hd, p, 5.5);
 K.ear(hd, 424, 452, 42, SK); el("circle", { cx: 414, cy: 512, r: 15, fill: "#fffaf0", stroke: INK, "stroke-width": 6 }, hd);
 part(hd, [[444, 330], [520, 262], [690, 262], [766, 330], [788, 440], [784, 530], [740, 596], [670, 616], [610, 606], [540, 618], [464, 594], [424, 530], [420, 430]], SK, { tone: K.LINE, rim: [20, -14], inside: (c) => { el("ellipse", { cx: 496, cy: 530, rx: 52, ry: 40, fill: B }, c); el("ellipse", { cx: 754, cy: 526, rx: 32, ry: 40, fill: B }, c); line(c, [[466, 540], [488, 572], [530, 584]], 5); line(c, [[776, 536], [760, 566], [728, 580]], 5); line(c, [[590, 590], [630, 580], [664, 588]], 4.5); } });
 part(hd, [[424, 440], [410, 360], [430, 280], [500, 220], [604, 196], [710, 218], [780, 280], [800, 360], [786, 420], [760, 350], [700, 304], [612, 316], [520, 304], [458, 350]], HA, { w: 9, tone: "#4a3f5a", rim: [12, -12], inside: (c) => { for (const p of [[[440, 390], [450, 310], [520, 240]], [[500, 300], [540, 250], [600, 214]], [[620, 300], [620, 250], [610, 214]], [[720, 306], [690, 250], [630, 214]], [[776, 380], [762, 310], [706, 244]]]) line(c, p, 5); } });
 const face = g("face", hd), rings = [[528, 424, 80], [704, 422, 72]];
 for (const [x, y, r] of rings) el("ellipse", { cx: x, cy: y, rx: r, ry: 78, fill: "#dff0f2" }, face);
 K.eye(G, face, "eL", 532, 428, 46, 44, SK, { lid: .22, pupil: 13 }); K.eye(G, face, "eR", 698, 426, 40, 42, SK, { lid: .22, pupil: 13 });
 for (const [x, y, r] of rings) { el("ellipse", { cx: x, cy: y, rx: r, ry: 78, fill: "none", stroke: INK, "stroke-width": 23 }, face); el("ellipse", { cx: x, cy: y, rx: r, ry: 78, fill: "none", stroke: GL, "stroke-width": 11 }, face); el("path", { d: `M${x - r * .62} ${y - 28}Q${x - r * .5} ${y - 52} ${x - r * .2} ${y - 60}`, stroke: "#fff", "stroke-width": 9, "stroke-linecap": "round", fill: "none" }, face); }
 line(face, [[448, 416], [434, 410], [424, 414]], 13);
 K.brows(G, face, [[520, 322], [700, 320]], 50, 15, "#b9b3bf");
 const mo = g("mouth", face); // no teeth, no smile
 { const q = el("g", { "data-mouth": "own" }, mo); line(q, [[572, 580], [600, 556], [650, 550], [696, 558], [718, 578]], 9); for (const x of [612, 642, 672]) line(q, [[x, 540], [x + 1, 532], [x, 524]], 4); line(q, [[616, 580], [650, 572], [680, 578]], 4.5); }
 K.nose(G, face, 632, 492, 40, SK, B, 1, 1.4); el("circle", { cx: 736, cy: 548, r: 7, fill: "#a9604a", stroke: INK, "stroke-width": 3 }, face);
 return G;
 },
 mouth: .84, chin: [614, 582], stands: [604, 1213], head: 40,
 spots: { up: [604, 1040], legs: [604, 1212], head: [606, 616], eL: [532, 428], eR: [698, 426], eLp: [532, 428], eRp: [698, 426], brows: [612, 320], browR: [520, 322], browL: [700, 320], mouth: [646, 562], nose: [632, 480] },
 arms: {
  R: { shoulder: [452, 742], out: -1, upper: 130, fore: 124, wide: [100, 92, 74], hand: .84, colour: "dress", cuff: "lace", down: 32, loose: "rest", raised: "palm", places: { hip: [398, 906], heart: [560, 840], mouth: [560, 650] } },
  L: { shoulder: [758, 740], out: 1, upper: 128, fore: 120, wide: [96, 88, 70], hand: .82, colour: "dress", cuff: "lace", line: 8.5, down: 41, loose: "rest", raised: "palm", places: { hip: [824, 906], heart: [660, 840], mouth: [720, 650] } },
 },
 things: { handbag: { colour: "bag" } },
 shut: { eL: 42, eR: 36 },
 controls: Ink.usual({ far: [18, 12] }),
 rest: { browTurn: 0, armR: 40, elbowR: -26, wristR: 0, handR: "hook", holdR: "handbag", toL: "hip", wristL: 0, handL: "rest back", holdL: "" },
 poses: {
  start: {},
  "young man!": { armL: 66, elbowL: 100, handL: "punch", tremble: 1, mouth: "own", brows: 4, browTurn: -.2, talk: .4 },
  "what is that?": { browTurn: 1.2, brows: -14, eyes: .2, lean: 6, headDown: 6, lookX: 1, lookY: .4, mouth: "o" },
  "swing the bag": { armR: 96, elbowR: 10, mouth: "laugh", browTurn: -.1, lean: 4 },
  soft: { mouth: "smile", browTurn: 1.3, eyes: -.35, armL: 40, elbowL: 80, handL: "palm" }, // you may have a sweet
 },
 film: { do: [[0, "start"], [1, "what is that?", .3], [2.2, "young man!", .15], [3.6, "swing the bag", .2], [4.8, "soft", .4]], blink: [.5, 3, 5.4], loop: 6 },
});
