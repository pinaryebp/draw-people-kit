// Movements put together, and movements you make yourself. Load rig-data.js, rig.js and acting.js first (for walkThen also moves-data.js and moves.js), then this file.
//
//   const sam = Keys.walkThen(who, { from: [-1.6, -.4], to: [0, 0], face: 0 }, [[0, "wave hello"]], 8);   // walks in, stands, then a recorded move
//   const ada = Keys.over(Act.play({ size: who.tall, walk: { face: 40 } }, 6), [                          // Act moves her, and your poses go on top
//     [1.0, {}],                                                                                          // from here on ...
//     [1.8, { hips: [0, -.13, -.38], back: [48, 0, 0], hands: { L: [.17, .38, .36], R: [-.17, .38, .36] } }], // ... she goes down to the box
//     [3.0, { hips: [0, .03, 0], back: [-8, 0, 0], hands: { L: [.17, .29, .98], R: [-.17, .29, .98] } }, "out"], // ... and lifts it
//     [4.5, { free: true }]], 6);                                                                         // and Act has her again
//   sam.at(seconds), ada.at(seconds)      // the same as Act.at and Moves.at, so Flat.person and Rig.draw take it as it is
//
// A key is [second, pose, how]. A pose only says what changes. What it leaves out stays as in the key before it.
// Metres are those of a person of size 1 (about 1.7 m tall), degrees as everywhere. Every place is [to their own left, to their front, up].
//   hips    [left, front, up]        moved away from where the plan has them. The knees follow by themselves
//   back    [forward, left, turn]    added to the plan, over the pelvis, the back and the ribs.   head  the same, for the neck and the head
//   hands   { L: [left, front, up], R: [...] }   where the wrist is: left and front from the hips, up from the floor. The arm follows. null = the arms of the plan again
//   elbow   0..1  how far the elbows go out (.3)        open   0..1  the fingers: 0 = at rest, 1 = open (.2)
//   foot    { L: { on: [left, front, up], tip, turn }, R: ... }   moved away from where that foot stood just before the first key with a foot.
//           tip: minus = toes up, plus = heel up. "plan" = the feet of the plan again
//   free    true: the whole body goes back to the plan
// how: "both" slow start and slow end (as if left out), "in" slow start (something falls), "out" slow end (something is caught or lifted), "line"
//
// go.missed    the hands that could not get there: [{ t, side, by: metres }]. Empty is good. Then look at Joints.wrong(pose) or run tools/check-joints.js
// The rules for keys that look alive: docs/movement-for-a-story.md
const Keys=(()=>{
 const soft=Rig.soft,mix=Rig.mix,mixV=(a,b,w)=>a.map((v,i)=>v+(b[i]-v)*w),EASE={both:u=>u*u*(3-2*u),in:u=>u*u,out:u=>1-(1-u)*(1-u),line:u=>u};
 const POSE=["hips","back","head","hands","elbow","open","foot","free"],FOOT=["on","tip","turn"];

 // ---- from pose a to pose b, w = 0..1. The bones and the legs glide, and so does every number about the hands. What a hand holds comes from b
 const BONES=new Set(Rig.bones),glide=(p,q,w)=>typeof p==="number"&&typeof q==="number"?p+(q-p)*w:Array.isArray(p)&&Array.isArray(q)&&p.length===q.length?q.map((v,i)=>glide(p[i],v,w)):p&&q&&typeof p==="object"&&typeof q==="object"&&!Array.isArray(q)?Object.fromEntries(Object.entries(q).map(([k,v])=>[k,glide(p[k],v,w)])):q;
 function mixPose(a,b,w){const o=Rig.blend(a,b,w);for(const k in o)if(!BONES.has(k)&&k!=="Elbow"){if(b[k]===undefined)delete o[k];else o[k]=k==="Hold"?b[k]:glide(a[k],b[k],w);}return o;}

 // ---- somebody walks in and stands, then recorded moves: [[seconds after they stand, "wave hello", { arm: "L" }], ...]. more = look, mood, hold ... for the whole time
 // The two parts change over when the last foot is down. A walk ends with the feet a little apart, one before the other, and a move begins with them side by side:
 // so each foot takes a very small step of its own, one after the other. Without that the feet slide over the floor, or the whole person jumps
 const CHANGE=.7;
 function walkThen(who,walk,moves,seconds,more={}){
  const same={size:who.tall,style:"calm",rest:0,...more},a=Act.play({...same,tune:{seed:3,stand:.098,toe:8},walk},seconds),last=a.landings.at(-1),go=(last?last.t:0)+.1,first=last?.side==="L"?"R":"L";
  const b=Moves.play({...same,tune:{seed:3},at:walk.to,face:walk.face||0,moves:moves.map(([t,...m])=>[go+CHANGE+t,...m])},seconds),near=(p,q)=>p+(((q-p+180)%360+360)%360-180);
  const turnBy=(p,a)=>{const c=Math.cos(a*Math.PI/180),n=Math.sin(a*Math.PI/180);return[c*p[0]-n*p[1],-n*p[0]-c*p[1]];},spot=(q,p)=>{const[x,z]=turnBy(p,q.turn);return[x*q.size+q.x,z*q.size+q.z];};
  return{...a,stands:go+CHANGE,at(t){const w=soft(go,go+CHANGE,t);if(w<=0)return a.at(t);const q=b.at(t);if(w>=1)return q;
   const p=a.at(t),o={...q,x:mix(p.x,q.x,w),z:mix(p.z,q.z,w),turn:mix(p.turn,near(p.turn,q.turn),w),pose:mixPose(p.pose,q.pose,w)};
   for(const s of["L","R"]){const A=p.pose.Legs[s],B=q.pose.Legs[s],from=go+(s===first?0:CHANGE/2),k=soft(from,from+CHANGE/2,t),up=Math.sin(Math.PI*k),[x,z]=mixV(spot(p,A.ankle),spot(q,B.ankle),k),far=Math.hypot(...spot(p,A.ankle).map((v,i)=>v-spot(q,B.ankle)[i])),lift=Math.min(1,far/.02)*up;
    const[l,f]=turnBy([(x-o.x)/o.size,(z-o.z)/o.size],o.turn),yaw=mix(p.turn+A.yaw,near(p.turn+A.yaw,q.turn+B.yaw),k)-o.turn; // the turn is its own way back
    o.pose.Legs[s]={ankle:[l,f,mix(A.ankle[2],B.ankle[2],k)+.022*lift],pitch:mix(A.pitch,B.pitch,k)+4*lift,yaw,bend:mix(A.bend||0,B.bend||0,k)};}
   return o;}};}

 // ---- the arm for a hand that must be at a spot [left, front, up] of this pose. Small steps downhill from a good start, so the elbow always hangs down and out. Gives { upper, fore, miss }
 function reach(pose,s,to,out=.3){
  const g=s==="L"?1:-1,U="UpperArm."+s,F="Forearm."+s,p={...pose};let q=[20,-10,-50,80],miss=0;
  const cost=q=>{p[U]={go:[q[0],q[1],q[2]]};p[F]={go:[q[3],-9,0]};const[h,e,sh]=Rig.where(p,"Hand."+s,F,U).map(b=>b.at);miss=Math.hypot(h[0]-to[0],h[1]+to[1],h[2]-to[2]);return miss+.06*Math.abs((e[0]-sh[0])*g-.28*out)+.0002*Math.abs(q[2]+45);};
  let best=cost(q);for(let d=24;d>.3;d*=.6)for(let n=0,ok=1;ok&&n<12;n++){ok=0;for(let i=0;i<4;i++)for(const k of[d,-d]){const z=[...q];z[i]+=k;if(z[3]<4||z[3]>140||z[0]>120||z[0]<-45||z[1]<-35||z[1]>75||z[2]<-80||z[2]>50)continue;const v=cost(z);if(v<best-1e-5){best=v;q=z;ok=1;}}}
  cost(q);return{upper:[q[0],q[1],q[2]],fore:[q[3],-9,0],miss};}

 // ---- own key poses on top of a plan. go = Act.play(...), Moves.play(...) or Keys.walkThen(...)
 const START={hips:[0,0,0],back:[0,0,0],head:[0,0,0],elbow:.3,open:.2};
 function wrong(list){
  if(!Array.isArray(list)||!list.length)throw Error("Keys.over needs a list of keys: [[second, { hips, back, hands ... }], ...].");
  list.forEach(([t,p,how],i)=>{const at=`key ${i+1} (${t} s)`,three=(v,n)=>{if(!Array.isArray(v)||v.length!==3||v.some(q=>typeof q!=="number"||!isFinite(q)))throw Error(`${n} in ${at} needs three numbers, it is ${JSON.stringify(v)}.`);};
   if(typeof t!=="number"||i&&!(t>list[i-1][0]))throw Error(`The second of ${at} must be a number and later than the key before it.`);
   if(how)Rig.oneOf(how,Object.keys(EASE),"way to go to a key");for(const n in p||{})Rig.oneOf(n,POSE,"part of a key pose");
   for(const n of["hips","back","head"])if(p?.[n])three(p[n],n);
   if(p?.hands){for(const s of["L","R"])if(!p.hands[s])throw Error(`hands in ${at} needs both hands, { L: [left, front, up], R: [...] }. ${s} is missing.`);else three(p.hands[s],"hands."+s);}
   if(p?.foot&&typeof p.foot!=="string")for(const s in p.foot){Rig.oneOf(s,["L","R"],"foot");for(const n in p.foot[s])Rig.oneOf(n,FOOT,"word for a foot");if(p.foot[s].on)three(p.foot[s].on,"foot."+s+".on");}
   else if(p?.foot)Rig.oneOf(p.foot,["plan"],"word for foot");});}
 function over(go,list){
  wrong(list);const K=list.map(([t,p,how])=>({t,p:p||{},how:how||"both"}));
  // a pose keeps what the keys before it said
  let so={...START,foot:null,hands:null};const all=K.map(({p})=>{const{foot,...rest}=p;so={...so,...rest,free:!!p.free};if(foot)so.foot=foot==="plan"?null:{...so.foot,...foot};return so;});
  const first=K.findIndex(k=>k.p.foot),base=go.at(first<0?K[0].t:K[Math.max(0,first-1)].t),missed=[];
  const body=(b,v)=>{const p={...b},add=(n,g)=>{p[n]={...b[n],go:b[n].go.map((x,i)=>x+g[i])};};
   add("Hips",[v.back[0]*.25,v.back[1]*.2,0]);add("Spine",[v.back[0]*.4,v.back[1]*.4,v.back[2]*.2]);add("Chest",[v.back[0]*.35,v.back[1]*.4,v.back[2]*.8]);add("Neck",v.head.map((x,i)=>x*[.4,.6,.38][i]));add("Head",v.head.map((x,i)=>x*[.6,.4,.62][i]));return p;};
  const arms=all.map((v,i)=>{if(!v.hands||v.free)return null;const b=body(go.at(K[i].t).pose,v),low={...b,Hips:{...b.Hips,move:[0,b.Hips.move[1],0]}};
   return Object.fromEntries(["L","R"].map(s=>{const[l,f,u]=v.hands[s],a=reach(low,s,[l,f,u-v.hips[2]],v.elbow);if(a.miss>.03)missed.push({t:K[i].t,side:s,by:+a.miss.toFixed(3)});return[s,a];}));});
  return{...go,missed,at(t){const s=go.at(t);if(t<=K[0].t&&all[0].free)return s;
   let i=0;while(i+1<K.length&&t>=K[i+1].t)i++;const j=Math.min(i+1,K.length-1),A=all[i],B=all[j],u=i===j?1:t<=K[i].t?0:EASE[K[j].how]((t-K[i].t)/(K[j].t-K[i].t)),on=mix(A.free?0:1,B.free?0:1,u);if(on<=0)return s;
   const zero=v=>v.free?START:v,a=zero(A),b=zero(B),v=Object.fromEntries(["hips","back","head"].map(n=>[n,mixV(a[n],b[n],u)])),pose=body(s.pose,v);
   pose.Hips={...pose.Hips,move:[v.hips[0],s.pose.Hips.move[1]+v.hips[2],v.hips[1]]};pose.Open={...s.pose.Open};if(s.pose.Elbow)pose.Elbow={...s.pose.Elbow};
   for(const n of["L","R"]){const plan={upper:s.pose["UpperArm."+n].go,fore:s.pose["Forearm."+n].go},p=arms[i]?.[n],q=arms[j]?.[n];if(!p&&!q)continue;const w=mix(p?1:0,q?1:0,u);if(pose.Elbow)pose.Elbow[n]=Rig.elbows(pose.Elbow,null,w)[n]; // an arm of your own keys does not take the elbow turn of the act with it
    pose["UpperArm."+n]={go:mixV((p||plan).upper,(q||plan).upper,u)};pose["Forearm."+n]={go:mixV((p||plan).fore,(q||plan).fore,u)};pose["Hand."+n]={go:mixV(s.pose["Hand."+n].go,[0,0,0],w)};pose.Open[n]=mix(s.pose.Open?.[n]||0,mix(a.open,b.open,u),w);}
   // the feet: from where they stood before the first key with a foot
   const mine=v=>v.foot&&!v.free?1:0,w=first<0?0:mix(i>=first?mine(A):0,j>=first?mine(B):0,u);
   if(w>0){pose.Legs={};for(const n of["L","R"]){const g=s.pose.Legs[n],h=base.pose.Legs[n],p=A.foot?.[n]||{},q=B.foot?.[n]||{},to=mixV(p.on||[0,0,0],q.on||[0,0,0],u),tip=mix(p.tip||0,q.tip||0,u),yaw=h.yaw+mix(p.turn||0,q.turn||0,u);
    pose.Legs[n]={ankle:mixV(g.ankle,[h.ankle[0]+to[0],h.ankle[1]-to[1],h.ankle[2]+to[2]],w),pitch:mix(g.pitch,h.pitch*(i<first?1-u:0)+tip,w),yaw:mix(g.yaw,yaw,w),bend:mix(g.bend||0,Math.max(0,tip),w)};}}
   return{...s,pose};}};}
 return{over,walkThen,mixPose,reach,soft};
})();
if(typeof module!=="undefined")module.exports={Keys};
