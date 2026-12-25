// Real movements: people who really waved, shrugged, danced and jumped, recorded once and turned over to our own skeleton.
// These motion clips come from the CMU Graphics Lab Motion Capture Database. You may include them in products you sell. You may not resell the motion data directly, even in converted form.
// Load rig-data.js, rig.js, acting.js and moves-data.js first, then this file.
//
//   const sam = Moves.play({ move: "wave hello", start: .8, size: who.tall, look: [[0, 0]], mood: [[0, { smile: .4 }]] }, 5);
//   const s = sam.at(seconds);      // { pose, face, turn, x, z, size, feet, tuck }: the same as Act.at(t), so Flat.person and Rig.draw take it as it is
//   Moves.list                      // [{ name, title, seconds, loop, seat, open, touch }, ...]
//                                   // touch = seconds after the start of the move when the hand has the bag ("pick up") or the foot meets the ball ("kick a ball"), at speed 1
//
// move    a name from Moves.list. A move starts and ends as somebody who just stands (Act.play), on the same spot, so moves can follow each other
// moves   more than one: [[when, "wave hello", { arm: "L" }], [when, "shrug"], ...]
// start   seconds before the move begins (.6). The person stands and breathes before and after. A walk or a run (loop: true) goes on all the time
// speed   1 = as it was recorded.   arm "L" or mirror: true = the other way round
// at      [x, z] the spot on the floor, metres.   face  which way they stand or walk, degrees: 0 = to us, 90 = to the right
// stay    true: a walk or a run on the spot (for a page that moves the ground instead)
// size, look, mood, style, act, hold   as in Act.play. Leave look and mood out and the move brings its own
//
// The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
const Moves=(()=>{
 const R=Math.PI/180,S=Rig.soft,mix=Rig.mix,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),near=a=>((a+180)%360+360)%360-180,fwd=a=>[Math.sin(a*R),Math.cos(a*R)],DATA=MOVES_DATA,FPS=DATA.fps,STAND=.098,TOE=8;
 // ---- turns. q = [w, x, y, z]. The person's own space: x = their left, y = behind them, z = up
 const qm=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]],qi=a=>[a[0],-a[1],-a[2],-a[3]],ax=(i,d)=>{const q=[Math.cos(d*R/2),0,0,0];q[i+1]=Math.sin(d*R/2);return q;};
 const arrow=(x,y,z,k=1)=>{const l=Math.hypot(x,y,z);if(l<1e-6)return[1,0,0,0];const s=Math.sin(l*k*R/2)/l;return[Math.cos(l*k*R/2),x*s,y*s,z*s];};
 const slerp=(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],g=1;if(d<0){d=-d;g=-1;}const o=Math.acos(Math.min(1,d)),s=Math.sin(o),u=s<1e-4?1-t:Math.sin((1-t)*o)/s,v=(s<1e-4?t:Math.sin(t*o)/s)*g;return a.map((n,i)=>n*u+b[i]*v);};
 // the go: [forward, out, twist] of rig.js, and back. up = hips, back, neck and head; the others are written as a left arm
 const fromGo=([f=0,o=0,w=0],up)=>qm(qm(ax(2,w),ax(1,up?o:-o)),ax(0,up?f:-f)),toGo=([w,x,y,z],up)=>{const n=1/(w*w+x*x+y*y+z*z),a=lim(2*(x*z-w*y)*n,-1,1),f=Math.atan2(2*(y*z+w*x),w*w-x*x-y*y+z*z)/R,o=-Math.asin(a)/R,t=Math.atan2(2*(x*y+w*z),w*w+x*x-y*y-z*z)/R;return up?[f,o,t]:[-f,-o,t];};
 const turnV=(q,v)=>{const p=qm(qm(q,[0,...v]),qi(q));return p.slice(1);};
 // the foot as a tool, the same as in acting.js: heel, ball and toes touch the floor one after the other
 const roll=p=>{const c=Math.cos(p*R),s=Math.sin(p*R);return p<=0?-.05+.05*c+.099*s:.126-.126*c+.059*s;},high=(p,b)=>{const c=Math.cos(p*R),s=Math.sin(p*R),q=(p-b)*R;return-Math.min(.05*s-.099*c,-.126*s-.059*c-.04*Math.cos(q),-.126*s-.059*c-.04*Math.cos(q)-.079*Math.sin(q));};
 // ---- unpack the numbers of a move once
 const ready={},LEVEL=/^(z|fL1|fR1)$/,TIGHT=/^(h$|f)/,FLIP=/^(x|yaw|roll|tilt|c1|c2|f[LR]0|f[LR]5)$/;
 function open(name){
  if(ready[name])return ready[name];const m=DATA.moves[name];if(!m)Rig.oneOf(name,Object.keys(DATA.moves),"move",typeof name==="string"&&name in Act.ARM?`"${name}" is an act: Act.play({ act: [[1, "${name}"]] }, seconds).`:"");
  const code={},B=DATA.abc.length;[...DATA.abc].forEach((c,i)=>code[c]=i);const rows={};
  for(const k in m.rows){const r=m.rows[k];if(typeof r==="number"){rows[k]=r;continue;}const[q,s]=r,v=[];let o=0;for(let i=0;i<s.length;i++){let z=code[s[i]];if(z>=DATA.one)z=DATA.one+(z-DATA.one)*B+code[s[++i]];o+=z%2?-(z+1)/2:z/2;v.push(o*q);}rows[k]=v;}
  const n=m.frames,N=n-1,ring=!!m.loop,get=(k,r,i)=>ring?r[((i%N)+N)%N]+(LEVEL.test(k)?Math.floor(i/N)*m.go:0):r[lim(i,0,N)];
  // the value of one row at picture f (a smooth line through the recorded pictures; for feet and height a line that never swings past them)
  const at=(k,f)=>{const r=rows[k];if(typeof r==="number")return r;const i=Math.floor(f),u=f-i,a=get(k,r,i-1),b=get(k,r,i),c=get(k,r,i+1),d=get(k,r,i+2);let p=(c-a)/2,q=(d-b)/2;if(TIGHT.test(k)){const g=c-b,h=(l,m)=>l*m<=0?0:2*l*m/(l+m);p=h(b-a,g);q=h(g,d-c);}const v=u*u,w=v*u;return b*(2*w-3*v+1)+c*(3*v-2*w)+p*(w-2*v+u)+q*(w-v);};
  // a foot that stands turns on one fixed spot of the floor: heel first, then the ball. This says how much it stands (0..1) and where its ankle is then
  const foot=(s,f,v)=>{let k=0,at=null;for(const[a,b,x,z,y]of m.stand[s]){const e=ring?Math.floor((f-a+1)/N):0,A=a+e*N,B=b+e*N,q=(!ring&&a<=0?1:S(A-.5,A+.5,f))*(!ring&&b>=N?1:1-S(B-.5,B+.5,f));if(q>k){const w=y??v["f"+s+5],u=fwd(w),l=.126-roll(v["f"+s+3]);k=q;at=[x-u[0]*l,z+(ring?e*m.go:0)-u[1]*l,w];}}return at?[k,...at]:[0];};
  const keys=Object.keys(rows),other=k=>k.replace(/^([afok])([LR])/,(_,a,s)=>a+(s==="L"?"R":"L"));
  return ready[name]={...m,name,seconds:N/FPS,at:(f,flip)=>{const v={};for(const k of keys)v[k]=at(k,f);
    for(const s of["L","R"]){const[k,x,z,y]=foot(s,f,v),p=v["f"+s+3],b=mix(v["f"+s+4],Math.max(0,p),k);v["f"+s+6]=k;if(k){v["f"+s+0]=mix(v["f"+s+0],x,k);v["f"+s+1]=mix(v["f"+s+1],z,k);v["f"+s+2]=mix(v["f"+s+2],high(p,b),k);v["f"+s+4]=b;v["f"+s+5]=mix(v["f"+s+5],y,k);}}
    if(!flip)return v;const o={};for(const k in v)o[k]=v[other(k)]*(FLIP.test(k)?-1:1);return o;}};}
 // open: both arms go up, so from the side an arm would hide the face. A page gives the pose to Act.open(pose, view, seconds since the start, open): the shoulders turn a little
 const UP=["hooray","jumping jacks","stretch and yawn"],TOUCH={"pick up":2.08,"kick a ball":28/24},list=Object.keys(DATA.moves).map(name=>{const m=DATA.moves[name],seconds=Math.round((m.frames-1)/FPS*100)/100;return{name,title:m.title,seconds,loop:!!m.loop,...(m.seat?{seat:true}:{}),...(UP.includes(name)?{open:(seconds-1)/.58}:{}),...(TOUCH[name]?{touch:TOUCH[name]}:{})};});
 const CURL=[["Index",14,20,10],["Middle",19,25,13],["Ring",23,28,15],["Little",27,30,16]],BODY=["Hips","Spine","Chest","Neck","Head"],ARMS=["Clavicle","UpperArm","Forearm","Hand"];
 // the words of a plan for people, see People.CHOICES
 const CHOICES={move:{tab:"Movement",say:"Real movement",type:"pick",of:list.map(m=>[m.name,m.title])}},OWN=["move","moves","start","speed","arm","mirror","at","from","face","stay"];
 // A recorded forearm that points straight at us: the elbow turns out of the way, as Act.ELBOW does it for an act. The recorded numbers stay as they are. move: [[from, to (seconds of the move), { L: twelve degrees, R: ... }], ...]. Made by tools/make-elbows.js
 const ELBOW={jump:[[.12,.68,{L:[5,10,5,0,0,0,0,0,0,0,0,5]}],[.7,1.28,{L:[5,15,5,0,0,0,0,0,0,0,0,0]}]]};
 const bends=(name,t)=>(ELBOW[name]||[]).map(([a,b])=>S(a,a+.2,t)*(1-S(b-.2,b,t)));
 function play(plan,seconds){
  Act.check(plan,OWN);for(const o of[plan,...(plan.moves||[]).map(q=>q[2]||{})])if(o.arm!==undefined)Rig.oneOf(o.arm,["L","R"],"arm","L = their left, R = their right.");
  const big=plan.size||1,spot=(plan.at||plan.from||[0,0]).map(v=>v/big),face=plan.face||0,runs=(plan.moves||[[plan.start??(DATA.moves[plan.move]?.loop?0:.6),plan.move,plan]]).map(([t,name,o={}])=>{const m=open(name),speed=o.speed||plan.speed||1;return{t,m,speed,flip:!!(o.mirror||(o.arm||"R")==="L"),end:m.loop?1e9:t+m.seconds/speed};}),L=runs.find(r=>r.m.loop);
  const later=(K,r)=>K.map(([t,...q])=>[r.t+t/r.speed,...q.map((v,i)=>i===0&&typeof v==="number"&&r.flip?-v:v)]),own=(k,first)=>{const o=runs.flatMap(r=>r.m[k]?later(r.m[k],k==="look"?r:{...r,flip:false}):[]);return o.length?(first?[first,...o.filter(q=>q[0]>0)]:o):null;};
  const place=(x,z)=>{const c=Math.cos(face*R),s=Math.sin(face*R);return[spot[0]+c*x+s*z,spot[1]-s*x+c*z];};
  // a spot to look at stays where it is while the person walks
  const root=t=>{const r=L,v=r.m.at((t-r.t)*r.speed*FPS,r.flip);return place(v.x,plan.stay?0:v.z);};
  const look=(plan.look||own("look",[0,0])||[[0,0]].map(q=>q)).map(([t,to,h])=>{if(!plan.look)to=typeof to==="number"?to+face:to;if(L&&Array.isArray(to)){const q=to;return[t,s=>{const p=root(s);return Math.atan2(q[0]/big-p[0],q[1]/big-p[1])/R;},h??Math.atan2(((q[2]??1.55*big)/big-1.55),2.5)/R];}return[t,to,h];});
  const idle=Act.play({style:plan.style,tune:{...plan.tune,stand:STAND,toe:TOE},walk:{from:spot.map(v=>v*big),face},size:big,look,mood:plan.mood||own("mood",[0,{smile:.35}])||[[0,{smile:.35}]],act:[...(plan.act||[]),...(own("act")||[]).map(([t,w,o={}])=>[t,w,o])],hold:plan.hold},seconds);
  const G={L:1,R:-1},home={},holds=Object.values(Rig.hands(plan.hold)).some(Boolean);for(const s of["L","R"])home[s]={yaw:G[s]*TOE,ball:fwd(G[s]*TOE).map((v,i)=>v*.126+(i?0:G[s]*STAND))};
  function at(t){
   const o=idle.at(t),b=o.pose;let r=null,w=0,f=0;for(const q of runs)if(t>=q.t&&t<q.end){r=q;f=(t-q.t)*q.speed*FPS;const e=q.m.ease;w=q.m.loop?1:S(q.t,q.t+e[0]/q.speed,t)*(1-S(q.end-e[1]/q.speed,q.end,t));}
   o.tuck=true;if(!r||w<=0)return o;
   const m=r.m.at(f,r.flip),v=o.raw,pose={...b,Legs:{}},turn=mix(v.y,v.y+near(face+m.yaw-v.y),w),[mx,mz]=place(m.x,plan.stay&&r.m.loop?0:m.z),x=mix(v.x,mx,w),z=mix(v.z,mz,w),past=plan.stay&&r.m.loop?m.z:0;
   // the body: hips, back, chest
   const T={},put=(n,q,up)=>{T[n]=w<1?slerp(fromGo(b[n]?.go||[],up),q,w):q;return T[n];},c=[m.c0,m.c1,m.c2],br=Math.sin(t*1.75+(idle.style.seed||1)),hips=put("Hips",qm(ax(1,-m.roll),ax(0,m.pitch)),1),spine=put("Spine",qm(arrow(c[0]*.6,c[1]*.6,c[2]*.2),ax(0,.4*br)),1),chest=put("Chest",arrow(c[0]*.4,c[1]*.4,c[2]*.8),1),Gc=qm(qm(hips,spine),chest);
   // the head: it nods and tilts as recorded, and turns to where the person looks
   const h0=qm(Gc,qm(ax(1,m.tilt),ax(0,m.nod))),to=turnV(h0,[0,-1,0]),d=lim(near(v.y+v.head-turn-Math.atan2(to[0],-to[1])/R),-68,68),H=qm(ax(2,d),h0),rel=qm(qi(Gc),H),r3=toGo(rel,1),low=Rig.lowNeck(r3[0]),neck=put("Neck",fromGo([r3[0]*low.nod,r3[1]*low.tilt,r3[2]*low.turn],1),1);put("Head",qm(qi(neck),rel),1);
   for(const n of BODY)pose[n]={...b[n],go:toGo(T[n],1)};pose.Hips={...pose.Hips,move:[0,mix(b.Hips.move[1],m.h-.82,w),0]};
   // the arms and the fingers
   const open={};for(const s of["L","R"]){const a=i=>m["a"+s+i],k=m["k"+s],op=m["o"+s];[fromGo([0,a(0)+.7*br,-a(1)]),arrow(a(2),a(3),a(4)),arrow(a(5),a(6),a(7)),arrow(a(8),a(9),a(10))].forEach((q,i)=>{const n=ARMS[i]+"."+s;pose[n]={...b[n],go:toGo(put(n,q))};});
    CURL.forEach(([n,...u])=>u.forEach((q,j)=>{const e=n+(j+1)+"."+s;pose[e]={go:[0,mix(b[e].go[1],-q*k,w),0]};}));pose["Thumb1."+s]={go:[0,mix(b["Thumb1."+s].go[1],-6*k,w),0]};open[s]=lim(mix(b.Open[s],op,w),0,1);}
   pose.Open=open;
   const E=bends(r.m.name,f/FPS);pose.Elbow={};for(const s of["L","R"]){const l=r.flip?s==="L"?"R":"L":s;pose.Elbow[s]=[...(b.Elbow?.[s]||[]).map(([q,v])=>[q,v*(1-w)]),...E.map((v,i)=>[ELBOW[r.m.name][i][2][l],v*w]).filter(([q,v])=>q&&v>.001)];}
   // the feet: on their spots, whatever the hips do
   const co=Math.cos(turn*R),si=Math.sin(turn*R),feet={};for(const s of["L","R"]){const g=o.feet[s];let q={at:[m["f"+s+0],m["f"+s+1]-past],z:m["f"+s+2],p:m["f"+s+3],b:m["f"+s+4],yaw:m["f"+s+5],floor:m["f"+s+6]>.999?1:0};
    if(w<1){const p=mix(g.p,q.p,w),bend=Math.max(0,p),yaw=mix(home[s].yaw,q.yaw,w),k=fwd(yaw),e=.126-roll(p);q={at:home[s].ball.map((v,i)=>v-k[i]*e),z:high(p,bend),p,b:bend,yaw,floor:1};}
    const W=place(...q.at),dx=W[0]-x,dz=W[1]-z;q={...q,at:W,yaw:q.yaw+face,x:W[0]*big,y:W[1]*big};feet[s]=q;pose.Legs[s]={ankle:[co*dx-si*dz,-si*dx-co*dz,q.z],pitch:q.p,bend:q.b,yaw:near(q.yaw-turn),edge:.6*(1-(m["f"+s+6]||0))*w,...(m["n"+s]!==undefined?{knee:m["n"+s]}:{})};}
   // long hair stays a little behind
   const e=r.m.at(Math.max(0,f-2.4*r.speed),r.flip);pose.Sway=[lim(((m.yaw-e.yaw)*.0022-(m.x-e.x)*.25)*w,-.05,.05)+b.Sway[0]*(1-w),lim((m.z-e.z)*.10*w,-.004,.035)+b.Sway[1]*(1-w)];
   // two hands together (Act.TWO): where the recorded hands come together they get the places of our own table. A recorded clap says itself how far the palms are apart
   if(b.Meet)pose.Meet={...b.Meet,...Object.fromEntries(["L","R"].map(s=>[s,{...b.Meet[s],w:b.Meet[s].w*(1-w)}])),cover:(b.Meet.cover||0)*(1-w)};
   if(r.m.meet&&!holds){const u=f/FPS,apart=()=>{const[l,q]=Rig.where(pose,"Hand.L","Hand.R").map(v=>v.at);return lim((Math.hypot(...l.map((v,i)=>v-q[i]))-.11)/.19,0,1.1);},M=Act.meet(r.m.meet.map(([what,a,b,c,d])=>{const g=S(a,b,u)*(1-S(c,d,u))*w;return{what,mirror:r.flip,L:g,R:g,open:g&&what==="clap"?apart():0,front:Act.nearer(face)};}));
    if(M.L.w){pose.Meet=M;if(M.cover){o.face={...o.face};for(const s of[".L",".R"])o.face["blink"+s]=Math.max(o.face["blink"+s]||0,S(.55,.95,M.cover));}}}
   return{...o,pose,turn,x:x*big,z:z*big,size:big,feet,weight:w,move:r.m.name,when:(t-r.t)*r.speed};}
  return{at,runs:runs.map(r=>({t:r.t,name:r.m.name,end:L?Infinity:r.end,seconds:r.m.seconds/r.speed})),end:L?Infinity:Math.max(...runs.map(r=>r.end)),pace:L?L.m.go/L.m.seconds*L.speed*big:0};}
 // The stool for a move that sits (Moves.list tells with seat: true). o = the same x, y, size, turn and eye as the person at the start of the move
 // (size without who.tall). Draw it first, then the person. colour, legs = two wood colours
 function stool(name,o){
  const q=open(name).seat;if(!q)return"";const k=o.size,big=o.tall||1,a=(o.turn||0)*R,co=Math.cos(a),si=Math.sin(a),eye=o.eye,sa=Math.sin((o.above??8)*R),W=Math.max(.9,.0051*k*big),wood=o.colour||"#d9a066",leg=o.legs||"#b97a45",I="#4a2d2a",n=v=>Math.round(v*10)/10;
  const view=(x,z,h)=>{const s=(co*x+si*z)*big,d=(-si*x+co*z)*big,y=h*big,g=eye?eye.far/(eye.far-d):1,mx=eye?.x??o.x;return eye?[mx+(o.x-mx+s*k)*g,eye.y+(o.y-y*k-eye.y)*g]:[o.x+s*k,o.y-y*k+d*sa*k];},P=Q=>"M"+Q.map(v=>n(v[0])+" "+n(v[1])).join("L")+"Z",ring=(r,h)=>Array.from({length:28},(_,i)=>view(q[0]+r*Math.cos(i*.2244),q[1]+r*Math.sin(i*.2244),h)),paint=(d,c)=>`<path d="${d}" fill="${c}" stroke="${I}" stroke-width="${n(W*1.5)}" stroke-linejoin="round"/>`;
  const top=ring(.195,q[2]),low=ring(.190,q[2]-.035),L=[45,135,225,315].map(d=>{const c=Math.cos(d*R),s=Math.sin(d*R),a=view(q[0]+.125*c,q[1]+.125*s,q[2]-.03),z=view(q[0]+.185*c,q[1]+.185*s,0),w=.0165*k*big,v=.0115*k*big;return{y:z[1],d:P([[a[0]-w,a[1]],[a[0]+w,a[1]],[z[0]+v,z[1]],[z[0]-v,z[1]]])};}).sort((a,b)=>a.y-b.y),x=top.map(v=>v[0]),l=top[x.indexOf(Math.min(...x))],r=top[x.indexOf(Math.max(...x))],l2=low[x.indexOf(l[0])],r2=low[x.indexOf(r[0])],down=low.filter(v=>v[1]>=(l2[1]+r2[1])/2).sort((a,b)=>b[0]-a[0]);
  return`<g>${L.map((v,i)=>paint(v.d,leg)).join("")}${paint(P([l,r,...down]),leg)}${paint(P(top),wood)}</g>`;}
 return{play,stool,list,CHOICES,ELBOW,bends,names:list.map(m=>m.name)};
})();
if(typeof module!=="undefined")module.exports={Moves};
