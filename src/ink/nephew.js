// The nephew, a skinny young man. He looks to our left. So his left arm (L, on our left) is in front, his right arm (R) goes behind the body.
Ink.add("nephew", {
 colours: { skin: "#f0b48c", jumper: "#e7b23c", cuffs: "#c08f22", stripe: "#3f7f63", jeans: "#51799b", hair: "#5a3324", shoes: "#cf4a3e" },
 draw(all, colours, K) {
 const { el, P, brush, part, line, flower, leaf, rnd, INK } = K, G = {}, B = K.blush(all), TONE = "#b4472f", { skin: SK, jumper: SW, cuffs: CU, stripe: ST, jeans: JE, hair: HA, shoes: SHO } = colours;
 const g = (n, p = all) => G[n] = el("g", {}, p);
 el('ellipse',{cx:410,cy:1213,rx:250,ry:22,fill:'#7a5a6b','fill-opacity':.28},all);
 const up=g('up');
 g('armR',up); // his right arm: behind the body

 // legs and shoes
 const lg=g('legs');
 const shoe=(x,far)=>part(lg,[[x+96,1112],[x+30,1116],[x+22,1144],[x-40,1158],[x-86,1182],[x-84,1206],[x-10,1212],[x+92,1210],[x+108,1180]],SHO,{w:9,shade:[[[x-90,1180],[x,1186],[x+120,1170],[x+120,1220],[x-90,1220]]],
   inside:c=>{el('path',{d:P([[x-96,1150],[x-50,1150],[x-36,1184],[x-40,1216],[x-96,1216]]),fill:'#fbf4e6',stroke:INK,'stroke-width':5},c);el('path',{d:P([[x-96,1194,1],[x+120,1194,1],[x+120,1220,1],[x-96,1220,1]]),fill:'#fbf4e6',stroke:INK,'stroke-width':5},c);
     for(let i=0;i<3;i++)line(c,[[x-22+i*18,1150-i*7],[x-6+i*18,1166-i*8]],6,'#fbf4e6')}});
 shoe(318,1);
 part(lg,[[352,760],[430,764],[424,850],[404,940],[398,1040],[410,1124],[388,1142],[336,1138],[328,1122],[340,1030],[344,930],[340,840]],JE,{tone:'#1c2f55',shade:[[[320,750],[450,750],[450,810],[380,840],[366,960],[380,1150],[320,1150]]],inside:c=>{line(c,[[342,944],[362,952],[384,946]],4.5);line(c,[[334,1110],[368,1120],[404,1112]],4)}});
 shoe(480,0);
 part(lg,[[404,756],[512,752],[520,830],[528,930],[552,1040],[572,1118],[556,1142],[500,1146],[484,1126],[476,1040],[452,940],[424,850]],JE,{tone:'#1c2f55',shade:[[[400,750],[520,750],[530,800],[440,830],[480,950],[520,1150],[470,1150],[400,850]]],inside:c=>{line(c,[[462,944],[488,956],[520,944]],5);line(c,[[466,962],[486,970],[504,966]],4);line(c,[[490,1114],[528,1126],[564,1112]],4)}});
 all.appendChild(up);
 // neck
 const hd=g('head',up);
 part(hd,[[404,330],[486,320],[482,400],[492,480],[440,510],[386,484],[398,410]],SK,{tone:TONE,shade:[[[380,330],[500,310],[500,420],[430,410],[390,440]]],w:8,inside:c=>{line(c,[[402,420],[390,432],[400,446]],5)}});
 // jumper
 part(up,[[388,470],[440,494],[496,466],[530,504],[540,590],[528,690],[524,770],[440,790],[346,778],[338,690],[344,590],[352,510]],SW,{w:9,
   pattern:c=>el('path',{d:P([[320,590],[430,612],[560,586],[560,664],[430,690],[320,668]]),fill:ST},c),shade:[[[330,480],[380,520],[372,650],[388,800],[330,800]],[[330,740],[440,762],[540,736],[540,800],[330,800]]],
   inside:c=>{line(c,[[510,560],[490,600],[494,640]],5);line(c,[[356,706],[400,722],[440,716]],4);el('path',{d:P([[336,752],[440,766],[540,744]],false),stroke:INK,'stroke-width':4,fill:'none'},c);for(let i=0;i<9;i++)line(c,[[352+i*21,768],[351+i*21,784]],3)}});
 part(up,[[384,470],[438,492],[498,464],[506,484],[440,516],[378,490]],CU,{w:7});
 g('armL',up); // his left arm: in front of the body
 // head: long face, big ear, long nose, full cheek
 part(hd,[[506,214],[530,196],[552,212],[548,252],[524,278],[500,266]],SK,{tone:TONE,w:8,shade:[[[490,250],[560,240],[560,290],[490,290]]],inside:c=>line(c,[[514,250],[520,222],[540,222]],4.5)});
 part(hd,[[420,60],[486,80],[512,150],[514,230],[510,300],[484,356],[430,382],[378,374],[340,340],[326,290],[336,220],[334,140],[364,80]],SK,{tone:TONE,w:9,shade:[[[330,330],[400,356],[480,320],[500,190],[540,190],[530,400],[330,400]]],
   inside:c=>{el('ellipse',{cx:460,cy:292,rx:52,ry:48,fill:B},c)}});
 const fc=g('face',hd);
 const cheek=g('cheek',fc);part(cheek,[[430,262],[472,266],[492,300],[474,338],[434,344],[410,316],[412,282]],SK,{w:0});el('ellipse',{cx:456,cy:304,rx:40,ry:36,fill:B},cheek);line(cheek,[[440,262],[476,268],[492,300],[474,336],[440,344]],5.5);
 const eye=(n,x,y,rx,ry)=>{const e=g(n,fc),d=P([[x-rx,y],[x-rx*.6,y-ry*.85],[x,y-ry],[x+rx*.7,y-ry*.75],[x+rx,y],[x+rx*.7,y+ry*.8],[x,y+ry],[x-rx*.7,y+ry*.8]]);el('path',{d,fill:'#fffdf8'},e);const p=G[n+'p']=el('g',{},e);el('circle',{cx:x-rx*.3,cy:y+4,r:9.5,fill:INK},p);el('circle',{cx:x-rx*.3-3,cy:y,r:3,fill:'#fff'},p);brush(d,6,true,e)};
 eye('eL',362,190,30,38);eye('eR',428,188,35,43);
 line(fc,[[408,244],[432,250],[456,240]],4);line(fc,[[346,238],[360,242],[372,238]],3.5);
 const bw=g('brows',fc);g('browL',bw);g('browR',bw);part(G.browL,[[398,132],[424,112],[460,118],[478,136],[456,132],[426,128],[404,144]],HA,{w:3.5});part(G.browR,[[384,130],[366,112],[344,118],[334,136],[352,130],[368,130],[378,142]],HA,{w:3.5});
 const no=g('nose',fc);part(no,[[388,226],[368,236],[320,244],[284,252],[270,268],[282,286],[318,288],[362,284],[392,276],[400,250]],SK,{w:0,tone:TONE,shade:[[[260,272],[330,276],[410,262],[410,300],[260,300]]],inside:c=>el('ellipse',{cx:292,cy:266,rx:36,ry:28,fill:B},c)});
 line(no,[[392,216],[370,234],[320,244],[284,252],[270,268],[282,286],[318,288],[362,284],[384,272]],7.5);
 // guilty smile, teeth, crumbs
 const mo=g('mouth',fc);part(mo,[[340,314],[370,322],[412,310],[414,330],[396,346],[362,346],[342,334]],'#fffaf0',{w:6,inside:c=>{line(c,[[336,332],[374,335],[414,326]],3);for(const x of [358,376,394])line(c,[[x,310],[x+1,330],[x,350]],3)}});
 for(const [x,y,r] of [[346,362,4],[366,370,3],[398,364,4.5],[330,344,3]])el('circle',{cx:x,cy:y,r,fill:'#c9762f',stroke:INK,'stroke-width':2},mo);
 // hair, just out of bed
 part(hd,[[336,152],[326,112],[284,104,1],[322,76],[286,38,1],[344,48],[350,2,1],[392,34],[424,-34,1],[446,28],[500,-14,1],[500,42],[572,34,1],[540,78],[590,104,1],[546,126],[566,172,1],[532,170],[530,208],[506,216],[500,160],[476,108],[430,82],[378,88],[350,116]],HA,{w:8.5,tone:'#1b0a12',dark:.35,
   shade:[[[320,110],[380,62],[460,64],[530,130],[540,230],[480,150],[430,100],[330,130]]],inside:c=>{line(c,[[420,-8],[418,34],[404,64]],4.5,'#8a5a3f');line(c,[[490,8],[474,44],[470,74]],4.5,'#8a5a3f');line(c,[[550,48],[522,76],[508,106]],4.5,'#8a5a3f')}});
 // sweat
 const dr=(n,x,y,r)=>{const k=g(n);part(k,[[x,y-r*1.5,1],[x+r*.8,y],[x+r*.5,y+r*.8],[x-r*.5,y+r*.8],[x-r*.8,y]],'#bfe6f2',{w:5})};
 dr('d1',668,40,17);dr('d2',694,112,14);dr('d3',262,90,15);
 return G;
 },
 mouth: .62, stands: [440, 1213], head: 40, shut: { eL: 28, eR: 33 },
 spots: { up: [440, 770], legs: [440, 1212], head: [440, 480], eL: [362, 190], eR: [428, 188], eLp: [362, 190], eRp: [428, 188], brows: [410, 140], browL: [438, 128], browR: [360, 126], cheek: [450, 304], mouth: [378, 330], nose: [380, 250] },
 front: "L", // his free arm for the poses that everybody has
 arms: {
  L: { shoulder: [382, 548], out: -1, upper: 176, fore: 158, wide: [84, 82, 68], hand: 1, colour: "jumper", cuff: "cuffs", band: "stripe", loose: "rest back", raised: "open", thumbs: "thumb back", angry: "punch back", "thumbs down": "thumb", "by the handle": "handle back", places: { hip: [322, 696], heart: [366, 650], mouth: [330, 420] } },
  R: { shoulder: [508, 540], out: 1, upper: 168, fore: 152, wide: [80, 78, 66], hand: .95, colour: "jumper", cuff: "cuffs", band: "stripe", loose: "hook palm", raised: "palm", thumbs: "thumb back", places: { hip: [584, 696], heart: [470, 640], mouth: [430, 440] } },
 },
 shakes: "L",
 controls: {
  lean: { range: [-8, 16], moves: [["up", { turn: 1 }]] },
  crouch: { range: [0, 16], moves: [["up", { y: 1 }], ["legs", { high: -.0012 }]] },
  head: { range: [-10, 10], moves: [["head", { turn: 1 }]] },
  headDown: { range: [-6, 18], moves: [["head", { y: 1 }]] },
  brows: { range: [-18, 8], moves: [["brows", { y: 1 }]] },
  browTurn: { range: [-1.2, 2], moves: [["browL", { turn: 14 }], ["browR", { turn: -14 }]] }, // - = angry, 0 = as drawn, 1 = worried
  eyes: { range: [-.4, .25], moves: [["eL", { wide: 1, high: 1 }], ["eR", { wide: 1, high: 1 }]] },
  blink: { range: [0, 1], moves: [["eL", { high: -.94 }], ["eR", { high: -.94 }]] },
  lookX: { range: [-.6, 1], moves: [["eLp", { x: 17 }], ["eRp", { x: 17 }]] },
  lookY: { range: [-1, 1], moves: [["eLp", { y: 12 }], ["eRp", { y: 12 }]] },
  mouthOpen: { range: [-.4, .5], moves: [["mouth", { high: 1 }]] },
  mouthWide: { range: [-.3, .15], moves: [["mouth", { wide: 1 }]] },
  nose: { range: [-.1, .1], moves: [["nose", { wide: 1, high: 1 }]] },
  shake: { range: [0, 1], hz: 4, moves: [["head", { turn: 2 }]] },
  tremble: { range: [0, 1], hz: 11, moves: [["up", { x: 2.5 }], ["head", { x: 2 }], ["nose", { turn: 1.5 }]] },
  chew: { range: [0, 1], hz: 3, moves: [["cheek", { wide: .07, high: .05 }], ["mouth", { wide: .03 }]] },
  talk: { range: [0, 1], hz: 4, moves: [["mouth", { high: .3 }]] },
 },
 marks(parts, v, t) { // drops of sweat fly off when he is afraid (eyes wide); they stay round his head when he leans
  [["d1", 668, 40, 0, 1], ["d2", 694, 112, .12, 1], ["d3", 262, 90, .06, -1]].forEach(([n, x, y, late, way]) => { const q = ((t * 1.6 + late) % .62) / .62, on = 12 * (v.lean || 0) + 6.5 * (v.head || 0); parts[n].setAttribute("transform", `translate(${(on + way * q * 26).toFixed(1)} ${q * q * 46 - 6})`); parts[n].setAttribute("opacity", v.eyes > .08 ? 1 : 0); });
 },
 rest: { lean: 6, armL: 42, elbowL: 113, wristL: 8, handL: "open", holdL: "", armR: 45, elbowR: -47, wristR: 0, handR: "hook palm", holdR: "simit" },
 poses: {
  // his own shrug: he stands sideways, so an arm behind his back would bend the wrong way. Both hands go to the front, thumbs up
  shrug: { armR: -24, elbowR: -92, wristR: 26, armL: 20, elbowL: 52, wristL: -20, handR: "raised", handL: "raised", holdR: "", holdL: "", shoulderR: 30, shoulderL: 30, mouth: "sad", head: 7, brows: -8, browTurn: 1 },
  start: {},
  startled: { lean: 10, crouch: 4, head: 4, headDown: 6, armL: 49, wristL: 2, armR: 40, wristR: 6, eyes: .12, brows: -10, mouthOpen: .25, mouthWide: .05 },
  scared: { lean: 12, crouch: 8, head: 5, headDown: 16, tremble: 1, armL: 51, armR: 37, eyes: .12, brows: -12, mouthOpen: .2 },
  "look at us": { head: -6, lookX: 1, lookY: .17, brows: -3, armR: 52, wristR: 9, mouthWide: .1, chew: 1 },
  chew: { lean: 4, armL: 39, chew: 1 },
 },
 film: { do: [[0, "start"], [.2, "startled", .1], [.42, "start", .2], [.7, "startled", .1], [.92, "start", .2], [1.4, "chew", .3], [2.05, "scared", .15], [3.1, "look at us", .2], [3.75, "start", .2]], blink: [1.5, 3.86], loop: 4 },
});
