// Turns real recorded movements into src/skeleton/moves-data.js, for our own skeleton.
//
//   node tools/make-moves.js <folder with the clips> [--only "wave hello,walk"] [--add] [--look "walk"] [--out file]
//
// Without --only every clip of moves-list.js must be in the folder. One new move: --only "its name" --add, then the others stay in the file letter for letter.
// --only without --add makes a file with nothing but those moves, so it needs --out: moves-data.js is never cut down by accident.
//
// The clips are positions of 18 joints, 24 pictures a second: { fps, frames, pos: { hip: [x,y,z, x,y,z, ...], ... } }, y up, one leg = 1.
// They were made from the CMU recordings: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with
// funding from NSF EIA-0196217." Only our own turned-over numbers go into the repo, never the recordings.
//
// What it does: every limb keeps the DIRECTION it had in the recording, but our own lengths. Elbows bend the way the real elbow did.
// Every foot that stands gets one fixed spot and rolls over heel, ball and toes on it; the hips follow the feet, never higher than the legs allow.
// The list MOVES below says which part of which recording is used, and the few things a recording of points cannot tell (palm, fingers, face).
const fs=require("fs"),path=require("path"),vm=require("vm");
const HERE=path.join(__dirname,"..","src","skeleton"),args=process.argv.slice(2),opt=n=>{const i=args.indexOf("--"+n);return i<0?null:args[i+1];},DIR=args[0]&&!args[0].startsWith("--")?args[0]:null;
if(!DIR){console.log("node tools/make-moves.js <folder with the clips>");process.exit(1);}
// ---- the list. at: [first, last] picture.  stand: the pictures where they just stand (to know what "straight" is for this person)
//   foreDown, foreOut: turn only the forearm, degrees down or out to the side (hands that rest on the lap, a hand that waves wider)
//   copyArm "L" = the other arm does the same as the left one (as in a mirror)
//   feet "stand" = both feet stay where they are.  Or { L: [[from, to], ...], R: ... } = when each foot stands (pictures).  loop: one round of a walk
//   a standing time may bring more: { at: [x, z] its spot, yaw: where the toes point, heel: [[picture, degrees], ...], beside: [0..1, how far] the right foot swings past the left one as recorded, up to there (a kick) }
//   armTo: { L or R: { when: [[picture, 0..1], ...], U: [x, y, z], F: [x, y, z] } } = the upper arm and the forearm point there instead (written as a left arm: x to the outside, y behind, z up; front: 0..1 how far the forearm swings forward on its way, .3 when not given)
//   ends true: the first and the last standing spot are our own way of standing, so the move begins and ends softly
//   rest: so many pictures more at the end, standing as in the last one (a landing needs time to come up again).  yaw: how much of the turn of the hips stays, a number or [[picture, number], ...]
//   again: [from, to, times] = lay this piece so many times more after itself (it has to end as it began).  settle: [[picture, 1..0], ...] how far the hips may be away from the middle of the feet
//   palm: how far the forearm is turned (plus = back of the hand up), a number or [[picture, number], ...]; open: open hand 0..1; curl: fingers 0 (straight) .. 3 (fist)
//   play: goes into the data as it is: mood, look and act as in Act.play. meet: [[name of Act.TWO, begins, is there, leaves, is gone], ...] in seconds = then both hands get the places of that pose
const MOVES=require("./moves-list.js");
// ---- small kit. Vectors [x,y,z]; turns as 3 rows of 3. The person's own space: x = their left, y = behind them, z = up
const R=Math.PI/180,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,S=(a,b,v)=>{v=lim((v-a)/((b-a)||1e-9),0,1);return v*v*(3-2*v);};
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),len=a=>Math.hypot(...a),unit=a=>{const l=len(a)||1;return a.map(v=>v/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const M3=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j])),T3=A=>[0,1,2].map(i=>[0,1,2].map(j=>A[j][i])),V3=(A,v)=>A.map(r=>dot(r,v)),I3=[[1,0,0],[0,1,0],[0,0,1]];
const spin=(axis,a)=>{const[x,y,z]=unit(axis),c=Math.cos(a),s=Math.sin(a),t=1-c;return[[t*x*x+c,t*x*y-s*z,t*x*z+s*y],[t*x*y+s*z,t*y*y+c,t*y*z-s*x],[t*x*z-s*y,t*y*z+s*x,t*z*z+c]];};
const arc=(a,b)=>{const k=cross(a,b),l=len(k),d=dot(a,b);return l<1e-7?I3:spin(k,Math.atan2(l,d));};           // the shortest turn from one direction to another
const cols=(a,b,c)=>[0,1,2].map(i=>[a[i],b[i],c[i]]),frame=(u,h)=>{const y=unit(u),x=unit(add(h,y,-dot(h,y)));return cols(x,y,cross(x,y));};
const rv=A=>{const c=lim((A[0][0]+A[1][1]+A[2][2]-1)/2,-1,1),a=Math.acos(c),v=[A[2][1]-A[1][2],A[0][2]-A[2][0],A[1][0]-A[0][1]];if(a<1e-6)return[0,0,0];if(a>3.1){const q=[0,1,2].map(i=>Math.sqrt(Math.max(0,(A[i][i]-c)/(1-c)))),m=q.indexOf(Math.max(...q));for(let i=0;i<3;i++)if(i!==m&&A[m][i]+A[i][m]<0)q[i]=-q[i];const s=dot(q,v)<0?-1:1;return unit(q).map(t=>t*a*s/R);}return unit(v).map(t=>t*a/R);}; // a turn as one arrow, degrees
const follow=(v,old)=>{const l=len(v);if(!old||l<1e-6)return v;const o=v.map(t=>t*(1-360/l));return len(sub(o,old))<len(sub(v,old))?o:v;};
// ---- our skeleton and the foot of acting.js
const ctx={console,Response,Blob,DecompressionStream,atob,TextDecoder,URL,OffscreenCanvas:class{}};vm.createContext(ctx);vm.runInContext(["rig-data.js","rig.js"].map(f=>fs.readFileSync(path.join(HERE,f),"utf8")).join("\n")+";globalThis.Rig=Rig;globalThis.D=RIG_DATA",ctx);
const bone=n=>ctx.D.bones.find(b=>b.n===n).m,U0=Array.from(bone("UpperArm.L").slice(4,7)),F0=Array.from(bone("Forearm.L").slice(4,7)),K0=unit(cross(U0,F0)),flip=v=>[-v[0],v[1],v[2]];
const LEG=.7203,TOP=LEG*.9955,HIP=.820,JOINT=.085,STAND=.098,TOE=8,FPS=24;
const roll=p=>{const c=Math.cos(p*R),s=Math.sin(p*R);return p<=0?-.05+.05*c+.099*s:.126-.126*c+.059*s;};
const high=(p,b)=>{const c=Math.cos(p*R),s=Math.sin(p*R),q=(p-b)*R;return-Math.min(.05*s-.099*c,-.126*s-.059*c-.04*Math.cos(q),-.126*s-.059*c-.04*Math.cos(q)-.079*Math.sin(q));};
const fwd=a=>[Math.sin(a*R),Math.cos(a*R)],left=a=>[Math.cos(a*R),-Math.sin(a*R)];
// ---- number rows
const blur=(a,s,ring)=>{if(!s)return a.slice();const n=a.length,w=Math.ceil(s*3),k=[];for(let i=-w;i<=w;i++)k.push(Math.exp(-i*i/(2*s*s)));return a.map((_,i)=>{let v=0,g=0;for(let j=-w;j<=w;j++){const q=lim(i+j,0,n-1);v+=k[j+w]*a[q];g+=k[j+w];}return v/g;});};
const blurV=(A,s)=>{const o=[0,1,2].map(c=>blur(A.map(v=>v[c]),s));return A.map((_,i)=>o.map(r=>r[i]));};
const track=(K,f)=>{if(typeof K==="number")return K;if(!K)return 0;if(f<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(f<=K[i][0])return mix(K[i-1][1],K[i][1],S(K[i-1][0],K[i][0],f));return K.at(-1)[1];};
const pick=(v,s,d)=>v===undefined?d:v&&typeof v==="object"&&!Array.isArray(v)?v[s]??d:v; // one value for both sides, or { L, R }
const unwrap=a=>{for(let i=1;i<a.length;i++){while(a[i]-a[i-1]>180)a[i]-=360;while(a[i]-a[i-1]<-180)a[i]+=360;}return a;},median=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2;},mean=a=>a.reduce((s,v)=>s+v,0)/a.length;

function make(name,m,log){
 const c=JSON.parse(fs.readFileSync(path.join(DIR,m.clip+".json"))),pad=8;let[a,b]=m.at;const J={},get=(j,f)=>{const q=lim(f,0,c.frames-1);const i=Math.floor(q),t=q-i,k=Math.min(c.frames-1,i+1);return[0,1,2].map(d=>mix(c.pos[j][i*3+d],c.pos[j][k*3+d],t)*LEG);};
 // 1. cut the good part. pic[i] = the picture number in the recording of our picture i. A walk is one round, laid three times after each other
 let pic=[],N;const rate=m.rate||1;
 if(m.loop){N=Math.round((b-a)/rate);for(let r=0;r<3;r++)for(let i=0;i<N;i++)pic.push([a+(b-a)*i/N,r]);}
 else{const[p,q,k]=m.again||[b,b,0],more=(q-p)*k,at=t=>t<=q?t:t-Math.min(k,Math.ceil((t-q)/(q-p)))*(q-p); // again: a piece of the recording more than once
  N=Math.round((b-a+more)/rate)+1+(m.rest||0);for(let i=-pad;i<N+pad;i++)pic.push([lim(more?at(a+i*rate):a+i*rate,m.hold===false?0:a,m.hold===false?c.frames-1:b),0]);}
 const joints=c.joints,n=pic.length,skip=m.loop?N:pad;
 const h0=get("hip",a),turn=-(m.face||0)*R,ct=Math.cos(turn),st=Math.sin(turn);let gone=[0,0,0],round=[0,0,0];
 if(m.loop){gone=sub(get("hip",b),get("hip",a));round=gone.slice();}
 // straight ahead: the way of a walk becomes exactly "to us"
 const way=m.loop?Math.atan2(gone[0],gone[2]):0,cw=Math.cos(-way+turn),sw=Math.sin(-way+turn),rot=v=>[cw*v[0]+sw*v[2],v[1],-sw*v[0]+cw*v[2]];
 for(const j of joints)J[j]=pic.map(([f,r])=>{let p=get(j,f);if(m.loop){const u=(f-a)/(b-a),e=add(sub(get(j,b),get(j,a)),round,-1);p=add(p,e,.5-u);p=add(p,round,r-1);p[1]-=round[1]*(u+r-1);}return rot(sub(p,[h0[0],0,h0[2]]));});
 if(m.smooth!==0)for(const j of joints)J[j]=blurV(J[j],m.smooth||.7);
 if(m.smoothArms)for(const j of["elL","wrL","elR","wrR","shL","shR"])J[j]=blurV(J[j],m.smoothArms);
 const G={hipL:J.hipL,hipR:J.hipR};
 // what "standing straight" is for this person: from the pictures in `stand`
 const refs=[];for(let f=(m.stand||[a,a])[0];f<=(m.stand||[a,a])[1];f++)refs.push(Object.fromEntries(joints.map(j=>[j,rot(sub(get(j,f),[h0[0],0,h0[2]]))])));
 const own0=(v,y)=>own(v,y),own=(v,y)=>{const co=Math.cos(y*R),si=Math.sin(y*R);return[co*v[0]-si*v[2],-si*v[0]-co*v[2],v[1]];}; // world (x right, y up, z to us) to the person's own space
 const yawOf=q=>{const l=sub(q.hipL,q.hipR);return Math.atan2(-l[2],l[0])/R;},frameAt=i=>Object.fromEntries(joints.map(j=>[j,J[j][i]]));
 const pel=q=>{const y=yawOf(q),l=unit(own(sub(q.hipL,q.hipR),y)),mid=mul(add(q.hipL,q.hipR),.5),u=own(sub(q.hip,mid),y),up=unit(add(u,l,-dot(u,l)));return{y,l,up};};
 const pitchOf=v=>Math.atan2(-v[1],v[2])/R; // how far something that points up leans forward
 const cal={pel:mean(refs.map(q=>pitchOf(pel(q).up))),trunk:mean(refs.map(q=>pitchOf(own(sub(q.neck,q.hip),yawOf(q))))),head:mean(refs.map(q=>pitchOf(own(sub(q.head,q.neck),yawOf(q))))),shUp:{},shFw:{},rl:mean(refs.map(q=>{const l=pel(q).l;return Math.atan2(l[2],l[0])/R;})),th:mean(refs.map(q=>{const v=own(sub(q.neck,q.hip),yawOf(q));return Math.atan2(v[0],v[2])/R;})),hl:mean(refs.map(q=>{const v=own(sub(q.head,q.neck),yawOf(q));return Math.atan2(v[0],v[2])/R;}))};
 const lean=(v,d)=>{const co=Math.cos(d*R),si=Math.sin(d*R);return[v[0],co*v[1]+si*v[2],-si*v[1]+co*v[2]];}; // turn it back by d degrees
 const footPitch=(q,s,y)=>{const d=sub(q["toe"+s],q["ankle"+s]),f=fwd(y);return Math.atan2(-d[1],d[0]*f[0]+d[2]*f[1])/R;},footYaw=(q,s)=>{const d=sub(q["toe"+s],q["ankle"+s]);return Math.atan2(d[0],d[2])/R;};
 // 2. the body
 let yaw=unwrap(Array.from({length:n},(_,i)=>yawOf(frameAt(i))));yaw=blur(yaw,m.smoothHips??1);if(m.loop){const y=mean(yaw.slice(N,2*N));yaw=yaw.map(v=>v-y);}const yg=i=>typeof m.yaw==="object"?track(m.yaw,pic[lim(Math.round(i),0,n-1)][0]):m.yaw??1;
 const P=[];for(let i=0;i<n;i++){const q=frameAt(i),y=yaw[i],l=unit(own(sub(q.hipL,q.hipR),y)),mid=mul(add(q.hipL,q.hipR),.5),u=lean(own(sub(q.hip,mid),y),cal.pel),pp=pitchOf(unit(add(u,l,-dot(u,l)))),pr=Math.atan2(l[2],l[0])/R-(m.keepTilt?0:cal.rl);
  const side=(v,d)=>{const co=Math.cos(d*R),si=Math.sin(d*R);return[co*v[0]-si*v[2],v[1],si*v[0]+co*v[2]];};
  P.push({pitch:pp*(m.hipPitch??.8),roll:pr*(m.hipRoll??1),T:unit(side(lean(own(sub(q.neck,q.hip),y),cal.trunk),cal.th)),sh:own(sub(q.shL,q.shR),y),hd:unit(side(lean(own(sub(q.head,q.neck),y),cal.head),cal.hl)),q});}
 const pit=blur(P.map(p=>p.pitch),1),rol=blur(P.map(p=>p.roll),1);
 const out=[];let old={};const armAt={L:[],R:[]};
 const refSh={L:mean(refs.map(q=>{const y=yawOf(q),v=lean(own(sub(q.shL,q.neck),y),cal.trunk);return Math.asin(unit(v)[2])/R;})),R:mean(refs.map(q=>{const y=yawOf(q),v=lean(own(sub(q.shR,q.neck),y),cal.trunk);return Math.asin(unit(v)[2])/R;}))};
 const refFw={L:mean(refs.map(q=>{const y=yawOf(q),v=lean(own(sub(q.shL,q.neck),y),cal.trunk);return Math.asin(-unit(v)[1])/R;})),R:mean(refs.map(q=>{const y=yawOf(q),v=lean(own(sub(q.shR,q.neck),y),cal.trunk);return Math.asin(-unit(v)[1])/R;}))};
 const rx=a=>[[1,0,0],[0,Math.cos(a*R),-Math.sin(a*R)],[0,Math.sin(a*R),Math.cos(a*R)]],ry=a=>[[Math.cos(a*R),0,Math.sin(a*R)],[0,1,0],[-Math.sin(a*R),0,Math.cos(a*R)]];
 const most=(v,k)=>k?k*Math.tanh(v/k):v; // never more than k, softly
 for(let i=0;i<n;i++){const p=P[i],o={};
  const pitch=most(pit[i],m.maxHip||60),Gh=M3(ry(-rol[i]),rx(pitch)),h=V3(Gh,[0,0,1]);o.pitch=pitch;o.roll=rol[i];o.Gh=Gh;
  // the chest: the line from the hips to the neck keeps its real direction. A strong bow can be made smaller with maxBow
  let T=p.T;if(m.maxBow||m.bow){const t=pitchOf(T),t1=most(t*(m.bow||1),m.maxBow);o.less=t-t1;T=lean(T,t-t1);}T=unit([T[0]*(m.side??1),T[1],T[2]]);
  const k=dot(T,h),la=.228*k+Math.sqrt(Math.max(1e-6,.278**2-.228**2*(1-k*k))),up=unit(add(mul(T,la),h,-.228)),sh=lean(p.sh,o.less||0),x=unit(add(sh,up,-dot(sh,up))),Gc=cols(x,cross(up,x),up);o.Gc=Gc;
  const hd=unit(add(mul(V3(T3(Gc),lean(p.hd,o.less||0)),m.head??.9),[0,0,1],1-(m.head??.9)));o.nod=lim(pitchOf(hd)+(m.nod?track(m.nod,pic[i][0]):0),-30,38);o.tilt=most(Math.atan2(hd[0],hd[2])/R*(m.tilt??1)+track(m.tiltMore,pic[i][0]),16);
  for(const s of["L","R"]){const g=s==="L"?1:-1,cp=m.copyArm&&m.copyArm!==s?m.copyArm:s,own=cp===s?own0:(v,y)=>flip(own0(v,y)),q=cp===s?p.q:{neck:p.q.neck,["sh"+s]:p.q["sh"+cp],["el"+s]:p.q["el"+cp],["wr"+s]:p.q["wr"+cp]},le=(o.less||0)*pick(m.bowArms,s,1),wd=g*track(pick(m.armOut,s,0),pic[i][0])*R,out1=v=>[Math.cos(wd)*v[0]-Math.sin(wd)*v[1],Math.sin(wd)*v[0]+Math.cos(wd)*v[1],v[2]],to=m.armTo?.[cp],tw=to?track(to.when,pic[i][0]):0,aim=(v,w,out=0)=>tw?unit(v.map((x,k)=>mix(x,w[k]*(k?1:g),tw)-(k===1?out*Math.sin(Math.PI*tw):0))):v, /* on its way the forearm passes in front of the body (front: how far) */U=aim(unit(out1(lean(own(sub(q["el"+s],q["sh"+s]),yaw[i]),le))),to?.U),F0r=unit(out1(lean(own(sub(q["wr"+s],q["el"+s]),yaw[i]),le))),fd=track(pick(m.foreDown,s,0),pic[i][0]),fo=g*track(pick(m.foreOut,s,0),pic[i][0])*R,F1=lean(F0r,fd),F=aim(unit([Math.cos(fo)*F1[0]+Math.sin(fo)*F1[2],F1[1],-Math.sin(fo)*F1[0]+Math.cos(fo)*F1[2]]),to?.F,to?.front??.3),v=V3(T3(Gc),unit(lean(own(sub(q["sh"+s],q.neck),yaw[i]),cal.trunk))),lift=S(-.35,.75,U[2])*15;
   armAt[s].push({U,F,up:lim(Math.max((Math.asin(lim(v[2],-1,1))/R-refSh[cp])*(m.shrug??1),-6)+lift*(m.lift??1)+track(m.shoulders,pic[i][0]),-6,34),fw:lim((Math.asin(lim(-v[1],-1,1))/R-refFw[cp])*.7,-14,20)});}
  out.push(o);}
 // 3. the arms: upper arm and forearm keep their direction. The hinge of the elbow says how the arm is turned; for a straight arm it is taken from how the arm was lifted
 for(const s of["L","R"]){const g=s==="L"?1:-1,A=armAt[s],m1=v=>s==="L"?v:flip(v);let H=A.map(({U,F})=>{const u=m1(U),f=m1(F),c=cross(u,f),l=len(c),w=S(.12,.40,l)*(m.hinge??1),back=V3(arc(U0,u),K0);return unit(add(mul(back,1-w),unit(c),w));});H=blurV(H,m.smoothHinge??1.6).map(unit);
  // the hand hangs a little behind when the arm swings
  const Fs=A.map(q=>m1(q.F));for(let i=0;i<n;i++){const u=m1(A[i].U),f=Fs[i],hinge=H[i],psi=track(pick(m.palm,s,8),pic[i][0])*R,Gu=M3(frame(u,hinge),T3(frame(U0,K0))),k=V3(spin(f,psi),hinge),Gf=M3(frame(f,k),T3(frame(F0,K0)));
   const v=mul(sub(Fs[Math.min(n-1,i+1)],Fs[Math.max(0,i-1)]),FPS/2/rate),n1=unit(add(k,f,-dot(k,f))),e1=cross(f,n1),flop=m.flop??.035,al=lim(-dot(v,n1)*flop/R,-26,26)+track(pick(m.wrist,s,0),pic[i][0]),be=lim(-dot(v,e1)*flop/R,-14,14);
   A[i].Gu=Gu;A[i].Gf=Gf;A[i].al=al;A[i].be=be;A[i].n1=n1;A[i].e1=e1;A[i].f=f;}
  const al=blur(A.map(q=>q.al),1.1),be=blur(A.map(q=>q.be),1.1);
  for(let i=0;i<n;i++){const q=A[i],Gc=s==="L"?out[i].Gc:M3(M3([[-1,0,0],[0,1,0],[0,0,1]],out[i].Gc),[[-1,0,0],[0,1,0],[0,0,1]]);
   // clavicle as out (up) and twist (forward), in the space of the chest. go: out about y (left arm: minus), twist about z
   const Gk=M3(Gc,M3(spin([0,0,1],-q.fw*R),spin([0,1,0],-q.up*R))),Gha=M3(M3(spin(cross(q.f,q.n1),al[i]*R),spin(q.n1,be[i]*R)),q.Gf);
   const loc=[M3(T3(Gk),q.Gu),M3(T3(q.Gu),q.Gf),M3(T3(q.Gf),Gha)].map(rv);loc.forEach((v,j)=>{const id=s+j;v=follow(v,old[id]);old[id]=v;loc[j]=v;});
   out[i]["arm"+s]=[q.up,q.fw,...loc.flat()];}} // always written as if it was the left arm: the player turns the right one over
 for(let i=0;i<n;i++){let v=rv(M3(T3(out[i].Gh),out[i].Gc));v=follow(v,old.c);old.c=v;out[i].chest=v;}
 // 4. the feet
 const feet={};const idx=f=>(f-a)/rate+(m.loop?0:pad);
 const flatP={L:m.flat?.L??median(refs.map(q=>footPitch(q,"L",footYaw(q,"L")))),R:m.flat?.R??median(refs.map(q=>footPitch(q,"R",footYaw(q,"R"))))},ankle0={L:mean(refs.map(q=>q.ankleL[1])),R:mean(refs.map(q=>q.ankleR[1]))};
 const info=[];
 for(const s of["L","R"]){const g=s==="L"?1:-1,rec=J["ankle"+s];let list;
  if(m.feet==="stand")list=[[-1,n,m.swivel?{pivot:"hips"}:{}]];
  else{list=m.feet[s].map(([f,t,o])=>[f===null?-1:idx(f),t===null?n:idx(t),o]);if(m.loop){list=[-1,0,1,2,3].flatMap(r=>list.map(([f,t,o])=>[f+r*N,t+r*N,o])).filter(q=>q[1]>0&&q[0]<n);}}
  const plants=list.map(([f,t,o={}],k)=>{const i0=Math.max(0,Math.ceil(f)),i1=Math.min(n-1,Math.floor(t)),I=[];for(let i=i0;i<=i1;i++)I.push(i);const first=!m.loop&&k===0,last=!m.loop&&k===list.length-1;
   let y=o.yaw??median(I.map(i=>footYaw(frameAt(i),s)))+(o.turn||0);const ps=I.map(i=>footPitch(frameAt(i),s,y)-flatP[s]);y=lim(y,(o.yaw??-1e3),(o.yaw??1e3));
   const flat=I.filter((_,j)=>Math.abs(ps[j])<(o.near||9)),use=flat.length>1?flat:I;let spot=[0,2].map(d=>median(use.map(i=>rec[i][d]-(d?fwd(y)[1]:fwd(y)[0])*roll(lim(footPitch(frameAt(i),s,y)-flatP[s],-20,60)))));
   if(m.ends!==false&&!m.loop&&(first||last)&&o.own!==true){y=g*TOE;spot=[g*STAND,0];}
   if(o.at)spot=o.at;return{f,t,y,spot,raw:[0,2].map(d=>median(use.map(i=>rec[i][d]))),o,first,last};});
  // when one round is not perfectly straight, both feet still keep our own small distance from the line of the walk
  if(m.loop&&m.width!==undefined){const x=mean(plants.map(p=>p.spot[0]));plants.forEach(p=>p.spot[0]+=g*m.width-x);if(m.toe!==undefined)plants.forEach(p=>p.y=g*m.toe);}
  if(m.loop){const go=rot(round)[2],per=list.length/5,k=plants.length;plants.forEach((p,j)=>{const mid=plants.findIndex(q=>q.f>=N-1e-6&&((q.f-p.f)/N)%1===0);if(mid>=0){const q=plants[mid];p.spot=[q.spot[0],q.spot[1]+(p.f-q.f)/N*go];p.y=q.y;}});} // every round exactly the same
  feet[s]={plants,row:[]};}
 if(!m.loop&&m.feet!=="stand"&&m.ends!==false){const c=[0,1].map(d=>(feet.L.plants[0].raw[d]+feet.R.plants[0].raw[d])/2),k=m.step??1;for(const s of["L","R"])for(const p of feet[s].plants)if(!p.first&&!p.last&&!p.o.at)p.spot=[(p.spot[0]-c[0])*(m.stepSide??1),(p.spot[1]-c[1]-.0)*k];}
 // the middle between the feet, in the recording and for us: it says how far the hips have to move over
 const state=(s,i)=>{const L=feet[s].plants;let k=0;while(k+1<L.length&&i>=L[k+1].f)k++;const p=L[k],q=L[k+1];if(i<=p.t||!q)return{p,on:1,u:0};if(i<p.f)return{p,on:1,u:0};return{p,q,on:0,u:(i-p.t)/(q.f-p.t)};};
 const dead=(p,k)=>Math.sign(p)*Math.max(0,Math.abs(p)-k*Math.min(1,Math.abs(p)/k*1));
 const pitchAt=(s,i,y)=>{const j=lim(i,0,n-1),lo=Math.floor(j),hi=Math.min(n-1,lo+1);const f=q=>{let v=footPitch(frameAt(q),s,y)-flatP[s];return v;};let v=mix(f(lo),f(hi),j-lo);const fl=m.footStill??4;v=Math.abs(v)<fl?v*Math.abs(v)/fl:v; /* very small lifts disappear */return lim(v*(m.footPitch??1),-24,112);};
 for(const s of["L","R"]){const g=s==="L"?1:-1,rec=J["ankle"+s],recAt=i=>{const j=lim(i,0,n-1),lo=Math.floor(j),hi=Math.min(n-1,lo+1);return[0,1,2].map(d=>mix(rec[lo][d],rec[hi][d],j-lo));};let pr=[];
  const planted=(pl,i,y=pl.y)=>{const heel=pl.o.heel;let p=m.feet==="stand"&&!m.heels?0:pitchAt(s,i,y);if(pl.o.flat)p=0;if(heel)p=track(heel,i*rate+a-(m.loop?0:pad)*rate);
    if((pl.first||pl.last)&&!m.loop&&m.ends!==false&&!m.heels&&!heel){p=pl.first&&feet[s].plants.length>1?p*S(pl.t-9,pl.t-2,i):pl.last&&feet[s].plants.length>1?p*(1-S(pl.f+2,pl.f+9,i)):0;}
    p=lim(p,-22,pl.o.max??70);const f=fwd(y),b=Math.max(0,p);let at=[pl.spot[0]+f[0]*roll(p),pl.spot[1]+f[1]*roll(p)];
    if(pl.o.pivot){const f0=fwd(pl.y),B=[pl.spot[0]+f0[0]*.126,pl.spot[1]+f0[1]*.126];p=Math.max(0,p);at=[B[0]-f[0]*(.126-roll(p)),B[1]-f[1]*(.126-roll(p))];}
    return{at,h:high(p,b),p,b,y,on:1};};
  const turnOf=(pl,i)=>{const v=pl.o.pivot;if(!v)return pl.y;if(v==="hips"){const j=lim(i,0,n-1),k=Math.floor(j);return pl.y+(m.swivel??.6)*mix(yaw[k],yaw[Math.min(n-1,k+1)],j-k)*yg(j);}return track(v,i*rate+a-(m.loop?0:pad)*rate);};
  for(let i=0;i<n;i++){const e=state(s,i);let r;
   if(e.on)r=planted(e.p,i,turnOf(e.p,i));
   else{const A=planted(e.p,e.p.t,turnOf(e.p,e.p.t)),B=planted(e.q,e.q.f,turnOf(e.q,e.q.f)),ra=recAt(e.p.t),rb=recAt(e.q.f),rc=recAt(i),u=e.u,k=S(0,1,u),y=mix(A.y,B.y,S(.05,.95,u)),p0=pitchAt(s,i,y),p=mix(mix(p0+(A.p-pitchAt(s,e.p.t,A.y)),p0+(B.p-pitchAt(s,e.q.f,B.y)),k),p0,0),big=Math.min(1,len(sub(B.at,A.at))/.25);
    // beside: the foot swings as in the recording, seen from the foot that stands (a kick), and only then goes to its own spot
    const[by,far=1]=[].concat(e.q.o.beside||0),other=by&&feet.L.row[i],near=by?S(0,.25,u)*(1-S(by,1,u)):0,at=[0,1].map(d=>{const D=d*2,own=rc[D]+mix(A.at[d]-ra[D],B.at[d]-rb[D],by?S(by,1,u):k);return by?mix(own,other.at[d]+(rc[D]-J.ankleL[i][D])*far,near):own;}),b=Math.min(49,Math.max(0,p)*Math.max(1-S(0,.36,u),S(.78,1,u))),z=rc[1]+mix(A.h-ra[1],B.h-rb[1],k);
    r={at,p,b,y,h:Math.max(z,high(p,b)+(m.clear??.012)*Math.sin(Math.PI*u)**.7),on:0,u};}
   pr.push(r);}
  feet[s].row=pr;}
 // 5. the hips: over the feet as in the recording, and never higher than the legs can reach
 const wt=(s,i)=>{const e=state(s,i);return e.on?1:.002+(.5+.5*Math.cos(2*Math.PI*e.u))**1.5;},flatOf=(s,i)=>{const r=feet[s].row[i],f=fwd(r.y);return r.on?[r.at[0]-f[0]*roll(r.p),r.at[1]-f[1]*roll(r.p)]:r.at;};
 if(m.loop)for(const s of["L","R"])ankle0[s]=median(J["ankle"+s].filter((_,i)=>state(s,i).on&&Math.abs(footPitch(frameAt(i),s,state(s,i).p.y)-flatP[s])<6).map(v=>v[1]));
 const midRef=mean(refs.map(q=>(q.hipL[1]+q.hipR[1])/2)),floor0=(ankle0.L+ankle0.R)/2-(m.floor||0),kH=m.loop?1:(m.standAt||TOP-.004)/(midRef-floor0),wide=m.wide??(m.feet==="stand"||(m.ends!==false&&!m.loop)?STAND*2/Math.max(.12,mean(refs.map(q=>Math.hypot(q.ankleL[0]-q.ankleR[0],q.ankleL[2]-q.ankleR[2])))):1);
 // where the hips are above the feet when this person just stands: that becomes our own middle
 const r0=m.loop||(m.feet!=="stand"&&m.ends===false)?[0,0]:(()=>{const v=refs.map(q=>{const hip=mul(add(q.hipL,q.hipR),.5),md=mul(add(q.ankleL,q.ankleR),.5);return[hip[0]-md[0],hip[2]-md[2]];});return[mean(v.map(q=>q[0])),mean(v.map(q=>q[1]))];})(),[ks,kf]=Array.isArray(m.follow)?m.follow:[m.follow??1,m.follow??1],still=m.feet==="stand";
 const hx=[],hz=[],hh=[];for(let i=0;i<n;i++){const wL=wt("L",i),wR=wt("R",i),W=wL+wR,q=P[i].q,hip=mul(add(q.hipL,q.hipR),.5),mr=[0,2].map(d=>(q["ankleL"][d]*wL+q["ankleR"][d]*wR)/W),fl=flatOf("L",i),fr=flatOf("R",i),mo=[0,1].map(d=>(fl[d]*wL+fr[d]*wR)/W);
  const d=[hip[0]-mr[0]-r0[0],hip[2]-mr[1]-r0[1]],l=left(yaw[i]),f=fwd(yaw[i]);let dl=(d[0]*l[0]+d[1]*l[1])*ks*Math.min(1.2,wide),df=(d[0]*f[0]+d[1]*f[1])*kf;if(m.settle){const v=track(m.settle,pic[i][0]);dl*=v;df*=v;}if(still){dl=most(dl,m.sway??.07);if(!m.seat)df=most(df,.14);}
  df-=(m.back||0)*Math.sin(Math.max(0,pitchOf(out[i].Gc.map(r=>r[2])))*R); // who bows pushes the hips back
  hx.push(mo[0]+l[0]*dl+f[0]*df);hz.push(mo[1]+l[1]*dl+f[1]*df);let h=.099+(hip[1]-floor0)*kH;if(m.low){const top=.099+TOP-.004;h=top-(top-h)*m.low;}hh.push(h);}
 let X=blur(hx,m.smoothRoot??1.3),Z=blur(hz,m.smoothRoot??1.3);
 const Hh=hh.map((h,i)=>(m.height==="still"?.099+TOP-.004:h)+(m.drop?-track(m.drop,pic[i][0]):0));
 const cap=Hh.map((h,i)=>{let z=h;for(const s of["L","R"]){const g=s==="L"?1:-1,o=own([0,0,0],0),r=feet[s].row[i],j=V3(out[i].Gh,[g*JOINT,0,-.003]),y=yaw[i]*yg(i),co=Math.cos(y*R),si=Math.sin(y*R),wx=co*j[0]-si*j[1],wz=-si*j[0]-co*j[1],d=Math.hypot(r.at[0]-X[i]-wx,r.at[1]-Z[i]-wz);z=Math.min(z,r.h+Math.sqrt(Math.max(.01,(r.on?TOP:.7185)**2-d*d))-j[2]);}return z;});
 const w=2,low=cap.map((_,i)=>{let v=9;for(let k=-w;k<=w;k++)v=Math.min(v,cap[lim(i+k,0,n-1)]);return v;}),minned=m.sharp?cap:cap.map((v,i)=>Hh[i]-v<1e-6&&low[i]===v?v:v),up=blur(m.sharp?cap:low.map((v,i)=>v),m.smoothHeight??1),final=up.map((v,i)=>Math.min(v,cap[i]));
 // 6. write the rows down
 const from=skip,to=skip+N,rows={},put=(k,v,q)=>{(rows[k]=rows[k]||{q,v:[]}).v.push(v);},last=m.loop?N+1:N; // a round also gets the first picture of the next one
 for(let j=0;j<last;j++){const i=Math.min(n-1,from+j),o=out[i],F=pic[i][0];put("x",X[i],.001);put("z",Z[i],.001);put("h",final[i],.001);put("yaw",yaw[i]*yg(i),.25);put("pitch",o.pitch,.25);put("roll",o.roll,.25);o.chest.forEach((v,k)=>put("c"+k,v,.25));put("nod",o.nod,.25);put("tilt",o.tilt,.25);
  for(const s of["L","R"]){o["arm"+s].forEach((v,k)=>put("a"+s+k,v,.25));const r=feet[s].row[i];put("f"+s+0,r.at[0],.0005);put("f"+s+1,r.at[1],.0005);put("f"+s+2,r.h,.0005);put("f"+s+3,r.p,.25);put("f"+s+4,r.b,.25);put("f"+s+5,r.y,.25);put("f"+s+6,r.on?1:0,1);
   put("o"+s,track(pick(m.open,s,0),F),.02);put("k"+s,track(pick(m.curl,s,.8),F),.02);}}
 const st0=m.loop?[mean(rows.x.v.slice(0,N)),rows.z.v[0]]:[0,0];if(m.loop){for(const k of["x","fL0","fR0"])rows[k].v=rows[k].v.map(v=>v-st0[0]);for(const k of["z","fL1","fR1"])rows[k].v=rows[k].v.map(v=>v-st0[1]);}
 const go=m.loop?rot(round)[2]:0;
 const seat=m.seat?(i=>[X[i],Z[i]-.02,final[i]-.082].map(v=>+v.toFixed(3)))(Math.round((m.seat-a)/rate)+pad):null;
 // where every foot stands: [from, to, the spot under the ball of the foot, the way it points (none = it turns on the ball)]
 const stand={};for(const s of["L","R"]){const mm=v=>Math.round(v*1e4)/1e4,L=feet[s].plants.map(p=>{const f=fwd(p.y),s0=p.spot;return[p.f-skip,p.t-skip,mm(s0[0]+f[0]*.126-st0[0]),mm(s0[1]+f[1]*.126-st0[1]),...(p.o.pivot?[]:[Math.round(p.y*10)/10])].map(v=>Math.round(v*1e4)/1e4);});stand[s]=(m.loop?L.filter(q=>q[0]>=-1e-6&&q[0]<N-1e-6):L.filter(q=>q[1]>0&&q[0]<N)).map(q=>m.loop?q:[Math.max(0,q[0]),Math.min(N-1,q[1]),...q.slice(2)]);}
 if(log){console.log(name,"flat",flatP,"ankle",ankle0,"cal",JSON.stringify(cal,(k,v)=>typeof v==="number"?+v.toFixed(2):v),"kH",kH.toFixed(3),"wide",wide.toFixed(2),"go",go.toFixed(3));for(const s of["L","R"])console.log(s,feet[s].plants.map(p=>`${(p.f*rate+a-(m.loop?0:pad)).toFixed(0)}-${(p.t*rate+a-(m.loop?0:pad)).toFixed(0)} y${p.y.toFixed(0)} (${p.spot.map(v=>v.toFixed(3))})`).join("  "));}
 return{rows,frames:last,loop:!!m.loop,go,m,stand,seat};}
// ---- pack: every row is a line of letters; one letter is one small step from the picture before
const ABC=(()=>{let s="";for(let i=35;i<127;i++){const c=String.fromCharCode(i);if(!"\\`$<\"'&".includes(c))s+=c;}return s;})(),B=ABC.length,ONE=B-24;
const pack=({q,v})=>{const w=v.map(x=>Math.round(x/q));if(w.every(x=>x===w[0]))return w[0]*q===0?0:+(w[0]*q).toFixed(4);let o=0,s="";for(const x of w){const d=x-o,z=d<0?-2*d-1:2*d;o=x;if(z<ONE)s+=ABC[z];else{const y=z-ONE,h=Math.floor(y/B);if(h>=24)throw Error("step too big: "+d);s+=ABC[ONE+h]+ABC[y%B];}}return[q,s];};
const only=opt("only")?.split(","),keep=args.includes("--add"),data=keep?{...require(path.join(HERE,"moves-data.js")).MOVES_DATA.moves}:{};
if(only&&!keep&&!opt("out")){console.error("--only would throw the other moves out of moves-data.js. Give --add to keep them, or --out file for a trial.");process.exit(1);}
for(const n of only||[])if(!MOVES[n]){console.error(`No "${n}" in tools/moves-list.js`);process.exit(1);}
for(const name in MOVES){if(only&&!only.includes(name))continue;const m=MOVES[name],r=make(name,m,opt("look")===name||opt("look")==="all"),rows={};for(const k in r.rows)rows[k]=pack(r.rows[k]);
 data[name]={title:m.title,frames:r.frames,...(r.loop?{loop:1,go:+r.go.toFixed(4)}:{ease:m.ease||[.35,.45]}),...(r.seat?{seat:r.seat}:{}),...(m.play||{}),stand:r.stand,rows};}
const file=opt("out")||path.join(HERE,"moves-data.js"),text=`// Made by tools/make-moves.js, never by hand. Real movements, turned over to our own skeleton. Play them with moves.js.
// The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
// These motion clips come from the CMU Graphics Lab Motion Capture Database. You may include them in products you sell. You may not resell the motion data directly, even in converted form.
const MOVES_DATA=${JSON.stringify({fps:FPS,abc:ABC,one:ONE,moves:data}).replace(/\},"(?=[a-z ,-]+":\{"title)/g,'},\n"')};
if(typeof module!=="undefined")module.exports={MOVES_DATA};
`;
fs.writeFileSync(file,text);console.log(Object.keys(data).length,"moves,",Math.round(text.length/1024),"KB ->",file);
