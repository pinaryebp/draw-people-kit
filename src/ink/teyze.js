// Teyze, an angry auntie. She stands a little turned to our right. Her right arm (R, on our left) is in front, her left arm (L) goes behind the body.
Ink.add("teyze", {
 colours: { skin: "#f3b68a", cardigan: "#d9882b", cuffs: "#c2731c", scarf: "#1d7d78", trousers: "#64426f", blouse: "#f6e6cf", slippers: "#cf4a5a", hair: "#d9d6d8" },
 draw(all, colours, K) {
 const { el, P, brush, part, line, flower, leaf, rnd, INK } = K, G = {}, B = K.blush(all), TONE = "#b4472f", { skin: SK, cardigan: CAR, scarf: SC, trousers: SH, blouse: BL, slippers: SL, hair: HA } = colours;
 const g = (n, p = all) => G[n] = el("g", {}, p);
 el('ellipse',{cx:560,cy:1213,rx:330,ry:26,fill:'#7a5a6b','fill-opacity':.28},all);

 // ---- far arm: behind the body
 const up=g('up');g('armL',up);

 // ---- feet: one slipper on, one sock (the other slipper is in her hand)
 const ft=g('feet');
 part(ft,[[352,1090],[440,1090],[444,1140],[492,1164],[512,1190],[494,1208],[420,1210],[350,1206],[338,1170]],'#e9e0d2',{shade:[[[330,1180],[420,1186],[520,1180],[520,1220],[330,1220]]],
   inside:c=>{for(const y of [1118,1134])el('path',{d:`M330 ${y}Q400 ${y+12} 470 ${y}`,stroke:'#c94f45','stroke-width':9,fill:'none'},c);
     el('path',{d:P([[470,1150],[520,1160],[530,1215],[478,1215],[466,1180]]),fill:'#c94f45'},c);line(c,[[442,1140],[424,1154],[420,1168]],4)}});
 part(ft,[[660,1086],[742,1086],[746,1150],[770,1180],[690,1188],[664,1160]],SK,{tone:TONE,shade:[[[650,1080],[760,1080],[760,1118],[650,1122]]],w:8});
 part(ft,[[650,1168],[672,1186],[712,1176],[738,1140],[776,1140],[828,1166],[848,1192],[830,1210],[740,1213],[664,1210],[644,1192]],SL,{shade:[[[640,1190],[740,1196],[860,1184],[860,1220],[640,1220]]],
   inside:c=>line(c,[[714,1178],[742,1186],[770,1184]],4)});
 {const p=[];for(let i=0;i<14;i++){const a=i/14*6.283,r=i%2?17:24;p.push([786+Math.cos(a)*r,1142+Math.sin(a)*r])}part(ft,p,'#f7c9cf',{w:6})}

 // ---- shalvar
 const dots=(c,x0,y0,x1,y1,step,cols,mid,r)=>{let k=0;for(let y=y0;y<y1;y+=step*.86,k++)for(let x=x0+(k%2)*step/2;x<x1;x+=step){
   const X=x+rnd()*14-7,Y=y+rnd()*14-7;leaf(c,X+r*.7,Y+r*.7,r*.9,'#8fb36a',120+rnd()*50);flower(c,X,Y,r+rnd()*3,cols[Math.floor(rnd()*cols.length)],mid,rnd()*72)}};
 part(g('legs'),[[372,770],[500,756],[690,762],[752,790],[806,880],[822,985],[798,1068],[764,1112],[700,1120],[644,1106],[606,1052],[572,1004],[540,1052],[498,1106],[430,1124],[352,1116],[304,1070],[280,980],[298,870]],SH,{
   pattern:c=>dots(c,280,800,840,1130,62,['#ef8aa0','#f4b45c','#f0e0ec'],'#7a2b4a',17),tone:'#1f0f33',dark:.34,
   shade:[[[270,760],[330,900],[322,1010],[400,1090],[520,1070],[572,1000],[610,1050],[680,1084],[840,1050],[840,1150],[270,1150]],[[360,740],[760,740],[770,850],[640,886],[360,880]]],
   inside:c=>{line(c,[[566,850],[580,920],[572,1000]],6);line(c,[[610,880],[606,940],[584,990]],5);line(c,[[338,1010],[392,1062],[452,1074]],5);line(c,[[770,1010],[730,1056],[680,1068]],5);
     line(c,[[372,1090],[366,1106],[370,1120]],5);line(c,[[412,1094],[410,1110],[414,1124]],5);line(c,[[462,1088],[466,1104],[474,1116]],5);line(c,[[684,1090],[690,1106],[688,1118]],5);line(c,[[734,1088],[738,1104],[732,1116]],5);line(c,[[640,1066],[660,1088],[668,1108]],4)}});

 // ---- blouse and cardigan
 const bd=g('body',up);
 part(bd,[[470,560],[720,560],[744,650],[752,740],[738,806],[620,828],[500,812],[470,700]],BL,{shade:[[[460,540],[760,540],[760,622],[620,650],[460,630]],[[460,760],[620,790],[760,752],[760,840],[460,840]]],
   inside:c=>{line(c,[[560,742],[630,766],[716,744]],5);line(c,[[590,776],[640,788],[700,778]],4)}});
 part(bd,[[688,560],[730,582],[764,660],[784,760],[812,884,1],[772,900],[730,902,1],[724,800],[718,690]],CAR,{shade:[[[700,560],[738,640],[748,780],[770,900],[720,900],[690,700]]],w:9});
 part(bd,[[392,560],[470,540],[540,566],[556,650],[560,760],[568,908,1],[430,906],[272,860,1],[318,740],[338,650]],CAR,{
   shade:[[[270,800],[420,846],[580,850],[580,930],[270,930]],[[380,520],[560,540],[570,640],[470,640],[380,620]],[[270,860],[330,720],[350,640],[390,680],[372,800],[340,880]]],
   inside:c=>{line(c,[[528,590],[538,720],[540,884]],4);for(const y of [660,740,820])el('circle',{cx:550,cy:y,r:8,fill:'#7c3b12',stroke:INK,'stroke-width':3},c);
     line(c,[[286,836],[420,876],[556,882]],4);line(c,[[362,690],[400,716],[420,752]],4.5)}});
 // pocket
 part(bd,[[392,752,1],[492,768,1],[488,838],[440,850],[390,832]],'#cb7b22',{w:6});

 // ---- near arm: in front of the body
 g('armR',up);

 // ---- head
 const hd=g('head',up);
 const scarf=c=>{for(const [x,y,r,k] of [[470,190,30,0],[430,300,32,1],[400,420,33,0],[560,122,27,1],[680,128,24,0],[470,500,30,1],[366,520,25,1],[750,250,20,1],[560,560,24,0],[446,396,15,1],[510,262,13,0],[400,226,13,0],[620,90,12,0]])
    {leaf(c,x+r*.8,y+r*.5,r,'#9cc46b',110);leaf(c,x-r*.8,y+r*.4,r*.9,'#9cc46b',-120);flower(c,x,y,r,k?'#f7b84b':'#f07a6a',k?'#a63a2a':'#fbe3a6',x%72)}};
 part(hd,[[610,72],[700,92],[762,158],[784,250],[786,340],[776,440],[742,526],[680,574],[600,590],[500,596],[400,580],[322,560],[346,480],[376,390],[384,280],[424,170],[510,94]],SC,{pattern:scarf,tone:'#062f3c',dark:.34,
   shade:[[[310,600],[346,500],[430,540],[560,560],[700,540],[800,420],[800,620],[310,620]],[[500,150],[470,270],[466,400],[510,520],[470,540],[424,420],[440,250]]],
   inside:c=>{line(c,[[488,160],[446,280],[436,400],[470,500]],5);line(c,[[430,380],[416,460],[380,524]],5);line(c,[[466,470],[500,530],[560,566]],5)}});
 part(hd,[[600,148],[692,166],[738,226],[746,292],[768,366],[772,440],[744,512],[676,552],[594,548],[516,512],[470,444],[464,366],[482,270],[526,186]],SK,{tone:TONE,dark:.26,
   shade:[[[470,150],[540,170],[516,260],[506,370],[530,460],[590,520],[680,548],[600,570],[470,540]],[[470,140],[760,140],[752,232],[690,196],[600,186],[520,226],[480,300]]],
   inside:c=>{el('ellipse',{cx:532,cy:410,rx:58,ry:46,fill:B},c);el('ellipse',{cx:748,cy:404,rx:36,ry:44,fill:B},c)}});
 // grey hair, parted
 part(hd,[[628,146],[690,164],[738,222],[746,276],[716,226],[676,196],[628,184]],HA,{w:6,inside:c=>{line(c,[[640,164],[690,190],[730,240]],3.5)}});
 part(hd,[[628,146],[580,150],[526,184],[486,260],[480,312],[512,262],[556,216],[628,184]],HA,{w:6,inside:c=>{line(c,[[612,164],[550,196],[504,256]],3.5);line(c,[[600,176],[556,204],[524,240]],3)}});
 const face=g('face',hd);
 line(face,[[590,216],[630,208],[676,218]],3.5);line(face,[[602,236],[634,230],[664,238]],3.5);
 const eye=(n,x,y,rx,ry)=>{const e=g(n,face),d=P([[x-rx,y+4],[x-rx*.6,y-ry*.8],[x+rx*.2,y-ry],[x+rx,y-ry*.2],[x+rx*.75,y+ry*.75],[x,y+ry],[x-rx*.75,y+ry*.7]]),id=K.id();
   el('path',{d},el('clipPath',{id},e));el('path',{d,fill:'#fffdf8'},e);const c=el('g',{'clip-path':`url(#${id})`},e);
   el('ellipse',{cx:x,cy:y-ry-4,rx:rx*1.2,ry:ry*.8,fill:'#5a1f3c','fill-opacity':.2},c);
   const p=G[n+'p']=el('g',{},c);el('circle',{cx:x+rx*.36,cy:y+2,r:13.5,fill:INK},p);el('circle',{cx:x+rx*.36+5,cy:y-4,r:4,fill:'#fff'},p);brush(d,5.5,true,e)};
 eye('eL',578,314,38,31);eye('eR',698,312,31,29);
 line(face,[[546,350],[574,364],[608,354]],4);line(face,[[682,350],[704,358],[726,348]],4);
 line(face,[[532,300],[518,292]],3.5);line(face,[[530,316],[512,318]],3.5);line(face,[[534,332],[520,342]],3.5);
 const br=g('brows',face);
 g('browR',br);g('browL',br);part(G.browR,[[524,270],[556,264],[594,282],[632,308],[624,320],[590,302],[556,284]],'#6d6468',{w:3.5});
 part(G.browL,[[752,262],[722,258],[692,280],[660,306],[666,318],[694,300],[722,280]],'#6d6468',{w:3.5});
 line(br,[[640,292],[636,306],[642,318]],4);line(br,[[654,290],[656,302],[652,314]],4);
 // mouth
 const mo=g('mouth',face);
 part(mo,[[570,462],[600,430],[660,424],[716,426],[738,450],[728,488],[690,508],[630,512],[586,500]],'#6d1826',{w:7,shade:[],
   inside:c=>{el('path',{d:P([[590,520],[610,482],[660,470],[706,482],[724,520]]),fill:'#e8707a'},c);line(c,[[660,478],[662,492],[660,506]],3.5,'#a93747');
     el('path',{d:P([[578,440],[660,418],[738,428],[730,452],[700,446],[660,446],[610,456]]),fill:'#fffaf0',stroke:INK,'stroke-width':3.5},c);line(c,[[640,424],[642,436],[641,448]],3);line(c,[[686,424],[687,436],[686,446]],3)}});
 line(face,[[588,398],[562,424],[548,470]],5);line(face,[[738,398],[750,418],[750,440]],4.5);line(face,[[622,532],[662,541],[704,530]],4.5);line(face,[[500,470],[520,500],[552,522]],4);
 // nose on top
 const no=g('nose',face);
 const nc=part(no,[[636,322],[660,322],[684,346],[708,372],[706,398],[684,412],[656,416],[626,412],[604,398],[606,374],[626,356]],SK,{w:0,tone:TONE,shade:[[[596,396],[650,402],[716,390],[716,424],[596,424]]]});
 el('ellipse',{cx:676,cy:380,rx:34,ry:28,fill:B},nc);el('ellipse',{cx:684,cy:366,rx:9,ry:6,fill:'#fff','fill-opacity':.65,transform:'rotate(30 684 366)'},nc);
 line(no,[[674,330],[688,350],[709,374],[706,398],[684,412],[664,408]],7);line(no,[[620,366],[604,382],[608,402],[630,408]],6);line(no,[[640,404],[652,398],[666,404]],5);
 // knot
 const kn=g('knot',hd);
 part(kn,[[596,590],[560,622],[532,690],[526,730],[572,706],[606,660],[620,612]],SC,{pattern:c=>{flower(c,562,672,20,'#f07a6a','#fbe3a6')},tone:'#062f3c',dark:.34,shade:[[[520,740],[560,700],[610,640],[620,740]]],w:8});
 part(kn,[[634,592],[668,630],[704,672],[716,712],[668,700],[634,660],[620,616]],SC,{pattern:c=>{flower(c,668,664,19,'#f7b84b','#a63a2a')},tone:'#062f3c',dark:.34,shade:[[[620,620],[650,680],[720,720],[620,720]]],w:8});
 part(kn,[[592,580],[620,568],[648,578],[654,606],[628,624],[600,616]],SC,{tone:'#062f3c',dark:.34,shade:[[[590,602],[660,600],[660,630],[590,630]]],w:8,inside:c=>line(c,[[612,576],[618,594],[614,612]],4)});
 const sp=g('speed');for(const q of [[[166,-24],[138,30],[132,96]],[[132,0],[110,48],[108,90]],[[404,-30],[436,20],[446,76]],[[446,-6],[468,34],[474,70]]])line(sp,q,8);
 all.appendChild(G.up);return G;
 },
 mouth: 1.05, stands: [560, 1213], head: 72, shut: { eL: 36, eR: 30 }, // the floor between the feet, and the top of the head
 spots: { up: [560, 850], head: [600, 560], eL: [578, 322], eR: [698, 320], eLp: [578, 322], eRp: [698, 320], brows: [640, 290], browR: [580, 288], browL: [704, 288], mouth: [654, 430], nose: [656, 360], knot: [620, 590] }, // every loose part and the spot it turns round
 arms: { // shoulder, lengths, width of the sleeve at shoulder, elbow and cuff. out: -1 = this arm is on our left
  R: { shoulder: [408, 616], out: -1, upper: 172, fore: 168, wide: [128, 114, 94], hand: .92, colour: "cardigan", cuff: "cuffs", loose: "rest", raised: "palm", places: { hip: [352, 806], heart: [530, 786], mouth: [600, 560] } },
  L: { shoulder: [706, 636], out: 1, upper: 160, fore: 156, wide: [108, 100, 82], hand: .88, colour: "cardigan", cuff: "cuffs", line: 8.5, loose: "rest", raised: "palm", places: { hip: [770, 800], heart: [660, 720], mouth: [716, 560] } },
 },
 controls: {
  lean: { range: [-10, 14], moves: [["up", { turn: 1 }]] },
  crouch: { range: [0, 16], moves: [["up", { y: 1 }]] },
  head: { range: [-10, 10], moves: [["head", { turn: 1 }], ["knot", { turn: -.7 }]] },
  headDown: { range: [-6, 16], moves: [["head", { y: 1 }]] },
  brows: { range: [-14, 8], moves: [["brows", { y: 1 }]] },
  browTurn: { range: [-.3, 2], moves: [["browR", { turn: -26, y: -4 }], ["browL", { turn: 28, y: -4 }]] }, // 0 = angry, as drawn; 1 = kind or worried
  eyes: { range: [-.4, .2], moves: [["eL", { wide: .7, high: 1 }], ["eR", { wide: .7, high: 1 }]] },
  blink: { range: [0, 1], moves: [["eL", { high: -.92 }], ["eR", { high: -.92 }]] },
  lookX: { range: [-1, 1], moves: [["eLp", { x: 9 }], ["eRp", { x: 7 }]] },
  lookY: { range: [-1, 1], moves: [["eLp", { y: 8 }], ["eRp", { y: 7 }]] },
  mouthOpen: { range: [-.55, .25], moves: [["mouth", { high: 1 }]] },
  mouthWide: { range: [-.25, .12], moves: [["mouth", { wide: 1 }]] },
  nose: { range: [-.1, .1], moves: [["nose", { wide: 1, high: 1 }]] },
  shake: { range: [0, 1], hz: 4, moves: [["head", { turn: 2 }], ["knot", { turn: -4 }]] },
  tremble: { range: [0, 1], hz: 11, moves: [["up", { x: 2.5 }]] },
  chew: { range: [0, 1], hz: 3, moves: [["mouth", { wide: .06, high: -.08 }]] },
  talk: { range: [0, 1], hz: 4, moves: [["mouth", { high: .18 }]] },
 },
 marks(parts, v, t, wrist) { const [x, y] = wrist("R"); parts.speed.setAttribute("transform", `translate(${x - 200} ${y - 360})`); parts.speed.setAttribute("opacity", v.shake > .5 && v.holdR && v.armR > 60 && Math.abs(Math.sin(t * 6.283 * 4)) > .35 ? 1 : 0); }, // lines next to a thing that shakes
 rest: { lean: 5, mouthOpen: -.1, armR: 82, elbowR: 104, wristR: -4, handR: "fist", holdR: "slipper", armL: 40, elbowL: 92, wristL: 0, handL: "point", holdL: "" },
 poses: {
  start: {},
  shout: { lean: 8, head: 3.5, armR: 85, armL: 48, elbowL: 72, wristL: 4, mouthOpen: .08, mouthWide: .04, brows: 3 },
  gasp: { lean: -1, head: -5, armR: 74, wristR: -12, armL: 34, elbowL: 104, wristL: -4, mouthOpen: -.5, brows: -9, nose: .05 },
  shake: { lean: 8, armR: 76, shake: 1, talk: 1, mouthOpen: .06, brows: 3 },
  stare: { mouthOpen: -.45, lookX: -.4, lookY: .3 },
  tea: { armR: 38, elbowR: 74, handR: "pinch", holdR: "tea", wristR: -12, toL: "hip", handL: "rest back", mouth: "smile", browTurn: 1, brows: -2, lean: 1 },
 },
 film: { do: [[0, "stare"], [.12, "shout", .14], [.4, "start", .18], [.62, "shout", .14], [.9, "start", .18], [1.3, "gasp", .45], [2, "shake", .16], [3.05, "stare", .25]], blink: [1.32, 3.45], loop: 4 },
});
