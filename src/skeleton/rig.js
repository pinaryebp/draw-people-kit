// A whole 3D person with bones: 51 joints and 15 hidden helpers under them, every finger, 17 face controls. Right from every side, walks without sliding feet.
// The body is "Rowan", made by ChatGPT in Blender. Load rig-data.js first, then this file.
//
//   await Rig.ready;
//   Rig.draw(ctx, { x, y, size: 330, turn: 30, pose: Rig.stand(seconds), face: { "smile.L": .6, "smile.R": .55 }, look: { hair: "long" } });
//
// x, y    the spot on the floor between the feet, in pixels.   size  pixels for one metre (a person is about 1.75 m)
// turn    degrees, + = to the right of the picture, 180 = the back.   above  camera a little higher, degrees.   flat 0..1  no shadows
// LOOK    hair "bun" | "short" | "long" | "hijab"; colours as "#rrggbb": skin, hairColour, scarf, brows, iris, lips, top, trousers, shoes;
//         slim 0..1; freckles false; hide "Lace|Freckle" (any part names, see Rig.parts)
// FACE    blink.L blink.R smile.L smile.R cheek.L cheek.R jaw_open lip_part lip_round mouth_wide frown (0..1), brow.L brow.R
//         inner_brow.L inner_brow.R look_x look_z (-1..1). L and R are the person's own left and right.
//         "oh" = jaw_open + lip_round, "ee" = mouth_wide + lip_part. The cheeks follow a smile a moment later.
// POSE    { "UpperArm.L": { go: [forward, out, twist] }, ... } in degrees, seen from the person (names: Rig.bones). Knees bend with
//         a minus number, elbows with a plus. Straight Blender numbers also work: { Head: [nod, turn, tilt] }
// ACTING  Rig.stand(seconds) breathes; Rig.walk(double steps so far, 0..1 how big); Rig.blend(poseA, poseB, 0..1);
//         Rig.clip("Hello" | "Portrait", frame 0..210, 25 a second) = { pose, face };
//         For people who walk, stop, look and wave with real weight, use acting.js: Act.play(plan, seconds)
// FEET    pose.Legs = { L: { ankle: [x, y, z], pitch, yaw, bend }, R: {...} } puts the feet on exact spots (metres, person's own space:
//         x to their left, y behind them, z up); hips stay where the pose has them and the knees follow. pose.Sway = [to their left,
//         backwards] in metres makes long hair lag behind. Rig.where(pose, "Hand.L", ...) = where bones are: [{ at, along, m, rest }]
//         Rig.steps(frames, i => ({ pose, turn })) = [right, towards us, up] in metres for every frame, so the feet stay on the floor
const Rig=(()=>{
 const D=RIG_DATA,B=D.bones,at={};B.forEach((b,i)=>at[b.n]=i);
 // ---- small matrix kit: 16 numbers, column by column
 const mul=(a,b)=>{const o=new Float64Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;};
 const inv=(m)=>{const o=new Float64Array(16);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*4+j]=m[j*4+i];for(let r=0;r<3;r++)o[12+r]=-(o[r]*m[12]+o[4+r]*m[13]+o[8+r]*m[14]);o[15]=1;return o;}; // bones never stretch at rest
 const local=(e,s,t)=>{const[a,b,c]=e,A=Math.cos(a),X=Math.sin(a),C=Math.cos(b),Y=Math.sin(b),E=Math.cos(c),Z=Math.sin(c);
  return[C*E*s[0],C*Z*s[0],-Y*s[0],0,(X*Y*E-A*Z)*s[1],(X*Y*Z+A*E)*s[1],X*C*s[1],0,(A*Y*E+X*Z)*s[2],(A*Y*Z-X*E)*s[2],A*C*s[2],0,t[0],t[1],t[2],1];};
 const rest=B.map(b=>Float64Array.from(b.m)),back=rest.map(inv),step=B.map((b,i)=>b.p<0?rest[i]:mul(back[b.p],rest[i]));
 D.mats.push({n:"Cloth | Scarf",c:[.62,.36,.30],r:.8});const HAIR=D.mats.findIndex(m=>m.n==="Hair | Copper"),SCARF=D.mats.length-1;
 const grid=(n,rows,cols,m,ring)=>({n,rows,cols,m,ring,v:rows*cols,t:(rows-1)*(ring?cols:cols-1)*2,made:1});
 D.parts.push(grid("Made | Scarf head",44,72,SCARF,1),grid("Made | Scarf neck",40,72,SCARF,1),grid("Made | Long hair",40,64,HAIR,0));
 let N=0,T=0;const P=D.parts;for(const p of P){p.o=N;p.f=T;N+=p.v;T+=p.t;}
 const base=new Float32Array(N*3),bent=new Float32Array(N*3),out=new Float32Array(N*3),nor=new Float32Array(N*3),tri=new Uint32Array(T*3),J=new Uint8Array(N*4),W=new Float32Array(N*4),tint=new Float32Array(N*3),col=new Float32Array(N*4),eye=new Float32Array(N*2);
 const ready=(async()=>{
  const z=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0)),buf=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
  for(const p of P){if(p.made)continue;
   const a=new Int16Array(buf,p.p,p.v*3),l=[0,0,0];for(let i=0;i<p.v*3;i++){l[i%3]+=a[i];base[p.o*3+i]=l[i%3]/16000;}
   const t=new Uint16Array(buf,p.i,p.t*3);let q=0;for(let i=0;i<p.t*3;i++){q=(q+t[i])&65535;tri[p.f*3+i]=p.o+q;}
   if(p.b!==undefined)for(let i=0;i<p.v;i++){J[(p.o+i)*4]=p.b;W[(p.o+i)*4]=1;}
   else{J.set(new Uint8Array(buf,p.j,p.v*4),p.o*4);const w=new Uint8Array(buf,p.g,p.v*4);for(let i=0;i<p.v*4;i++)W[p.o*4+i]=w[i]/255;}
   if(p.s!==undefined){p.calm=Float32Array.from(new Uint8Array(buf,p.s,p.v),v=>v/255);const n=Array.from({length:p.v},()=>new Set()),t=k=>tri[p.f*3+k]-p.o;for(let q=0;q<p.t*3;q+=6)[t(q),t(q+1),t(q+2),t(q+5)].forEach((a,i,Q)=>{const b=Q[(i+1)%4];n[a].add(b);n[b].add(a);});p.next=new Uint16Array(n.reduce((a,x)=>a+x.size,0));p.from=new Uint32Array(p.v+1);let k=0;n.forEach((x,i)=>{for(const j of x)p.next[k++]=j;p.from[i+1]=k;});}
   if(p.c){const c=new Uint8Array(buf,p.c,p.v*3);for(let i=0;i<p.v*3;i++)tint[p.o*3+i]=(c[i]/255)**2.2;}
   for(const k in p.k||{}){const[n,i,d,s]=p.k[k];p.k[k]={i:new Uint16Array(buf,i,n),d:new Int16Array(buf,d,n*3),s};}
  }
  for(const c in D.clips)for(const k in D.clips[c].tracks)D.clips[c].tracks[k]=new Float32Array(buf,D.clips[c].tracks[k],D.clips[c].frames);
  make();slimmer();
 })();
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),soft=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v);},mix=(a,b,t)=>a+(b-a)*t;
 // ---- cloth and hair that lie on the body: look from a middle point in every direction, and stay a little outside of what is there
 function around(names,mid,toRow,rows,cols,smooth){let g=new Float32Array(rows*cols);
  for(const p of P)if(!p.made&&names.test(p.n))for(let i=p.o;i<p.o+p.v;i++){const[r,c,d]=toRow(base[i*3]-mid[0],base[i*3+1]-mid[1],base[i*3+2]-mid[2]);const y=Math.round(r*(rows-1)),x=(Math.round(c*cols)+cols)%cols;if(y>=0&&y<rows)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=y+a;if(q>=0&&q<rows){const k=q*cols+(x+b+cols)%cols;if(d>g[k])g[k]=d;}}}
  for(let n=0;n<rows;n++)for(let c=0;c<cols;c++)for(let y=0;y<rows;y++)if(!g[y*cols+c])g[y*cols+c]=Math.max(y?g[(y-1)*cols+c]:0,y<rows-1?g[(y+1)*cols+c]:0);
  for(let n=0;n<smooth;n++){const s=g.slice();for(let y=0;y<rows;y++)for(let c=0;c<cols;c++){let v=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)v+=s[clamp(y+a,0,rows-1)*cols+(c+b+cols)%cols];g[y*cols+c]=Math.max(v/9,smooth>6?0:s[y*cols+c]*.985);}}
  return(r,c)=>{const y=clamp(r)*(rows-1),x=((c%1)+1)%1*cols,y0=Math.floor(y),y1=Math.min(rows-1,y0+1),x0=Math.floor(x)%cols,x1=(x0+1)%cols,a=y-y0,b=x-Math.floor(x);return mix(mix(g[y0*cols+x0],g[y0*cols+x1],b),mix(g[y1*cols+x0],g[y1*cols+x1],b),a);};}
 function fill(p,f){for(let r=0;r<p.rows;r++)for(let c=0;c<p.cols;c++){const i=p.o+r*p.cols+c,q=f(r/(p.rows-1),p.ring?c/p.cols:c/(p.cols-1));base.set(q.slice(0,3),i*3);const w=q[3];w.forEach(([b,v],k)=>{J[i*4+k]=at[b];W[i*4+k]=v;});}
  let t=p.f*3;for(let r=0;r<p.rows-1;r++)for(let c=0;c<(p.ring?p.cols:p.cols-1);c++){const a=p.o+r*p.cols+c,b=p.o+r*p.cols+(c+1)%p.cols,d=a+p.cols,e=b+p.cols;tri.set([a,b,d,b,e,d],t);t+=6;}}
 const part=(n)=>P.find(p=>p.n==="Made | "+n);
 const hang=(z)=>{const h=soft(1.40,1.47,z),c=1-soft(1.30,1.38,z);return[["Head",h],["Chest",c*(1-h)],["Neck",(1-h)*(1-c)]];};
 function make(){
  // scarf round the head: rings that start at the edge of the face and close at the back
  const m=[0,.005,1.56],ball=(x,y,z)=>{const d=Math.hypot(x,y,z);return[Math.acos(clamp(-y/d,-1,1))/Math.PI,Math.atan2(x,z)/(2*Math.PI),d];},R1=around(/^(Head|Hair \| (Crown|Edge|Temple))/,m,ball,48,72,5);
  fill(part("Scarf head"),(r,c)=>{const b=c*2*Math.PI,k=Math.cos(b),edge=(k>0?mix(61,46,k*k):mix(61,58,k*k))/180,a=mix(edge,1,r**1.15),lip=soft(0,.05,r),d=R1(a,c)+mix(.0015,.009,lip)+.004*soft(.1,.5,r)+(k<0?.004*-k:0),s=Math.sin(a*Math.PI);
   return[m[0]+Math.sin(b)*s*d,m[1]-Math.cos(a*Math.PI)*d,m[2]+k*s*d,[["Head",1]]];});
  // and round the neck, over the collar, down to the chest
  const n=[0,.0,1.22],dome=(x,y,z)=>{const d=Math.hypot(x,y,z);return[Math.acos(clamp(z/d,-1,1))/Math.PI,Math.atan2(x,-y)/(2*Math.PI),d];},R2=around(/^(Neck|Sweater)/,n,dome,60,72,7);
  fill(part("Scarf neck"),(r,c)=>{const b=c*2*Math.PI,k=Math.cos(b),end=mix(mix(58,60,Math.abs(Math.sin(b))),k>0?86:72,k*k)/180,a=mix(19/180,end,r),s=Math.sin(a*Math.PI),h=Math.cos(a*Math.PI);let d=R2(a,c)+mix(.010,k>0?-.012*k:.002,soft(.72,1,r));
   const fold=.0045*Math.sin(b*2+r*17)*soft(0,.2,r)*soft(1,.8,r)+.003*Math.sin(b*3-r*11);d+=fold;let q=s*d,z=h*d;const top=.265;if(z>top||r<.02){z=top;}const neck=mix(.082,.099,soft(.26,.12,z))+fold;if(z>.10)q=Math.max(neck,Math.min(q,mix(.178,.10,soft(.095,.185,z))));
   return[Math.sin(b)*q,(-k*q)+mix(0,-.004,r)-(z>.15?.004:0),n[2]+z,hang(n[2]+z)];});
  // what lies under the scarf goes in a little, or the shoulder of the sweater looks through it when somebody moves. Nothing at the edge of the scarf, 22 mm further up
  for(const p of P)if(/^Sweater/.test(p.n))for(let i=p.o;i<p.o+p.v;i++){const x=base[i*3]-n[0],y=base[i*3+1]-n[1],z=base[i*3+2]-n[2],[a,b,d]=dome(x,y,z);if(z<0||d>.24)continue;const k=Math.cos(b*2*Math.PI),end=mix(mix(58,60,Math.abs(Math.sin(b*2*Math.PI))),k>0?86:72,k*k)/180,s=.022*soft(end-.012,end-.07,a);[x,y,z].forEach((v,j)=>underScarf[i*3+j]=-v/d*s);}
  // long hair: a curtain from temple to temple, behind the ears and down the back
  const o=[0,.012,1.24],pole=(x,y,z)=>[1-z/.44,Math.atan2(x,y)/(2*Math.PI),Math.hypot(x,y)],R3=around(/^(Head|Hair \| (Crown|Temple)|Neck|Sweater \| (Raglan|Collar))/,o,pole,44,72,6);
  fill(part("Long hair"),(r,c)=>{const u=(c-.5)*2,open=mix(118,104,soft(.15,.6,r)),b=u*open/360,low=mix(.02,.075,u*u),z=mix(.415,low,r),wave=.004*Math.sin(u*19+r*3)+.003*Math.sin(u*41);let d=Math.max(R3(1-z/.44,b),mix(.02,.098,soft(0,.35,r)))+mix(-.016,.007,soft(0,.3,r))+wave*soft(.1,.4,r);d=Math.min(d,mix(.125,.15,r));d-=.03*soft(.93,1,r);const t=b*2*Math.PI;
   return[Math.sin(t)*d,o[1]+Math.cos(t)*d,o[2]+z,hang(o[2]+z)];});
 }
 // ---- thinner or stronger: every point goes towards the middle line of its own bone
 const slimBy=new Float32Array(N*3),underScarf=new Float32Array(N*3);
 function slimmer(){const f=B.map(b=>/^(UpperArm|Forearm|Arm\d|Fore\d)/.test(b.n)?.17:/^Thigh/.test(b.n)?.17:/^Shin/.test(b.n)?.15:0);
  for(const p of P){if(p.made||/^(Hand|Palm)/.test(p.n))continue;for(let i=p.o;i<p.o+p.v;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2];for(let k=0;k<4;k++){const w=W[i*4+k],j=J[i*4+k];if(!w)continue;const b=B[j],m=b.m;
   if(f[j]){const v=[x-m[12],y-m[13],z-m[14]],t=clamp(v[0]*m[4]+v[1]*m[5]+v[2]*m[6],0,b.l);for(let a=0;a<3;a++)slimBy[i*3+a]-=w*f[j]*(v[a]-m[4+a]*t);}
   else if(/^(Hips|Spine|Chest|Low|Waist|Ribs)$/.test(b.n)){const q=1-soft(1.10,1.27,z);slimBy[i*3]-=w*x*.13*q;slimBy[i*3+1]-=w*y*.08*q;}}}}}
 const R=Math.PI/180;
 // pose: {Head:[nod,turn,tilt] in degrees, ...} or {Hips:{turn:[..],move:[..],grow:[..]}}
 // pose.Legs {L:{ankle:[x,y,z],pitch,yaw,bend},R:{..}} puts the feet on a spot (metres, in the person's own space); hip and knee follow
 const LEG=["Thigh","Shin","Foot","Toe"],vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v)||1;return v.map(t=>t/l);},spot=m=>[m[12],m[13],m[14]];
 const frameOf=(u,pole)=>{const y=unit(u),x=unit(vx(y,pole)),z=vx(x,y);return[...x,0,...y,0,...z,0,0,0,0,1];},put=(rot,i,at)=>{const m=rest[i].slice();m[12]=m[13]=m[14]=0;const o=mul(rot,m);o[12]=at[0];o[13]=at[1];o[14]=at[2];return o;};
 // a standing foot that rolls: p = heel up (+) or toes up (-), b = bend of the toes. How far its ankle moves forward, and how high the ankle is when the lowest spot of the sole is on the floor (the same as in acting.js)
 const roll=p=>{const c=Math.cos(p*R),s=Math.sin(p*R);return p<=0?-.05+.05*c+.099*s:.126-.126*c+.059*s;},high=(p,b)=>{const c=Math.cos(p*R),s=Math.sin(p*R),q=(p-b)*R;return-Math.min(.05*s-.099*c,-.126*s-.059*c-.04*Math.cos(q),-.126*s-.059*c-.04*Math.cos(q)-.079*Math.sin(q));};
 function leg(side,g,M,fix){const[t,s,f,e]=LEG.map(n=>at[n+"."+side]),h0=spot(rest[t]),k0=spot(rest[s]),a0=spot(rest[f]),l1=Math.hypot(...vsub(k0,h0)),l2=Math.hypot(...vsub(a0,k0)),h=spot(mul(M[B[t].p],step[t]));
  const yw=(g.yaw||0)*R,hip=M[B[t].p],face=Math.atan2(-hip[1],hip[0])*-1,mid=face+(yw-face)*.6,pole=[Math.sin(mid),-Math.cos(mid),0];let d=vsub(g.ankle,h),len=Math.hypot(...d);const far=(l1+l2)*.9992;let a=g.ankle;if(len>far){a=h.map((v,i)=>v+d[i]/len*far);d=vsub(a,h);len=far;}
  const u=unit(d),ca=(l1*l1+len*len-l2*l2)/(2*l1*len),q=unit(pole.map((v,i)=>v-vdot(pole,u)*u[i])),k=h.map((v,i)=>v+u[i]*l1*ca+q[i]*l1*Math.sqrt(Math.max(0,1-ca*ca))),ax=unit(vx(u,q)),turnTo=(from,to)=>{const y=unit(to),z=vx(ax,y);return mul([...ax,0,...y,0,...z,0,0,0,0,1],inv(frameOf(from,[0,-1,0])));};
  M[t]=put(turnTo(vsub(k0,h0),vsub(k,h)),t,h);M[s]=put(turnTo(vsub(a0,k0),vsub(a,k)),s,k);const w=vsub(k,a),edge=(g.edge||0)*Math.max(-.6,Math.min(.6,Math.asin(((w[0]*Math.cos(yw)+w[1]*Math.sin(yw)))/Math.hypot(...w)))),flat=(p)=>mul(local([0,0,yw],[1,1,1],[0,0,0]),mul(local([0,edge,0],[1,1,1],[0,0,0]),local([p*R,0,0],[1,1,1],[0,0,0])));M[f]=put(flat(g.pitch||0),f,a);M[e]=put(flat((g.pitch||0)-(g.bend||0)),e,spot(mul(M[f],step[e])));
  // An ankle bends about 20 degrees with the toes up (18 in the air, 22 on the floor), 28 when the foot stands and the body leans on a bent knee. When a pose asks for more, the foot rolls on over its ball and the heel comes up by the rest:
  // the toes stay flat and nothing slides. A foot in the air only hangs. It comes in slowly, so there is no jump. fix = what is left to do: the leg is solved again, three times is enough
  const p=g.pitch||0,F=flat(p),up=Math.atan2(-vdot(w,[F[4],F[5],F[6]]),vdot(w,[F[8],F[9],F[10]]))/R;
  if(!fix){const b=g.bend||0,on=1-soft(.015,.07,g.ankle[2]-high(p,b)),knee=Math.acos(clamp(vdot(vsub(k,h),vsub(a,k))/l1/l2,-1,1))/R,d=up-mix(18,22+6*soft(40,90,knee),on),more=d<-8?0:d>8?d:(d+8)**2/32;
   if(more>0)fix={n:3,x:0,to:up-more,step(){const q=p+this.x,c=b+on*(Math.max(0,q)-Math.max(0,p)),f=on*(roll(q)-roll(p)),[x,y,z]=g.ankle;leg(side,{...g,ankle:[x+f*Math.sin(yw),y-f*Math.cos(yw),Math.max(z+on*(high(q,c)-high(p,b)),Math.min(z,high(q,c)))],pitch:q,bend:c},M,this);}};}
  if(fix&&fix.n-->0){fix.x=Math.max(0,fix.x+up-fix.to);fix.step();}}
 function bones(pose,rad){const M=[];B.forEach((b,i)=>{if(b.h)return;const G=pose.Legs&&/^(Thigh|Shin|Foot|Toe)\./.exec(b.n),g=G&&pose.Legs[b.n.slice(-1)];if(g){if(G[1]==="Thigh")leg(b.n.slice(-1),g,M);return;}const p=pose[b.n]||[0,0,0],r=Array.isArray(p)?p:p.turn||[0,0,0],k=rad?1:R;const l=p.go?mul(swing(i,p.go,[1,1,1],p.move||[0,0,0]),local(r.map(v=>v*k),p.grow||[1,1,1],[0,0,0])):local(r.map(v=>v*k),p.grow||[1,1,1],p.move||[0,0,0]);M[i]=mul(b.p<0?step[i]:mul(M[b.p],step[i]),l);});return M;}
 // go: [forward, out, twist] in degrees, seen from the person. Forward: the end of the bone goes to the front. Out: away from the body (head, back: to the person's left)
 function swing(i,[f,o,w],grow,move){const m=B[i].m,up=m[6]>0,right=/\.R$/.test(B[i].n),D_=mul(mul(local([0,0,0],[1,1,1],[0,0,0]),local([0,(up?1:right?1:-1)*(o||0)*R,(right?-1:1)*(w||0)*R],[1,1,1],[0,0,0])),local([(up?1:-1)*(f||0)*R,0,0],[1,1,1],[0,0,0])),r=rest[i].slice();r[12]=r[13]=r[14]=0;const l=mul(mul(inv(r),D_),r);for(let c=0;c<3;c++)for(let k=0;k<3;k++)l[c*4+k]*=grow[c];l[12]=move[0];l[13]=move[1];l[14]=move[2];return l;}
 const Qr=new Float64Array(B.length*8),S=new Float64Array(B.length*9);let grows=[];
 function bend(M,face,look,lag){
  bent.set(base);const sl=look.slim||0,puff=look.hair==="short"?1:0;if(sl)for(let i=0;i<N*3;i++)bent[i]+=slimBy[i]*sl;if(look.hair==="hijab")for(let i=0;i<N*3;i++)bent[i]+=underScarf[i];
  if(puff)for(const p of P)if(/^(Hair \| (Crown|Ribbon|Edge)|Sweep)/.test(p.n))for(let i=p.o;i<p.o+p.v;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2],k=soft(1.60,1.70,z);bent[i*3+2]+=k*(.016+.014*soft(.05,-.09,y)+.002*Math.sin(x*22+1));bent[i*3+1]-=k*.012*soft(.02,-.08,y);bent[i*3]*=1+.03*k;}
  for(const p of P)for(const k in p.k||{}){const v=face[k]||0;if(!v)continue;const{i,d,s}=p.k[k];for(let a=0;a<i.length;a++){const o=(p.o+i[a])*3;bent[o]+=d[a*3]*s*v;bent[o+1]+=d[a*3+1]*s*v;bent[o+2]+=d[a*3+2]*s*v;}}
  B.forEach((b,i)=>{const m=mul(M[i],back[i]),c=[0,1,2].map(k=>[m[k*4],m[k*4+1],m[k*4+2]]),x=c[0],y=c[1],n=(v)=>{const l=Math.hypot(...v);return v.map(t=>t/l);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
   const X=n(x),Yy=n(y.map((v,k)=>v-dot(X,y)*X[k])),Zz=[X[1]*Yy[2]-X[2]*Yy[1],X[2]*Yy[0]-X[0]*Yy[2],X[0]*Yy[1]-X[1]*Yy[0]],r=[X,Yy,Zz];let g=0;
   for(let k=0;k<3;k++)for(let j=0;j<3;j++){const v=dot(r[j],c[k]);S[i*9+k*3+j]=v;g=Math.max(g,Math.abs(v-(j===k?1:0)));}grows[i]=g>1e-6;
   const t=X[0]+Yy[1]+Zz[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[s/4,(Yy[2]-Zz[1])/s,(Zz[0]-X[2])/s,(X[1]-Yy[0])/s];}else if(X[0]>Yy[1]&&X[0]>Zz[2]){const s=Math.sqrt(1+X[0]-Yy[1]-Zz[2])*2;q=[(Yy[2]-Zz[1])/s,s/4,(Yy[0]+X[1])/s,(Zz[0]+X[2])/s];}else if(Yy[1]>Zz[2]){const s=Math.sqrt(1+Yy[1]-X[0]-Zz[2])*2;q=[(Zz[0]-X[2])/s,(Yy[0]+X[1])/s,s/4,(Zz[1]+Yy[2])/s];}else{const s=Math.sqrt(1+Zz[2]-X[0]-Yy[1])*2;q=[(X[1]-Yy[0])/s,(Zz[0]+X[2])/s,(Zz[1]+Yy[2])/s,s/4];}
   const[w,a,bb,cc]=q,[u,v,z]=[m[12],m[13],m[14]];Qr.set([w,a,bb,cc,-.5*(u*a+v*bb+z*cc),.5*(u*w+v*cc-z*bb),.5*(-u*cc+v*w+z*a),.5*(u*bb-v*a+z*w)],i*8);});
  for(let i=0;i<N;i++){const o=i*4,j0=J[o]*8;let w=0,x=0,y=0,z=0,W_=0,X_=0,Y_=0,Z_=0,px=bent[i*3],py=bent[i*3+1],pz=bent[i*3+2],g=0,sx=0,sy=0,sz=0;
   for(let k=0;k<4;k++){let f=W[o+k];if(!f)continue;const b=J[o+k],j=b*8,s=b*9;if(grows[b]){g=1;sx+=f*(S[s]*px+S[s+3]*py+S[s+6]*pz);sy+=f*(S[s+1]*px+S[s+4]*py+S[s+7]*pz);sz+=f*(S[s+2]*px+S[s+5]*py+S[s+8]*pz);}else{sx+=f*px;sy+=f*py;sz+=f*pz;}
    if(Qr[j]*Qr[j0]+Qr[j+1]*Qr[j0+1]+Qr[j+2]*Qr[j0+2]+Qr[j+3]*Qr[j0+3]<0)f=-f;w+=f*Qr[j];x+=f*Qr[j+1];y+=f*Qr[j+2];z+=f*Qr[j+3];W_+=f*Qr[j+4];X_+=f*Qr[j+5];Y_+=f*Qr[j+6];Z_+=f*Qr[j+7];}
   if(g){px=sx;py=sy;pz=sz;}const n=1/(w*w+x*x+y*y+z*z),cx=y*pz-z*py+w*px,cy=z*px-x*pz+w*py,cz=x*py-y*px+w*pz;
   out[i*3]=px+2*(y*cz-z*cy+ (w*X_-x*W_+y*Z_-z*Y_))*n - 2*0 ;out[i*3+1]=py+2*(z*cx-x*cz+(w*Y_-y*W_+z*X_-x*Z_))*n;out[i*3+2]=pz+2*(x*cy-y*cx+(w*Z_-z*W_+x*Y_-y*X_))*n;
   // the turn itself must be divided by the length too: v + 2 r x (r x v + w v) / |q|^2 (done above, with n)
  }
  cloth(M);
  // long hair stays a little behind: lag = [to their left, backwards] in metres at the tips
  if(lag&&(lag[0]||lag[1])&&look.hair==="long"){const p=part("Long hair");for(let r=0;r<p.rows;r++){const k=soft(.18,1,r/(p.rows-1))**1.5;for(let c=0;c<p.cols;c++){const i=(p.o+r*p.cols+c)*3;out[i]+=lag[0]*k;out[i+1]+=Math.max(0,lag[1])*k;}}}
  nor.fill(0);for(let t=0;t<T*3;t+=3){const a=tri[t]*3,b=tri[t+1]*3,c=tri[t+2]*3,ux=out[b]-out[a],uy=out[b+1]-out[a+1],uz=out[b+2]-out[a+2],vx=out[c]-out[a],vy=out[c+1]-out[a+1],vz=out[c+2]-out[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;nor[a]+=x;nor[a+1]+=y;nor[a+2]+=z;nor[b]+=x;nor[b+1]+=y;nor[b+2]+=z;nor[c]+=x;nor[c+1]+=y;nor[c+2]+=z;}
 }
 // ---- painting
 const VS=`#version 300 es
in vec3 p,n;in vec4 c;in vec2 e;uniform mat4 V,L;uniform mat3 Q;out vec3 vn,vp;out vec4 vc,vl;out vec2 ve;void main(){vn=Q*n;vc=c;ve=e;vl=L*vec4(p+normalize(n)*.004,1.);gl_Position=V*vec4(p,1.);vp=gl_Position.xyz;}`;
 const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vn,vp;in vec4 vc,vl;in vec2 ve;out vec4 o;uniform sampler2DShadow Z;uniform vec2 look;uniform vec3 iris;uniform float flat_;
vec3 ramp(float d){vec3 dark=vec3(.005,.010,.012),w=vec3(1.,.95,.86);vec3 k=mix(dark,iris*vec3(.9,.7,.72),smoothstep(.047,.052,d));k=mix(k,iris,smoothstep(.051,.069,d));k=mix(k,iris*.42,smoothstep(.069,.082,d));k=mix(k,iris*.14,smoothstep(.082,.090,d));return mix(k,w,smoothstep(.0945,.0975,d));}
void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;vec3 a=vc.rgb;float glow=0.;
 if(vc.a>1.5){vec2 q=ve-vec2(vc.a>2.5?-.399:.399,.008)-look*vec2(.116,.076);a=ramp(length(q));float h=max(1.-smoothstep(.020,.024,distance(q,vec2(-.032,.036))),1.-smoothstep(.0085,.0115,distance(q,vec2(.038,-.036))));a=mix(a,vec3(1.),h);glow=h*.5;}
 vec3 l=vl.xyz*.5+.5;float s=0.;for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)s+=texture(Z,vec3(l.xy+vec2(i,j)*.0016,l.z-.0025));s/=25.;
 vec3 K=normalize(vec3(-.45,.55,.72));float d=dot(n,K),w=clamp((d+.35)/1.35,0.,1.);w=min(w,mix(.32,1.,s)*1.);
 vec3 sky=mix(vec3(.50,.40,.36),vec3(.62,.66,.70),n.y*.5+.5);vec3 lit=sky*.62+vec3(1.,.93,.84)*w*.82+vec3(.75,.88,1.)*max(dot(n,normalize(vec3(.8,.2,.5))),0.)*.14;
 float r=pow(1.-max(n.z,0.),3.)*smoothstep(-.2,.7,n.x*.6+n.y*.5);lit+=vec3(1.,.8,.6)*r*.35;
 vec3 h=normalize(K+vec3(0,0,1));float sp=pow(max(dot(n,h),0.),mix(60.,8.,vc.a>1.5?.2:vc.a))*mix(.16,.0,vc.a>1.5?.2:vc.a)*s;
 lit=mix(lit,vec3(1.)*mix(.86,1.,smoothstep(.28,.42,w)),flat_);o=vec4(pow(a*lit+sp*(1.-flat_)+glow,vec3(1./2.2)),1.);}`;
 let G;
 function gl(){if(G)return G;const cv=new OffscreenCanvas(16,16),g=cv.getContext("webgl2",{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!g)throw Error("This browser has no WebGL2");
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x;},prog=(v,f)=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,v));g.attachShader(p,sh(g.FRAGMENT_SHADER,f));["p","n","c","e"].forEach((k,i)=>g.bindAttribLocation(p,i,k));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u=new Proxy({},{get:(_,k)=>g.getUniformLocation(p,k)});return{p,u};};
  const main=prog(VS,FS),depth=prog(`#version 300 es\nin vec3 p;uniform mat4 L;void main(){gl_Position=L*vec4(p,1.);}`,`#version 300 es\nprecision highp float;void main(){}`);
  const vb=[[3,out],[3,nor],[4,col],[2,eye]].map(([n,a],i)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,a.byteLength,g.DYNAMIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,0,0);return b;}),ib=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);
  const tx=g.createTexture(),Zs=2048;g.bindTexture(g.TEXTURE_2D,tx);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,Zs,Zs);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
  const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tx,0);g.drawBuffers([g.NONE]);g.enable(g.DEPTH_TEST);return G={cv,g,main,depth,vb,ib,fb,Zs};}
 const lin=(h)=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
 // which colour belongs to which part of the person
 // ---- acting
 const both=(n,v)=>({[n+".L"]:{go:v},[n+".R"]:{go:v}}),EASY={...both("UpperArm",[3,-16,0]),...both("Forearm",[10,-9,0]),...both("Index1",[6,0,0]),...both("Middle1",[10,0,0]),...both("Ring1",[13,0,0]),...both("Little1",[15,0,0])};
 // two poses into one: t 0 = the first, 1 = the second
 // the elbow turns of two poses together (lists from Act.ELBOW with how much of each): one goes away while the other comes, so an elbow never jumps. Without a second pose they only go away
 function elbows(a,b,t){const o={};for(const s of["L","R"])o[s]=[...(a?.[s]||[]).map(([l,w])=>[l,w*(1-t)]),...(b?.[s]||[]).map(([l,w])=>[l,w*t])].filter(([l,w])=>l&&w>.001);return o;}
 function blend(a,b,t){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(k==="Legs"||k==="Sway"||k==="Open"){o[k]=b[k]||a[k];continue;}if(k==="Elbow"){o[k]=elbows(a[k],b[k],t);continue;}const q=v=>!v?{}:Array.isArray(v)?{turn:v}:v,x=q(a[k]),y=q(b[k]),z=o[k]={};for(const[f,d]of[["go",[0,0,0]],["turn",[0,0,0]],["grow",[1,1,1]],["move",[0,0,0]]])if(x[f]||y[f])z[f]=d.map((_,i)=>mix((x[f]||d)[i],(y[f]||d)[i],t));}return o;}
 // standing still, but alive. s = seconds
 const stand=(s=0)=>{const b=Math.sin(s*1.75);return blend(EASY,{Chest:{grow:[1+.006*b,1,1+.009*b]},Spine:{go:[.4*b,.5*Math.sin(s*.7),0]},Head:{go:[.8*Math.sin(s*.9+1),1.2*Math.sin(s*.6),1.5*Math.sin(s*.45)]},...both("UpperArm",[3+.4*b,-16+.5*b,0])},1);};
 // walking. turns = how many double steps so far (0.5 = one step), k = how big the steps are
 function walk(turns,k=1){const o={},leg=(side,u)=>{u-=Math.floor(u);const a=2*Math.PI*u,th=(2+23*Math.cos(a))*k,sw=Math.max(0,-Math.sin(a)),kn=-(5+50*sw*sw*soft(.42,.62,u)+9*soft(0,.12,u)*soft(.34,.16,u))*k,
   A=(u<.12?14*(1-soft(0,.12,u)):u<.34?0:u<.56?-34*soft(.34,.56,u):mix(-34,14,soft(.56,.88,u)))*k,sh=th+kn,F=clamp(A-sh,-20,15); // A = the sole against the floor, F = the foot against the shin: an ankle bends no further, the heel lifts instead
   o["Thigh"+side]={go:[th,0,0]};o["Shin"+side]={go:[kn,0,0]};o["Foot"+side]={go:[F,0,0]};o["Toe"+side]={go:[Math.max(0,-(F+sh))*soft(.74,.60,u),0,0]};return Math.cos(a);};
  const l=leg(".L",turns),r=leg(".R",turns+.5);for(const[s,c]of[[".L",l],[".R",r]]){o["UpperArm"+s]={go:[2-16*c*k,-16,0]};o["Forearm"+s]={go:[10+(9-9*c)*k,-9,0]};}
  o.Hips={go:[2*k,0,3*(r-l)/2*k]};o.Spine={go:[1.5*k,0,-3*(r-l)*k]};o.Chest={go:[0,0,-2*(r-l)*k]};o.Head={go:[-2*k,0,3*(r-l)*k]};return blend(EASY,o,1);}
 // keeps the feet on the floor. show(i) gives {pose, turn} for picture i. Back: for every picture how far to go to the right, to us and up (metres)
 const SOLE=[["Foot",.115,.05],["Foot",.13,-.125],["Toe",.14,-.205]].flatMap(([b,x,y])=>[[at[b+".L"],x,y],[at[b+".R"],-x,y]]);
 function steps(n,show){const res=[];let last,x=0,z=0;for(let i=0;i<n;i++){const{pose,turn=0}=show(i),M=bones(pose),a=turn*R,c=Math.cos(a),s=Math.sin(a),q=SOLE.map(([b,px,py])=>{const m=mul(M[b],back[b]),X=m[0]*px+m[4]*py+m[12],Y=m[1]*px+m[5]*py+m[13];return[c*X-s*Y,-s*X-c*Y,m[2]*px+m[6]*py+m[14]];}),low=Math.min(...q.map(v=>v[2]));
   if(last){let W=0,dx=0,dz=0;q.forEach((v,j)=>{const w=Math.exp(-((v[2]-low)+(last.q[j][2]-last.low))/.004);W+=w;dx+=w*(last.q[j][0]-v[0]);dz+=w*(last.q[j][1]-v[1]);});x+=dx/W;z+=dz/W;}last={q,low};res.push([x,z,-low]);}return res;}
 const HIDE={bun:"^Made",short:"^Made|Knot|^Coil",long:"^Made . Scarf|Knot|^Coil",hijab:"Long hair|^Hair|^Coil|^Sweep|^Ear|^Concha"};
 const paint={scarf:/Scarf/,skin:/^Skin \| (Honey|Cheeks)/,hair:/^Hair/,brows:/Brows/,top:/^Wool/,trousers:/^Twill/,shoes:/Chestnut/,lips:/ lip$/};
 const mid={scarf:"Cloth | Scarf",skin:"Skin | Honey",hair:"Hair | Copper",brows:"Face | Brows",top:"Wool | Juniper",trousers:"Twill | Fawn",shoes:"Shoes | Chestnut",lips:"Face | Lower lip"};
 function clip(name,f){const c=D.clips[name].tracks,pose={},face={},i=Math.max(0,Math.min(210,f)),a=Math.floor(i),t=i-a;for(const k in c){const v=c[k][a]*(1-t)+c[k][Math.min(210,a+1)]*t;if(k.startsWith("FACE."))face[k.slice(5)]=v;else{const m=/^(.*)\.(rotation_euler|scale):(\d)$/.exec(k),b=pose[m[1]]=pose[m[1]]||{turn:[0,0,0],grow:[1,1,1],move:[0,0,0]};if(m[2]==="scale")b.grow[+m[3]]=v;else b.turn[+m[3]]=v/R;}}return{pose,face};}
 // a graphics card now and then gives back an EMPTY picture (engine.js, sure): then the body is gone for one picture of a film, a flash. So look, and draw again.
 // Somebody who really stands outside the picture costs a few more tries and nothing else
 let tiny;const empty=cv=>{const s=48,x=(tiny??=new OffscreenCanvas(s,s).getContext("2d",{willReadFrequently:true}));x.clearRect(0,0,s,s);x.drawImage(cv,0,0,s,s);const d=x.getImageData(0,0,s,s).data;for(let i=3;i<d.length;i+=4)if(d[i])return false;return true;};
 function draw(ctx,o,tries=0){
  const{g,cv,main,depth,vb,ib,fb,Zs}=gl(),w=ctx.canvas.width,h=ctx.canvas.height,k=o.sharp||2,look=o.look||{},face=o.face||{},hide=new RegExp([HIDE[look.hair||"bun"],look.freckles===false?"^Freckle":"",look.hide||""].filter(Boolean).join("|"));
  const c=D.mats.map(m=>m.c.slice());for(const q in paint)if(look[q==="hair"?"hairColour":q]){const to=lin(look[q==="hair"?"hairColour":q]),from=D.mats.find(m=>m.n===mid[q]).c;D.mats.forEach((m,i)=>{if(paint[q].test(m.n))c[i]=m.c.map((v,j)=>Math.min(1,to[j]*v/from[j]));});}
  const skin=D.mats.find(m=>m.n===mid.skin).c,sk=look.skin?lin(look.skin).map((v,j)=>v/skin[j]):[1,1,1];
  if(look.skin)D.mats.forEach((m,i)=>{if(/Freckles|Inner ear|Lid fold|Nostril|lip$/.test(m.n)&&!(look.lips&&/lip$/.test(m.n)))c[i]=m.c.map((v,j)=>Math.min(1,v*Math.sqrt(sk[j])*Math.sqrt(sk[j])));});
  let n=0;const ix=new Uint32Array(T*3);
  for(const p of P){if(hide.test(p.n))continue;ix.set(tri.subarray(p.f*3,(p.f+p.t)*3),n);n+=p.t*3;const m=D.mats[p.m],e=/^Eyes/.test(m.n)?(/L$/.test(m.n)?2:3):m.r;for(let i=p.o;i<p.o+p.v;i++){const v=m.v?tint[i*3]:1;for(let j=0;j<3;j++)col[i*4+j]=m.v?tint[i*3+j]*sk[j]:c[p.m][j];col[i*4+3]=e;}}
  const M=bones(o.pose||{});shoulders(M);const shape=helpers(M);bend(M,{...face,...shape},look,(o.pose||{}).Sway);for(const p of P)if(/^Eyes/.test(D.mats[p.m].n))for(let i=p.o;i<p.o+p.v;i++){eye[i*2]=(bent[i*3]-LOOK[0])/LOOK[3];eye[i*2+1]=(bent[i*3+2]-LOOK[2])/LOOK[3];}
  [out,nor,col,eye].forEach((a,i)=>{g.bindBuffer(g.ARRAY_BUFFER,vb[i]);g.bufferSubData(g.ARRAY_BUFFER,0,a);});g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix.subarray(0,n),g.DYNAMIC_DRAW);
  // the picture: x to the right, y up, z towards us
  const a=(o.turn||0)*R,ca=Math.cos(a),sa=Math.sin(a),b=(o.above||0)*R,cb=Math.cos(b),sb=Math.sin(b),X=[ca,-sa,0],F=[-sa*1,-ca,0]; // person's x, and the way they look
  const rx=[ca,-sa,0],rz=[-sa*cb,-ca*cb,sb],ry=[sa*sb,ca*sb,cb],see=(r,u,f,sx,sy,sz,tx,ty,tz)=>[r[0]*sx,u[0]*sy,-f[0]*sz,0,r[1]*sx,u[1]*sy,-f[1]*sz,0,r[2]*sx,u[2]*sy,-f[2]*sz,0,tx,ty,tz,1];
  const px=o.size||h*.55,V=see(rx,ry,rz,2*px/w,2*px/h,.25,2*(o.x??w/2)/w-1,1-2*(o.y??h*.95)/h,0),Q=[rx[0],ry[0],rz[0],rx[1],ry[1],rz[1],rx[2],ry[2],rz[2]];
  const K=[-.45,.55,.72],kl=Math.hypot(...K),kw=[0,1,2].map(i=>(rx[i]*K[0]+ry[i]*K[1]+rz[i]*K[2])/kl),u0=Math.abs(kw[2])>.95?[0,1,0]:[0,0,1],cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],un=v=>{const l=Math.hypot(...v);return v.map(t=>t/l);},lr=un(cr(u0,kw)),lu=cr(kw,lr),c0=[out[0]*0,0,.85],dt=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],Lm=see(lr,lu,kw,1/1.15,1/1.15,.5,-dt(lr,c0)/1.15,-dt(lu,c0)/1.15,dt(kw,c0)*.5);
  g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,Zs,Zs);g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(depth.p);g.uniformMatrix4fv(depth.u.L,false,Lm);g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,0);
  if(cv.width!==w*k||cv.height!==h*k){cv.width=w*k;cv.height=h*k;}g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w*k,h*k);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(main.p);g.uniformMatrix4fv(main.u.V,false,V);g.uniformMatrix4fv(main.u.L,false,Lm);g.uniformMatrix3fv(main.u.Q,false,Q);g.uniform2f(main.u.look,face.look_x||0,face.look_z||0);g.uniform3fv(main.u.iris,look.iris?lin(look.iris):[.06,.258,.195]);g.uniform1f(main.u.flat_,o.flat||0);g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,0);
  if(tries<6&&empty(cv))return draw(ctx,o,tries+1);
  ctx.imageSmoothingQuality="high";ctx.drawImage(cv,0,0,w,h);
 }
 // ---- the neck has two places that move: Neck = its low part, on the ribs, and Head = the two joints under the skull. This is how much of a movement the low part takes, 0..1 (docs/skeleton.md).
 // A small nod is nearly all in the top joint, a deep one mostly below. A tilt is mostly below, so the head also goes a little to that side. Of a turn two thirds are at the top
 const lowNeck=nod=>({nod:mix(.2,.66,soft(10,50,Math.abs(nod))),tilt:.75,turn:.36});
 // ---- the shoulder goes along with the arm. In a real body an arm that goes up takes the collarbone and the shoulder blade with it: up, and a little back. A pose only turns the arm in its joint.
 // THE RULE: this happens in one place (here), to the finished pose, right before it is drawn. The pose itself is never changed. What the pose already gives the collarbone (acting.js, moves.js, Reach) counts, only the rest is added. So it is never added twice, whoever made the pose and in whatever order.
 // rises = how far the shoulder goes up, degrees, for an arm that is lifted so far (0 = it hangs, 90 = level, 180 = straight up): 6 at 90 and 27 overhead. More at 90 looks like a shrug
 // backs = how far it goes back, degrees, or forward when a straight arm reaches ahead. A real one goes back 16; in the drawing more than 6 lets the far sleeve stick out behind the back, seen from the side
 const rises=high=>27*soft(32,155,high)**1.9,backs=(high,side,ahead)=>6*soft(35,150,high)*(.45+.55*side)-13*ahead*ahead*soft(150,95,high);
 const SIDES=["L","R"].map(s=>({m:s==="L"?1:-1,c:at["Clavicle."+s],u:at["UpperArm."+s],f:at["Forearm."+s],h:at["Hand."+s],rest:B.map((b,i)=>i).filter(i=>{let j=B[i].p;while(j>=0){if(j===at["Hand."+s])return true;j=B[j].p;}return false;})}));
 // the turn that brings direction a to direction b along the shortest way, and a bone that gets that turn and a new place
 const arc=(a,b)=>{const v=vx(a,b),c=vdot(a,b),k=1/(1+Math.max(-.999,c));return q=>{const x=vx(v,q),y=vx(v,x);return[q[0]+x[0]+y[0]*k,q[1]+x[1]+y[1]*k,q[2]+x[2]+y[2]*k];};},turnBone=(m,t,p)=>[...t([m[0],m[1],m[2]]),0,...t([m[4],m[5],m[6]]),0,...t([m[8],m[9],m[10]]),0,...p,1];
 // M = the bones of bones(pose), changed on the spot. Back: how far each shoulder went, metres { L, R }.
 // A straight arm goes up as one piece. A bent arm keeps its hand where it is, because that hand may touch or show something: the elbow gives way.
 // (The poses of acting.js were set by eye while the hand went half as far up as the shoulder, so it still does. Reach lifts its shoulder itself: there the hand stays exactly)
 function shoulders(M){const C=mul(M[at.Chest],back[at.Chest]),X=unit([C[0],C[1],C[2]]),Y=unit([C[4],C[5],C[6]]),Z=unit([C[8],C[9],C[10]]),gone={};
  SIDES.forEach((q,i)=>{const c=spot(M[q.c]),S=spot(M[q.u]),E=spot(M[q.f]),H=spot(M[q.h]),l1=Math.hypot(...vsub(E,S)),l2=Math.hypot(...vsub(H,E)),u=vsub(E,S).map(v=>v/l1),f=vsub(H,E).map(v=>v/l2),high=Math.acos(clamp(-vdot(u,Z),-1,1))/R,front=-vdot(u,Y),side=soft(20,70,Math.atan2(q.m*vdot(u,X),Math.abs(front))/R);
   // what the pose gives already: up (5.4 = the slope of the collarbone at rest) and back, degrees
   const v=vsub(S,c),l=Math.hypot(...v),e0=Math.asin(clamp(vdot(v,Z)/l,-1,1))/R,b0=Math.atan2(vdot(v,Y),q.m*vdot(v,X))/R,now=e0+5.4,up=rises(high),room=mix(30,3,soft(30,80,high)),bend=Math.acos(clamp(vdot(u,f),-1,1))/R,free=1-soft(15,50,bend),bk=backs(high,side,Math.max(0,front)*Math.sqrt(free)),e1=(e0+(up>now?up-now:-Math.min(now-up,9)*soft(25,50,high)))*R,b1=clamp(b0,bk-room,bk+room)*R;
   const to=[0,1,2].map(k=>Math.cos(e1)*(Math.cos(b1)*q.m*X[k]+Math.sin(b1)*Y[k])+Math.sin(e1)*Z[k]),rise=to.map((t,k)=>t*l-v[k]);gone[i?"R":"L"]=rise;if(Math.hypot(...rise)<1e-5)return;
   M[q.c]=turnBone(M[q.c],arc(v.map(t=>t/l),to),c);
   const S1=S.map((t,k)=>t+rise[k]),half=vdot(rise,Z)>0?.5:0;let H1=H.map((t,k)=>t+rise[k]*Math.max(free,half)),d=vsub(H1,S1),n=Math.hypot(...d);const most=(l1+l2)*.9995,least=Math.abs(l1-l2)*1.01;if(n>most||n<least){const g=clamp(n,least,most);H1=S1.map((t,k)=>t+d[k]/n*g);d=vsub(H1,S1);n=g;}
   const line=unit(vsub(H,S)),dir=d.map(t=>t/n),w=vsub(E,S),pole=arc(line,dir)(unit(w.map((t,k)=>t-vdot(w,line)*line[k]))),x=(l1*l1-l2*l2+n*n)/(2*n),y=Math.sqrt(Math.max(0,l1*l1-x*x)),E1=S1.map((t,k)=>t+dir[k]*x+pole[k]*y),off=vsub(H1,H);
   M[q.u]=turnBone(M[q.u],arc(u,unit(vsub(E1,S1))),S1);M[q.f]=turnBone(M[q.f],arc(f,unit(vsub(H1,E1))),E1);for(const j of[q.h,...q.rest]){const m=M[j]=M[j].slice();m[12]+=off[0];m[13]+=off[1];m[14]+=off[2];}});
  return gone;}
 // ---- the hidden helpers of the 3D body (only Rig.draw needs them; no pose names them, Rig.bones does not list them). Our own joints have the last word, the helpers only spread what they do over the length of the cloth. Formulas and sources: docs/skeleton.md
 const qx=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]],qi=q=>[q[0],-q[1],-q[2],-q[3]],qa=(u,a)=>{const s=Math.sin(a/2);return[Math.cos(a/2),u[0]*s,u[1]*s,u[2]*s];},qr=(q,v)=>{const w=[q[1],q[2],q[3]],t=vx(w,v).map(x=>2*x),c=vx(w,t);return v.map((x,i)=>x+q[0]*t[i]+c[i]);};
 const qto=(a,b)=>{const d=vdot(a,b);if(d<-.9999)return qa(unit(vx(a,Math.abs(a[0])<.9?[1,0,0]:[0,1,0])),Math.PI);const c=vx(a,b),q=[1+d,...c],l=Math.hypot(...q);return q.map(x=>x/l);},ident=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 const qof=m=>{const a=unit([m[0],m[1],m[2]]),y=[m[4],m[5],m[6]],b=unit(y.map((v,i)=>v-vdot(a,y)*a[i])),q0=qto([1,0,0],a),y1=qr(q0,[0,1,0]);return qx(qa(a,Math.atan2(vdot(vx(y1,b),a),vdot(y1,b))),q0);},round=v=>((v+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,twist=(q,u)=>round(2*Math.atan2(q[1]*u[0]+q[2]*u[1]+q[3]*u[2],q[0]));
 // a joint that is turned by q away from rest and whose own spot is p
 const turned=(i,q,p)=>{const m=[...qr(q,[1,0,0]),0,...qr(q,[0,1,0]),0,...qr(q,[0,0,1]),0,0,0,0,1],o=mul(m,[...rest[i].slice(0,12),0,0,0,1]);o[12]=p[0];o[13]=p[1];o[14]=p[2];return o;};
 // the back: height of each piece in the resting body, metres, and how much of the bend, of the lean to a side and of the turn has happened above it. The last one is the chest itself.
 // The lower back takes most of a bend, both halves share a lean, the ribs take nearly all of a turn. Both ends stay exactly where the pose has them, the way between them gets round
 const PIECES=[["Low",.963,[.36,.28,.09]],["Waist",1.048,[.72,.55,.20]],["Ribs",1.133,[.88,.79,.62]],["",1.2256,[1,1,1]]];
 const ARMS=["L","R"].map(s=>{const p=n=>spot(rest[at[n+"."+s]]),g=s==="L"?1:-1,u=vsub(p("Forearm"),p("UpperArm")),f=vsub(p("Hand"),p("Forearm")),a=55*R,b=30*R;return{s,g,c:at["Clavicle."+s],u:at["UpperArm."+s],f:at["Forearm."+s],h:at["Hand."+s],arm:[0,1,2].map(k=>at["Arm"+k+"."+s]),fore:[0,1,2].map(k=>at["Fore"+k+"."+s]),u0:unit(u),f0:unit(f),half:unit([g*Math.sin(a)*Math.cos(b),-Math.sin(a)*Math.sin(b),-Math.cos(a)])};});
 // M = the bones of a finished pose; adds the helpers. Back: how much of the two shapes of the shoulder cloth, 0..1 (Lift = arm level, Overhead = arm up)
 function helpers(M){const H=mul(M[at.Hips],back[at.Hips]),C=mul(M[at.Chest],back[at.Chest]),qh=qof(H),qc=qof(C),d=qx(qi(qh),qc),k=d[0]<0?-1:1,sn=Math.hypot(d[1],d[2],d[3]),an=2*Math.atan2(sn,d[0]*k),w=sn<1e-9?[0,0,0]:[d[1],d[2],d[3]].map(v=>v*k/sn*an),go=(m,p)=>[0,1,2].map(k=>m[k]*p[0]+m[4+k]*p[1]+m[8+k]*p[2]+m[12+k]);
  let p=go(H,[0,0,PIECES[0][1]]);const path=PIECES.map(([n,z,s],i)=>{const v=w.map((x,j)=>x*s[j]),a=Math.hypot(...v),q=a<1e-9?qh:qx(qh,qa(v.map(x=>x/a),a)),e={n,q,p},next=PIECES[i+1];if(next){const o=qr(q,[0,0,next[1]-z]);p=p.map((x,j)=>x+o[j]);}return e;}),end=vsub(go(C,[0,0,PIECES[3][1]]),p);path.forEach((e,i)=>{if(e.n)M[at[e.n]]=turned(at[e.n],e.q,e.p.map((x,j)=>x+end[j]*i/3));});
  const up=qr(qc,[0,0,1]),fr=qr(qc,[0,-1,0]),shape={};
  for(const a of ARMS){const S=spot(M[a.u]),E=spot(M[a.f]),u=unit(vsub(E,S)),f=unit(vsub(spot(M[a.h]),E)),q=i=>qof(mul(M[i],back[i])),G=q(a.c),cu=vdot(u,up),front=Math.abs(vdot(u,fr));
   // the upper arm without any turn round its own length: the shortest way there, over a spot half up at the side (straight up has many shortest ways)
   const A0=qx(G,qx(qto(a.half,qr(qi(G),u)),qto(a.u0,a.half))),own=twist(qx(q(a.u),qi(A0)),u),flat=(v,n)=>{const c=vdot(v,n);return unit(v.map((x,i)=>x-c*n[i]));},bent=Math.acos(clamp(vdot(u,f),-1,1))/R,know=soft(14,30,bent);
   // how far it is really turned shows in the way the elbow folds (a hinge); a nearly straight elbow does not tell, there the pose counts. A shoulder turns about 90 each way: softly never more than 100
   let t=own;if(know>0){const x=flat(f,u),x0=flat(qr(A0,a.f0),u);t=own+round(Math.atan2(vdot(vx(x0,x),u),vdot(x0,x))-own)*know;}t=round(t);{const v=Math.abs(t)/R;if(v>70)t=Math.sign(t)*(70+30*Math.tanh((v-70)/30))*R;}
   const A=k=>qx(qa(u,t*k),A0),A2=A(1);a.arm.forEach((i,k)=>M[i]=turned(i,A(k/2),S));
   // the forearm: at the elbow only the hinge, then more and more of the turn of the palm (the two bones of the forearm cross), all of it at the wrist
   const F0=qx(qto(qr(A2,a.f0),f),A2),palm=twist(qx(q(a.h),qi(F0)),f);a.fore.forEach((i,k)=>M[i]=turned(i,qx(qa(f,palm*k/2),F0),E));
   const lift=clamp((cu+.955)/.88),over=clamp((cu+.075)/1.022),y=front*.2835;shape["Lift."+a.s]=lift*(1-over)*Math.max(.5,1-y*1.75);shape["Overhead."+a.s]=over*Math.max(.5,1-y*1.12);}
  return shape;}
 // after every movement: calm the cloth of the sweater (five times a little towards the points next to it, less on the lower sleeve so its folds stay), and let its hem ride up on a lifted thigh. The hem goes straight up along the pelvis, as far as the top of the thigh under it, and the cloth above it is pushed together: a hem that is pushed away from the thigh instead gets a tail between the legs
 function cloth(M){seat(M);let hem=null;for(const p of P){if(!p.calm&&!/Waist ribbing/.test(p.n))continue;
   if(p.calm){let a=out.slice(p.o*3,(p.o+p.v)*3),b=a.slice();for(let n=0;n<5;n++){for(let i=0;i<p.v;i++){const f=p.calm[i];if(!f)continue;let x=0,y=0,z=0;const s=p.from[i],e=p.from[i+1],w=f/(e-s);for(let k=s;k<e;k++){const j=p.next[k]*3;x+=a[j];y+=a[j+1];z+=a[j+2];}const o=i*3;b[o]=a[o]*(1-f)+x*w;b[o+1]=a[o+1]*(1-f)+y*w;b[o+2]=a[o+2]*(1-f)+z*w;}[a,b]=[b,a];}out.set(a,p.o*3);}
   if(hem===null)hem=lap(M);if(!hem)continue;
   for(let i=p.o;i<p.o+p.v;i++){const z=base[i*3+2],x=Math.abs(base[i*3]);if(z>1.12||x>.21)continue;const up=hem.high(base[i*3],base[i*3+1])*(1-soft(.86,1.12,z))*(1-soft(.19,.21,x));if(up)for(let k=0;k<3;k++)out[i*3+k]+=hem.up[k]*up;}}}
 // trousers of somebody who sits or squats span over the middle at the back, from the fullest place of one side to the other: rows of 40 points round each leg, 20 = that place, 26 = the middle (made like that by tools/tailor.js)
 const SPAN=[.45,.8,.92,.92,.92,.92];
 function seat(M){const m=mul(M[at.Hips],back[at.Hips]),on=Math.max(...["L","R"].map(s=>{const v=unit(vsub(spot(M[at["Shin."+s]]),spot(M[at["Thigh."+s]]))),d=k=>v[0]*m[k*4]+v[1]*m[k*4+1]+v[2]*m[k*4+2];return soft(20,60,Math.acos(clamp(-d(2),-1,1))/R)*soft(0,.3,-d(1));}));if(!on)return;
  const [L,Q]=["Leg.L","Leg.R"].map(n=>P.find(p=>p.n===n));for(let r=0;r<L.v/40;r++){const i=[L,Q].map(p=>p.o+r*40+20),f=on*soft(.70,.735,base[i[0]*3+2]);if(!f)continue;const A=i.map(k=>[...out.slice(k*3,k*3+3)]);
   [0,1].forEach(q=>SPAN.forEach((w,n)=>{const j=i[q]+1+n,t=.5*(1+clamp(base[j*3]/base[i[q]*3])),k=w*f;for(let a=0;a<3;a++)out[j*3+a]=mix(out[j*3+a],mix(A[1-q][a],A[q][a],t),k);}));}}
 // how far the hem has to go up, for 48 directions round the body: the top of the lifted thigh there. Between two lifted thighs the cloth spans from one to the other. Then evened out along the hem, because knitted cloth makes no steps
 const HEM=.800,THICK=.097,ROUND=48;
 function lap(M){const m=mul(M[at.Hips],back[at.Hips]),up=[m[8],m[9],m[10]],legs=["L","R"].map(s=>{const h=rest[at["Thigh."+s]],v=vsub(spot(M[at["Shin."+s]]),spot(M[at["Thigh."+s]])),l=Math.hypot(...v),d=[0,1,2].map(k=>(v[0]*m[k*4]+v[1]*m[k*4+1]+v[2]*m[k*4+2])/l);return{x:h[12],y:h[13],z:h[14],d,on:soft(20,60,Math.acos(clamp(-d[2],-1,1))/R)*soft(0,.3,-d[1])};});if(!legs[0].on&&!legs[1].on)return false;
  const top=(q,x,y,mid)=>{if(!q.on)return 0;const f=Math.max(.35,-q.d[1]),t=Math.max(0,(q.y-y)/f),ey=Math.min(0,q.y-y),ex=mid?0:x-(q.x+q.d[0]*t),r=THICK*THICK-ex*ex-ey*ey;if(r<=0)return 0;const s=q.z+q.d[2]*t+Math.sqrt(r)/f-HEM;return s>0?q.on*.15*Math.tanh(s/.15):0;},[a,b]=legs;
  let h=Array.from({length:ROUND},(_,i)=>{const o=i/ROUND*2*Math.PI,x=.176*Math.sin(o),y=.005+.138*Math.cos(o);if(x>a.x)return top(a,x,y);if(x<b.x)return top(b,x,y);const w=(x-b.x)/(a.x-b.x);return top(a,x,y,true)*w+top(b,x,y,true)*(1-w);});
  const ring=f=>h.map((_,i)=>f(k=>h[(i+k+ROUND)%ROUND]));h=ring(g=>Math.max(g(-1),g(0),g(1)));for(let n=0;n<4;n++)h=ring(g=>(g(-2)+g(-1)*2+g(0)*2+g(1)*2+g(2))/8);
  return{up,high:(x,y)=>{const o=((Math.atan2(x/.176,(y-.005)/.138)/2/Math.PI+1)%1)*ROUND,i=Math.floor(o),t=o-i;return h[i%ROUND]*(1-t)+h[(i+1)%ROUND]*t;}};}
 // where a bone is: {at, along, m} in metres, in the person's own space (x = their left, y = behind them, z = up)
 const where=(pose,...names)=>{const M=bones(pose);return names.map(n=>({at:spot(M[at[n]]),along:[...M[at[n]].slice(4,7)],m:M[at[n]],rest:rest[at[n]]}));};
 // the same for a drawing: with the shoulders gone along (see above). An upper arm also tells how far its shoulder went: went
 const drawn=(pose,...names)=>{const M=bones(pose),went=shoulders(M);return names.map(n=>({at:spot(M[at[n]]),along:[...M[at[n]].slice(4,7)],m:M[at[n]],rest:rest[at[n]],...(n.startsWith("UpperArm")?{went:went[n.slice(-1)]}:{})}));};
 const LOOK=[0,-.021,1.552,.113];
 // a wrong word stops here, with the right ones in the error: oneOf("wavee", ["wave", "nod"], "act") -> No act "wavee". Did you mean "wave"? There are: wave, nod. A good word comes back as it is
 const oneOf=(word,list,what,more="")=>{if(list.includes(word))return word;const w=String(word).toLowerCase(),far=(a,b)=>{let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(n[j-1]+1,r[j]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));r=n;}return r[b.length];},near=list.map(n=>[far(w,String(n).toLowerCase()),n]).sort((a,b)=>a[0]-b[0])[0];
  throw Error(`No ${what} ${typeof word==="string"?`"${word}"`:word}.${near&&near[0]<=Math.max(1,Math.min(3,w.length/3))?` Did you mean "${near[1]}"?`:""} There are: ${list.join(", ")}.${more?" "+more:""}`);};
 // who holds what: "mug" = in the right hand, "phone" and "open book" = in both, { L: "bag", R: { what: "mug", colour: "#c33" } } = as you say. Gives { L, R } with the names of Hand.THINGS
 const hands=h=>{const name=t=>t&&(t.what?{...t,what:name(t.what)}:t.replace(/ (\w)/g,(_,c)=>c.toUpperCase())),t=name(typeof h==="string"||h?.what?h:""),q=t?.what||t;if(q)return/^(phone|openBook)$/.test(q)?{L:t,R:t}:{R:t};return Object.fromEntries(Object.entries(h||{}).filter(([,v])=>v).map(([s,v])=>[s,name(v)]));};
 return{ready,draw,hands,oneOf,clip,stand,walk,blend,elbows,steps,where,drawn,lowNeck,mix:(a,b,t)=>a+(b-a)*t,soft,LOOK,parts:P.map(p=>p.n),bones:B.filter(b=>!b.h).map(b=>b.n)};
})();
