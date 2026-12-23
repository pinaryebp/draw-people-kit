// The kid from next door: a cap the wrong way round, glasses that are too big, one tooth missing. Can not stand still. Looks to our right. The right arm (R, on our left) is in front.
Ink.add("kid", {
 colours: { skin: "#eeb088", shirt: "#f4c145", stripes: "#e2574c", denim: "#5a87b0", shoes: "#ef7a3a", hair: "#7a4327", cap: "#7356a8", glasses: "#2c2430" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, shirt: SH, stripes: ST, denim: DE, shoes: SO, hair: HA, cap: CA, glasses: GL } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 612, cy: 1213, rx: 210, ry: 20, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 const boots = { sole: "#fdf6ea", toe: "#fdf6ea", high: .52 }, blue = { tone: "#1c2f55", rim: [18, -8] };
 K.shoe(lg, 648, 1213, 152, SO, 1, boots); K.shoe(lg, 496, 1214, 158, SO, 1, boots);
 part(lg, [[606, 930], [752, 930], [754, 1040], [748, 1124], [634, 1128], [622, 1040]], DE, { ...blue }); part(lg, [[628, 1100], [754, 1096], [756, 1138], [630, 1142]], "#8fb4d2", { w: 7.5 });
 part(lg, [[472, 930], [622, 930], [614, 1040], [596, 1128], [482, 1126], [472, 1040]], DE, { ...blue, inside: (c) => { part(c, [[500, 1010, 1], [576, 1004, 1], [580, 1066, 1], [504, 1072, 1]], "#e2574c", { w: 5.5 }); for (const [x, y] of [[498, 1024], [500, 1050], [578, 1020], [580, 1050]]) line(c, [[x - 9, y], [x, y + 1], [x + 9, y]], 4.5); } }); part(lg, [[474, 1100], [604, 1100], [602, 1142], [474, 1140]], "#8fb4d2", { w: 7.5 });
 // ---- a striped shirt and dungarees
 const bd = g("body", up);
 part(bd, [[572, 520], [654, 520], [660, 600], [612, 622], [566, 600]], SK, { tone: K.LINE, dark: .34, w: 8, shade: [[[540, 500], [680, 500], [680, 580], [540, 600]]] });
 part(bd, [[496, 610], [556, 590], [614, 606], [670, 590], [728, 610], [748, 720], [748, 860], [478, 860], [478, 720]], SH, { rim: [18, -10], pattern: (c) => { for (let y = 640; y < 860; y += 52) el("path", { d: `M460 ${y}Q612 ${y + 24} 770 ${y}V${y + 24}Q612 ${y + 48} 460 ${y + 24}Z`, fill: ST }, c); } });
 part(bd, [[540, 700, 1], [690, 700, 1], [700, 790], [752, 820], [768, 900], [758, 990], [616, 1010], [468, 990], [460, 900], [474, 820], [530, 790]], DE, { ...blue, inside: (c) => { part(c, [[570, 730, 1], [662, 730, 1], [660, 786], [616, 804], [572, 786]], DE, { w: 5.5, shade: [[[560, 720], [680, 720], [680, 748], [560, 752]]], tone: "#1c2f55" }); line(c, [[616, 860], [620, 930], [612, 1000]], 5.5); line(c, [[480, 850], [512, 890], [560, 896]], 5); line(c, [[750, 850], [724, 890], [676, 896]], 5); } });
 for (const s of [[[542, 716], [506, 604], [534, 594], [576, 714]], [[652, 714], [690, 594], [718, 604], [688, 716]]]) part(bd, s, DE, { w: 7.5, tone: "#1c2f55" }); for (const x of [558, 670]) el("circle", { cx: x, cy: 712, r: 13, fill: "#f7cf57", stroke: INK, "stroke-width": 6 }, bd);
 g("armR", up);
 // ---- a round head, ears like handles
 const hd = g("head", up);
 part(hd, [[474, 300], [420, 296], [352, 316], [334, 344], [370, 360], [430, 356], [484, 348]], CA, { w: 9, rim: [0, -14], tone: "#1c0a24" }); // the peak, at the back
 K.ear(hd, 454, 420, 44, SK); K.ear(hd, 768, 416, 34, SK, 1);
 part(hd, [[472, 310], [600, 270], [734, 300], [764, 390], [754, 470], [704, 542], [620, 566], [530, 544], [472, 474], [456, 390]], SK, { tone: K.LINE, rim: [18, -12], inside: (c) => { el("ellipse", { cx: 512, cy: 478, rx: 44, ry: 34, fill: B }, c); el("ellipse", { cx: 732, cy: 474, rx: 28, ry: 34, fill: B }, c); for (const [x, y] of [[494, 476], [514, 488], [530, 472], [722, 472], [738, 484]]) el("circle", { cx: x, cy: y, r: 4, fill: "#b4633f" }, c); } });
 const face = g("face", hd), rings = [[550, 396, 70], [698, 394, 62]];
 for (const [x, y, r] of rings) el("ellipse", { cx: x, cy: y, rx: r, ry: 68, fill: "#eaf5f6" }, face);
 K.eye(G, face, "eL", 554, 398, 44, 46, SK, { pupil: 15 }); K.eye(G, face, "eR", 694, 396, 38, 44, SK, { pupil: 14 });
 for (const [x, y, r] of rings) { el("ellipse", { cx: x, cy: y, rx: r, ry: 68, fill: "none", stroke: GL, "stroke-width": 15 }, face); el("path", { d: `M${x - r * .6} ${y - 26}Q${x - r * .46} ${y - 46} ${x - r * .18} ${y - 52}`, stroke: "#fff", "stroke-width": 8, "stroke-linecap": "round", fill: "none" }, face); }
 line(face, [[482, 392], [468, 388], [456, 390]], 12); line(face, [[618, 388], [628, 380], [638, 386]], 12);
 K.brows(G, face, [[548, 312], [696, 312]], 34, 9, HA);
 const mo = g("mouth", face); // a very big grin with a gap
 part(el("g", { "data-mouth": "own" }, mo), [[536, 486], [580, 500], [634, 502], [690, 492], [718, 480], [712, 520], [676, 546], [624, 552], [572, 538]], "#6d1826", { w: 8, inside: (c) => { for (const [x, w] of [[582, 32], [662, 32]]) part(c, [[x, 480, 1], [x + w, 480, 1], [x + w - 2, 524], [x + 3, 524]], "#fffdf4", { w: 5 }); el("ellipse", { cx: 632, cy: 554, rx: 46, ry: 17, fill: "#e8707a" }, c); } });
 K.nose(G, face, 632, 450, 27, SK, B, 1, 1.2);
 // ---- the cap, with hair coming out at the front
 const cap = g("cap", hd);
 part(cap, [[566, 318], [556, 270], [600, 244], [660, 246], [700, 272], [686, 326], [668, 306], [650, 334], [630, 306], [606, 336], [594, 306]], HA, { w: 7 });
 part(cap, [[452, 336], [456, 240], [520, 166], [610, 146], [706, 170], [768, 246], [778, 336], [738, 312], [702, 304], [690, 274], [620, 258], [560, 274], [544, 304], [500, 314]], CA, { w: 9.5, tone: "#1c0a24", rim: [20, -12], inside: (c) => { line(c, [[616, 146], [622, 200], [620, 256]], 5); line(c, [[560, 156], [510, 220], [496, 310]], 5); line(c, [[668, 156], [726, 220], [740, 310]], 5); } });
 part(cap, [[590, 152], [604, 134], [630, 134], [644, 152], [616, 162]], CA, { w: 7 });
 return G;
 },
 mouth: .86, chin: [565, 552], stands: [612, 1213], head: 128,
 spots: { up: [612, 960], legs: [612, 1212], head: [614, 566], cap: [616, 310], eL: [554, 398], eR: [694, 396], eLp: [554, 398], eRp: [694, 396], brows: [622, 312], browR: [548, 312], browL: [696, 312], mouth: [630, 514], nose: [632, 446] },
 arms: {
  R: { shoulder: [496, 662], out: -1, upper: 134, fore: 128, wide: [84, 78, 66], hand: .84, colour: "shirt", cuff: "stripes", band: "stripes", loose: "rest", raised: "palm", places: { hip: [452, 842], heart: [584, 780], mouth: [560, 600] } },
  L: { shoulder: [726, 660], out: 1, upper: 132, fore: 124, wide: [82, 74, 62], hand: .82, colour: "shirt", cuff: "stripes", band: "stripes", line: 8.5, loose: "rest", raised: "palm", places: { hip: [780, 842], heart: [662, 780], mouth: [710, 600] } },
 },
 shut: { eL: 40, eR: 34 },
 controls: Ink.usual({ far: [18, 13], range: { crouch: [0, 30] } }),
 rest: { browTurn: 1, armR: 28, elbowR: 132, wristR: 0, handR: "fist", holdR: "ice cream", armL: 14, elbowL: 10, wristL: 0, handL: "rest", holdL: "", mouth: "own", lookX: .3 },
 poses: {
  start: {},
  hurray: { armR: 128, elbowR: 24, handR: "palm", holdR: "", armL: 128, elbowL: 24, handL: "palm", eyes: .1, brows: -6, mouth: "laugh", talk: .7 },
  "can I have it?": { armR: 24, elbowR: 60, handR: "palm", holdR: "", armL: 24, elbowL: 60, handL: "palm", browTurn: 1.5, brows: -6, mouth: "smile", eyes: .15, lookY: -.8 },
  "it wasn't me": { armR: 6, elbowR: -6, handR: "rest", holdR: "", armL: 6, elbowL: -6, mouth: "closed", lookX: -1, lookY: -.6, brows: -8, head: 4 },
  oops: { mouth: "o", eyes: .2, brows: -10, browTurn: 1.4, lookX: -1, lookY: .4 },
 },
 film: { do: [[0, "start"], [1, "oops", .12], [2.2, "it wasn't me", .25], [3.6, "can I have it?", .3], [4.8, "hurray", .15]], blink: [.5, 3, 5.4], loop: 6 },
});
