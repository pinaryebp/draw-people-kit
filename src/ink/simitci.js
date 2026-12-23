// Simitçi, who sells bread rings in the street. A thin man under a very big tray, and very loud. He looks to our right. His right arm (R, on our left) is in front, his left hand (L) holds the tray.
Ink.add("simitci", {
 colours: { skin: "#e6a274", shirt: "#cf6a3c", stripes: "#f2d9b0", apron: "#f3ead6", trousers: "#4a4658", shoes: "#5a3426", hair: "#2f2430", tray: "#b9c3c9", simit: "#d08a35" },
 draw(all, colours, K) {
 const { el, part, line, INK, rnd } = K, G = {}, B = K.blush(all), { skin: SK, shirt: SH, stripes: ST, apron: AP, trousers: TR, shoes: SO, hair: HA, tray: TY, simit: SI } = colours, g = (n, p = all) => G[n] = el("g", {}, p);
 el("ellipse", { cx: 606, cy: 1213, rx: 210, ry: 20, fill: "#7a5a6b", "fill-opacity": .28 }, all);
 const lg = g("legs"), up = g("up"); g("armL", up);

 // ---- thin legs, big shoes
 K.shoe(lg, 640, 1212, 150, SO); K.shoe(lg, 506, 1214, 156, SO);
 part(lg, [[626, 900], [716, 900], [718, 1040], [708, 1160], [630, 1164], [626, 1040]], TR, { rim: [14, -8], inside: (c) => { line(c, [[634, 1050], [664, 1062], [694, 1054]], 4.5); line(c, [[634, 1130], [664, 1140], [700, 1130]], 4.5); } });
 part(lg, [[500, 890], [640, 890], [622, 1040], [580, 1164], [496, 1160], [492, 1040]], TR, { rim: [18, -8], inside: (c) => { line(c, [[500, 1046], [534, 1060], [570, 1050]], 4.5); line(c, [[500, 1128], [530, 1140], [572, 1128]], 4.5); } });

 // ---- a striped shirt and an apron that is too big
 const bd = g("body", up);
 part(bd, [[566, 500], [660, 500], [664, 600], [610, 626], [558, 600]], SK, { tone: K.LINE, dark: .34, shade: [[[540, 490], [680, 490], [680, 566], [540, 590]]], inside: (c) => { line(c, [[634, 540], [640, 566], [630, 590]], 5); } }); // the neck
 part(bd, [[470, 610], [540, 584], [610, 596], [680, 584], [738, 612], [746, 760], [740, 930], [600, 950], [476, 930], [468, 760]], SH, { rim: [20, -12], pattern: (c) => { for (let i = 0; i < 9; i++) el("path", { d: `M${470 + i * 34} 570L${466 + i * 35} 960`, stroke: ST, "stroke-width": 9, "stroke-opacity": .8 }, c); } });
 line(bd, [[540, 600], [560, 640], [560, 700]], 8); line(bd, [[690, 600], [688, 640], [690, 700]], 8);
 part(bd, [[546, 690, 1], [702, 690, 1], [716, 770], [752, 800], [764, 930], [758, 1056], [610, 1072], [462, 1056], [460, 930], [478, 800], [528, 770]], AP, { rim: [22, -14], inside: (c) => {
   part(c, [[556, 868, 1], [692, 868, 1], [688, 946], [624, 962], [560, 946]], AP, { w: 5.5, tone: "#7a4a2a", shade: [[[550, 860], [700, 860], [700, 884], [550, 888]]] }); line(c, [[470, 806], [600, 822], [760, 804]], 6); line(c, [[520, 960], [512, 1010], [516, 1050]], 5); line(c, [[716, 970], [722, 1010], [716, 1050]], 5); line(c, [[600, 990], [604, 1030]], 4.5);
   el("ellipse", { cx: 530, cy: 912, rx: 15, ry: 10, fill: SI, "fill-opacity": .45 }, c); el("ellipse", { cx: 726, cy: 1000, rx: 11, ry: 14, fill: SI, "fill-opacity": .4 }, c); } }); // flour and oil on the apron
 part(bd, [[520, 590], [570, 606], [606, 650, 1], [556, 662], [524, 630]], SH, { w: 7.5 }); part(bd, [[700, 590], [652, 606], [612, 650, 1], [664, 660], [698, 628]], SH, { w: 7.5 });

 g("armR", up);

 // ---- a long head with a big chin
 const hd = g("head", up);
 K.ear(hd, 494, 410, 38, SK);
 part(hd, [[510, 300], [610, 284], [712, 300], [726, 380], [738, 460], [722, 530], [660, 572], [590, 570], [530, 530], [504, 460], [500, 380]], SK, { tone: K.LINE, rim: [16, -12], inside: (c) => { part(c, [[490, 480], [560, 540], [640, 552], [746, 480], [760, 600], [480, 600]], "#5a4a58", { w: 0 }); c.lastChild.setAttribute("opacity", ".18"); el("ellipse", { cx: 556, cy: 440, rx: 44, ry: 36, fill: B }, c); el("ellipse", { cx: 716, cy: 436, rx: 24, ry: 34, fill: B }, c); } });
 part(hd, [[496, 280], [610, 262], [726, 280], [728, 330], [700, 336], [640, 322], [566, 326], [540, 350], [534, 408], [510, 402], [494, 340]], HA, { w: 8, inside: (c) => { for (const x of [540, 590, 650]) line(c, [[x, 280], [x + 8, 300], [x + 6, 318]], 3.5, "#6d5c68"); } });
 const face = g("face", hd);
 K.eye(G, face, "eL", 592, 392, 32, 34, SK, { lid: .16 }); K.eye(G, face, "eR", 690, 390, 27, 32, SK, { lid: .16 });
 line(face, [[562, 434], [588, 446], [616, 438]], 4.5); line(face, [[676, 434], [696, 438], [712, 428]], 4);
 K.brows(G, face, [[588, 344], [694, 342]], 40, 13, HA);
 const mo = g("mouth", face);
 part(el("g", { "data-mouth": "own" }, mo), [[606, 502], [656, 508], [708, 498], [712, 526], [690, 552], [650, 558], [616, 542]], "#6d1826", { w: 7, inside: (c) => { el("path", { d: "M600 494H716V514Q656 522 600 512Z", fill: "#fffdf4" }, c); el("ellipse", { cx: 658, cy: 556, rx: 32, ry: 16, fill: "#e8707a" }, c); } });
 const ta = g("tache", face);
 part(ta, [[658, 474], [620, 470], [580, 486], [560, 510], [578, 508], [620, 504], [658, 494], [692, 502], [724, 506], [740, 502], [722, 482], [694, 470]], HA, { w: 6.5 }); // a thin moustache
 K.nose(G, face, 662, 444, 36, SK, B, 1, 1.9);
 // ---- the tray stands on his head
 const tr = g("tray", hd), ring = (x, y, r, turn) => { const q = el("g", { transform: `translate(${x} ${y}) rotate(${turn})` }, tr), e = { rx: r, ry: r * .52, fill: "none" }; el("ellipse", { ...e, stroke: INK, "stroke-width": r * .74 }, q); el("ellipse", { ...e, stroke: SI, "stroke-width": r * .74 - 13 }, q); el("path", { d: `M${-r * 1.1} 6A${r * 1.1} ${r * .62} 0 0 0 ${r * 1.1} 6`, fill: "none", stroke: "#8a4a1c", "stroke-width": 9, "stroke-opacity": .45 }, q);
   for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + rnd() * .3, d = 1 + (rnd() - .5) * .26; el("ellipse", { cx: Math.cos(a) * r * d, cy: Math.sin(a) * r * .52 * d, rx: 4.6, ry: 2.8, fill: "#fbe9bd", transform: `rotate(${rnd() * 180} ${Math.cos(a) * r * d} ${Math.sin(a) * r * .52 * d})` }, q); } };
 el("ellipse", { cx: 612, cy: 244, rx: 262, ry: 44, fill: "#7f8b93", stroke: INK, "stroke-width": 9 }, tr);
 for (const p of [[450, 214, 62, -6], [774, 214, 62, 6], [560, 206, 64, 4], [668, 208, 64, -4], [506, 160, 62, 8], [718, 160, 62, -8], [612, 152, 64, 0], [560, 104, 60, -5], [668, 104, 60, 6], [614, 60, 58, 3]]) ring(...p);
 part(tr, [[350, 244], [440, 270], [612, 282], [784, 270], [874, 244], [866, 268], [780, 300], [612, 314], [444, 300], [358, 268]], TY, { w: 8.5, tone: "#26303a", shade: [[[340, 270], [612, 296], [880, 268], [880, 330], [340, 330]]], light: [[[440, 268], [560, 280], [560, 290], [440, 280]]] });
 return G;
 },
 mouth: .82, chin: [573, 558], stands: [606, 1213], head: 40,
 spots: { up: [606, 920], legs: [606, 1212], head: [612, 560], tray: [612, 300], eL: [592, 392], eR: [690, 390], eLp: [592, 392], eRp: [690, 390], brows: [640, 340], browR: [588, 344], browL: [694, 342], mouth: [658, 526], tache: [656, 484], nose: [662, 430] },
 arms: {
  R: { shoulder: [500, 654], out: -1, upper: 158, fore: 150, wide: [92, 84, 70], hand: .92, colour: "shirt", cuff: "shirt", loose: "rest", raised: "palm", places: { hip: [440, 838], heart: [580, 770], mouth: [560, 600] } },
  L: { shoulder: [716, 650], out: 1, upper: 172, fore: 164, wide: [88, 80, 66], hand: .9, colour: "shirt", cuff: "shirt", line: 8.5, loose: "rest", raised: "palm", places: { hip: [780, 838], heart: [660, 770], mouth: [716, 600], tray: [790, 336] } },
 },
 things: { simit: { bites: 0 } },
 shut: { eL: 30, eR: 25 },
 controls: Ink.usual({ far: [12, 8], range: { head: [-6, 6] }, more: { head: [["tray", { turn: -.7 }]], headDown: [["tray", { y: -.2 }]], mouthOpen: [["tache", { y: -8 }]], talk: [["tache", { y: -4 }]], tremble: [["tray", { turn: 2.4 }]] } }), // the tray stays level when his head turns
 rest: { browTurn: 1, armR: 34, elbowR: 58, wristR: 0, handR: "hook", holdR: "simit", toL: "tray", wristL: 34, handL: "palm", holdL: "" },
 poses: {
  start: {},
  shout: { armR: 58, elbowR: 104, wristR: 14, handR: "palm", holdR: "", talk: 1, mouthOpen: .25, browTurn: 1.3, brows: -8, head: -4, lean: 3 }, // fresh simit!
  offer: { armR: 66, elbowR: 12, handR: "hook", holdR: "simit", mouth: "smile", brows: -8, lean: -4 },
  wobble: { armR: 120, elbowR: 40, handR: "palm", holdR: "", armL: 118, elbowL: 40, handL: "palm", eyes: .25, brows: -16, browTurn: 1.5, mouth: "o", tremble: 1, lookY: -1 }, // the tray!
  tired: { armR: 8, elbowR: -4, handR: "rest", holdR: "", mouth: "sad", browTurn: 1.5, headDown: 8, lean: 4, eyes: -.2, lookY: 1 },
 },
 film: { do: [[0, "start"], [.6, "shout", .2], [2.2, "offer", .3], [3.6, "wobble", .12], [4.8, "tired", .4]], blink: [.4, 3, 5.4], loop: 6 },
});
