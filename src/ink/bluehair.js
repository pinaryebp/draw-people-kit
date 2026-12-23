// The one with blue hair. Headphones on, world off. A big hoodie with a small ghost. They look to our right. Their right arm (R, on our left) is in front.
Ink.add("bluehair", {
 colours: { skin: "#f3c4a4", hoodie: "#6a5a9c", ghost: "#ffffff", jeans: "#3a3a4c", shoes: "#f07a4a", hair: "#3f9fd8", phones: "#f2c230" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, hoodie: HO, ghost: GH, jeans: JE, shoes: SO, hair: HA, phones: PH } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 610, cy: 1213, rx: 200, ry: 19, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"), back = g("hair", up); g("armL", up);
 K.shoe(lg, 640, 1213, 170, SO, 1, { sole: "#f6f2e6", laces: "#fff", high: .6 }); K.shoe(lg, 494, 1215, 176, SO, 1, { sole: "#f6f2e6", laces: "#fff", high: .6 });
 part(lg, [[616, 900], [712, 900], [716, 1020], [706, 1132], [644, 1136], [634, 1020]], JE, { rim: [12, -8], tone: "#000", inside: (c) => { part(c, [[648, 1010], [700, 1006], [696, 1036], [652, 1040]], SK, { w: 5, inside: (k) => { for (const x of [662, 676, 690]) line(k, [[x, 1004], [x - 2, 1042]], 3.5, "#fff"); } }); } });
 part(lg, [[508, 900], [618, 900], [602, 1020], [574, 1136], [508, 1132], [512, 1020]], JE, { rim: [16, -8], tone: "#000", inside: (c) => { line(c, [[520, 1024], [556, 1038], [594, 1026]], 4.5, "#77778c"); line(c, [[516, 1106], [544, 1116], [572, 1106]], 4.5, "#77778c"); } });
 const bd = g("body", up);
 part(bd, [[520, 612], [612, 590], [704, 612], [754, 690], [764, 830], [750, 940], [612, 962], [474, 940], [460, 830], [468, 690]], HO, { rim: [22, -14], tone: "#20143c", w: 10, inside: (c) => { part(c, [[520, 846], [706, 846], [736, 912], [724, 934], [612, 942], [500, 934], [488, 912]], HO, { w: 6, tone: "#20143c" }); line(c, [[466, 906], [612, 930], [758, 906]], 5); } });
 part(bd, [[572, 806], [570, 740], [590, 708], [626, 706], [650, 734], [654, 806], [636, 794], [620, 808], [604, 794], [588, 808]], GH, { w: 7, inside: (c) => { for (const x of [598, 628]) el("ellipse", { cx: x, cy: 742, rx: 6, ry: 9, fill: INK }, c); line(c, [[606, 764], [614, 770], [622, 764]], 5); } });
 part(bd, [[510, 612], [540, 570], [612, 590], [686, 568], [716, 610], [690, 664], [612, 690], [532, 664]], HO, { w: 9, rim: [12, -10], tone: "#20143c", shade: [[[540, 580], [612, 604], [690, 580], [672, 640], [612, 656], [552, 640]]] }); for (const x of [582, 646]) { line(bd, [[x, 664], [x - 3, 700], [x + 2, 738]], 12); line(bd, [[x, 664], [x - 3, 700], [x + 2, 738]], 5, "#fff"); }
 part(back, [[488, 300], [520, 210], [612, 172], [710, 200], [752, 290], [764, 420], [776, 560], [740, 616], [690, 590], [540, 596], [486, 622], [450, 566], [462, 420]], HA, { w: 10, rim: [20, -14], tone: "#0f2a6a", dark: .32, inside: (c) => { for (const p of [[[484, 460], [476, 540], [490, 610]], [[748, 460], [758, 540], [742, 604]]]) line(c, p, 6, "#a4dcf5"); } });
 const hd = g("head", up);
 part(hd, [[526, 300], [612, 270], [702, 300], [728, 390], [720, 480], [682, 554], [620, 582], [560, 554], [520, 486], [510, 390]], SK, { tone: K.LINE, rim: [16, -10], inside: (c) => { el("ellipse", { cx: 562, cy: 480, rx: 42, ry: 34, fill: B }, c); el("ellipse", { cx: 706, cy: 476, rx: 22, ry: 32, fill: B }, c); } });
 const face = g("face", hd);
 K.eye(G, face, "eL", 582, 414, 38, 40, SK, { lid: .34, lashes: -1 }); K.eye(G, face, "eR", 684, 412, 31, 38, SK, { lid: .34, lashes: 1 });
 K.brows(G, face, [[576, 352], [690, 350]], 30, 7, "#2a6f9c");
 const mo = g("mouth", face);
 { const q = el("g", { "data-mouth": "own" }, mo); line(q, [[614, 528], [644, 524], [676, 530]], 8); line(q, [[634, 546], [654, 547]], 4.5); }
 K.nose(G, face, 648, 470, 24, SK, B, 1, 1.8); el("circle", { cx: 630, cy: 478, r: 5.5, fill: "#dfe6ea", stroke: INK, "stroke-width": 3.5 }, G.nose); // the stud sits on the nose, so it stays with every mouth
 const cap = g("cap", hd);
 part(cap, [[496, 480], [476, 400], [486, 290], [540, 214], [620, 186], [704, 214], [744, 290], [748, 390], [730, 440], [716, 370], [690, 318], [660, 350], [634, 316], [596, 356], [566, 326], [540, 380], [528, 460]], HA, { w: 9, rim: [12, -12], tone: "#0f2a6a", dark: .32, inside: (c) => { for (const p of [[[520, 340], [548, 270], [600, 230]], [[600, 330], [620, 270], [640, 220]], [[700, 310], [688, 260], [660, 226]]]) line(c, p, 6, "#a4dcf5"); } });
 line(cap, [[494, 400], [500, 250], [612, 158], [722, 250], [738, 380]], 30); line(cap, [[494, 400], [500, 250], [612, 158], [722, 250], [738, 380]], 17, PH); part(cap, [[462, 372], [506, 364], [524, 420], [510, 480], [468, 478], [448, 424]], PH, { w: 9, rim: [10, -8] }); part(cap, [[506, 372], [528, 384], [534, 424], [522, 468], [504, 474]], "#4a4658", { w: 7 }); part(cap, [[728, 372], [752, 380], [758, 424], [746, 464], [728, 462]], PH, { w: 8 });
 g("armR", up);
 return G;
 },
 mouth: .72, chin: [580, 548], stands: [610, 1213], head: 150,
 spots: { up: [612, 930], legs: [612, 1212], hair: [612, 576], head: [612, 576], cap: [612, 300], eL: [582, 414], eR: [684, 412], eLp: [582, 414], eRp: [684, 412], brows: [634, 351], browR: [576, 352], browL: [690, 350], mouth: [646, 530], nose: [648, 460] },
 arms: {
  R: { shoulder: [496, 672], out: -1, upper: 148, fore: 140, wide: [98, 94, 82], hand: .84, colour: "hoodie", cuff: "hoodie", loose: "rest", raised: "palm", places: { hip: [454, 856], heart: [588, 790], mouth: [566, 616] } },
  L: { shoulder: [728, 670], out: 1, upper: 146, fore: 136, wide: [94, 90, 78], hand: .82, colour: "hoodie", cuff: "hoodie", line: 8.5, loose: "rest", raised: "palm", places: { hip: [768, 856], heart: [650, 790], mouth: [694, 616] } },
 },
 shut: { eL: 36, eR: 29 },
 controls: Ink.usual({ far: [12, 9], more: { head: [["hair", { turn: 1 }]], headDown: [["hair", { y: 1 }]], shake: [["hair", { turn: 2 }]] } }),
 rest: { browTurn: 1.1, armR: 36, elbowR: 112, wristR: 0, handR: "phone", holdR: "phone", armL: 12, elbowL: 0, wristL: 0, handL: "rest", holdL: "", mouth: "own", lookX: -1, lookY: .4 },
 poses: {
  start: {},
  "did you say something?": { lookX: 1, lookY: 0, brows: -8, head: 4, armL: 40, elbowL: 90, handL: "palm", mouth: "o" },
  "this song!": { handR: "punch", holdR: "", armR: 60, elbowR: 110, armL: 66, elbowL: 104, handL: "peace", blink: 1, mouth: "laugh", head: -6 },
  whatever: { armR: 32, elbowR: 74, handR: "palm", holdR: "", armL: 32, elbowL: 74, handL: "palm", lookX: 1, lookY: -1, browTurn: .9 },
  "no way": { eyes: .3, brows: -16, mouth: "o", lookX: 1, lookY: 0, toR: "heart", handR: "open", holdR: "" },
 },
 film: { do: [[0, "start"], [1.2, "no way", .12], [2.6, "did you say something?", .25], [3.8, "whatever", .25], [5, "this song!", .25]], blink: [.5, 2.4, 4.6], loop: 6.4 },
});
