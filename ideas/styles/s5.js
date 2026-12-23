// 5 cut paper: straight scissor cuts, no lines, two or three tones, a small shadow under every sheet
const s5=async b=>{const j=bones(b.J,{x:296,leg:.86,hipW:.85,torso:.9,shW:1,arm:1,ankle:34,drop:22});let s="";const N=j.neck,X=j.hips[0],B=j.hips[1];
 const cut=(p,c,ex="")=>{p=Array.isArray(p[0][0])?p:[p];const D=p.map(q=>d(q)).join("");return`<g filter="url(#paper)"><path d="${D}" fill="${c}"/>${ex&&clip(p,ex)}</g>`;};
 const hx=N[0]+16,hy=N[1]-98,H=p=>put(p,hx,hy),strip=(a,b,w0,w1)=>tube([a,b],[w0,w1],{flat0:true,flat1:true,raw:true});
 s+=cut(H([[-128,-150],[44,-206],[48,-194],[-124,-138]]),C.mug)+cut(H([[43,-207],[70,-208],[48,-193]]),"#f4d9b8");
 s+=cut(H([[-92,-118],[-96,-160],[-68,-196],[-24,-206],[16,-184],[28,-146],[12,-112],[-50,-100]]),C.hairD)+cut(H([[-72,-126],[-74,-158],[-48,-184],[-14,-186],[10,-164],[10,-136],[-30,-116]]),C.hair)+cut(H([[-46,-140],[-40,-164],[-16,-168],[-6,-150],[-24,-136]]),C.hairL);
 s+=cut(H([[-60,-116],[-104,-64],[-108,0],[-84,54],[-40,74],[30,20],[60,-90],[10,-122]]),C.hairD);
 const shoe=(p,fx)=>{const m=q=>put(q,p[0],p[1],0,fx,1);return cut(m([[-24,-14],[16,-16],[30,4],[72,20],[84,42],[-30,42]]),C.shoe)+cut(m([[54,13],[74,21],[84,42],[48,42]]),C.white)+cut(m([[-33,38],[86,38],[84,50],[-31,50]]),C.white);};
 for(const k of["L","R"]){const a=j["ankle"+k],n=j["knee"+k],h=j["hip"+k],t=k=="L";s+=cut(strip([a[0],a[1]-34],[a[0],a[1]-8],24,22),C.skinD)+shoe([a[0]+4,a[1]-16],t?.92:.78);
  s+=cut([[h[0]-36,h[1]-24],[h[0]+36,h[1]-24],[n[0]+27,n[1]],[a[0]+24,a[1]-30],[a[0]-24,a[1]-30],[n[0]-26,n[1]]],t?C.trD:C.tr,t?"":fill([[h[0]-40,h[1]-30],[h[0]-10,h[1]-30],[n[0]-10,n[1]],[a[0]-8,a[1]-20],[a[0]-40,a[1]-20],[n[0]-40,n[1]]],C.trL))+cut([[a[0]-29,a[1]-44],[a[0]+29,a[1]-46],[a[0]+28,a[1]-24],[a[0]-28,a[1]-22]],C.trL);}
 // mug arm
 const wl=[j.wrL[0]+32,j.wrL[1]+24],eL=[j.elL[0]+24,j.elL[1]+34],S=[j.shL[0]-8,j.shL[1]+10];
 s+=cut([[S[0]-24,S[1]],[S[0]+14,S[1]-8],[eL[0]+26,eL[1]-4],[eL[0]+8,eL[1]+28],[eL[0]-24,eL[1]+16]],C.topD);
 s+=cut([[N[0]-18,N[1]+20],[hx-34,hy+34],[hx+14,hy+50],[N[0]+24,N[1]+20]],C.skinD);
 const body=[[N[0]-34,N[1]+4],[j.shR[0]-4,j.shR[1]+2],[X-72,B-60],[X-76,B+22],[X+78,B+26],[X+74,B-60],[j.shL[0]+8,j.shL[1]+2],[N[0]+38,N[1]+4]];
 s+=cut(body,C.top,fill([[N[0]+16,N[1]],[N[0]+90,N[1]],[X+100,B+40],[X+40,B+40]],C.topD))+cut([[X-79,B+6],[X+81,B+10],[X+79,B+36],[X-77,B+32]],C.topL);
 s+=cut([[N[0]-42,N[1]],[N[0]-4,N[1]+16],[N[0]+44,N[1]],[N[0]+46,N[1]+16],[N[0]-2,N[1]+36],[N[0]-46,N[1]+16]],C.topL);
 s+=cut([[eL[0]-26,eL[1]+8],[eL[0]+4,eL[1]+30],[eL[0]+28,eL[1]+6],[wl[0]+24,wl[1]+10],[wl[0]-18,wl[1]+2]],C.top);
 const M=[wl[0]-54,wl[1]-36];s+=cut([[M[0]+28,M[1]-28],[M[0]+56,M[1]-22],[M[0]+58,M[1]+16],[M[0]+28,M[1]+24],[M[0]+28,M[1]+10],[M[0]+44,M[1]+6],[M[0]+43,M[1]-12],[M[0]+28,M[1]-16]],C.mugD);
 s+=cut([[M[0]-38,M[1]-52],[M[0]+38,M[1]-54],[M[0]+30,M[1]+42],[M[0]-28,M[1]+44]],C.mug,fill([[M[0]+12,M[1]-60],[M[0]+44,M[1]-60],[M[0]+40,M[1]+50],[M[0]+8,M[1]+50]],C.mugD))+fill([[M[0]-34,M[1]-50],[M[0],M[1]-60],[M[0]+34,M[1]-52],[M[0],M[1]-44]],C.coffee);
 for(const[a,q]of[[-24,2],[2,-4]])s+=cut(tube([[M[0]+14+a,M[1]-68+q],[M[0]+a+5,M[1]-82+q],[M[0]+a+20,M[1]-96+q],[M[0]+14+a,M[1]-112+q]],[2,9,9,2]),C.white);
 const g=gripHand(wl[0]-2,wl[1]-34,0,62,{fw:.25,flat:false});s+=cut(g[0],C.skinD)+g.slice(1).map(q=>cut(q,C.skin)).join("");
 s+=cut(put([[-24,-12],[24,-12],[25,14],[-25,12]],wl[0]+6,wl[1]+14,-8),C.topL);
 // waving arm
 const wr=[j.wrR[0]-4,j.wrR[1]],eR=[j.elR[0]-2,j.elR[1]+6],R=[j.shR[0]+12,j.shR[1]+14];
 s+=cut([[R[0]-12,R[1]-16],[R[0]+10,R[1]+2],[R[0]+8,R[1]+44],[eR[0]+30,eR[1]+14],[eR[0]-6,eR[1]+30],[eR[0]-28,eR[1]+2]],C.topD);
 s+=cut(openHand(wr[0]-2,wr[1]-10,-8,58,{fw:.27,spread:1.15}),C.skin);
 s+=cut([[eR[0]-29,eR[1]+4],[eR[0]-4,eR[1]+32],[eR[0]+28,eR[1]+8],[wr[0]+22,wr[1]+4],[wr[0]-22,wr[1]+6]],C.top)+cut(put([[-27,-14],[27,-13],[26,13],[-26,14]],wr[0],wr[1]+2,-10),C.topL);
 // head: light side and shade side
 s+=cut(H([[-86,-6],[-74,-22],[-60,-8],[-62,22],[-74,26]]),C.skinD);
 s+=cut(H([[-64,-50],[-20,-96],[44,-94],[76,-54],[76,6],[62,48],[34,76],[8,74],[-46,40],[-66,10]]),C.skin,fill(H([[40,-100],[100,-100],[100,90],[20,90],[36,60],[44,34],[34,-10]]),"#efb594"));
 s+=cut(H([[34,-20],[62,18],[56,28],[30,26]]),C.skinD);
 s+=fill(H(el(-14,26,15,11)),C.cheek,'opacity=".8"')+fill(H(el(68,24,8,10)),C.cheek,'opacity=".8"');
 for(const[x,k]of[[2,1],[60,.82]])s+=fill(H(tube([[x-17*k,-4],[x-9*k,-14],[x+3*k,-16],[x+15*k,-6]],[2,8,8,2])),"#3b2432")+fill(H([[x-18*k,-34],[x-2*k,-46],[x+18*k,-38],[x-1*k,-39]]),C.hairD);
 s+=fill(H([[14,42],[36,46],[62,40],[52,56],[36,60],[22,54]]),"#a8353b")+fill(H([[18,43],[36,47],[58,42],[52,48],[36,51],[24,49]]),C.white);
 s+=cut(H([[-82,14],[-100,-50],[-66,-108],[0,-126],[62,-106],[88,-56],[84,-34],[56,-70],[14,-62],[-34,-56],[-58,-24],[-66,14]]),C.hair,fill(H([[-60,-110],[0,-130],[20,-100],[-40,-80]]),C.hairL))+cut(H([[-20,-120],[62,-106],[88,-56],[84,-34],[44,-84]]),C.hairD);
 return shadow(296,902,118)+`<defs><filter id="paper" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2.5" dy="4" stdDeviation="2.6" flood-color="#3a2430" flood-opacity=".34"/></filter><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="8" result="n"/><feDiffuseLighting in="n" lighting-color="#fff" surfaceScale=".7" result="l"><feDistantLight azimuth="50" elevation="62"/></feDiffuseLighting></filter></defs>${s}<rect width="600" height="1010" filter="url(#grain)" style="mix-blend-mode:multiply" opacity=".4"/>`;};
