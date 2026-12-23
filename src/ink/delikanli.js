// Delikanlı, the young man of the corner. The jacket is leather, the hair took an hour, the heart is soft. He looks to our right. His right arm (R, on our left) is in front.
Ink.add("delikanli", {
 colours: { skin: "#d99a6e", jacket: "#34313e", shirt: "#cfd3d6", jeans: "#4f7096", shoes: "#2b2730", hair: "#221a22", beads: "#b8322f" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, jacket: JA, shirt: SH, jeans: JE, shoes: SO, hair: HA } = colours, g = (n, p = all) => G[n] = el("g", {}, p), leather = { tone: "#000", rim: [18, -10] }, SHINE = "#8d8a9e";
 el("ellipse", { cx: 610, cy: 1213, rx: 200, ry: 19, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 K.shoe(lg, 646, 1212, 154, SO, 1, { sole: "#f3ead6", high: .56 }); K.shoe(lg, 494, 1214, 160, SO, 1, { sole: "#f3ead6", high: .56 });
 part(lg, [[606, 860], [724, 860], [728, 1010], [716, 1138], [642, 1142], [632, 1010]], JE, { rim: [14, -8], tone: "#1c2f55", inside: (c) => { line(c, [[640, 1010], [676, 1024], [718, 1012]], 4.5); line(c, [[646, 1108], [680, 1120], [712, 1108]], 4.5); } });
 part(lg, [[494, 860], [626, 860], [612, 1010], [576, 1142], [496, 1138], [498, 1010]], JE, { rim: [18, -8], tone: "#1c2f55", inside: (c) => { line(c, [[506, 1010], [548, 1026], [600, 1012]], 4.5); line(c, [[502, 1108], [538, 1122], [576, 1110]], 4.5); } });
 const bd = g("body", up);
 part(bd, [[566, 500], [662, 500], [672, 600], [614, 630], [552, 600]], SK, { tone: K.LINE, dark: .34, w: 8.5, shade: [[[540, 490], [690, 490], [690, 576], [540, 604]]], inside: (c) => line(c, [[634, 548], [642, 572], [630, 596]], 5) });
 part(bd, [[520, 604], [574, 616], [614, 640], [654, 616], [706, 604], [716, 760], [704, 890], [514, 890], [510, 760]], SH, { inside: (c) => { line(c, [[600, 720], [612, 790], [600, 860]], 5); line(c, [[650, 740], [646, 800]], 4.5); } });
 part(bd, [[550, 578], [482, 604], [442, 668], [462, 800], [476, 908], [576, 928], [592, 800], [566, 690]], JA, { ...leather, w: 9.5, inside: (c) => { line(c, [[470, 700], [486, 770], [484, 850]], 7, SHINE); line(c, [[516, 800], [548, 780]], 6, "#d7dde0"); line(c, [[572, 700], [590, 800], [576, 920]], 6, "#d7dde0"); } });
 part(bd, [[672, 578], [738, 604], [774, 668], [758, 800], [748, 908], [652, 928], [636, 800], [660, 690]], JA, { ...leather, w: 9.5, inside: (c) => { line(c, [[752, 690], [742, 760]], 7, SHINE); line(c, [[656, 700], [640, 800], [654, 920]], 6, "#d7dde0"); } });
 part(bd, [[554, 566], [510, 594], [490, 660], [540, 668], [530, 694], [586, 744], [584, 660]], JA, { ...leather, w: 8, inside: (c) => line(c, [[520, 606], [510, 648]], 5, SHINE) }); part(bd, [[668, 566], [708, 594], [726, 660], [682, 668], [690, 694], [640, 744], [644, 660]], JA, { ...leather, w: 8 });
 line(bd, [[584, 624], [612, 676], [642, 624]], 4.5, "#c99a35"); el("circle", { cx: 612, cy: 684, r: 11, fill: "#2f6fb5", stroke: INK, "stroke-width": 5 }, bd); el("circle", { cx: 612, cy: 684, r: 4.5, fill: "#fff" }, bd); // a blue bead from his mother
 g("armR", up);
 const hd = g("head", up);
 K.ear(hd, 508, 424, 36, SK);
 part(hd, [[522, 300], [610, 284], [704, 300], [724, 380], [730, 462], [716, 536], [664, 584], [590, 582], [540, 532], [514, 456], [508, 380]], SK, { tone: K.LINE, rim: [16, -12], inside: (c) => { el("ellipse", { cx: 566, cy: 468, rx: 36, ry: 28, fill: B }, c); el("ellipse", { cx: 712, cy: 464, rx: 20, ry: 28, fill: B }, c); part(c, [[490, 400], [530, 440], [552, 504], [600, 500], [650, 492], [696, 494], [712, 440], [744, 420], [760, 640], [480, 640]], "#4a3a48", { w: 0 }).setAttribute("opacity", ".24"); line(c, [[634, 566], [642, 574]], 5); } });
 const face = g("face", hd);
 K.eye(G, face, "eL", 584, 404, 33, 28, SK, { lid: .28 }); K.eye(G, face, "eR", 688, 402, 28, 27, SK, { lid: .28 });
 K.brows(G, face, [[578, 354], [694, 348]], 42, 13, HA);
 const mo = g("mouth", face); // half a smile, on one side only
 { const q = el("g", { "data-mouth": "own" }, mo); line(q, [[600, 528], [640, 532], [684, 518], [704, 502]], 8.5); line(q, [[696, 492], [710, 500], [714, 514]], 4.5); line(q, [[630, 552], [654, 552]], 4.5); }
 K.nose(G, face, 650, 460, 31, SK, B, 1, 1.9);
 const cap = g("cap", hd);
 part(cap, [[514, 420], [500, 340], [494, 270], [530, 200], [610, 156], [710, 140], [790, 162], [806, 206], [776, 240], [730, 262], [724, 340], [706, 316], [640, 312], [570, 318], [540, 340], [532, 410]], HA, { w: 9, rim: [12, -14], tone: "#000", inside: (c) => { for (const p of [[[536, 300], [560, 230], [640, 190], [740, 180]], [[580, 300], [620, 240], [700, 214], [780, 206]], [[640, 300], [680, 256], [740, 240]], [[512, 340], [516, 280], [540, 230]]]) line(c, p, 6, "#6a5a70"); } });
 return G;
 },
 mouth: .74, chin: [584, 553], stands: [606, 1213], head: 124,
 spots: { up: [606, 890], legs: [606, 1212], head: [612, 576], cap: [612, 320], eL: [584, 404], eR: [688, 402], eLp: [584, 404], eRp: [688, 402], brows: [636, 350], browR: [578, 354], browL: [694, 348], mouth: [652, 524], nose: [650, 450] },
 arms: {
  R: { shoulder: [486, 652], out: -1, upper: 152, fore: 144, wide: [94, 86, 72], hand: .9, colour: "jacket", cuff: "jacket", loose: "rest", raised: "palm", places: { hip: [452, 836], heart: [588, 770], mouth: [566, 600] } },
  L: { shoulder: [734, 650], out: 1, upper: 150, fore: 140, wide: [92, 82, 68], hand: .88, colour: "jacket", cuff: "jacket", line: 8.5, loose: "rest", raised: "palm", places: { hip: [780, 836], heart: [660, 770], mouth: [704, 600] } },
 },
 things: { beads: { colour: "beads" } },
 shut: { eL: 31, eR: 26 },
 controls: Ink.usual({ far: [12, 7] }),
 rest: { browTurn: .7, armR: 30, elbowR: 40, wristR: 0, handR: "hook", holdR: "beads", toL: "hip", wristL: 0, handL: "rest back", holdL: "", mouth: "own" },
 poses: {
  start: {},
  "me?": { armR: 34, elbowR: 74, handR: "palm", holdR: "", armL: 34, elbowL: 74, handL: "palm", mouth: "o", brows: -10, browTurn: 1.4, eyes: .2 },
  cool: { armR: 60, elbowR: 118, handR: "thumb back", holdR: "", head: -5, lookX: 1, mouth: "own", eyes: -.2 },
  "in love": { toR: "heart", handR: "open", holdR: "", mouth: "smile", browTurn: 1.5, brows: -8, lookY: -1, head: 6 },
  "say that again": { lean: 6, browTurn: -.2, brows: 4, mouth: "sad", armR: 56, elbowR: 118, handR: "punch", holdR: "" },
 },
 film: { do: [[0, "start"], [1, "say that again", .2], [2.4, "me?", .15], [3.8, "in love", .4], [5.2, "start", .3]], blink: [.5, 3.4, 5.6], loop: 6.4 },
});
