// small drawing helpers for the look test. A shape is a list of points; everything becomes SVG paths
const f=n=>Math.round(n*10)/10,mix=(a,b,t)=>a+(b-a)*t,mp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)],RAD=Math.PI/180;
let SEED=1;const rnd=()=>{SEED=(SEED*16807)%2147483647;return SEED/2147483647;},seed=n=>{SEED=n*7919+13;for(let i=0;i<5;i++)rnd();};
const C={skin:"#f6cdb0",skinD:"#e9a98a",hair:"#c4562c",hairD:"#9c3f22",hairL:"#dd7340",top:"#2f8f94",topD:"#22737d",topL:"#4aa9aa",tr:"#34466b",trD:"#273654",trL:"#4a6190",shoe:"#d9583f",mug:"#f2b233",mugD:"#d8932a",white:"#fffaf0",coffee:"#6b3d2a",cheek:"#f0866a",lip:"#c8453f"};
// smooth line through points; a third value 1 makes a sharp corner
function sp(P,closed=false,n=10){const N=P.length,g=i=>closed?P[(i+N)%N]:P[Math.max(0,Math.min(N-1,i))],o=[];
 for(let i=0;i<(closed?N:N-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),t1=b[2]?[0,0]:[(c[0]-a[0])/2,(c[1]-a[1])/2],t2=c[2]?[0,0]:[(d[0]-b[0])/2,(d[1]-b[1])/2];
  for(let k=0;k<n;k++){const u=k/n,u2=u*u,u3=u2*u,A=2*u3-3*u2+1,B=u3-2*u2+u,D=-2*u3+3*u2,E=u3-u2;o.push([A*b[0]+B*t1[0]+D*c[0]+E*t2[0],A*b[1]+B*t1[1]+D*c[1]+E*t2[1]]);}}
 if(!closed)o.push(P[N-1].slice(0,2));return o;}
const d=(p,closed=true)=>"M"+p.map(q=>f(q[0])+" "+f(q[1])).join("L")+(closed?"Z":"");
const el=(x,y,rx,ry=rx,a=0,n=40)=>Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI,X=Math.cos(t)*rx,Y=Math.sin(t)*ry,c=Math.cos(a*RAD),s=Math.sin(a*RAD);return[x+X*c-Y*s,y+X*s+Y*c];});
// a tube along points with a width at each point; round ends unless flat
function tube(P,W,{flat0=false,flat1=false,raw=false}={}){const c=raw?P:sp(P),m=c.length,w=i=>{const u=i/(m-1)*(W.length-1),k=Math.min(W.length-2,u|0),t=u-k,s=t*t*(3-2*t);return mix(W[k],W[k+1],s)/2;},L=[],R=[];let a0,a1;
 for(let i=0;i<m;i++){const p=c[Math.max(0,i-1)],q=c[Math.min(m-1,i+1)],a=Math.atan2(q[1]-p[1],q[0]-p[0]),r=w(i);if(!i)a0=a;a1=a;L.push([c[i][0]+Math.sin(a)*r,c[i][1]-Math.cos(a)*r]);R.push([c[i][0]-Math.sin(a)*r,c[i][1]+Math.cos(a)*r]);}
 const cap=(q,a,r)=>Array.from({length:9},(_,k)=>{const t=a-Math.PI/2+(k+1)/10*Math.PI;return[q[0]+Math.cos(t)*r,q[1]+Math.sin(t)*r];});
 return[...L,...(flat1?[]:cap(c[m-1],a1,w(m-1))),...R.reverse(),...(flat0?[]:cap(c[0],a0+Math.PI,w(0)))];}
const limb=(a,b,c,r=.3)=>[a,mp(a,b,1-r),mp(b,c,r),c]; // a soft bend at the joint
const T=(s,x,y,a=0,k=1,ky=k)=>p=>{const c=Math.cos(a*RAD),n=Math.sin(a*RAD),X=p[0]*k,Y=p[1]*ky;return[x+X*c-Y*n,y+X*n+Y*c,p[2]];}; // a placer
const put=(P,x,y,a=0,k=1,ky=k)=>P.map(T(0,x,y,a,k,ky));
const fill=(p,c,x="")=>`<path d="${d(p)}" fill="${c}" ${x}/>`,line=(p,c,w,x="")=>`<path d="${d(p,false)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
let ID=0;const clip=(p,s)=>{const i="c"+ID++;return`<clipPath id="${i}"><path d="${(Array.isArray(p[0][0])?p:[p]).map(q=>d(q)).join("")}" clip-rule="nonzero"/></clipPath><g clip-path="url(#${i})">${s}</g>`;};
// outlined: shapes that melt together inside one ink line. shade = [colour, dx, dy]: a darker edge on one side
const ol=(ps,c,ink,w,shade,extra="")=>{ps=Array.isArray(ps[0][0])?ps:[ps];const all=ps.map(q=>d(q)).join("");return (w?`<path d="${all}" fill="${ink}" stroke="${ink}" stroke-width="${w*2}" stroke-linejoin="round"/>`:"")+`<path d="${all}" fill="${shade?shade[0]:c}"/>`+(shade||extra?clip(ps,(shade?`<path d="${all}" fill="${c}" transform="translate(${shade[1]} ${shade[2]})"/>`:"")+extra):"");};
// an open hand, palm to us, fingers up. (0,0) = the wrist, 1 = the width of the palm. thumb on the right (her right hand)
function openHand(x,y,a,k,{fw=.27,len=1,spread=1,flat=false,flip=1}={}){const F=[[.35,-.86,.86,8],[.115,-.95,.98,1],[-.13,-.93,.90,-7],[-.355,-.80,.70,-17]],o={flat1:flat};
 const palm=sp([[-.29,.12],[-.36,-.2],[-.49,-.55],[-.49,-.85],[-.2,-1.02],[.2,-1.02],[.47,-.88],[.45,-.55],[.33,-.15],[.29,.12]],true);
 const fs=F.map(([X,Y,l,g])=>{g*=spread*RAD;l*=len;const e=[X+Math.sin(g)*l,Y-Math.cos(g)*l],m=[mix(X,e[0],.5)+.02,mix(Y,e[1],.5)];return tube([[X-Math.sin(g)*.2,Y+Math.cos(g)*.2],m,e],[fw*1.02,fw*1.03,fw*.86],o);});
 const th=tube([[.05,-.22],[.42,-.4],[.76,-.62],[1.02,-.92]],[fw*1.7,fw*1.5,fw*1.16,fw*.98],o);
 return[palm,...fs,th].map(p=>put(p,x,y,a,k*flip,k));}
const spiral=(x,y,r,turns=1.6,a0=0,ky=1)=>Array.from({length:40},(_,i)=>{const u=i/39,a=a0*RAD+u*turns*6.283,R=r*(1-u*.86);return[x+Math.cos(a)*R,y+Math.sin(a)*R*ky];});
const wave=(x,y,h,k=6)=>Array.from({length:24},(_,i)=>{const u=i/23;return[x+Math.sin(u*6.6)*k*(.5+u*.6),y-u*h];});
// a hand round the handle of a mug, the mug is on its left. (0,0) = the middle of the hand, 1 = height of the fist. Returns [back, fingers.., thumb]
function gripHand(x,y,a,k,{fw=.27,flat=false}={}){const o={flat1:flat},back=sp([[.1,-.5],[.38,-.44],[.56,-.12],[.56,.3],[.36,.58],[.05,.52],[-.05,0]],true);
 const fs=[[-.36,-.40,.36],[-.12,-.46,.42],[.12,-.43,.40],[.35,-.33,.32]].map(([Y,l,r])=>tube([[r,Y+.02],[.02,Y-.03],[l,Y+.02]],[fw*.95,fw*1.03,fw*.92],o));
 const th=tube([[.32,-.42],[.08,-.62],[-.3,-.66]],[fw*1.25,fw*1.12,fw*.9],o);return[back,...fs,th].map(p=>put(p,x,y,a,k));}
