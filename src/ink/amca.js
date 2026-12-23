// Amca, the uncle from the tea house. One big round belly on short legs. He looks a little to our right. His right arm (R, on our left) is in front, his left arm (L) goes behind the body.
Ink.add("amca", {
 colours: { skin: "#e9a97c", vest: "#4f7d5a", diamonds: "#e8c26a", trim: "#355c43", shirt: "#c3d8e2", cap: "#8d8478", hair: "#6f6a6c", trousers: "#7c5b45", shoes: "#5d3524" },
 draw(all, colours, K) {
 const { el, P, brush, part, line, INK } = K, G = {}, B = K.blush(all), TONE = "#b4472f", { skin: SK, vest: VE, diamonds: DI, trim: TR, shirt: SH, cap: CA, hair: HA, trousers: PA, shoes: SO } = colours;
 const g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 590, cy: 1213, rx: 320, ry: 26, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const up = g("up"); g("armL", up); // his left arm: behind the body

 // ---- socks, shoes with the backs trodden flat (so they go on without hands), short trousers
 const lg = g("legs");
 for (const x of [474, 706]) {
   part(lg, [[x - 44, 1090], [x + 34, 1090], [x + 40, 1150], [x + 70, 1180], [x - 20, 1200], [x - 58, 1190], [x - 50, 1140]], "#f3ece0", { w: 8, shade: [[[x - 70, 1080], [x + 60, 1080], [x + 60, 1132], [x - 70, 1136]]] });
   part(lg, [[x - 8, 1172], [x + 24, 1156], [x + 62, 1156], [x + 118, 1172], [x + 142, 1192], [x + 128, 1210], [x + 20, 1214], [x - 64, 1212], [x - 74, 1200], [x - 60, 1192], [x - 30, 1192]], SO, { w: 8.5, tone: "#1c0a08", dark: .35, shade: [[[x - 80, 1198], [x + 40, 1202], [x + 150, 1190], [x + 150, 1220], [x - 80, 1220]]], inside: (c) => { line(c, [[x + 30, 1166], [x + 60, 1174], [x + 88, 1168]], 4.5, "#a8765a"); } });
 }
 part(lg, [[366, 880], [560, 900], [812, 880], [822, 980], [806, 1060], [792, 1128], [742, 1142], [664, 1134], [652, 1070], [606, 1020], [566, 1072], [548, 1136], [480, 1146], [408, 1132], [392, 1060], [362, 980]], PA, { tone: "#2a1420", dark: .3,
   shade: [[[350, 870], [830, 870], [830, 980], [600, 1010], [360, 990]], [[350, 900], [420, 1000], [440, 1150], [350, 1150]], [[600, 1010], [680, 1060], [700, 1150], [640, 1150], [560, 1060]]],
   inside: (c) => { line(c, [[604, 960], [610, 990], [604, 1026]], 5.5); line(c, [[566, 1006], [540, 1030], [500, 1040]], 4.5); line(c, [[646, 1010], [676, 1030], [716, 1034]], 4.5); line(c, [[412, 1108], [450, 1122], [500, 1120]], 4.5); line(c, [[684, 1112], [724, 1122], [776, 1108]], 4.5); } });

 // ---- the belly: a knitted vest that only just closes. The last button is gone and the shirt comes out
 const bd = g("body", up);
 part(bd, [[428, 540], [520, 508], [620, 520], [716, 512], [770, 560], [812, 660], [850, 780], [850, 872], [806, 940], [700, 966], [570, 970], [430, 954], [350, 900], [322, 800], [340, 690], [376, 600]], VE, { tone: "#12302a", dark: .32, w: 9.5,
   pattern: (c) => { for (let row = 0; row < 4; row++) for (const [x, w] of [[424, 34], [520, 38], [742, 36], [820, 26]]) { const y = 640 + row * 88 + (x === 520 || x === 820 ? 44 : 0); el("path", { d: `M${x} ${y - 40}L${x + w} ${y}L${x} ${y + 40}L${x - w} ${y}Z`, fill: DI }, c); el("path", { d: `M${x} ${y - 20}L${x + w / 2} ${y}L${x} ${y + 20}L${x - w / 2} ${y}Z`, fill: "#a8452f" }, c); } },
   shade: [[[320, 520], [420, 540], [388, 700], [392, 830], [470, 930], [640, 952], [860, 900], [860, 990], [310, 990]], [[420, 500], [780, 500], [790, 590], [620, 640], [440, 600]]],
   inside: (c) => { part(c, [[320, 898], [430, 938], [570, 950], [700, 944], [860, 900], [870, 990], [310, 990]], TR, { w: 5 }); for (let i = 0; i < 17; i++) line(c, [[352 + i * 29, 930], [352 + i * 29, 974]], 3); line(c, [[396, 640], [380, 680], [376, 720]], 4.5); line(c, [[800, 690], [822, 740], [828, 790]], 4.5); } });
 part(bd, [[652, 872, 1], [694, 972, 1], [600, 974, 1]], SH, { w: 7, shade: [[[590, 950], [700, 950], [700, 990], [590, 990]]], inside: (c) => line(c, [[650, 900], [654, 930], [646, 970]], 4) }); // here the shirt comes out
 line(bd, [[640, 700], [656, 780], [654, 876]], 7);
 for (const [x, y] of [[626, 742], [634, 806], [632, 862]]) { el("circle", { cx: x, cy: y, r: 11, fill: "#e9d7b4", stroke: INK, "stroke-width": 4 }, bd); line(bd, [[x + 14, y - 2], [x + 34, y - 8], [x + 52, y - 6]], 4.5); line(bd, [[x - 14, y], [x - 34, y - 5], [x - 50, y - 2]], 4.5); }
 // shirt in the V, and the collar
 part(bd, [[498, 520], [640, 540], [748, 516], [700, 620], [640, 716, 1], [560, 620]], SH, { w: 8, shade: [[[480, 500], [760, 500], [740, 590], [640, 622], [520, 590]]], inside: (c) => { line(c, [[640, 600], [644, 650], [640, 700]], 4.5); el("circle", { cx: 652, cy: 652, r: 6, fill: "#fff", stroke: INK, "stroke-width": 3 }, c); } });
 part(bd, [[484, 520], [560, 560], [624, 600, 1], [576, 652, 1], [510, 596]], SH, { w: 7.5 }); part(bd, [[756, 516], [706, 562], [652, 600, 1], [700, 650, 1], [752, 584]], SH, { w: 7.5 });

 g("armR", up); // his right arm: in front of the body

 // ---- head: wide at the jaw, narrow under the cap
 const hd = g("head", up);
 part(hd, [[478, 330], [450, 318], [428, 340], [430, 384], [452, 414], [484, 412]], SK, { tone: TONE, w: 8, shade: [[[460, 310], [500, 310], [500, 420], [450, 420]]], inside: (c) => { line(c, [[466, 344], [446, 344], [444, 372]], 4.5); line(c, [[446, 372], [458, 384], [452, 396]], 4); } });
 part(hd, [[520, 210], [640, 196], [738, 224], [764, 300], [782, 390], [800, 470], [776, 552], [700, 596], [610, 602], [520, 580], [470, 520], [466, 430], [478, 330], [490, 260]], SK, { tone: TONE, dark: .26, w: 9.5,
   shade: [[[460, 200], [800, 200], [780, 286], [640, 268], [520, 300], [500, 420], [540, 540], [640, 580], [790, 540], [790, 620], [460, 620]]],
   inside: (c) => { part(c, [[470, 440], [520, 470], [560, 520], [650, 536], [740, 516], [806, 440], [820, 620], [450, 620]], "#6a5a62", { w: 0 }).parentNode; c.lastChild.setAttribute("opacity", ".22"); el("ellipse", { cx: 550, cy: 420, rx: 56, ry: 44, fill: B }, c); el("ellipse", { cx: 764, cy: 414, rx: 34, ry: 42, fill: B }, c);
     for (const [x, y] of [[506, 500], [526, 528], [552, 548], [586, 560], [500, 474], [700, 566], [734, 550], [760, 524], [536, 506], [570, 532], [776, 498], [620, 572], [664, 574]]) line(c, [[x, y], [x + 2, y + 6], [x + 1, y + 12]], 3.5); } });
 // grey hair under the cap
 part(hd, [[486, 236], [526, 240], [524, 300], [512, 352], [492, 376], [480, 340], [470, 290]], HA, { w: 6.5, inside: (c) => { line(c, [[500, 250], [496, 300], [494, 350]], 3.5); line(c, [[514, 256], [508, 300], [504, 340]], 3); } });
 line(hd, [[560, 586], [630, 600], [700, 582]], 0.1);

 const face = g("face", hd);
 const eye = (n, x, y, rx, ry) => { const e = g(n, face), d = P([[x - rx, y + 5], [x - rx * .7, y - ry * .6], [x, y - ry], [x + rx * .8, y - ry * .5], [x + rx, y + 6], [x + rx * .5, y + ry], [x - rx * .5, y + ry]]), id = K.id();
   el("path", { d }, el("clipPath", { id }, e)); el("path", { d, fill: "#fffdf8" }, e); const c = el("g", { "clip-path": `url(#${id})` }, e), p = G[n + "p"] = el("g", {}, c);
   el("circle", { cx: x + rx * .3, cy: y + 6, r: 13, fill: INK }, p); el("circle", { cx: x + rx * .3 + 5, cy: y, r: 4, fill: "#fff" }, p);
   part(c, [[x - rx * 1.4, y - ry * 1.5], [x + rx * 1.4, y - ry * 1.5], [x + rx * 1.4, y - 5], [x, y - 11], [x - rx * 1.4, y - 2]], SK, { tone: TONE, w: 5, shade: [[[x - 60, y - 60], [x + 60, y - 60], [x + 60, y - 18], [x - 60, y - 14]]] }); brush(d, 6, true, e); }; // heavy lids
 eye("eL", 584, 340, 36, 31); eye("eR", 706, 338, 30, 29);
 { const li = g("lids", face); part(li, [[546, 338], [560, 314], [590, 308], [616, 322], [622, 348], [600, 368], [560, 366]], SK, { w: 0, tone: TONE, shade: [[[540, 300], [630, 300], [630, 340], [584, 350], [540, 338]]] }); part(li, [[674, 338], [684, 314], [706, 308], [730, 318], [738, 344], [720, 366], [688, 364]], SK, { w: 0, tone: TONE, shade: [[[670, 300], [740, 300], [740, 338], [706, 348], [670, 338]]] });
   line(li, [[548, 344], [582, 358], [620, 348]], 9); line(li, [[676, 346], [706, 357], [736, 344]], 9); line(li, [[560, 354], [554, 364]], 4.5); line(li, [[726, 352], [734, 361]], 4.5); }
 line(face, [[552, 382], [580, 394], [614, 384]], 4.5); line(face, [[690, 380], [712, 388], [734, 376]], 4); line(face, [[540, 326], [524, 316]], 4); line(face, [[538, 344], [518, 346]], 4); line(face, [[542, 360], [526, 372]], 4);
 const br = g("brows", face); g("browR", br); g("browL", br);
 const brow = (to, pts, turn, x) => part(el("g", { transform: `rotate(${turn} ${x} 286)` }, to), pts, HA, { w: 6, inside: (c) => { for (let i = 1; i < 5; i++) { const x = pts[0][0] + (pts[4][0] - pts[0][0]) * i / 5; line(c, [[x, 270], [x + 4, 290], [x + 2, 310]], 3); } } });
 brow(G.browR, [[530, 306], [536, 280], [576, 262], [622, 270], [640, 296], [622, 304], [580, 294], [552, 302]], 17, 584); brow(G.browL, [[674, 296], [690, 268], [724, 260], [754, 276], [762, 300], [744, 298], [716, 290], [692, 304]], -17, 718);

 // his own mouth: a satisfied little smile under the moustache
 const mo = g("mouth", face); part(el("g", { transform: "translate(0 6)", "data-mouth": "own" }, mo), [[596, 480], [646, 490], [706, 480], [712, 506], [694, 534], [650, 542], [608, 530]], "#6d1826", { w: 7, inside: (c) => el("path", { d: P([[604, 530], [650, 516], [702, 528], [690, 550], [610, 550]]), fill: "#e8707a" }, c) });
 // the moustache: two big wings with curled tips. It has its own spot, so it goes up and down when he talks
 const ta = g("tache", face);
 part(ta, [[660, 430], [612, 424], [560, 446], [522, 476], [494, 474], [484, 456], [478, 484], [500, 512], [546, 520], [600, 510], [644, 500], [664, 494, 1], [690, 504], [736, 510], [782, 500], [812, 478], [822, 446], [808, 458], [788, 462], [758, 440], [710, 422]], HA, { w: 8.5, tone: "#1c1220", dark: .34, shade: [[[470, 500], [560, 496], [660, 474], [760, 488], [830, 470], [830, 530], [470, 540]]],
   inside: (c) => { for (const p of [[[640, 440], [590, 454], [540, 486]], [[646, 456], [606, 474], [562, 502]], [[650, 474], [626, 488], [600, 500]], [[684, 438], [730, 450], [774, 478]], [[680, 456], [714, 472], [750, 492]], [[676, 474], [694, 486], [712, 496]]]) line(c, p, 4.5, "#c9c4c4"); } });
 const no = g("nose", face);
 const nc = part(no, [[636, 330], [664, 324], [690, 346], [724, 378], [728, 412], [702, 438], [664, 442], [626, 436], [602, 412], [608, 378], [628, 356]], SK, { w: 0, tone: TONE, shade: [[[590, 416], [660, 426], [740, 408], [740, 450], [590, 450]]] });
 el("ellipse", { cx: 678, cy: 398, rx: 48, ry: 38, fill: B }, nc); el("ellipse", { cx: 696, cy: 374, rx: 11, ry: 7, fill: "#fff", "fill-opacity": .65, transform: "rotate(35 696 374)" }, nc);
 line(no, [[680, 332], [700, 354], [726, 382], [727, 412], [702, 438], [664, 442], [634, 438]], 8); line(no, [[624, 376], [602, 394], [606, 420], [632, 430]], 7); line(no, [[648, 428], [662, 420], [680, 426]], 5);
 line(face, [[548, 404], [530, 424], [520, 446]], 5);

 // ---- the flat cap: soft at the back, the peak over his eyes
 const cap = g("cap", hd), plaid = (c) => { for (let i = -4; i < 14; i++) { el("path", { d: `M${400 + i * 44} 60L${470 + i * 44} 320`, stroke: i % 2 ? "#5f574e" : "#c9bfae", "stroke-width": i % 2 ? 9 : 4, "stroke-opacity": .55 }, c); el("path", { d: `M400 ${40 + i * 34}L860 ${10 + i * 34}`, stroke: i % 2 ? "#5f574e" : "#c9bfae", "stroke-width": i % 2 ? 8 : 4, "stroke-opacity": .55 }, c); } };
 part(cap, [[452, 268], [432, 222], [452, 164], [520, 120], [620, 104], [714, 122], [776, 176], [792, 232], [760, 250], [640, 244], [530, 258]], CA, { pattern: plaid, tone: "#1f1420", dark: .3, w: 9.5, shade: [[[420, 230], [540, 214], [660, 206], [800, 214], [800, 270], [420, 290]]], inside: (c) => { line(c, [[640, 110], [600, 160], [590, 214]], 4.5); line(c, [[470, 200], [500, 222], [540, 226]], 5); } });
 el("ellipse", { cx: 632, cy: 104, rx: 15, ry: 8, fill: CA, stroke: INK, "stroke-width": 5 }, cap);
 part(cap, [[534, 262], [580, 232], [680, 216], [772, 220], [832, 250], [846, 276], [812, 280], [730, 262], [640, 262], [566, 278]], CA, { pattern: plaid, tone: "#1f1420", dark: .3, w: 9, shade: [[[520, 262], [640, 246], [760, 250], [860, 276], [860, 300], [520, 300]]] });
 const zz = g("sleep"); for (const [x, y, k] of [[880, 236, 1], [930, 160, 1.35], [994, 66, 1.8]]) line(zz, [[-16, -18, 1], [16, -18, 1], [-16, 18, 1], [17, 18, 1]].map(([a, b, c]) => [x + a * k, y + b * k, c]), 8 * k);
 all.appendChild(G.up); return G;
 },
 mouth: 1.15, chin: [600, 548], stands: [590, 1213], head: 98,
 spots: { up: [590, 900], legs: [590, 1212], head: [620, 570], cap: [640, 250], eL: [584, 340], eR: [706, 338], eLp: [584, 340], eRp: [706, 338], brows: [650, 290], browR: [584, 288], browL: [718, 284], mouth: [654, 504], tache: [664, 462], nose: [664, 380] },
 arms: {
  R: { shoulder: [408, 640], out: -1, upper: 150, fore: 146, wide: [120, 112, 92], hand: .96, colour: "shirt", cuff: "shirt", loose: "rest", raised: "palm", places: { hip: [376, 806], heart: [540, 800], mouth: [560, 610] } },
  L: { shoulder: [772, 640], out: 1, upper: 146, fore: 140, wide: [108, 102, 84], hand: .92, colour: "shirt", cuff: "shirt", line: 8.5, loose: "rest", raised: "palm", places: { hip: [830, 800], heart: [700, 760], mouth: [760, 600] } },
 },
 controls: {
  lean: { range: [-10, 10], moves: [["up", { turn: 1 }]] },
  crouch: { range: [0, 14], moves: [["up", { y: 1 }], ["legs", { high: -.002 }]] },
  head: { range: [-10, 10], moves: [["head", { turn: 1 }]] },
  headDown: { range: [-6, 18], moves: [["head", { y: 1 }]] },
  brows: { range: [-20, 10], moves: [["brows", { y: 1 }], ["cap", { y: .25 }]] },
  browTurn: { range: [-.3, 2], moves: [["browR", { turn: -17 }], ["browL", { turn: 17 }]] }, // 0 = angry, 1 = calm, 1.6 = worried
  eyes: { range: [-.4, .25], moves: [["eL", { wide: .7, high: 1 }], ["eR", { wide: .7, high: 1 }]] },
  blink: { range: [0, 1], moves: [["eL", { high: -.92 }], ["eR", { high: -.92 }]] },
  lookX: { range: [-1, 1], moves: [["eLp", { x: 16 }], ["eRp", { x: 14 }]] },
  lookY: { range: [-1, 1], moves: [["eLp", { y: 7 }], ["eRp", { y: 7 }]] },
  mouthOpen: { range: [-.4, .5], moves: [["mouth", { high: 1 }], ["tache", { y: -8 }]] },
  mouthWide: { range: [-.25, .15], moves: [["mouth", { wide: 1 }], ["tache", { wide: .4 }]] },
  nose: { range: [-.1, .1], moves: [["nose", { wide: 1, high: 1 }]] },
  shake: { range: [0, 1], hz: 4, moves: [["head", { turn: 2 }]] },
  tremble: { range: [0, 1], hz: 11, moves: [["up", { x: 2.5 }]] },
  chew: { range: [0, 1], hz: 3, moves: [["tache", { wide: .05, y: 4 }], ["mouth", { wide: .05 }]] },
  talk: { range: [0, 1], hz: 4, moves: [["mouth", { high: .22 }], ["tache", { y: -4, high: .06 }]] },
 },
 marks(parts, v, t) { const shut = v.blink > .75; parts.lids.setAttribute("opacity", shut ? 1 : 0); for (const n of ["eL", "eR"]) parts[n].setAttribute("opacity", shut ? 0 : 1); const q = (t % 1.6) / 1.6; parts.sleep.setAttribute("opacity", v.blink > .9 && v.headDown > 8 ? 1 : 0); parts.sleep.setAttribute("transform", `translate(${(q * 14).toFixed(1)} ${(-q * 22).toFixed(1)})`); }, // z z z when he sleeps
 rest: { browTurn: 1, mouthOpen: -.3, armR: 18, elbowR: 30, wristR: 0, handR: "hook", holdR: "beads", toL: "hip", wristL: 0, handL: "rest back", holdL: "" },
 poses: {
  start: {},
  doze: { mouthOpen: .05, blink: 1, headDown: 14, head: 6, lean: 3, brows: -4, browTurn: 1.3, armR: 16, elbowR: 8 },
  wakes: { eyes: .25, brows: -20, browTurn: 1.2, lean: -4, head: -4, mouth: "o" },
  advice: { armL: 50, elbowL: 112, handL: "point", wristL: 0, browTurn: .8, brows: -8, mouthOpen: 0, talk: 1, lean: 3 },
  belly: { toR: "heart", wristR: 0, handR: "open", holdR: "", mouth: "laugh", browTurn: 1, brows: -8, eyes: -.3, head: -5, lean: -4, talk: .6 },
  tea: { armR: 38, elbowR: 74, wristR: -12, handR: "pinch", holdR: "tea", mouth: "smile", browTurn: 1, brows: -4 },
 },
 film: { do: [[0, "doze"], [1.2, "wakes", .12], [1.7, "advice", .3], [3.2, "belly", .3], [4.4, "start", .4], [5, "doze", .5]], blink: [2.4, 4.6], loop: 6 },
});
