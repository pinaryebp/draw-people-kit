// 4 noodle arms and legs, very round shapes, no lines
const s4=async b=>{const j=bones(b.J,{x:296,leg:.98,hipW:.62,torso:.72,shW:.72,arm:1.18,fore:1.05,ankle:34,drop:34});let s="",S2;
 const N=j.neck,X=j.hips[0],B=j.hips[1],sh=(p,c,cd,dx,dy)=>fill(p,cd)+clip(p,fill(p,c,`transform="translate(${dx} ${dy})"`));
 const hx=N[0]+14,hy=N[1]-78,H=p=>put(p,hx,hy);
 s+=fill(H(tube([[-116,-120],[36,-176]],[12,12])),C.mug)+fill(H([[35,-182],[58,-186],[40,-170]]),"#f4d9b8");
 s+=sh(H(el(-36,-126,56,54)),C.hair,C.hairD,8,-9)+line(H(spiral(-36,-127,30,1.4,170,.95)),C.hairL,6,'opacity=".9"');
 s+=sh(H(el(-16,-14,84,80)),C.hair,C.hairD,8,-6);
 // legs
 const shoe=(p,fx)=>{const m=q=>put(q,p[0],p[1],0,fx,1);return fill(m(sp([[-22,-12],[14,-13],[34,4],[70,8],[88,24],[88,37,1],[-33,37,1],[-32,10]],true)),C.shoe)+fill(m(sp([[-34,34,1],[89,34,1],[88,42],[80,45],[-28,45],[-34,42]],true)),C.white);};
 for(const k of["L","R"]){const a=j["ankle"+k],n=j["knee"+k],h=j["hip"+k],q=k=="L"?16:-6;s+=fill(tube([[a[0],a[1]-26],[a[0],a[1]+2]],[24,24],{flat0:true,flat1:true}),C.skinD)+shoe([a[0]+q*.4,a[1]-8],k=="L"?.92:.8)+fill(tube([[h[0],h[1]-24],[n[0]+q,n[1]],[a[0],a[1]-22]],[38,36,34],{flat1:true}),k=="L"?C.trD:C.tr)+fill(tube([[a[0],a[1]-38],[a[0],a[1]-16]],[44,44],{flat0:true,flat1:true}),C.trL);}
 // mug arm first: it comes from behind the body
 const wl=[j.wrL[0]+26,j.wrL[1]+10],noodle=(p,c)=>fill(tube(p,[36,36,36,36]),c);
 s+=noodle([[j.shL[0]-14,j.shL[1]+12],[j.shL[0]+22,j.shL[1]+74],[j.elL[0]+10,j.elL[1]+6],[j.elL[0]+46,j.elL[1]+8],[wl[0]+6,wl[1]+2]],C.topD);
 s+=fill(tube([[N[0]+2,N[1]+16],[hx-8,hy+40]],[36,36]),C.skinD);
 const body=sp([[N[0],N[1]+4],[N[0]-46,N[1]+18],[X-66,B-90],[X-76,B-10],[X-46,B+30],[X,B+36],[X+48,B+30],[X+78,B-10],[X+66,B-90],[N[0]+48,N[1]+18]],true);
 s+=sh(body,C.top,C.topD,-12,-6)+clip(body,line(sp([[X-110,B+4],[X,B+26],[X+110,B+4]]),C.topL,8));
 s+=fill(tube([[N[0]-22,N[1]+10],[N[0]+2,N[1]+18],[N[0]+28,N[1]+10]],[20,22,20]),C.topL);
 const M=[wl[0]-48,wl[1]-34];s+=steam2(M[0],M[1]-52,"#a89a90",6)+line(el(M[0]+34,M[1],20,20),C.mugD,11)+sh(sp([[M[0]-36,M[1]-44,1],[M[0]+36,M[1]-44,1],[M[0]+32,M[1]+26],[M[0]+14,M[1]+40],[M[0]-14,M[1]+40],[M[0]-32,M[1]+26]],true),C.mug,C.mugD,-10,-3)+fill(el(M[0],M[1]-44,36,9),C.coffee);
 const g=gripHand(wl[0]+2,wl[1]-32,0,54,{fw:.28});s+=fill(g[0],C.skinD)+g.slice(1).map(q=>ol(q,C.skin,C.skinD,1.6)).join("")+fill(tube([[wl[0]+10,wl[1]-8],[wl[0]+8,wl[1]+10]],[44,42],{flat0:true,flat1:true}),C.topL);
 // waving arm
 const wr=[j.wrR[0]-14,j.wrR[1]+6];s+=noodle([[j.shR[0]+20,j.shR[1]+14],[j.shR[0]-16,j.shR[1]+66],[j.elR[0]+22,j.elR[1]+4],[j.elR[0]-16,j.elR[1]-10],[j.elR[0]-30,j.elR[1]-62],wr],C.top);
 s+=openHand(wr[0]-2,wr[1]-14,-8,50,{fw:.31,spread:1.25}).map(q=>fill(q,C.skin)).join("")+fill(tube([[wr[0]-2,wr[1]-10],[wr[0]+1,wr[1]+8]],[45,43],{flat0:true,flat1:true}),C.topL);
 // head
 const face=sp([[-50,-30],[-20,-66],[34,-66],[66,-28],[66,12],[44,50],[10,62],[-28,46],[-52,10]],true);
 s+=fill(H(el(-52,8,14,18)),C.skinD)+sh(H(face),C.skin,C.skinD,5,-1);
 s+=fill(H(el(-8,24,14,10)),C.cheek,'opacity=".6"')+fill(H(el(58,22,9,9)),C.cheek,'opacity=".6"');
 s+=fill(H(el(10,-4,6,8.5)),"#3b2432")+fill(H(el(50,-5,5.4,8)),"#3b2432")+line(H(sp([[0,-24],[10,-28],[20,-24]])),C.hairD,5)+line(H(sp([[42,-27],[51,-29],[59,-24]])),C.hairD,5);
 s+=fill(H(sp([[30,-4],[42,6],[42,16],[32,18],[26,12]],true)),C.skinD);
 s+=fill(H(sp([[14,28,1],[32,32],[50,26,1],[44,40],[32,44],[20,38]],true)),"#9c3038")+clip(H(sp([[14,28,1],[32,32],[50,26,1],[44,40],[32,44],[20,38]],true)),fill(H(el(32,27,18,6)),C.white));
 s+=sh(H(sp([[-62,12],[-74,-34],[-44,-82],[14,-94],[62,-68],[77,-20,1],[56,-46],[24,-54],[-6,-50],[-34,-22],[-46,8]],true)),C.hair,C.hairD,3,6);
 return shadow(296,902,110)+s;};
