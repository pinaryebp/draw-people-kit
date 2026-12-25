// Acting for the 3D person: real steps, weight, turning to look, waving. Load rig-data.js and rig.js first, then this file.
//
//   const sam = Act.play({ style: "relaxed", walk: { from: [-3, -1], to: [0, 0], start: .5, face: 0 },
//                          look: [[0, 90], [3, 0]], act: [[4, "wave", { arm: "R" }]], mood: [[0, { smile: .2 }], [3, { smile: .8 }]] }, 12);
//   const s = sam.at(seconds);      // { pose, face, turn, x, z }
//   Rig.draw(ctx, { ...s, x: middle + s.x * size, y: floor + s.z * size * Math.sin(above in radians), size, above, look });
//
// The floor is measured in metres: x = to the right of the picture, z = towards us. Angles: 0 = to us, 90 = to the right, -90 = to the left, 180 = away.
// walk   from, to, start (seconds), face (the way they stand at the end). Every footstep is planned first; the body then has to follow the feet.
// look   [when, where, how high]: where = an angle, a spot [x, z], or a function of the time (to follow somebody). Eyes go first, then head, then chest; the hips stay. Left out: they look where they walk, and turn to the end just before they stop.
// act    [when, "wave" | "smallwave" | "show" | "heart" | "hip" | "nod" | "chin" | "tiptoe" | "tilt" | "hi" | "laugh", { arm: "L"|"R", size, times, for }]
//        two hands together (the table TWO): "clap" (times) | "pray" | "cross" (crossed arms, proud) | "fold" (hands low) | "hearts" (both on the heart) | "peek" (over the eyes) | "cheeks" (shy). mirror: true = the other arm on top.
//        They need both hands free, and go with a walk, a nod, a tilt, a laugh and every mood. A mug in the hand: the act is left out
//        with a thing in the hand: "drink" | "eat" | "read" | "look" | "write" | "carry" | "show". The arm is found by itself. for = how many seconds it lasts
// hold   "phone": both hands hold it, the head looks down and the thumbs type; it looks up when look has a spot or a height
// hold   "mug" | "phone" | "book" | "open book" | "pen" | "bag" | "apple" | "card" | "cup" | "pad" (Hand.THINGS). A name alone is the right hand; an open book is in both hands.
//        { L: "bag", R: "phone" } says which hand, { R: { what: "mug", colour: "#c0654a" } } another colour. The grip, the wrist and the direction come by themselves.
//        With no act a mug and an apple are carried, an open book is read, a pen writes on the pad in the other hand or on a table ([0, "write", { on: .95 }] = how high it is, in metres), a bag, a book and a phone hang down
// mood   [when, "happy"] or [when, "happy", { size: .6, in: .8 }]: a feeling by name (the list is Face.FEELINGS in face.js, load that file too). size = how strong, in = how many seconds the change takes
//        doubt lifts one brow: the one on the near side. { mirror: true } or false picks the side yourself
// mood   [when, { smile, cheek, brow, jaw_open, ... }]: only these face channels glide to a new value, the others stay as they are. Both kinds can stand in one list
//        for both sides:       smile -1..1, cheek, brow (plus = up), blink (plus = closed, minus = wide open), squint (happy eyes: the lower lid comes up, 1 = a closed hill),
//                              inner_brow and brow_tail (only that end of the brow, plus = up), lid_droop (the outer corner of the upper lid hangs)
//        for one side only:    the same names with .L or .R, their own left or right: { "smile.L": .7, "smile.R": -.4, "brow.L": .6 }
//        mouth and look:       mouth_open (lips apart in a laugh, with lip_round in surprise), lip_open and jaw_open (lips and chin of speech), mouth_wide, lip_round, lip_press, lip_bite, tongue_up, frown, look_x, look_z (added to where they look)
// talk   [when, Talk.said.name]: speaks with moving lips from that second on. Load talk.js and the words made by tools/talk.js
// rest   how they stand when nothing happens: the weight on one hip, the other foot turned out. A name from Act.rests, or a whole number that belongs to this person.
//        Left out: tune.seed chooses, so everybody has a stand of their own. rest: 0 = straight on both feet
// size   how tall next to the others (1 = about 1.75 m). Draw with size * s.size, so the steps still fit the floor
// style  a name from Act.styles, or your own numbers (see DEFAULT). tune changes one number. tune: { ease: 0 } = stand and walk as before 22 December 2026: straight, with stiffer arms
// Nothing is random: the same second always gives the same picture, so films can be made in parts.
const Act=(()=>{
 const AWAY=2.2,DROP=2.5; // the body answers a wave: the back leans this many degrees away from the raised arm, and the other shoulder goes down this much
 const R=Math.PI/180,HZ=96,S=Rig.soft,mix=Rig.mix,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),near=a=>((a+180)%360+360)%360-180;
 const WALKTOE=12; // the drawing turns every shoe 14 degrees out, as people stand. Feet that walk point nearly straight on, so a step takes this much back
 const DEFAULT={step:.53,time:.54,bounce:1,arms:1,hips:1,lean:2.5,width:.066,toe:8,stand:.098,push:1,seed:1,rest:.8,head:1,ease:1};
 const styles={
  bouncy:{step:.56,time:.50,bounce:1.35,arms:1.0,hips:.9,lean:3.5,push:1.08,head:1.2},
  calm:{step:.46,time:.57,bounce:.75,arms:.7,hips:1.05,lean:1.5,width:.055,toe:6,stand:.085,push:.85,head:.7},
  relaxed:{step:.60,time:.63,bounce:1.05,arms:1.1,hips:.8,lean:.5,width:.082,toe:13,stand:.125,push:.95,rest:1,head:1},
  quick:{step:.47,time:.43,bounce:.95,arms:1.05,hips:1.25,lean:4,width:.05,toe:5,stand:.08,push:1.04,head:1.1}};
 // how somebody stands at ease. k = how much of the weight is on one leg, out = the free foot turns out more, on = and stands forward (metres), heel = its heel comes up,
 // yaw = the free hip comes forward, turn = the chest turns to the free side, tilt = the head to the leg that carries, near and far = the arm on that side and the other one: [forward, out, elbow]
 const RESTS={easy:{k:.9,out:7,on:.06,heel:0,yaw:3,turn:2,tilt:1,near:[-1,3,3],far:[3,-1,7]},open:{k:1,out:12,on:.07,heel:0,yaw:5,turn:-2,tilt:.2,near:[-3,4,2],far:[1,1,5]},quiet:{k:.8,out:5,on:-.03,heel:.3,yaw:-2,turn:3,tilt:2,near:[1,2,6],far:[2,0,4]},
  loose:{k:1,out:10,on:.08,heel:0,yaw:4.5,turn:1,tilt:0,near:[-4,4,1],far:[5,0,11]},soft:{k:.85,out:6,on:.055,heel:.2,yaw:4,turn:0,tilt:2.5,near:[0,3,8],far:[4,-1,4]},ready:{k:.75,out:9,on:.035,heel:0,yaw:2,turn:-4,tilt:.5,near:[2,2,4],far:[-2,1,3]}};
 function resting(plan,st){if(!st.ease||plan.rest===0)return null;const n=Math.abs(Math.round(+plan.rest||st.seed)),names=Object.keys(RESTS),q=RESTS[plan.rest]||RESTS[names[n%names.length]],feet=plan.tune?.toe===undefined?st.ease:0; // who gives the turn of the feet gets exactly that
  return{...q,k:Math.min(1,q.k*st.rest/.8)*st.ease,out:q.out*feet,on:q.on*feet,side:(n*(n+1)/2)%2?"L":"R"};}
 // a smooth line through points that never swings past them
 function curve(K){const n=K.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=Math.max(1e-6,K[i+1][0]-K[i][0]);d[i]=(K[i+1][1]-K[i][1])/h[i];}
  for(let i=0;i<n;i++)m[i]=i===0||i===n-1?0:d[i-1]*d[i]<=0?0:(h[i-1]+h[i])*3/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i]);
  return t=>{if(t<=K[0][0])return K[0][1];if(t>=K[n-1][0])return K[n-1][1];let i=0;while(t>K[i+1][0])i++;const u=(t-K[i][0])/h[i],a=u*u*(3-2*u);return K[i][1]*(1-a)+K[i+1][1]*a+h[i]*(m[i]*u*(1-u)*(1-u)-m[i+1]*u*u*(1-u));};}
 const fwd=a=>[Math.sin(a*R),Math.cos(a*R)],left=a=>[Math.cos(a*R),-Math.sin(a*R)],add=(p,v,k)=>[p[0]+v[0]*k,p[1]+v[1]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
 // ---- the foot as a tool: heel, ball and toes touch the floor one after the other. p = heel up (+) or toes up (-), b = bend of the toes
 const roll=p=>{const c=Math.cos(p*R),s=Math.sin(p*R);return p<=0?-.05+.05*c+.099*s:.126-.126*c+.059*s;}; // how far the ankle moves forward
 const high=(p,b)=>{const c=Math.cos(p*R),s=Math.sin(p*R),q=(p-b)*R;return-Math.min(.05*s-.099*c,-.126*s-.059*c-.04*Math.cos(q),-.126*s-.059*c-.04*Math.cos(q)-.079*Math.sin(q));}; // ankle height when the lowest spot is on the floor
 function footsteps(w,st,own){
  const feet={L:[],R:[]},marks=[],from=w.from,to=w.to||from,D=Math.hypot(to[0]-from[0],to[1]-from[1]),t0=w.start||0;
  // where a foot stands at the end: the one that does not carry is turned out a little more and stands a little forward
  const G={L:1,R:-1},home=(p,f,s,free)=>({at:add(add(p,left(f),G[s]*st.stand),fwd(f),own?(s===free?.5:-.5)*own.on:0),yaw:f+G[s]*(st.toe+(own&&s===free?own.out:0))});
  if(D<.05){const f=w.face||0;for(const s of["L","R"])feet[s].push({...home(from,f,s,own&&(own.side==="L"?"R":"L")),land:-1e9});return{feet,marks,head:f,face:f,end:t0,T:st.time,last:0,gait:1,big:1};}
  const H=Math.atan2(to[0]-from[0],to[1]-from[1])/R,face=w.face??H,all=near(face-H),spin=st.ease&&Math.abs(all)>100?all/2:0,tb=all-spin,h=fwd(H),side=left(H),T=st.time*(w.pace||1);
  if(st.ease&&D<1.75*st.step)return shuffle();
  // a big turn is made in two halves: one while arriving, the other on the spot (spin). Who turns while walking keeps the foot before the last one on its own side of the way, so the last one can pass
  const end={};for(const s of["L","R"])end[s]=add(add(to,left(spin?H+tb:face),G[s]*st.stand),side,G[s]*.03);
  const al=dot(add(end.L,to,-1),h),last=al>=0?"L":"R",other=last==="L"?"R":"L",short=.30*Math.abs(Math.cos(tb*R))*(Math.abs(tb)<120?1:0),aside=st.ease*S(20,70,Math.abs(tb)),pre=add(add(end[other],h,-short),add(add(add(to,h,-.13),side,G[other]*.15),end[other],-1),aside),reach=dot(add(pre,from,-1),h),n=Math.max(1,Math.round((reach-.85*st.step)/st.step)),L=(reach-.85*st.step)/n;
  for(const s of["L","R"])feet[s].push({at:add(from,side,G[s]*st.width),yaw:H+G[s]*(st.toe*.6-WALKTOE),land:-1e9});
  const first=n%2?other:last,go=t0+.3;let t=go,prev=go; // step n+1 is `other`, n+2 is `last`: count back to know who begins
  const step=(s,at,yaw,land,leave)=>{const f=feet[s],a=f[f.length-1];f.push({at,yaw,land,leave,far:Math.hypot(at[0]-a.at[0],at[1]-a.at[1])});marks.push({s,land,at});};
  let s=first;const who=k=>((n+1-k)%2===0)?other:last;
  for(let k=1;k<=n;k++){s=who(k);const u=k===n?.12:0;step(s,add(add(from,h,L*k),side,G[s]*st.width),H+tb*u+G[s]*(st.toe*.6-WALKTOE),go+k*T,prev+(k===1?.06:.2*T));prev=go+k*T;}
  const done=home(to,face,last,other),wait=home(to,face,other,other),shift=(p,q,s)=>add(add(p,q.at,1),add(to,left(face),G[s]*st.stand),-1);
  const l1=prev+T*1.04,l2=l1+T*1.12,yaws=[[prev-T,0],[prev,tb*.1],[l1,tb*.5],[l2,tb*.9]];step(other,pre,H+tb*.68+G[other]*(st.toe*.5-WALKTOE*.5),l1,prev+.2*T);
  if(spin){const a=spin>0?"L":"R",b=a==="L"?"R":"L",A=home(to,face,a,a),B=home(to,face,b,a),la=l2+.12+T*.95,lb=la+T*1.05,q=prev; // the foot on the side they turn to opens, the other one comes round
   step(last,add(to,left(H+tb),G[last]*st.stand),H+tb+G[last]*st.toe,l2,l1+.2*T);step(a,A.at,A.yaw-spin*.4,la,l2+.12);step(b,B.at,B.yaw,lb,la+.15*T);step(a,A.at,A.yaw,lb+.12+.5*T,lb+.12);
   return{feet,marks,head:H,way:H,face,yaws:[...yaws.slice(0,3),[l2,tb*.94],[la,tb+spin*.52],[lb,tb+spin*.9],[lb+.5,all]],go,T,l0:q,l1,stop:l2,l2:lb,l3:lb+.3,end:lb,last:G[b],n,t0,gait:1,big:1};}
  step(last,shift(end[last],done,last),done.yaw,l2,l1+.2*T);
  const fix=l2+.2;step(other,shift(end[other],wait,other),wait.yaw,fix+.36,fix);
  return{feet,marks,head:H,way:H,face,yaws:[...yaws,[l2+.55,tb]],go,T,l0:prev,l1,stop:l2,l2,l3:fix+.36,end:l2,last:G[last],n,t0,gait:1,big:1};
  // a short way: somebody who only goes to the next stone keeps looking the way they look and takes small steps, forward, back or sideways. The foot on that side goes first and the other one follows
  function shuffle(){const f=w.face??H,a=near(f-H),c=Math.cos(a*R),across=Math.abs(c)<.72,lead=dot(left(f),h)>-1e-6?"L":"R",tail=lead==="L"?"R":"L",m=Math.max(1,Math.ceil(D/st.step/(across?.92:c<0?.7:1.1)-1e-6)),go=t0+.3,long=D/m,Ts=T*(.72+.28*Math.min(1,long/st.step)),first=home(from,f,"L",null),stop={[lead]:home(to,f,lead,tail),[tail]:home(to,f,tail,tail)};
   for(const s of["L","R"])feet[s].push({...home(from,f,s,null),at:add(from,left(f),G[s]*st.stand),land:-1e9});
   const put=(s,at,yaw,land,leave)=>{const F=feet[s],q=F[F.length-1];F.push({at,yaw,land,leave,far:Math.hypot(at[0]-q.at[0],at[1]-q.at[1]),soft:across?.35:c<0?.6:1});marks.push({s,land,at});};
   let prev=go,l1=go;for(let i=1;i<=m;i++){const s=across||(m-i)%2===0?lead:tail,p=add(from,h,long*i),q=i===m?stop[s]:{at:add(p,left(f),G[s]*st.stand),yaw:f+G[s]*st.toe};l1=prev;put(s,q.at,q.yaw,prev+Ts,prev+(i===1?.06:.2*Ts));prev+=Ts;
    if(across&&i<m){put(tail,add(p,left(f),G[tail]*st.stand),f+G[tail]*st.toe,prev+Ts*.9,prev+.2*Ts);prev+=Ts*.9;}}
   const l2=prev;put(tail,stop[tail].at,stop[tail].yaw,l2+.12+.36,l2+.12);
   return{feet,marks,head:f,way:H,face:f,yaws:[],go,T:Ts,l0:l1,l1,stop:l2,l2,l3:l2+.48,end:l2,last:G[lead],n:m,t0,short:1,gait:c*Math.min(1,long/st.step),big:Math.min(1,long/(.8*st.step))};}}
 function foot(list,t,st,T,up){let i=0;while(i+1<list.length&&t>=list[i+1].land)i++;const a=list[i],b=list[i+1];
  const strike=f=>f.far===undefined?0:17*Math.min(1,f.far/1.0)*(f.far<.6?.3:1)*(f.soft??1),push=f=>f?54*st.push*Math.min(1,.18+f.far/1.05)*(f.soft??1):0;
  const hold=(f,nx,t)=>{let p=-strike(f)*Math.max(0,1-(t-f.land)/(.17*T))**1.6;if(nx){const q=.5*T*Math.min(1,.4+nx.far),v=lim((t-(nx.leave-q))/q,0,1);p+=push(nx)*v**1.9;}return p;};
  if(!b||t<b.leave){let p=hold(a,b,t)+up,bend=Math.max(0,p);const f=fwd(a.yaw);return{at:add(a.at,f,roll(p)),z:high(p,bend),p,b:bend,yaw:a.yaw,floor:1};}
  const u=(t-b.leave)/(b.land-b.leave),P0=push(b),P1=-strike(b),A=add(a.at,fwd(a.yaw),roll(P0)),B=add(b.at,fwd(b.yaw),roll(P1)),big=Math.min(1,b.far/1.0);
  const p=curve([[0,P0],[.13,P0*1.04],[.33,mix(24,P0,.55)],[.52,24],[.70,8],[.88,P1*.5],[1,P1]])(u),bend=Math.max(0,P0*(1-S(0,.36,u))),e=u*u*(3-2*u)+.22*u*(1-u)*(1-u)-.10*u*u*(1-u);
  return{at:[mix(A[0],B[0],e),mix(A[1],B[1],e)],z:high(p,bend)+(.010+.026*big)*Math.sin(Math.PI*u)**.85,p,b:bend,yaw:a.yaw+near(b.yaw-a.yaw)*S(.05,.95,u),floor:0,u,e};}
 // ---- arms: [upper arm, forearm, hand], each [forward, out, twist]. All of them move on springs, so elbow, wrist and fingers arrive one after the other
 const HANG=[[3,-16,0],[12,-9,0],[0,0,0]],ARM={wave:[[-14,20,-36],[137,-9,64],[6,4,0]],smallwave:[[-14,-8,-52],[122,-9,78],[8,4,14]],heart:[[-7,15,-78],[124,-21,-59],[-1,1,3],[-3,9]],hip:[[-75,-27,-36],[109,-9,-7],[25,38,0],[-9,-4]],front:[[-5,-20,-43],[62,-9,-17],[-14,-5,0],[6,-5]],show:[[-14,8,-36],[132,-9,30],[0,0,0]],carry:[[2,-10,-60],[112,-9,3],[0,0,0]]},HEART2=[[-2,-11,-51],[113,-2,-32],[-5,-12,0],[12,-6]],HOLD={heart:1.7,hip:4,front:4,show:3,carry:4};
 // ---- things in the hands. The arm comes up as for "carry", and pose.Goal takes the thing the rest of the way: to the mouth, before the eyes, to the paper (flat.js knows where that is).
 // [what it is for, how long it takes in seconds, how far the eyes go down]
 const USE={drink:[/^(cup|mug|mugByHandle)$/,2.6,0],eat:[/^apple$/,1.7,0],read:[/^(phone|book|openBook|pad)$/,4,-26],look:[/./,3,-24],write:[/^pen$/,4,-30]};
 for(const n in USE){ARM[n]=ARM.carry;HOLD[n]=USE[n][1];}
 // what a hand does with a thing when nobody says anything: it carries a mug, reads an open book, writes with a pen. A phone, a closed book and a bag hang down
 const nameOf=t=>t?.what||t||"",usual=things=>["L","R"].flatMap(s=>{const n=nameOf(things[s]),pen=nameOf(things[s==="L"?"R":"L"])==="pen",what=/^(cup|mug|mugByHandle|apple)$/.test(n)?"carry":n==="pen"?"write":n==="openBook"||pen&&/^(book|pad)$/.test(n)?"read":"";return what?[{t:-2,what,arm:s,for:999}]:[];});
 // ---- two hands together. The arms come up as with ARM (arm), and pose.Meet takes both hands the rest of the way: to each other, to the other arm or to the face (flat.js draws it and lets the elbows follow).
 // H = where the wrist is, in metres from the middle between the two drawn shoulders, or from the lips (on: 1, the hands go along with the head). pole = where the elbow points, f = where the fingers point, d = where the back of the hand looks.
 // Every value is [to its own side, to the front, up], so a pose stays right at every turn of the body. shape = the fingers (Hand.POSES). open = what changes when the palms are apart (clap).
 // top = the hand that lies on the other one; without it the hand on our side is in front. weave = its forearm lies on the other arm and its hand goes under that arm. late = the hand that comes a little later, lag = how many seconds later. aside = on the way up and down the hands swing this far out, so they never cross in front of the face. cover = the eyes close. head = up to this turn both arms come over the head
 const TWO={
  clap:{late:"L",lag:.04,aside:.04,R:{H:[.012,.221,-.106],pole:[.032,.09,-.267],f:[-.176,.55,1],d:[.94,.34,.1],shape:"clapR",arm:[[3,-3,-66],[116,0,-17],[17,27,-14]],open:{H:[.080,.024,0],arm:[[4,-6,-53],[118,-2,-17],[14,13,-12]]}},
        L:{H:[.020,.209,-.110],pole:[.032,.09,-.267],f:[.176,.55,1],d:[.94,-.34,0],shape:"clapL",arm:[[1,-4,-66],[114,9,-10],[10,55,-26]],open:{H:[.080,-.024,0],arm:[[2,-11,-31],[113,8,-38],[8,45,-28]]}}},
  pray:{late:"L",lag:.05,aside:.04,both:{H:[.038,.205,-.110],pole:[.050,.150,-.236],f:[-.20,.30,1],d:[1,.08,.2],shape:"flat",arm:[[-2,6,-56],[112,5,-28],[20,39,-22]]}},
  cross:{top:"R",weave:1,late:"R",R:{H:[-.080,.205,-.130],pole:[.02,.204,-.195],f:[-.75,-.60,.24],d:[-.6,1,.1],shape:"under",arm:[[12,19,-68],[91,-15,-42],[-10,-36,32]]},
         L:{H:[-.055,.145,-.133],pole:[.02,.204,-.195],f:[-.80,-.42,.45],d:[-.42,1,.15],shape:"onArm",arm:[[6,21,-70],[100,-11,-56],[14,-15,20]]}},
  fold:{top:"R",late:"R",R:{H:[.072,.200,-.240],pole:[.066,.085,-.262],f:[-.97,.05,.12],d:[.1,1,.25],shape:"over",arm:[[-16,-4,-50],[100,-8,-25],[-12,-29,-2]]},
        L:{H:[.074,.170,-.254],pole:[.066,.085,-.262],f:[-.92,.10,-.30],d:[.1,1,.1],shape:"under",arm:[[-16,0,-41],[94,-9,-39],[-26,-11,9]]}},
  hearts:{top:"L",late:"L",R:{H:[.045,.150,-.150],pole:[.14,.06,-.24],f:[-.90,.15,.45],d:[.2,1,.2],shape:"onArm",arm:[[-11,4,-51],[114,-4,-52],[-1,0,3]]},
          L:{H:[.080,.180,-.165],pole:[.14,.06,-.24],f:[-.92,.12,.40],d:[.2,1,.2],shape:"onArm",arm:[[-12,5,-42],[111,-6,-47],[-2,-16,6]]}},
  peek:{on:1,cover:1,head:45,late:"L",lag:.05,aside:.07,both:{H:[.0935,.037,-.042],pole:[.0885,.240,-.085],f:[-.50,-.18,1],d:[.40,1,.16],shape:"eyes",arm:[[27,53,-49],[152,-1,-55],[16,31,16]]}},
  cheeks:{on:1,head:20,late:"L",lag:.05,aside:.06,both:{H:[.066,.040,-.094],pole:[.032,.225,-.160],f:[.10,-.42,1],d:[.75,.65,.2],shape:"cheek",arm:[[42,24,-45],[131,4,-52],[14,28,-10]]}}};
 Object.assign(HOLD,{pray:3,cross:5,fold:5,hearts:3,peek:1.6,cheeks:2.5});
 // one hand of a pose: s = whose arm, mirror = the other way round, g = how far the palms are apart (0..1)
 const other=s=>s==="L"?"R":"L",add3=(a,b,g)=>a.map((v,i)=>v+b[i]*g),one=(name,s,mirror,g=0)=>{const p=TWO[name],h=p.both||p[mirror?other(s):s];return{on:p.on||0,aside:p.aside||0,H:h.open?add3(h.H,h.open.H,g):h.H,pole:h.pole,f:h.f,d:h.d,shape:[h.shape,h.shape,0],arm:h.open?h.arm.map((r,i)=>r.map((v,j)=>mix(v,h.open.arm[i][j],Math.min(1,g)))):h.arm};};
 // pose.Meet: list = [{ what, mirror, open, front, L, R }], L and R = how far that hand is on its way (0..1). More than one: a hand goes on from the first pose to the next one
 const meet=list=>{const M={front:"R",L:{w:0},R:{w:0}};let most=0;for(const a of list){const p=TWO[a.what],w=Math.max(a.L,a.R);if(w<=0)continue;
   for(const s of["L","R"]){const h=one(a.what,s,a.mirror,a.open),v=a[s],o=M[s];if(v<=0)continue;if(o.w<=0){M[s]={...h,w:v};continue;}const all=1-(1-o.w)*(1-v),k=v/all,n=q=>o[q].map((x,i)=>mix(x,h[q][i],k));M[s]={w:all,on:mix(o.on,h.on,k),aside:mix(o.aside,h.aside,k),H:n("H"),pole:n("pole"),f:n("f"),d:n("d"),shape:[o.shape[k<.5?0:1],h.shape[0],k]};}
   if(w>=most){most=w;M.front=p.top?(a.mirror?other(p.top):p.top):a.front||"";M.weave=p.weave?M.front:"";M.head=p.head||0;}if(p.cover)M.cover=Math.max(M.cover||0,Math.min(a.L,a.R));}
  return M;};
 // ---- elbows. Seen from some sides a forearm points straight at us and is only a stub. Then the elbow turns a little round the line from shoulder to hand: the hand stays where it is.
 // ELBOW[act or "act thing"] = { R: [way up, hold, way down], L: ... }: the degrees, one for every 15 degrees that the chest is turned (flat.js reads them, + = the elbow out and up). Twelve are enough: from behind a forearm is as long as from the front. Made by tools/make-elbows.js, not by hand
 // The pose itself is finished before: Act only passes the lists on (pose.Elbow), flat.js turns the elbow as the very last thing, after the hands have found their place. A wrist never pays for it: where it would go further past its limit, the forearm stays short
 const ELBOW={
  wave:{R:[[0,0,0,30,10,5,0,0,0,0,0,0],0,[0,0,-5,5,0,0,0,0,0,0,0,0]]},
  smallwave:{R:[[0,0,0,30,15,5,0,0,0,0,0,0],0,[0,0,-10,15,10,5,0,0,0,0,0,0]]},
  heart:{R:[[0,0,0,0,0,0,0,-5,25,10,5,0],0,[0,0,0,0,0,0,-5,-20,5,5,0,0]]},
  clap:{R:[[20,15,5,0,0,0,0,0,0,0,0,0],0,[25,10,5,0,0,0,0,0,0,0,0,-5]],L:[[25,15,5,0,0,0,0,0,0,0,0,0],0,[25,10,5,0,0,0,0,0,0,0,0,-5]]},
  pray:{R:[[25,10,5,0,0,0,0,0,0,0,0,30],[5,0,0,0,0,0,0,0,0,0,0,0],[15,5,0,0,0,0,0,0,0,0,0,30]],L:[[25,10,5,0,0,0,0,0,0,0,0,30],[5,0,0,0,0,0,0,0,0,0,0,0],[20,5,0,0,0,0,0,0,0,0,0,30]]},
  fold:{R:[[5,0,0,0,0,0,0,0,0,30,35,20],[0,0,0,0,0,0,0,0,-5,30,20,10],[5,0,0,0,0,0,0,5,15,45,35,15]],L:[[5,0,0,0,0,0,0,0,0,35,25,10],[0,0,0,0,0,0,0,-5,-15,15,15,5],[5,0,0,0,0,0,0,0,10,40,30,15]]},
  hearts:{R:[[5,0,0,0,0,0,0,0,0,-15,15,15],[0,0,0,0,0,0,0,0,0,0,10,5],[5,0,0,0,0,0,0,0,-10,-15,15,10]],L:[[5,0,0,0,0,0,0,0,0,-10,15,15],[0,0,0,0,0,0,0,0,0,-10,15,5],[5,0,0,0,0,0,0,0,0,-10,15,15]]},
  peek:{R:[[0,15,5,0,0,0,0,0,0,0,0,0],0,[20,20,5,0,0,0,0,0,0,0,0,0]],L:[[0,20,10,5,0,0,0,0,0,0,0,0],[0,5,0,0,0,0,0,0,0,0,0,0],[20,20,5,0,0,0,0,0,0,0,0,0]]},
  cheeks:{R:[[30,20,5,0,0,0,0,0,0,0,0,0],[5,5,0,0,0,0,0,0,0,0,0,0],[30,15,5,0,0,0,0,0,0,0,0,0]],L:[[30,20,5,0,0,0,0,0,0,0,0,0],[0,5,0,0,0,0,0,0,0,0,0,0],[25,10,5,0,0,0,0,0,0,0,0,0]]},
  "look phone":{R:[[0,0,0,0,0,0,0,0,0,0,0,10],0,0]},
  "read phone":{R:[[0,0,0,0,0,0,0,0,0,0,0,10],0,0]},
  "carry card":{R:[[35,10,5,0,0,0,0,0,0,0,0,5],[5,0,0,0,0,0,0,0,0,0,0,0],0]},
  "look card":{R:[[35,10,5,0,0,0,0,0,0,0,0,5],[5,0,0,0,0,0,0,0,0,0,0,0],0]},
  write:{R:[[10,5,0,0,0,0,0,0,0,5,20,20],[10,0,0,0,0,0,0,0,0,0,20,20],[10,5,0,0,0,0,0,0,0,5,20,20]]},
  "read under a pen":{R:[0,[0,0,0,0,0,0,0,0,0,0,15,0],0]},
  type:{R:[0,[5,0,0,0,0,0,0,0,0,-5,20,30],0],L:[0,[5,0,0,0,0,0,0,0,0,-5,20,30],0]},
  show:{R:[[0,-10,20,5,0,0,0,0,0,0,0,0],0,[0,-10,20,5,0,0,0,0,0,0,0,0]]}};
 // which list counts how much: on the way up, in the hold and on the way down again. q = slower movements
 const phases=(a,b,q,t,two)=>{const up=S(a,a+.25*q,t),on=S(a+.33*q,a+(two?.7:.52)*q,t),off=two?S(b+.2*q,b+.42*q,t):S(b,b+.2*q,t),end=1-S(b+.46*q,b+.76*q,t);return[up*(1-on)*(1-off),on*(1-off),off*end*up];};
 const TURNING=[-.2,-.15,-.1,-.05,0,.05,.1,.15,.2]; // seconds around now
 const nearer=turn=>near(turn+10)>=0?"R":"L"; // the arm on our side
 const CLAP=.46,CURL=[["Index",14,20,10],["Middle",19,25,13],["Ring",23,28,15],["Little",27,30,16]];
 // ---- the words of a plan, with the plain word for each one. People.CHOICES takes this list over, and check() stops at a word that is not in it
 const CHOICES={
  act:{tab:"Movement",say:"What they do",type:"pick",of:[["wave","Wave"],["smallwave","Small wave"],["hi","Quick hello"],["nod","Nod"],["tilt","Tilt the head"],["chin","Chin up"],["tiptoe","On tiptoe"],["laugh","Laugh"],["heart","Hand on heart"],["hip","Hand on the hip"],["front","Hand in front"],["show","Show something"],["carry","Carry"],["drink","Drink"],["eat","Eat"],["read","Read"],["look","Look at it"],["write","Write"],["clap","Clap"],["pray","Palms together"],["cross","Crossed arms"],["fold","Hands folded"],["hearts","Hands on heart"],["peek","Hide the eyes"],["cheeks","Hands on cheeks"]]},
  arm:{tab:"Movement",say:"Which arm",type:"pick",of:[["L","Their left"],["R","Their right"]]},
  hold:{tab:"Movement",say:"In the hand",type:"pick",of:[["cup","Cup"],["mug","Mug"],["mugByHandle","Mug by its handle"],["apple","Apple"],["phone","Phone"],["card","Card"],["book","Book"],["openBook","Open book"],["pad","Pad"],["pen","Pen"],["bag","Bag"]]},
  rest:{tab:"Movement",say:"How they stand",type:"pick",of:[[0,"Straight"],["easy","Easy"],["open","Open"],["quiet","Quiet"],["loose","Loose"],["soft","Soft"],["ready","Ready"]]},
  style:{tab:"Movement",say:"Way of walking",type:"pick",of:[["calm","Calm"],["relaxed","Relaxed"],["bouncy","Bouncy"],["quick","Quick"]]},
  "act.size":{tab:"Movement",say:"How big",type:"slide",from:.5,to:1.3,low:"small",high:"big",asDrawn:1},
  "act.times":{tab:"Movement",say:"How often",type:"slide",from:1,to:6,low:"once",high:"often",asDrawn:3},
  "act.for":{tab:"Movement",say:"How long",type:"slide",from:.8,to:10,low:"short",high:"long"}};
 const KEYS={plan:["size","style","rest","walk","look","act","mood","tune","hold","talk"],walk:["from","to","start","pace","face"],act:["arm","size","times","for","mirror","on"]},words=k=>CHOICES[k].of.map(q=>q[0]);
 const number=(v,what)=>{if(typeof v!=="number"||!isFinite(v))throw Error(`${what} must be a number, it is ${typeof v==="string"?`"${v}"`:v}.`);},keys=(o,list,what,more)=>{for(const k in o)Rig.oneOf(k,list,what,more);};
 // hold: one name, or { L: name, R: name }, or a name with a colour
 function holding(h){if(!h)return;for(const[s,v]of typeof h==="string"||h.what?[["R",h]]:Object.entries(h)){Rig.oneOf(s,["L","R"],"hand",`L = their left, R = their right: hold: { L: "bag" }.`);if(v)Rig.oneOf(String(v.what||v).replace(/ (\w)/g,(_,c)=>c.toUpperCase()),words("hold"),"thing to hold");}}
 // more = other keys that may be in the plan (Moves.play has some of its own)
 function check(plan,more=[]){
  if(!plan||typeof plan!=="object")throw Error(`A plan is a list of settings: Act.play({ act: [[1, "wave"]] }, 5).`);
  keys(plan,[...KEYS.plan,...more],"setting in a plan");if("size"in plan){number(plan.size,"size");if(plan.size<=0)throw Error("size must be more than 0. 1 = as tall as drawn, usually it is who.tall.");}
  if(typeof plan.style==="string")Rig.oneOf(plan.style,Object.keys(styles),"style");else{keys(plan.style,Object.keys(DEFAULT),"number in a style");for(const k in plan.style)number(plan.style[k],"style."+k);}keys(plan.tune,Object.keys(DEFAULT),"number in tune");for(const k in plan.tune)number(plan.tune[k],"tune."+k);
  if(plan.rest!==undefined&&typeof plan.rest!=="number")Rig.oneOf(plan.rest,Object.keys(RESTS),"way to stand (rest)","Or a whole number that belongs to this person, 0 = straight on both feet.");
  keys(plan.walk,KEYS.walk,"setting in walk");holding(plan.hold);
  for(const a of plan.act||[]){if(!Array.isArray(a))throw Error(`An act is [when, what]: act: [[1, "wave"]].`);const[t,what,o={}]=a;number(t,`The second of the act "${what}"`);Rig.oneOf(what,words("act"),"act",typeof Moves!=="undefined"&&Moves.names.includes(what)?`"${what}" is a recorded move: Moves.play({ move: "${what}" }, seconds).`:"");keys(o,KEYS.act,`setting for the act "${what}"`);if(o.arm!==undefined)Rig.oneOf(o.arm,["L","R"],"arm","L = their left, R = their right.");for(const k of["size","times","for","on"])if(o[k]!==undefined)number(o[k],`${k} of the act "${what}"`);}}
 function play(plan,seconds){
  check(plan);
  const st={...DEFAULT,...(typeof plan.style==="string"?styles[plan.style]:plan.style||{}),...(plan.tune||{})},big=plan.size||1,own=resting(plan,st),ease=st.ease,W=footsteps({face:0,...plan.walk,from:(plan.walk?.from||[0,0]).map(v=>v/big),to:(plan.walk?.to||plan.walk?.from||[0,0]).map(v=>v/big)},st,own),things=Rig.hands(plan.hold),called=s=>nameOf(things[s]),typing=called("L")==="phone"&&called("R")==="phone",fits=(what,s)=>called(s)&&(USE[what]?.[0]||/./).test(called(s)),
   acts=[...usual(things),...(plan.act||[]).map(([t,what,o={}])=>({t,what,...((USE[what]||what==="carry"||what==="show")&&!fits(what,"R")&&fits(what,"L")?{arm:"L"}:{}),...o}))].map(a=>({size:1,times:3,arm:ARM[a.what]&&!USE[a.what]&&!/^(carry|show)$/.test(a.what)&&things.R&&!things.L?"L":"R",...a})).filter(a=>!TWO[a.what]||!called("L")&&!called("R")).flatMap((a,i,A)=>{const pair=q=>q.what==="heart"&&!called("L")&&!called("R")&&A.find(b=>b.what==="heart"&&b.arm!==q.arm&&Math.abs(b.t-q.t)<1.5),b=pair(a),end=q=>q.t+(q.for||HOLD.heart);return!b?[a]:A.indexOf(b)<i?[]:[{...a,what:"hearts",mirror:(b.t<a.t?b:a).arm==="L"&&a.t!==b.t,t:Math.min(a.t,b.t),for:Math.max(end(a),end(b))-Math.min(a.t,b.t)}];}),twos=acts.filter(a=>TWO[a.what]),moving=W.marks.length>0,T=W.T; // both hands to the heart at about the same time are the pose for two hands
  // two hands together: when each hand is on its way, and for a clap how far the palms are apart. The front arm is chosen once, when the hands begin (a clap: every time the hands are open), so it never changes while they touch
  const lag=(a,s,out)=>{const p=TWO[a.what];return(s===(a.mirror?other(p.late):p.late))!==!!(out&&p.top)?p.lag??.09:0;}, // the hand that lies on top comes last and leaves first
   together=t=>meet(twos.map(a=>{const e=a.t+long(a),on=s=>S(a.t+.10+lag(a,s),a.t+.72+lag(a,s),t)*(1-S(e+lag(a,s,1),e+.58+lag(a,s,1),t)),c=apart(a,t);return{what:a.what,mirror:!!a.mirror,L:on("L"),R:on("R"),open:c.g,front:nearer(yaw(c.from))};})),
   apart=(a,t)=>{if(a.what!=="clap")return{g:0,from:a.t+.3};const n=Math.max(1,Math.round((long(a)-.42)/CLAP)),u=(t-a.t-.72)/CLAP,k=lim(Math.round(u),0,n-1);return{g:(a.size||1)*(u<-.5||u>n-.5?1:.5-.5*Math.cos(2*Math.PI*u)),from:a.t+.72+(k-.5)*CLAP};};
  let sd=st.seed*7919+13;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const act=(what,t,len)=>{let v=0;for(const a of acts)if(a.what===what){const u=(t-a.t)/(a.for||len);if(u>0&&u<1)v+=a.size*Math.sin(Math.PI*u)**1.2;}return v;};
  // how much a hand is busy with its thing: 0..1. later = it starts that much later and stops that much earlier
  const long=a=>a.for||HOLD[a.what]||.42+a.times*(a.what==="wave"?.58:CLAP),busy=(t,names,s,later=0)=>acts.reduce((v,a)=>names.includes(a.what)&&(!s||a.arm===s)?Math.max(v,S(a.t+later,a.t+later+.45*slow(a),t)*(1-S(a.t+long(a)-later,a.t+long(a)-later+.45*slow(a),t))):v,0),slow=a=>a.what==="show"?2.2:1, // a thing is shown calmly: it takes about a second
   USES=Object.keys(USE),OTHERS=Object.keys(ARM).filter(n=>!USE[n]&&n!=="carry"),free=(t,s)=>1-busy(t,OTHERS,s),down=t=>typing?-32:Math.min(...["L","R"].flatMap(s=>USES.map(n=>USE[n][2]*busy(t,[n],s)*free(t,s)))); // free: the arm shows or waves, so it is not at the mouth or the paper
  // a pen writes four short lines, one after the other: [along the line, up the page, off the paper] in metres
  const pen=t=>{const u=t/2.3,n=Math.floor(u),q=u-n,w=1-S(.84,.88,q);return[mix(-.030,.030,q<.86?q/.86:1-S(.86,1,q))+.0011*Math.sin(t*21)*w,.022-.0105*(((n%4)+4)%4+S(.86,1,q)*(((n%4)+4)%4===3?-3:1))+.0019*Math.sin(t*25+1)*w,.010*S(.84,.90,q)*(1-S(.95,1,q))];};
  // where the hips go: over the middle of the two feet at every landing, a little too far when they stop, then back. On a short way they arrive together with the second foot
  const mid=[];if(moving){const cur={L:W.feet.L[0].at,R:W.feet.R[0].at},m=()=>[(cur.L[0]+cur.R[0])/2,(cur.L[1]+cur.R[1])/2],h=fwd(W.way);mid.push([W.go-.02,m()]);for(const k of W.marks.slice(0,-1)){cur[k.s]=k.at;mid.push([k.land,m()]);}
   const E=[(W.feet.L.at(-1).at[0]+W.feet.R.at(-1).at[0])/2,(W.feet.L.at(-1).at[1]+W.feet.R.at(-1).at[1])/2],v=Math.min(1,st.step/st.time)*W.big;if(W.short)mid.push([W.l3-.03,add(E,h,.008*v)],[W.l3+.5,E]);else{const e=mid.pop();mid.push([e[0]-.02,add(E,h,-.045*v)],[e[0]+.28,add(E,h,.018*v)],[e[0]+.8,E]);}}
  else{const a=W.feet.L[0].at,b=W.feet.R[0].at;mid.push([0,[(a[0]+b[0])/2,(a[1]+b[1])/2]],[1,[(a[0]+b[0])/2,(a[1]+b[1])/2]]);}
  const X=curve(mid.map(([t,p])=>[t,p[0]])),Z=curve(mid.map(([t,p])=>[t,p[1]]));
  const yaw=moving?curve([[W.t0,0],...W.yaws].map(([t,a])=>[t,W.head+a])):()=>W.face;
  // which leg carries the weight while they stand: -1 right, 1 left
  const wk=[],mine=own?(moving?W.last:own.side==="L"?1:-1)*own.k:0;if(moving){const f=W.marks[0].s==="L"?-1:1;wk.push([W.t0,own?f*.6*own.k:0],[W.go,f*(W.short?.3+.5*W.big:.9)],[W.go+.6*T,f*(W.short?.2:.3)],[W.go+T,0],[W.l2,0],...(W.short?[]:[[W.l2+.2,W.last*.85]]),[W.l3+(W.short?.3:.05),own?mine:W.last*.75]);}else wk.push([-2,mine]);
  // at ease they stand on their own leg, half let go of it now and then, sometimes try the other one, and always come back
  for(let t=(moving?W.l3+.4:0)+.6+rnd(),g=moving?W.last:rnd()<.5?1:-1,n=0;t<seconds+4;t+=3.1+rnd()*1.9){const p=wk[wk.length-1][1];g=wk.length>9||!moving||rnd()<.55?-g:g;const r=.3*rnd(),d=own?2.2:0;wk.push([t+d,p],[t+d+(own?1.5:1.15),own?mine*[.35+r,1-r*.4,-.5-r,1-r*.4][n++%4]:g*(.62+r)*st.rest]);}
  const weight=curve(wk.filter((k,i)=>!i||k[0]>wk[i-1][0]));
  // the thumbs type in turns, about two taps a second, with a short pause now and then
  const taps=t=>{const q=t*2.2,n=Math.floor(q),b=(n*7+3)%11<2?0:Math.sin(Math.PI*(q-n))**2;return n%2?{L:b,R:0}:{L:0,R:b};};
  // gaze
  const looks=(plan.look?.length?plan.look:moving&&!W.short&&Math.abs(near(W.face-W.way))>20?[[-9,W.way],[W.stop-.8,W.face]]:[[0,W.face]]).map(([t,to,h])=>({t,to,h})),want=(t,at)=>{let l=looks[0];for(const k of looks)if(t>=k.t)l=k;let q=typeof l.to==="function"?l.to(t):l.to,h=l.h??(!Array.isArray(q)&&down(t)||undefined);if(Array.isArray(q)){const dx=q[0]/big-at[0],dz=q[1]/big-at[1];if(h===undefined)h=Math.atan2((q[2]??1.55*big)/big-1.55,Math.hypot(dx,dz))/R;q=Math.atan2(dx,dz)/R;}return[q,h||0];};
  // a head turn made of several steps blinks once, not at every step (or the lids flutter)
  const blinks=[];for(let i=1;i<looks.length;i++)if(!blinks.length||looks[i].t+.05-blinks.at(-1)>1.1)blinks.push(looks[i].t+.05);for(let t=.8+rnd()*2;t<seconds+1;t+=2.3+rnd()*2.4)if(!blinks.some(b=>Math.abs(b-t)<1.1))blinks.push(t);
  const N=Math.ceil((seconds+.5)*HZ),pre=HZ*2,Q=[],V=[];
  // ---- first the feet and hips, as plain functions of the time
  const legs=t=>{const up=act("tiptoe",t,.42)*22,w=weight(t),idle=!moving||t>W.l3?S(moving?W.l3:-3,(moving?W.l3:-3)+.5,t):0,l=s=>foot(W.feet[s],t,st,T,up+Math.max(0,(s==="L"?-1:1)*w-.3)*22*(own?own.heel:1)*idle);return{L:l("L"),R:l("R")};};
  // a foot that swings past the other one keeps clear of it
  const clear=(f)=>{for(const[a,b]of[["L","R"],["R","L"]])if(!f[a].floor&&f[b].floor){const d=add(f[a].at,f[b].at,-1),l=Math.hypot(...d),gap=.128;if(l<gap){const o=left(f[b].yaw),g=a==="L"?1:-1,q=dot(d,o)*g,need=Math.sqrt(Math.max(0,gap*gap-(l*l-q*q)))-q;f[a].at=add(f[a].at,o,g*Math.max(0,need)*Math.min(1,Math.min(f[a].u,1-f[a].u)*6));}}return f;};
  const hipsAt=t=>{const y=yaw(t);let p=[X(t),Z(t)],osc=0,list=0,air=0;
   if(moving&&t>W.go&&t<W.l2+.62*T){let k=-1;while(k+1<W.marks.length-1&&W.marks[k+1].land<=t)k++;const a=k<0?W.go:W.marks[k].land,nx=W.marks[k+1],b=nx&&k+1<W.marks.length-1?nx.land:a+T,u=lim((t-a)/(b-a),0,1),g=k<0?-(nx.s==="L"?1:-1):W.marks[k].s==="L"?1:-1,b0=k<1?.4*(k+1)+.2+.4*S(0,1,u):1,fade=k>=W.marks.length-2?1-S(0,.6,u):1,tw=k<0?S(0,1,u):Math.cos(Math.PI*u)*b0;
    osc=(k<0?g*tw:-g*tw)*6.5*st.hips*(k<0?.6:1)*fade*W.gait;list=-g*Math.sin(Math.PI*u)*4*st.hips*fade*W.big;air=(-Math.cos(2*Math.PI*(u-.12))*.5+.5)*fade*b0;
    if(k>=0){const P=W.marks[k].at,l=left(y);const o=dot(add(P,p,-1),l);p=add(p,l,(W.short?lim(o,-.06,.06)*W.big:o)*.42*Math.sin(Math.PI*u)*fade);}}
   const w=weight(t),l=left(y);p=add(p,l,w*st.stand*.66);list+=-w*4.4;
   const go=(moving?S(W.go-.1,W.go+.4,t)*(1-S(W.stop,W.stop+.35,t)):0)*W.big;if(own)osc+=w*own.yaw*(1-go);return{p,y,osc,list,w,go,z:.012*act("tiptoe",t,.42)*4-.004-go*(.030*(1-air)*st.bounce-.002)-.012*act("laugh",t,1.1)};};
  const dz=[];for(let i=-pre;i<N;i++){const t=i/HZ,h=hipsAt(t),top=.7203*mix(.9984,.9955,Math.max(h.go,Math.min(1,3*act("tiptoe",t,.42)))),f=clear(legs(t));let z=h.z;for(const s of["L","R"]){const g=s==="L"?1:-1,o=left(h.y+h.osc),j=add(h.p,o,g*.085),d=Math.hypot(f[s].at[0]-j[0],f[s].at[1]-j[1]),lift=-g*.085*Math.sin(h.list*R);z=Math.min(z,f[s].z+Math.sqrt(Math.max(.01,(f[s].floor?top:.7197)**2-d*d))-.817-lift);}dz.push(z);Q.push({t,h,f});}
  // the hips may never be higher than the legs allow: take the lowest value nearby, then make it smooth
  const near_=moving?4:5,wide=moving?7:9,low=dz.map((_,i)=>{let v=1;for(let k=-near_;k<=near_;k++)v=Math.min(v,dz[lim(i+k,0,dz.length-1)]);return v;}),smooth=low.map((_,i)=>{let v=0,w=0;for(let k=-near_;k<=near_;k++){const g=Math.exp(-k*k/wide);v+=g*low[lim(i+k,0,low.length-1)];w+=g;}return v/w;});
  // ---- then everything that hangs on the hips, on springs
  const sp=(x)=>({x,v:0}),pull=(q,to,w,z)=>{q.v+=((to-q.x)*w*w-2*z*w*q.v)/HZ;q.x+=q.v/HZ;return q.x;},vec=a=>a.map(r=>r.map(sp));
  const lean=sp(0),head=sp(0),chest=sp(0),nod=sp(0),tilt=sp(0),hairX=sp(0),hairY=sp(0),arm={L:vec(HANG),R:vec(HANG)},curl={L:sp(1),R:sp(1)},open={L:sp(0),R:sp(0)},clav={L:[sp(0),sp(0)],R:[sp(0),sp(0)]},goal={L:sp(0),R:sp(0)},eyes={L:sp(0),R:sp(0)},tip={L:sp(0),R:sp(0)},bag={L:{...sp(0),old:0},R:{...sp(0),old:0}};let vf=0,vy=0,old=null,hy=0,kept=0;
  // a head never rests half way between the three quarter view and the side view (41 to 57 degrees): it goes on to the nearer one, and stays with it
  const settle=a=>{const v=near(a),m=Math.abs(v);if(m<=40||m>=58){kept=0;return a;}if(!kept)kept=m<49?40:58;else if(kept===40&&m>53)kept=58;else if(kept===58&&m<45)kept=40;return a+Math.sign(v)*(kept-m);};
  for(let i=0;i<Q.length;i++){const q=Q[i],{t,h,f}=q,a=Q[Math.max(0,i-3)],b=Q[Math.min(Q.length-1,i+3)],dt=(Math.min(Q.length-1,i+3)-Math.max(0,i-3))/HZ,F=fwd(h.y),vx=(b.h.p[0]-a.h.p[0])/dt,vz=(b.h.p[1]-a.h.p[1])/dt,speed=vx*F[0]+vz*F[1],acc=i?(speed-vf)*HZ:0,yr=(b.h.y-a.h.y)/dt;vf=speed;vy=mix(vy,lim(acc,-6,6),.12);
   const at=[h.p[0],h.p[1]],g0=want(t,at)[0],g=want(t-.07,at),rel=near(g[0]-h.y),goal1=settle(h.y+lim(rel*.88,-66,66))-h.y;if(!i){head.x=goal1;chest.x=head.x*.28;hy=head.x;}
   const quick=9*st.head**.3;pull(head,head.x+lim(goal1-head.x,-60,60),quick,.86);
   // a long look takes longer: over 140 degrees a second, with the turn of the body in it, a neck brakes. So a head turns at most 8 degrees in one picture (tools/check-film.js) and nobody has to cut a look in two
   const over=Math.abs(head.v+yr)-140;if(over>0&&head.v*(head.v+yr)>0)head.v-=Math.sign(head.v)*Math.min(Math.abs(head.v),over*Math.min(1,90/HZ));pull(chest,head.x*.30,6,.9);const hr=head.v+yr;
   pull(lean,mix(st.lean,Math.max(2.8,st.lean),ease)*speed/1.0+1.5*vy*st.bounce**.5,8.5,.5);
   pull(nod,-g[1]*.7+Math.min(7,Math.abs(hr)*.03)+13*act("nod",t,.5)-11*act("chin",t,.75)-9*act("laugh",t,1.1)-10*busy(t,["drink"],"",.65)+4*busy(t,["eat"],"",.2)+Math.sin(t*1.1+st.seed)*.8,13,.75);
   const calm=own?own.k*(1-h.go):0;pull(tilt,mine*calm*(own?.tilt||0)+acts.filter(a=>a.what==="tilt"&&t>a.t&&t<a.t+(a.for||2)).reduce((v,a)=>v+a.size*9,0)-h.w*(2.2-1.2*ease)+Math.sin(t*.7+st.seed*2)*1.0-lim(hr*.02,-4,4),7,.7);
   pull(hairX,lim(hr*.00022,-.05,.05)-lim(vy*.0,0,0),11,.28);pull(hairY,lim(speed*.012+vy*.008,-.004,.035),10,.3);
   // arms
   const reach=(s)=>lim(dot(add(f[s].at,h.p,-1),F)/(.5*st.step),-1.2,1.2)*h.go;
   for(const s of["L","R"]){const o=s==="L"?"R":"L",sg=s==="L"?1:-1,r=reach(o),sw=st.arms*r*(called(s)==="bag"?.55:1),[a1,a2,a3]=!own?[0,0,0]:(sg*mine>0?own.near:own.far).map(v=>v*calm);
     // walking: the arm swings as far back as forward. The elbow bends when it comes to the front and is almost straight behind
     let U=[mix(1+16*sw,1-6.5*h.go+(27-8.5*Math.min(1.1,st.arms))*sw,ease)-2.2*vy*h.go+sg*lim(yr*.035,-7,7)-.25*lean.x+a1,-16+Math.min(5,Math.abs(yr)*.02)+1.2*Math.sin(t*1.75)*.4+a2,sg*0],E=[-3+mix(h.go*17+8*Math.max(-.6,sw),h.go*(8+30*lim((sw+1)/2,0,1)**1.6),ease)-.02*arm[s][0][0].v+a3,-13,20*(1-.6*h.go)],P=[-.02*arm[s][0][0].v-.015*arm[s][1][0].v-ease*h.go*(3+5*S(-.3,.9,sw)),9*h.go*S(-.2,.9,sw),0],k=0,c=.75+(.05*h.go+.05*r)*(1-ease),wide=0,cl=[0,0];
    for(const a of acts)if(ARM[a.what]&&(a.arm===s)){const both=a.what==="heart"&&s==="R"&&acts.some(b=>b.what==="heart"&&b.arm==="L"&&Math.abs(b.t-a.t)<1.5),A=both?HEART2:ARM[a.what],Tw=a.what==="wave"?.58:.46,len=long(a),e=a.t+len,q=slow(a),on=(d,x)=>S(a.t+d*q,a.t+(d+.36)*q,t)*(1-S(e+x*q,e+(x+.46)*q,t)),dip=(2.2-q)/1.2*S(a.t-.2,a.t-.05,t)*(1-S(a.t,a.t+.14,t)),w=[on(0,.05),on(.05,0),on(.12,-.03)];
     const u=(t-a.t-.34)/Tw,sway=HOLD[a.what]?0:u>0&&t<e?Math.sin(2*Math.PI*u)*(1-.42*Math.min(1,u/a.times))*Math.min(1,u*3)*S(e,e-.2,t):0,u2=u-.12,s2=HOLD[a.what]?0:u2>0&&t<e+.05?Math.sin(2*Math.PI*u2)*(1-.42*Math.min(1,u2/a.times)):0,[am,...tip]=a.what==="wave"?[20,2,12]:[8,6,13]; // a real wave: the elbow stays almost still, the hand tips from upright to 40 degrees towards the head, one wave in .6 s
     U=U.map((v,j)=>mix(v,A[0][j],w[0])+(j===0?-5:j===1?-3:0)*dip);U[1]+=sway*-2.5*w[0];E=E.map((v,j)=>mix(v,A[1][j]+(j===0?sway*am*a.size:0),w[1])-(j?0:5*dip));P=P.map((v,j)=>mix(v,A[2][j]+(j||HOLD[a.what]?0:tip[0]+s2*tip[1]*a.size),w[2]));k=Math.max(k,w[0]/q**2,w[1]/q**2);c=mix(c,HOLD[a.what]?.55:.12,w[2]);if(!HOLD[a.what])wide=mix(wide,1,w[2]);if(A[3])cl=cl.map((v,j)=>mix(v,A[3][j],w[0]));}
    for(const a of twos){const h=one(a.what,s,a.mirror,apart(a,t).g).arm,l=lag(a,s),o=lag(a,s,1),e=a.t+long(a),w=S(a.t+l,a.t+.56+l,t)*(1-S(e+.05+o,e+.63+o,t));U=U.map((v,j)=>mix(v,h[0][j],w));E=E.map((v,j)=>mix(v,h[1][j],w));P=P.map((v,j)=>mix(v,h[2][j],w));k=Math.max(k,w);c=mix(c,.2,w);wide=mix(wide,0,w);}
    const w=[mix(8.6,16,k),mix(10,19,k),mix(12,21,k)],z=[mix(.36,.66,k),mix(.40,.55,k),mix(.42,.5,k)];[U,E,P].forEach((v,b)=>v.forEach((to,j)=>{if(!i)arm[s][b][j].x=to;pull(arm[s][b][j],to,w[b],j===1&&b<2?Math.max(z[b],.75):z[b]);}));pull(curl[s],c,12,.7);pull(open[s],wide,12,.8);pull(clav[s][0],cl[0],14,.7);pull(clav[s][1],cl[1],14,.7);
    const g=busy(t,USES,s)*free(t,s),d=.30*g*busy(t,["drink"],s)+.70*busy(t,["drink"],s,.55);if(!i){goal[s].x=g;tip[s].x=d;}pull(goal[s],g,9,.95);pull(eyes[s],busy(t,["look","read"],s,-.3)>busy(t,["drink","eat"],s)?1:0,9,.95);pull(tip[s],d,8,.95);
    if(called(s)==="bag"){const B=bag[s],v=arm[s][0][0].v*R*.5,A=(v-B.old)*HZ+vy;B.old=v;B.v+=(-27*B.x-3.4*B.v-(i?lim(A,-6,6)*.42/.35:0))/HZ;B.x+=B.v/HZ;}} // a bag hangs on its handles and swings a little behind the hand
   const eye=near(g0-h.y)-head.x*1.0;
   V.push({x:h.p[0],z:h.p[1],y:h.y,osc:h.osc,list:h.list,dz:smooth[i],lean:lean.x,head:head.x,chest:chest.x,nod:nod.x,tilt:tilt.x,ex:lim(eye/32,-1,1),ey:lim((want(t,at)[1])*.3/20,-.6,.6),hx:hairX.x,hh:hairY.x,go:h.go,w:h.w,rest:mine*calm*(own?.turn||0),ez:calm,
    ...Object.fromEntries(["L","R"].flatMap(s=>arm[s].flatMap((r,b)=>r.map((c,j)=>[s+b+j,c.x])))),cL:curl.L.x,cR:curl.R.x,oL:open.L.x,oR:open.R.x,kL:clav.L[0].x,kR:clav.R[0].x,mL:clav.L[1].x,mR:clav.R[1].x,gL:goal.L.x,gR:goal.R.x,yL:eyes.L.x,yR:eyes.R.x,tL:tip.L.x,tR:tip.R.x,bL:bag.L.x,bR:bag.R.x});}
  const BOTH=["smile","cheek","brow","inner_brow","brow_tail","blink","squint","lid_droop"];
  // names become channels. As soon as one feeling treats left and right apart, that channel has two sides in the whole list, so everything can glide into everything
  // doubt lifts only one brow. That belongs on the near side, where we see it, so it changes sides when the head is turned to the right of the picture
  const headAt=t=>{const v=V[Math.round(lim(t*HZ+pre,0,V.length-1))];return v.y+v.head;},facing=t=>near(headAt(t)),
   held=(M,t)=>{if(M.head){const a=twos.filter(a=>TWO[a.what].head===M.head&&t>a.t-.1&&t<a.t+long(a)+1).at(-1);if(a)M.held=headAt(a.t+long(a)/2)-headAt(t);}return M;};
  const named=(plan.mood||[]).some(m=>typeof m[1]==="string"),split=(m,n)=>m[n]===undefined?m:(({[n]:v,...rest})=>({[n+".L"]:v,[n+".R"]:v*(n==="smile"?.91:1),...rest}))(m),wrote=(plan.mood||[[0,{smile:.25}]]).map(([at,m,o])=>[at,typeof m==="string"?{...Face.feeling(m,o?.size,o?.mirror??facing(at>0?at+(o?.in||.42):0)>20),...(o?.in?{in:o.in}:{})}:named&&m.smile!==undefined&&m.cheek===undefined&&m["cheek.L"]===undefined?{...m,cheek:m.smile*.62}:m]),
   mood=BOTH.filter(n=>wrote.some(m=>(n+".L")in m[1]||(n+".R")in m[1])).reduce((l,n)=>l.map(([at,m])=>[at,split(m,n)]),wrote),names=[...new Set(mood.flatMap(m=>Object.keys(m[1])))],channel=(n,t)=>{let v=0;for(const[at,m]of mood)if(m[n]!==undefined)v=mix(v,m[n],at<=0?1:S(at,at+(m.in||.42),t));return v;};
  // the elbows of arm s at t: [[list, weight], ...]. An act that comes later takes over from the one before
  const elbows=(t,s)=>{let out=typing&&ELBOW.type?[[ELBOW.type[s][1],1]]:[];for(const a of acts){const two=TWO[a.what];if(two?0:!ARM[a.what]||a.arm!==s)continue;const thing=called(s),role=two?a.mirror?other(s):s:"R",E=(ELBOW[a.what+" "+(thing==="pad"&&called(other(s))==="pen"?"under a pen":thing)]||(!thing||a.what==="write")&&ELBOW[a.what])?.[role],w=phases(a.t+(two?lag(a,s):0),a.t+long(a)+(two?lag(a,s,1):0),slow(a),t,two),all=w[0]+w[1]+w[2];if(all<=0)continue;out=out.map(([l,v])=>[l,v*(1-Math.min(1,all))]);if(E)w.forEach((v,i)=>{if(v>.001&&E[i])out.push([E[i],v]);});}return out;};
  // the cuff of a sleeve follows the hand a moment later: how many degrees it is still behind, plus = to the thumb. flat.js turns the rim of the cuff with it
  const LATE=.08,cuffs=(t,v)=>{const q=V[Math.round(lim((t-LATE)*HZ+pre,0,V.length-1))];return{L:lim(.74*(q.L20-v.L20),-15,15),R:lim(.74*(q.R20-v.R20),-15,15)};};
  function at(t){const i=lim((t*HZ)+pre,0,V.length-1),a=Math.floor(i),b=Math.min(V.length-1,a+1),k=i-a,v={};for(const n in V[a])v[n]=V[a][n]+(V[b][n]-V[a][n])*k;
   const f=clear(legs(t)),c=Math.cos(v.y*R),s=Math.sin(v.y*R),Legs={};for(const n of["L","R"]){const g=f[n],dx=g.at[0]-v.x,dz=g.at[1]-v.z;Legs[n]={ankle:[c*dx-s*dz,-s*dx-c*dz,g.z],pitch:g.p,bend:g.b,yaw:near(g.yaw-v.y)};}
   const br=Math.sin(t*(1.75-.25*ease)+st.seed)*(1+.45*ease),tw=v.chest-v.osc*(.75+.35*ease*v.go)-v.rest,low=down(t)/-32,round=low?Math.min(0,v.nod)*.18*low:0,lf=act("laugh",t,1.1)*Math.sin(t*31),high=(s=>acts.reduce((v,a)=>a.what==="wave"&&a.arm===s?Math.max(v,S(a.t+.05,a.t+.6,t)*(1-S(a.t+long(a),a.t+long(a)+.6,t))):v,0)),hiL=high("L"),hiR=high("R"),off=hiL-hiR,turnHead=v.head-tw-v.osc,low1=Rig.lowNeck(v.nod),pose={Legs,Hips:{go:[1+v.lean*.35,v.list,v.osc],move:[0,v.dz,0]},Spine:{go:[v.lean*.4+.4*br+lf*.8,-v.list*.75-AWAY*.5*off,(tw-v.osc)*.2]},Chest:{go:[v.lean*.35+lf*1.2+round,-v.list*(.62+.38*v.ez)-AWAY*.5*off,(tw-v.osc)*.8],grow:[1+.006*br,1,1+.009*br]},
    Neck:{go:[-v.lean*.4+v.nod*low1.nod,v.list*(.12+.08*v.ez)+v.tilt*low1.tilt+AWAY*.4*off,turnHead*low1.turn]},Head:{go:[-v.lean*.6+v.nod*(1-low1.nod)-round-1.2*Math.sin(v.dz*60),v.list*(.25+.2*v.ez)+v.tilt*(1-low1.tilt),turnHead*(1-low1.turn)]},Sway:[v.hx,v.hh],Open:{L:lim(v.oL,0,1),R:lim(v.oR,0,1)},Cuff:cuffs(t,v),Hold:things,Elbow:{L:elbows(t,"L"),R:elbows(t,"R")},...(twos.length?{Meet:held(together(t),t)}:{}),...(typing?{Tap:taps(t)}:{}),...(Object.keys(things).length?{Free:{L:free(t,"L"),R:free(t,"R")},Goal:{L:lim(v.gL,0,1),R:lim(v.gR,0,1)},Eyes:{L:v.yL,R:v.yR},Tip:{L:v.tL,R:v.tR},Swing:{L:.17*Math.tanh(v.bL/.17),R:.17*Math.tanh(v.bR/.17)}}:{}),...(called("L")==="pen"||called("R")==="pen"?{Pen:pen(t),On:acts.find(a=>a.what==="write"&&a.on)?.on/big||undefined}:{})};
   for(const n of["L","R"]){const q=b=>[0,1,2].map(j=>v[n+b+j]),up=S(5,50,v[n+"01"]);pose["Clavicle."+n]={go:[0,.7*br+11*up+7*act("tiptoe",t,.42)+v["k"+n]-DROP*(n==="L"?hiR:hiL)*(1-up),-lim(v[n+"00"]-3,-25,25)*.16*(1-up)+v["m"+n]]};pose["UpperArm."+n]={go:q(0)};pose["Forearm."+n]={go:q(1)};pose["Hand."+n]={go:q(2)};
    for(const[m,x,y,z]of CURL)[x,y,z].forEach((d,j)=>pose[m+(j+1)+"."+n]={go:[0,-d*v["c"+n],0]});pose["Thumb1."+n]={go:[0,-6*v["c"+n],0]};}
   // how the head turns around this moment, for a calm turn of the drawn face (Face.calm)
   const way=u=>{const j=lim(i+u*HZ,0,V.length-1),a=Math.floor(j),b=Math.min(V.length-1,a+1),q=n=>V[a][n]+(V[b][n]-V[a][n])*(j-a);return q("y")+q("head");},face={turning:TURNING.map(u=>way(u)-v.y-v.head)};for(const n of names){if(n==="in")continue;const e=channel(n,n.startsWith("cheek")?t-.075:t);if(BOTH.includes(n)){face[n+".L"]=e;face[n+".R"]=e*(n==="smile"?.91:1);}else face[n]=e;}
   if(!names.some(n=>n.startsWith("cheek")))for(const n of["L","R"])face["cheek."+n]=channel(names.includes("smile")?"smile":"smile."+n,t-.075)*.62;
   let bl=0;for(const m of blinks){const u=t-m;if(u>-.02&&u<.24)bl=Math.max(bl,u<.07?S(-.02,.06,u):1-S(.09,.24,u));}const lg=act("laugh",t,1.1);for(const[n,b]of[["blink.L",bl],["blink.R",bl*.98]]){const v=face[n]||0;face[n]=v<0?mix(v,1,b):Math.max(b,v);} // wide open eyes (minus) blink too
   if(lg>.001){for(const n of["L","R"])face["squint."+n]=Math.max(face["squint."+n]||0,.96*lg);face.mouth_open=Math.max(face.mouth_open||0,(.68+.08*Math.sin(t*15))*lg);} // a laugh: happy eyes and an open mouth
   const hi=act("hi",t,.34),hi2=act("hi",t-.16,.42),chin=act("chin",t,.75);for(const n of["L","R"]){face["brow."+n]=(face["brow."+n]||0)+.5*hi+.55*chin+.4*act("tiptoe",t,.42);face["smile."+n]=Math.min(1,mix((face["smile."+n]||0)+.3*hi2,n==="L"?.95:.88,lg));}
   face.jaw_open=(face.jaw_open||0)+.5*hi+.22*hi2;face.lip_part=(face.lip_part||0)+.3*hi2;face.mouth_wide=(face.mouth_wide||0)+.45*hi2;face.look_x=lim(v.ex+(face.look_x||0),-1,1);face.look_z=lim(v.ey+(face.look_z||0),-1,1);if(low&&v.ey<0){const d=-v.ey/.48*(typing?1:Math.min(1,low*1.25));face.look_z=mix(v.ey,-v.ey/-.48,typing?1:Math.min(1,low*1.25));for(const s of[".L",".R"]){face["blink"+s]=Math.max(face["blink"+s]||0,.45*d);face["brow"+s]=(face["brow"+s]||0)+.45*d;}face.frown=(face.frown||0)-.55*d;} // eyes on the screen: the lids come down with them
   // drinking: the lips close on the mug and the lids come down a little. Eating: the mouth opens for the bite, then it chews
   const sip=busy(t,["drink"],"",.35),bite=busy(t,["eat"],"",.25),chew=Math.max(0,...acts.filter(a=>a.what==="eat").map(a=>{const e=t-a.t-(a.for||HOLD.eat)+.15;return S(0,.2,e)*(1-S(1.5,2.1,e));}))*(.5-.5*Math.cos(t*10.5));
   if(sip)for(const s of[".L",".R"]){face["blink"+s]=Math.max(face["blink"+s]||0,.42*sip);face["smile"+s]=(face["smile"+s]||0)*(1-.8*sip);}
   if(bite||chew){face.jaw_open=(face.jaw_open||0)*(1-bite)+.42*bite*(1-S(.5,1,busy(t,["eat"],"",.62)))+.10*chew;for(const s of[".L",".R"])face["smile"+s]=(face["smile"+s]||0)*(1-.7*Math.max(bite,chew>0?.4:0));}
   if(pose.Meet?.cover)for(const s of[".L",".R"])face["blink"+s]=Math.max(face["blink"+s]||0,S(.55,.95,pose.Meet.cover)); // eyes under the hands are closed
   if(plan.talk)Talk.onto(face,plan.talk,t); // the words take the mouth; eyes, brows and smile stay
   for(const n of["L","R"])f[n]={...f[n],x:f[n].at[0]*big,y:f[n].at[1]*big};return{pose,face,turn:v.y,x:v.x*big,z:v.z*big,size:big,feet:f,raw:v};}
  return{at,landings:W.marks.map(m=>({t:m.land,x:m.at[0]*big,z:m.at[1]*big,side:m.s})),stops:moving?W.l2:0,style:st};}
 // a wave has to be seen from every side. view = where they face in the picture, 0 = to us. side(view) = the arm to take: seen from the front the far one, seen from the back the one in front
 // points(view) = the arm that shows the way. The right one, so the way stays the same way, only not where it would point straight at us or where the back hides it: there the left arm shows to the other side
 // open(pose, view, t, n) = the shoulders turn a little while they wave and the head stays, so the arm never lies on the face. t = seconds since the wave began, n = how many times
 const side=view=>{const w=near(view),D=Math.abs(w);return D>15&&w>0!==D>100?"L":"R";},points=view=>{const w=near(view);return w>45&&w<75||w>-135&&w<-105?"L":"R";};
 function open(pose,view,t,n=3){const w=near(view),c=Math.abs(near(w+pose.Spine.go[2]+pose.Chest.go[2])),k=-Math.sign(w)*(Math.abs(w)>100?Math.min(0,c-120):Math.max(0,c-60))*S(-.05,.4,t)*(1-S(.37+n*.58,.87+n*.58,t)),o={...pose};for(const[b,q]of[["Spine",.5],["Chest",.5],["Neck",-.4],["Head",-.6]])o[b]={...pose[b],go:pose[b].go.map((x,i)=>x+(i>1?k*q:0))};return o;}
 return{play,check,CHOICES,styles,rests:RESTS,curve,ARM,TWO,ELBOW,phases,meet,nearer,side,points,open};
})();
if(typeof module!=="undefined")module.exports={Act};
