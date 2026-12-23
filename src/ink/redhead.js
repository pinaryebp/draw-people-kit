// The woman with the red hair. Very tall, very thin, and she has just seen the price. She looks to our right. Her right arm (R, on our left) is in front of everything, so a raised hand is never lost in the hair.
Ink.add("redhead", {
 colours: { skin: "#f6c8a8", coat: "#3f8f63", lining: "#8a4a86", dress: "#f2c14e", dots: "#d8573f", tights: "#6a5a78", boots: "#8a3f5c", hair: "#d9502a", lips: "#c4303f" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, coat: CO, lining: LI, dress: DR, dots: DO, tights: TI, boots: BO, hair: HA, lips: LP } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 610, cy: 1213, rx: 180, ry: 18, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"), back = g("hair", up); g("armL", up);
 // ---- thin legs in high boots with laces
 for (const [x, s] of [[640, 1], [536, 1]]) { part(lg, [[x - 8, 880], [x + 52, 880], [x + 48, 1010], [x - 2, 1010]], TI, { w: 8, rim: [10, 0] }); part(lg, [[x - 14, 996], [x + 58, 996], [x + 52, 1090], [x + 62, 1150], [x + 116, 1176], [x + 124, 1206], [x + 40, 1212], [x + 28, 1196], [x + 14, 1214], [x - 14, 1212], [x - 8, 1100]], BO, { w: 9, rim: [12, -8], inside: (c) => { for (let i = 0; i < 5; i++) line(c, [[x + 16, 1026 + i * 28], [x + 40, 1034 + i * 28]], 5, "#fff"); } }); }
 const bd = g("body", up);
 part(bd, [[588, 480], [640, 480], [648, 610], [612, 636], [578, 610]], SK, { tone: K.LINE, dark: .3, w: 8, shade: [[[560, 470], [670, 470], [670, 560], [560, 584]]] });
 part(bd, [[540, 612], [584, 610], [614, 646], [646, 610], [690, 612], [690, 720], [720, 880], [728, 940], [612, 956], [498, 940], [506, 880], [538, 720]], DR, { pattern: (c) => { for (let y = 0; y < 7; y++) for (let x = 0; x < 6; x++) el("circle", { cx: 508 + x * 42 + (y % 2) * 21, cy: 660 + y * 46, r: 10, fill: DO }, c); }, inside: (c) => { line(c, [[580, 800], [566, 880], [570, 950]], 5); line(c, [[650, 800], [664, 880], [660, 950]], 5); } });
 for (let i = 0; i < 9; i++) el("circle", { cx: 578 + i * 9, cy: 628 + 30 * Math.sin((i + .5) / 9 * Math.PI), r: 7.5, fill: "#46b3b0", stroke: INK, "stroke-width": 4 }, bd);
 part(bd, [[566, 594], [510, 610], [484, 670], [486, 800], [450, 1000], [446, 1050], [530, 1066], [552, 900], [560, 760], [548, 680]], CO, { w: 9.5, rim: [18, -12], inside: (c) => { part(c, [[482, 830, 1], [534, 838, 1], [530, 856, 1], [478, 848, 1]], CO, { w: 5 }); } });
 part(bd, [[660, 594], [712, 610], [738, 670], [738, 800], [776, 1000], [782, 1050], [702, 1066], [680, 900], [670, 760], [680, 680]], CO, { w: 9.5, rim: [10, -12] });
 part(bd, [[570, 580], [528, 600], [516, 660], [552, 740], [566, 680]], LI, { w: 8, rim: [8, -8] }); part(bd, [[654, 580], [696, 600], [708, 660], [676, 740], [660, 680]], LI, { w: 8, rim: [8, -8] });
 // ---- hair for three people
 const hd = g("head", up);
 part(back, K.cloud(596, 380, 262, 246, 13, .15), HA, { w: 10.5, rim: [30, -20], tone: "#5f1220", dark: .32, inside: (c) => { for (const [x, y, r] of [[390, 300, 32], [376, 410, 30], [410, 520, 32], [470, 590, 26], [800, 300, 32], [816, 410, 28], [780, 520, 30], [720, 590, 24], [450, 216, 30], [560, 172, 28], [670, 174, 30], [752, 230, 26]]) line(c, [[x - r, y + r * .5], [x - r * .5, y - r * .8], [x + r * .6, y - r * .6], [x + r * .7, y + r * .3], [x, y + r * .4]], 7, "#f59355"); } });
 K.ear(hd, 512, 430, 30, SK); el("circle", { cx: 502, cy: 502, r: 33, fill: "none", stroke: INK, "stroke-width": 16 }, hd); el("circle", { cx: 502, cy: 502, r: 33, fill: "none", stroke: "#f4c84a", "stroke-width": 8 }, hd);
 part(hd, [[524, 300], [610, 262], [694, 298], [716, 380], [708, 470], [676, 548], [626, 584], [574, 556], [530, 480], [512, 390]], SK, { tone: K.LINE, rim: [14, -10], inside: (c) => { el("ellipse", { cx: 566, cy: 470, rx: 36, ry: 30, fill: B }, c); el("ellipse", { cx: 698, cy: 466, rx: 20, ry: 28, fill: B }, c); for (const [x, y] of [[552, 462], [568, 476], [584, 460], [692, 460], [702, 474]]) el("circle", { cx: x, cy: y, r: 3.6, fill: "#c9704a" }, c); } });
 const face = g("face", hd);
 for (const [x, y, rx, ry] of [[580, 392, 42, 46], [676, 390, 34, 44]]) el("ellipse", { cx: x, cy: y - 6, rx, ry, fill: "#4f9d9a", "fill-opacity": .5 }, face);
 K.eye(G, face, "eL", 580, 394, 34, 38, SK, { lashes: -1, lid: .16, pupil: 14 }); K.eye(G, face, "eR", 676, 392, 27, 36, SK, { lashes: 1, lid: .16, pupil: 13 });
 K.brows(G, face, [[574, 326], [682, 324]], 34, 7, "#a8381f");
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[600, 530], [622, 508], [642, 514], [660, 506], [675, 528], [663, 556], [640, 564], [614, 554]], LP, { w: 7, inside: (c) => { part(c, [[614, 530], [640, 522], [662, 528], [653, 544], [640, 548], [624, 544]], "#5a1220", { w: 4.5 }); } });
 K.nose(G, face, 646, 452, 26, SK, B, 1, 2.4);
 const cap = g("cap", hd);
 part(cap, [[498, 420], [470, 370], [486, 320], [470, 270], [530, 220], [600, 210], [650, 230], [720, 230], [762, 290], [748, 340], [766, 390], [734, 420], [722, 370], [730, 320], [690, 300], [650, 314], [620, 280], [580, 320], [550, 310], [530, 350], [526, 400]], HA, { w: 9, tone: "#5f1220", dark: .32, rim: [10, -12], inside: (c) => { for (const [x, y] of [[520, 280], [590, 250], [670, 264], [728, 300]]) line(c, [[x - 26, y + 16], [x - 10, y - 16], [x + 20, y - 8], [x + 16, y + 16]], 6.5, "#f59355"); } });
 g("armR", up);
 return G;
 },
 mouth: .62, chin: [582, 564], stands: [610, 1213], head: 130,
 spots: { up: [612, 930], legs: [612, 1212], hair: [612, 580], head: [612, 580], cap: [612, 300], eL: [580, 394], eR: [676, 392], eLp: [580, 394], eRp: [676, 392], brows: [628, 326], browR: [574, 326], browL: [682, 324], mouth: [634, 532], nose: [646, 440] },
 arms: {
  R: { shoulder: [518, 652], out: -1, upper: 156, fore: 150, wide: [78, 70, 60], hand: .82, colour: "coat", cuff: "lining", loose: "rest", raised: "palm", places: { hip: [468, 842], heart: [592, 770], mouth: [570, 600] } },
  L: { shoulder: [706, 650], out: 1, upper: 154, fore: 146, wide: [76, 68, 58], hand: .8, colour: "coat", cuff: "lining", line: 8.5, loose: "rest", raised: "palm", places: { hip: [756, 842], heart: [644, 770], mouth: [680, 600] } },
 },
 things: { handbag: { colour: "#d8573f" } },
 shut: { eL: 32, eR: 25 },
 controls: Ink.usual({ far: [12, 10], more: { head: [["hair", { turn: 1 }]], headDown: [["hair", { y: 1 }]], shake: [["hair", { turn: 2 }]] } }),
 rest: { browTurn: 1.3, toR: "heart", wristR: 0, handR: "open", holdR: "", armL: 44, elbowL: 84, wristL: 0, handL: "palm", holdL: "", mouth: "own" },
 poses: {
  start: {},
  "how much?!": { eyes: .22, brows: -14, mouth: "o", armR: 60, elbowR: 90, handR: "palm", armL: 60, elbowL: 90 },
  darling: { armR: 66, elbowR: 60, wristR: -16, handR: "palm", armL: 30, elbowL: -16, handL: "hook", holdL: "handbag", mouth: "smile", browTurn: 1, head: -6 },
  gossip: { armL: 58, elbowL: 122, handL: "palm", mouth: "own", talk: 1, lookX: 1, lean: 5, browTurn: 1.1, armR: 24, elbowR: 60, handR: "palm" },
  faint: { toR: "heart", armL: 110, elbowL: 60, handL: "palm", lean: -8, blink: 1, mouth: "sad", browTurn: 1.6, head: -6 },
 },
 film: { do: [[0, "start"], [.8, "how much?!", .12], [2.4, "faint", .4], [3.8, "gossip", .3], [5.2, "darling", .3]], blink: [.4, 4.4, 5.8], loop: 6.4 },
});
