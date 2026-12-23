// 6 loose ink sketch, colour that spills a little over the lines
const s6=async b=>{const j=bones(b.J,{x:296,leg:.97,hipW:.92,torso:.93,shW:.95,arm:1,ankle:42,drop:16}),I="#26233a";let col="",ink="";const N=j.neck,X=j.hips[0],B=j.hips[1];
 const V={hair:'#d8602f',top:'#2f9ca0',tr:'#3f5fa3',shoe:'#e25a40',skin:'#ffdcc4'};const jit=(p,a)=>p.map(q=>[q[0]+(rnd()-.5)*a,q[1]+(rnd()-.5)*a,q[2]]);
 // a brush stroke: thin, thick, thin, drawn once more a little beside it
 const br=(p,w=5,n=2,a=5)=>{for(let k=0;k<n;k++){const W=k?w*.45:w,q=jit(p,k?a:a*.3);ink+=fill(tube(sp(q),[W*.25,W*(.7+rnd()*.5),W*(.8+rnd()*.4),W*.2]),I,`opacity="${k?.7:.95}"`);}};
 const wash=(p,c,dx=7,dy=5,o=.86)=>{const q=sp(jit(p,7),true);col+=`<g transform="translate(${dx} ${dy})"><path d="${d(q)}" fill="${c}" opacity="${o}"/><path d="${d(q)}" fill="none" stroke="${c}" stroke-width="3" opacity=".55"/></g>`;};
 const blot=(p,c,dx=7,dy=5,o=.86)=>col+=fill(p,c,`transform="translate(${dx} ${dy})" opacity="${o}"`);
 const hx=N[0]+14,hy=N[1]-96,H=p=>put(p,hx,hy);
 // colour
 wash(H([[-60,-112],[-84,-150],[-56,-186],[-10,-190],[18,-156],[-4,-116]]),V.hair);
 wash(H([[-56,20],[-88,-20],[-78,-84],[-20,-116],[44,-104],[66,-58],[30,-64],[-20,-56],[-44,-10]]),V.hair,5,4);
 wash(H([[-46,-40],[10,-66],[60,-56],[62,0],[40,50],[14,62],[-24,40],[-46,10]]),V.skin,6,4,.95);
 wash([[N[0]-18,N[1]+20],[N[0]-20,N[1]-62],[N[0]+18,N[1]-44],[N[0]+22,N[1]+18]],C.skinD,3,2,.8);
 wash([[N[0]-34,N[1]+4],[j.shR[0]-6,j.shR[1]+10],[X-62,B-90],[X-66,B+16],[X+66,B+22],[X+62,B-90],[j.shL[0]+6,j.shL[1]+10],[N[0]+36,N[1]+4]],V.top);
 const eR=[j.elR[0]-4,j.elR[1]+4],wr=[j.wrR[0]-4,j.wrR[1]],eL=[j.elL[0]+20,j.elL[1]+26],wl=[j.wrL[0]+32,j.wrL[1]+18];
 blot(tube(limb([j.shR[0]+8,j.shR[1]+18],eR,[wr[0]-1,wr[1]-4],.25),[46,46,44,40],{flat1:true}),V.top);blot(tube(limb([j.shL[0]-6,j.shL[1]+18],eL,[wl[0]+3,wl[1]-2],.25),[44,44,42,40],{flat1:true}),V.top);
 for(const k of["L","R"]){const a=j["ankle"+k],n=j["knee"+k],h=j["hip"+k];blot(tube([[h[0],h[1]+42],n,[a[0],a[1]-26]],[60,48,42],{flat1:true}),V.tr,6,4,.82);wash([[a[0]-20,a[1]-16],[a[0]+18,a[1]-18],[a[0]+(k=="L"?74:44),a[1]+20],[a[0]+(k=="L"?74:44),a[1]+38],[a[0]-26,a[1]+38]],V.shoe,5,4);blot(tube([[a[0],a[1]-18],[a[0],a[1]-12]],[18,18]),V.skin,2,2);}
 const M=[wl[0]-50,wl[1]-36];
 const hR=openHand(wr[0]-2,wr[1]-8,-8,50,{fw:.25,len:1.06}),g=gripHand(wl[0]-2,wl[1]-34,0,54,{fw:.25});hR.forEach(q=>blot(q,V.skin,4,3,1));g.forEach(q=>blot(q,V.skin,4,3,1));
 wash([[M[0]-32,M[1]-44],[M[0]+32,M[1]-44],[M[0]+28,M[1]+36],[M[0]-28,M[1]+36]],C.mug,6,4,.95);
 // ink: legs
 for(const k of["L","R"]){const a=j["ankle"+k],n=j["knee"+k],h=j["hip"+k],t=k=="L";
  br([[h[0]-(t?14:34),h[1]+(t?70:8)],[n[0]-24,n[1]],[a[0]-21,a[1]-34]],5);br([[h[0]+(t?34:16),h[1]+(t?8:78)],[n[0]+25,n[1]],[a[0]+21,a[1]-34]],5);
  br([[a[0]-25,a[1]-42],[a[0],a[1]-38],[a[0]+25,a[1]-43]],4);br([[a[0]-26,a[1]-24],[a[0],a[1]-20],[a[0]+26,a[1]-25]],4.5);br([[a[0]-26,a[1]-43],[a[0]-27,a[1]-24]],4,1);br([[a[0]+25,a[1]-44],[a[0]+27,a[1]-25]],4,1);
  br([[n[0]-16,n[1]-6],[n[0],n[1]+2],[n[0]+12,n[1]-2]],3,1);
  const m=q=>put(q,a[0]+2,a[1],0,t?.9:.62,1);br(m([[-22,-14],[-30,14],[-28,32]]),5);br(m([[14,-16],[34,2],[72,12],[88,30],[84,40]]),5);br(m([[-32,30],[20,32],[86,29]]),3.5,1);br(m([[-32,41],[20,44],[86,41]]),6);br(m([[4,-6],[26,-12]]),3,1);br(m([[14,4],[38,-2]]),3,1);br(m([[58,10],[52,30]]),3,1);}
 // body
 br([[N[0]-34,N[1]+6],[j.shR[0]+2,j.shR[1]],[j.shR[0]-8,j.shR[1]+12]],5);br([[N[0]+36,N[1]+6],[j.shL[0],j.shL[1]],[j.shL[0]+10,j.shL[1]+14]],5);
 br([[j.shR[0]+16,j.shR[1]+66],[X-58,B-80],[X-64,B-4]],5.5);br([[j.shL[0]-14,j.shL[1]+66],[X+58,B-90],[X+62,B-2]],5);
 br([[X-66,B-4],[X,B+5],[X+66,B]],4.5);br([[X-64,B+18],[X,B+27],[X+66,B+22]],5.5);for(let q=-5;q<=5;q++)br([[X+q*12,B+4],[X+q*12+1,B+21]],2.4,1);
 br([[N[0]-34,N[1]+2],[N[0]-4,N[1]+18],[N[0]+36,N[1]+2]],4.5);br([[N[0]-38,N[1]+12],[N[0]-4,N[1]+32],[N[0]+40,N[1]+12]],5);
 br([[N[0]-19,N[1]+4],[N[0]-17,N[1]-24],[N[0]-24,N[1]-66]],4.5,1);br([[N[0]+22,N[1]+4],[N[0]+19,N[1]-18],[N[0]+21,N[1]-36]],4.5,1);
 // sleeves: the outside in one go, the inside from the fold
 br([[j.shR[0]-4,j.shR[1]+6],[j.shR[0]-26,j.shR[1]+36],[eR[0]+25,eR[1]-30]],5);br([[eR[0]+27,eR[1]-22],[eR[0]+22,eR[1]-44],[wr[0]+20,wr[1]-4]],5);
 br([[j.shR[0]+18,j.shR[1]+64],[eR[0]+34,eR[1]+10],[eR[0]+6,eR[1]+22],[eR[0]-18,eR[1]+12],[eR[0]-25,eR[1]-16],[wr[0]-22,wr[1]+2]],5.5);br([[eR[0]+10,eR[1]-10],[eR[0]+20,eR[1]-22]],3.4,1);
 br([[j.shL[0]+8,j.shL[1]+8],[j.shL[0]+20,j.shL[1]+50]],5);br([[j.shL[0]-10,j.shL[1]+78],[eL[0]-26,eL[1]-12],[eL[0]-10,eL[1]+18],[eL[0]+14,eL[1]+18],[wl[0]+22,wl[1]+20],[wl[0]+25,wl[1]+2]],5.5);br([[eL[0]+18,eL[1]-14],[wl[0]-20,wl[1]+14]],4,1);
 // hands: one clean ink line, so they stay good hands
 const inkHand=(ps,w)=>{ps=Array.isArray(ps[0][0])?ps:[ps];const D=ps.map(q=>d(q)).join("");return`<path d="${D}" fill="none" stroke="${I}" stroke-width="${w*2}" stroke-linejoin="round" mask="url(#MASK)"/>`;};
 const out=(ps,w)=>{ps=Array.isArray(ps[0][0])?ps:[ps];const i="m"+ID++,D=ps.map(q=>d(q)).join("");ink+=`<mask id="${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="1010"><rect width="600" height="1010" fill="#fff"/><path d="${D}" fill="#000"/></mask><path d="${D}" fill="none" stroke="${I}" stroke-width="${w*2}" stroke-linejoin="round" mask="url(#${i})"/>`;};
 out(hR,2.6);br([[wr[0]-23,wr[1]+3],[wr[0],wr[1]+4],[wr[0]+21,wr[1]-3]],4.5);br([[wr[0]-20,wr[1]+24],[wr[0]+20,wr[1]+17]],3.5,1);br(put([[-14,-26],[0,-34],[14,-30]],wr[0],wr[1]),2.4,1);
 // mug and hand
 br([[M[0]-32,M[1]-44],[M[0]-31,M[1]+10],[M[0]-24,M[1]+38]],5);br([[M[0]+32,M[1]-44],[M[0]+31,M[1]+10],[M[0]+25,M[1]+38]],5);br([[M[0]-25,M[1]+38],[M[0],M[1]+43],[M[0]+26,M[1]+38]],5);
 br([[M[0]-32,M[1]-44],[M[0],M[1]-53],[M[0]+32,M[1]-44]],3.5,1);br([[M[0]-32,M[1]-44],[M[0],M[1]-35],[M[0]+32,M[1]-44]],4,1);
 for(const a of[-10,10])br([[M[0]+a,M[1]-64],[M[0]+a-8,M[1]-80],[M[0]+a+6,M[1]-96],[M[0]+a-2,M[1]-112]],3.4,1);
 out(g[0],2.4);g.slice(1).forEach(q=>{ink+=fill(q,V.skin);out(q,2.3);});br([[wl[0]-14,wl[1]+2],[wl[0]+22,wl[1]+4]],4);
 // head
 br(H([[62,-48],[66,-26],[60,-8],[65,10],[56,34],[34,58],[14,62]]),4.5,2,3);br(H([[14,62],[-10,54],[-34,30],[-42,12]]),4.5,2,3);
 br(H([[-46,-12],[-58,-14],[-60,6],[-48,20],[-42,12]]),4,1);
 const eye=(x,k)=>{br(H([[x-15*k,-10],[x-6*k,-20],[x+6*k,-20],[x+14*k,-10]]),5.5,1);br(H([[x-14*k,-12],[x-21*k,-19]]),3.4,1);ink+=fill(H(el(x+1,-9,5.6*k,7.5)),I)+fill(H(el(x+3,-12,2)),"#fff");br(H([[x-17*k,-34],[x,-42],[x+16*k,-36]]),5,2,3);};eye(0,1);eye(46,.8);
 br(H([[26,-14],[32,2],[38,12],[28,17]]),3.6,1);br(H([[6,30],[22,38],[44,28]]),5,1);br(H([[3,27],[7,32]]),3,1);
 col+=fill(H(el(-12,18,15,10)),C.cheek,'opacity=".55"')+fill(H(el(54,16,8,9)),C.cheek,'opacity=".5"')+fill(H(sp([[8,32],[24,38],[44,30],[34,42],[22,44]],true)),C.lip,'opacity=".7"');
 // hair
 for(const q of[[[-44,14],[-78,-14],[-80,-66],[-44,-104],[4,-114],[46,-100],[64,-62],[62,-40]],[[60,-52],[34,-72],[0,-66],[-34,-34],[-42,-4]],[[-62,-20],[-58,-66],[-20,-98]],[[-40,-34],[-20,-70],[20,-94]],[[0,-68],[24,-84],[46,-84]],[[-70,-6],[-72,-40]],[[62,-46],[70,-20],[64,6]],[[-46,18],[-54,38],[-48,54]]])br(H(q),4.6,2,7);
 for(const q of[[[-52,-108],[-84,-134],[-72,-176],[-28,-194],[10,-176],[18,-138],[-8,-112]],spiral(-28,-152,30,1.5,130).filter((_,i)=>i%4==0),[[-70,-150],[-48,-184],[-10,-186]]])br(H(q),4.6,2,8);
 br(H([[-76,-139],[-118,-126]]),3,1);br(H([[-72,-128],[-116,-114]]),3,1);br(H([[-118,-127],[-121,-120],[-116,-114]]),3,1);br(H([[14,-174],[46,-186],[62,-187]]),3,1);br(H([[17,-163],[50,-175],[62,-186]]),3,1);col+=fill(H(tube([[-116,-120],[-80,-132]],[12,12])),C.mug)+fill(H(tube([[14,-168],[50,-181]],[11,11])),C.mug);
 // loose floor strokes
 br([[190,905],[290,911],[420,904]],4,2,8);br([[230,918],[330,920]],3,1);
 return`<defs><filter id="wet" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="12" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="hand6"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="3.5" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#wet)" style="mix-blend-mode:multiply">${col}</g><g filter="url(#hand6)">${ink}</g>`;};
