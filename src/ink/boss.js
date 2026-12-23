// The boss. The smallest man in the building, and the loudest. He looks to our right. His right arm (R, on our left) is in front.
Ink.add("boss", {
 colours: { skin: "#f0a888", suit: "#4d5a78", shirt: "#ffffff", tie: "#d8473f", shoes: "#2b2730", hair: "#5c4a48" },
 draw(all, colours, K) {
 const { el, part, line, INK } = K, G = {}, B = K.blush(all), { skin: SK, suit: SU, shirt: SH, tie: TI, shoes: SO, hair: HA } = colours, g = (n, p = all) => G[n] = el("g", {}, p), cloth = { tone: "#141a38" };
 el("ellipse", { cx: 606, cy: 1213, rx: 200, ry: 19, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);
 K.shoe(lg, 646, 1212, 134, SO); K.shoe(lg, 506, 1214, 140, SO);
 part(lg, [[610, 1040], [730, 1040], [720, 1110], [710, 1168], [636, 1170], [624, 1110]], SU, { ...cloth, rim: [12, -8] }); part(lg, [[476, 1040], [612, 1040], [592, 1110], [574, 1170], [500, 1168], [488, 1110]], SU, { ...cloth, rim: [16, -8] });
 const bd = g("body", up);
 part(bd, [[526, 740], [606, 726], [692, 740], [716, 860], [706, 1010], [606, 1030], [506, 1010], [496, 860]], SH, {});
 part(bd, [[590, 752], [624, 752], [630, 780], [646, 930], [612, 972], [580, 930], [586, 780]], TI, { w: 7.5, rim: [8, -8], inside: (c) => { for (const y of [810, 860, 910]) line(c, [[570, y + 14], [660, y - 14]], 9, "#f0c75a"); } });
 part(bd, [[550, 726], [486, 752], [450, 850], [444, 980], [462, 1072], [580, 1086], [612, 1000], [580, 880]], SU, { ...cloth, w: 9.5, rim: [18, -12], inside: (c) => { part(c, [[486, 960, 1], [546, 968, 1], [544, 986, 1], [484, 978, 1]], "#3a4560", { w: 4 }); } });
 part(bd, [[666, 726], [724, 752], [760, 850], [766, 980], [750, 1072], [634, 1086], [606, 1000], [640, 880]], SU, { ...cloth, w: 9.5, rim: [8, -12] }); part(bd, [[548, 718], [512, 748], [506, 810], [544, 812], [600, 984], [586, 850]], SU, { ...cloth, w: 7.5 }); part(bd, [[668, 718], [704, 748], [708, 810], [672, 812], [616, 984], [632, 850]], SU, { ...cloth, w: 7.5 });
 el("circle", { cx: 606, cy: 1020, r: 9, fill: "#f0c75a", stroke: INK, "stroke-width": 5 }, bd);
 g("armR", up);
 const hd = g("head", up);
 K.ear(hd, 430, 560, 46, SK);
 part(hd, [[446, 440], [520, 366], [620, 346], [722, 372], [790, 446], [804, 560], [784, 672], [706, 738], [600, 750], [496, 732], [434, 660], [428, 550]], SK, { tone: K.LINE, rim: [22, -16], light: [[[640, 372], [690, 378], [730, 410], [690, 400]]], inside: (c) => { el("ellipse", { cx: 510, cy: 616, rx: 60, ry: 50, fill: B }, c); el("ellipse", { cx: 766, cy: 610, rx: 34, ry: 46, fill: B }, c); for (const y of [420, 440]) line(c, [[560, y], [620, y - 8], [680, y]], 4.5); line(c, [[540, 716], [606, 728], [680, 714]], 5); } });
 part(hd, [[446, 470], [420, 490], [410, 540], [430, 590], [456, 580], [470, 530], [490, 470], [480, 440]], HA, { w: 7.5 }); for (const p of [[[560, 360], [600, 300], [680, 290]], [[580, 354], [630, 312], [712, 316]], [[600, 350], [650, 326], [730, 344]]]) line(hd, p, 9, HA); // three hairs, combed with care
 const face = g("face", hd);
 K.eye(G, face, "eL", 556, 532, 42, 38, SK, { lid: .22 }); K.eye(G, face, "eR", 706, 530, 36, 36, SK, { lid: .22 });
 K.brows(G, face, [[548, 474], [714, 470]], 54, 18, HA);
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[560, 690], [576, 652], [640, 640], [714, 648], [736, 684], [716, 712], [640, 722], [574, 714]], "#6d1826", { w: 8, inside: (c) => { part(c, [[556, 634], [736, 630], [740, 666], [640, 664], [556, 670]], "#fffdf4", { w: 5 }); for (const x of [600, 636, 672, 706]) line(c, [[x, 636], [x, 666]], 4); el("ellipse", { cx: 648, cy: 722, rx: 46, ry: 18, fill: "#e8707a" }, c); } });
 part(g("tache", face), [[646, 626], [606, 618], [580, 636], [590, 650], [646, 646], [704, 650], [716, 634], [690, 618]], HA, { w: 7 });
 K.nose(G, face, 646, 586, 46, SK, B, 1, 1.2);
 const st = g("steam", hd); for (const [x, y, k] of [[366, 440, 1.7], [322, 520, 1.2], [860, 440, 1.7], [904, 520, 1.2]]) part(st, K.cloud(x, y, 28 * k, 22 * k, 6, .16), "#ffffff", { w: 6 });
 return G;
 },
 mouth: 1, chin: [748, 722], stands: [606, 1213], head: 290,
 spots: { up: [606, 1050], legs: [606, 1212], head: [612, 736], steam: [612, 560], eL: [556, 532], eR: [706, 530], eLp: [556, 532], eRp: [706, 530], brows: [630, 472], browR: [548, 474], browL: [714, 470], mouth: [646, 682], tache: [646, 634], nose: [646, 578] },
 arms: {
  R: { shoulder: [490, 806], out: -1, upper: 112, fore: 106, wide: [84, 78, 66], hand: .8, colour: "suit", cuff: "shirt", loose: "rest", raised: "palm", down: 14, places: { hip: [456, 950], heart: [590, 900], mouth: [556, 760] } },
  L: { shoulder: [722, 804], out: 1, upper: 110, fore: 102, wide: [80, 74, 62], hand: .78, colour: "suit", cuff: "shirt", line: 8.5, loose: "rest", raised: "palm", down: 16, places: { hip: [762, 950], heart: [650, 900], mouth: [716, 760] } },
 },
 things: { briefcase: { colour: "#8a5230" } },
 shut: { eL: 40, eR: 34 },
 controls: Ink.usual({ more: { mouthOpen: [["tache", { y: -5 }]], talk: [["tache", { y: -5 }]] } }),
 marks: (G, v) => { G.steam.setAttribute("opacity", v.tremble > .1 ? 1 : 0); }, // steam only when he boils
 rest: { browTurn: -.1, armR: 24, elbowR: 12, wristR: 0, handR: "hook", holdR: "briefcase", armL: 60, elbowL: 112, wristL: 0, handL: "punch", holdL: "", mouth: "own" },
 poses: {
  start: {},
  "WHERE IS IT?!": { tremble: 1, talk: 1, armR: 60, elbowR: 112, handR: "punch", holdR: "", brows: 4, browTurn: -.4, lean: 4 },
  "you!": { armL: 90, elbowL: 4, handL: "point", talk: .6, lean: 6, browTurn: -.3 },
  "my big boss is calling": { armR: 40, elbowR: 118, handR: "phone", holdR: "phone", mouth: "smile", browTurn: 1.5, brows: -8, armL: 16, elbowL: 0, handL: "rest" },
  "wave R": { ...Ink.poses["wave R"], armR: 86, elbowR: 60 }, // further out: his head is wide
  "good work": { toR: "heart", handR: "open", holdR: "", armL: 16, elbowL: 0, handL: "rest", mouth: "closed", browTurn: 1.1, blink: 1, head: -4 },
 },
 film: { do: [[0, "start"], [.8, "WHERE IS IT?!", .12], [2.4, "you!", .12], [3.8, "my big boss is calling", .2], [5.4, "start", .2]], blink: [.4, 4.6, 5.9], loop: 6.4 },
});
