// 2 big nose, big round eyes, huge hair, shaky ink line, flat bright colours
const s2=async b=>{const I="#1f2140",w=3,j=bones(b.J,{x:292,leg:.74,hipW:.8,torso:.86,shW:.95,arm:.98,ankle:40,drop:20}),o=(p,c,sh,ex)=>ol(p,c,I,w,sh,ex),ln=(p,W=4,c=I)=>line(sp(p),c,W);let s="";
 const TOP="#1f9aa0",TD="#157782",HR="#e2602b",HD="#b9431f",TRO="#2f4a8c",TRD="#22376c",SK="#fbc9a4",SKD="#f0a27c",SH="#e04a36",MG="#ffbf2e";
 const hx=j.neck[0]+18,hy=j.neck[1]-112;
 // hair behind, with the pencil through the bun
 const H=p=>put(p,hx,hy);
 s+=o(H(tube([[-178,-196],[60,-262]],[15,15])),"#ffcf3f")+o(H([[58,-268],[82,-274],[96,-272],[84,-260],[64,-252]]),"#f4d9b8")+fill(H([[84,-272],[97,-272],[86,-262]]),I);
 s+=o(H(puff([[-20,-138],[-86,-132],[-126,-168],[-122,-222],[-80,-262],[-22,-268],[30,-244],[48,-194],[30,-148]],.2)),HR,[HD,6,-9]);
 for(const q of[spiral(-38,-198,52,1.9,150,.86),[[14,-160],[28,-186],[22,-218]],[[-98,-166],[-104,-190]],[[-30,-256],[-8,-252]]])s+=ln(H(q),3.6,HD);
 s+=o(H(puff([[60,-128],[0,-152],[-66,-146],[-124,-112],[-160,-58],[-164,4],[-134,54],[-84,82],[-30,70],[60,-40]],.2)),HR,[HD,7,-9]);
 for(const q of[[[-132,-60],[-146,-40],[-130,-24]],[[-140,4],[-148,24],[-130,32]],[[-106,36],[-112,54],[-94,58]],[[-104,-6],[-116,12],[-100,24]],[[-104,-92],[-120,-78]],[[-94,-126],[-74,-134]]])s+=ln(H(q),3.6,HD);
 // far leg, near leg, shoes
 const shoe=(p,k,fx)=>{const m=q=>put(q,p[0],p[1],0,k*fx,k);return o(m(sp([[-26,-22],[20,-24],[34,-4],[74,8],[92,30],[86,44,1],[-32,44,1],[-34,10]],true)),SH,["#b23329",4,-6])+o(m(sp([[-36,38,1],[90,38,1],[92,52],[84,56],[-32,56],[-38,50]],true)),C.white)+o(m(sp([[56,2],[80,12],[92,30],[88,38,1],[50,38,1],[46,18]],true)),C.white)+ln(m([[6,-8],[24,-12]]),4,C.white)+ln(m([[14,4],[34,0]]),4,C.white);};
 for(const k of["L","R"]){const a=j["ankle"+k],n=j["knee"+k],h=j["hip"+k];s+=o(tube([a,[a[0],a[1]-34]],[20,20]),SK)+shoe([a[0]+(k=="L"?6:2),a[1]-10],k=="L"?.9:.94,k=="L"?1:.8);
  s+=o(tube([[h[0],h[1]-20],n,[a[0],a[1]-26]],[56,42,38],{flat1:true}),TRO,[TRD,k=="L"?-9:6,0])+o(tube([[a[0],a[1]-40],[a[0],a[1]-22]],[48,48],{flat0:true,flat1:true}),"#6f8fd6");}
 // the arm that holds the mug, behind the body
 const sl=(a,e,r,W)=>tube(limb(a,e,r,.3),W,{flat1:true});
 // neck
 s+=o(tube([[j.neck[0]+4,j.neck[1]+20],[hx-10,hy+60]],[46,44]),SK,[SKD,8,8]);
 // body: a big bell of a jumper
 const N=j.neck,B=j.hips[1]+22,X=j.hips[0],body=sp([[N[0]-30,N[1]+2],[j.shR[0]-10,j.shR[1]+4],[j.shR[0]-22,j.shR[1]+50],[X-88,B-70],[X-98,B,1],[X+100,B+4,1],[X+88,B-70],[j.shL[0]+16,j.shL[1]+50],[j.shL[0]+4,j.shL[1]+4],[N[0]+34,N[1]+2]],true);
 let knit="";for(let r=0;r<9;r++)for(let q=0;q<11;q++){const x=X-100+q*21+(r%2)*10,y=N[1]+52+r*25;knit+=line([[x-5,y-5],[x,y+3],[x+5,y-5]],"#54bdbd",3);}
 s+=o(body,TOP,[TD,9,-5],knit);
 s+=o(sp([[X-98,B-10,1],[X,B-2],[X+100,B-6,1],[X+97,B+26,1],[X,B+31],[X-95,B+22,1]],true),TOP,[TD,0,-7]);for(let q=-4;q<=4;q++)s+=ln([[X+q*20,B+4],[X+q*20,B+20]],3,TD);
 // mug arm in front of the far side
 const wl=[j.wrL[0]+34,j.wrL[1]+40],arm=sl([j.shL[0]-10,j.shL[1]+22],[j.elL[0]+24,j.elL[1]+42],[wl[0]-2,wl[1]+18],[56,54,50,42]);s+=o(arm,TOP,[TD,-6,-7]);
 const M=[wl[0]-56,wl[1]-42];s+=steam2(M[0],M[1]-60,I);
 s+=o(sp([[M[0]+28,M[1]-26],[M[0]+58,M[1]-22],[M[0]+62,M[1]+20],[M[0]+28,M[1]+26]],true),MG)+o(sp([[M[0]+30,M[1]-13],[M[0]+46,M[1]-11],[M[0]+47,M[1]+10],[M[0]+30,M[1]+13]],true),TOP);
 s+=o(sp([[M[0]-38,M[1]-50,1],[M[0]+38,M[1]-50,1],[M[0]+34,M[1]+38],[M[0]+20,M[1]+48],[M[0]-20,M[1]+48],[M[0]-34,M[1]+38]],true),MG,["#e8962a",-9,-4])+o(el(M[0],M[1]-50,38,10),"#7a4128");
 s+=fill(sp([[M[0]-5,M[1]+14],[M[0]-22,M[1]-6],[M[0]-14,M[1]-17],[M[0]-5,M[1]-9],[M[0]+4,M[1]-17],[M[0]+12,M[1]-6]],true),SH);
 s+=o(tube([[wl[0]+2,wl[1]-20],[wl[0]+4,wl[1]+10]],[34,34]),SK);
 s+=o(put(sp([[-22,-14,1],[22,-10,1],[24,14,1],[-22,16,1]],true),wl[0]+4,wl[1]+16,-14),TOP,[TD,0,-5]);
const g=gripHand(wl[0]-2,wl[1]-34,0,64);s+=o([g[0]],SK)+g.slice(1).map(q=>o(q,SK)).join("");
 // the waving arm
 const wr=[j.wrR[0]-6,j.wrR[1]];s+=o(sl([j.shR[0]+14,j.shR[1]+24],[j.elR[0]-4,j.elR[1]+4],wr,[62,60,54,44]),TOP,[TD,7,-6]);
 s+=fill(el(j.shR[0]+22,j.shR[1]+30,37,37),TOP);
 s+=o(openHand(wr[0]-2,wr[1]-10,-8,60,{fw:.29}),SK,[SKD,4,-4]);s+=o(put(sp([[-25,-13,1],[25,-13,1],[26,14,1],[-26,14,1]],true),wr[0],wr[1]+2,-9),TOP,[TD,0,-5]);
 // collar
 s+=o(sp([[N[0]-38,N[1]-2],[N[0],N[1]+16],[N[0]+40,N[1]-2],[N[0]+44,N[1]+16],[N[0],N[1]+38],[N[0]-44,N[1]+16]],true),TOP,[TD,0,-7]);
 // face
 const face=sp([[-72,-60],[-30,-104],[40,-108],[84,-66],[90,-20],[88,26],[70,64],[36,86],[0,78],[-46,46],[-72,8]],true);
 s+=o(H(el(-72,8,18,24,-12)),SK)+ln(H([[-78,0],[-68,6],[-74,16]]),3.4,SKD.replace("a2","80"))+o(H(el(-76,42,9,11)),"#ffcf3f");
 s+=o(H(face),SK,[SKD,9,-4]);
 s+=fill(H(el(-28,38,21,16)),"#f58a6c",'opacity=".75"');
 const eye=(x,y,rx,ry,px)=>o(H(el(x,y,rx,ry)),"#fffdf6")+fill(H(el(x+px,y+3,11,13)),I)+fill(H(el(x+px+4,y-2,4)),"#fff")+clip(H(el(x,y,rx,ry)),fill(H([[x-40,y-50],[x+40,y-50],[x+40,y-ry*.72],[x,y-ry*.84],[x-40,y-ry*.66]]),"#f0a27c")+ln(H([[x-40,y-ry*.66],[x,y-ry*.84],[x+40,y-ry*.72]]),4));
 s+=eye(72,-22,21,26,3)+eye(6,-20,29,31,7);
 s+=ln(H([[-24,-34],[-36,-44]]),4)+ln(H([[-18,-44],[-27,-56]]),4);
 // mouth, then the nose over it
 const mo=H(sp([[10,46,1],[26,55],[46,58],[72,49,1],[70,66],[54,82],[34,80],[18,66]],true));s+=o(mo,"#7c1f2e",null,fill(H(sp([[6,42],[42,52],[78,42],[72,60],[46,67],[16,60]],true)),"#fffdf6")+fill(H(el(46,84,17,9)),"#ef6a62"))+ln(H([[4,49],[10,46],[13,41]]),4);
 const no=H(sp([[42,-6],[62,-8],[88,-6],[104,10],[102,32],[82,42],[56,38],[44,24]],true));s+=fill(no,SK)+clip(no,fill(H(el(94,22,23,21)),"#f4916f",'opacity=".8"')+fill(H(el(88,8,7,4)),"#fff",'opacity=".8"'))+line(H(sp([[52,-7],[66,-9],[89,-6],[104,10],[102,32],[82,42],[58,37],[50,27]])),I,5.4);
 // fringe
 s+=o(H(sp([[-88,-22],[-96,-74],[-58,-128],[10,-146],[72,-124],[98,-78],[97,-52,1],[78,-84],[52,-104,1],[30,-78],[-6,-62],[-44,-54],[-60,-34],[-68,-6,1]],true)),HR,[HD,5,9]);
 for(const q of[[[-72,-54],[-46,-78],[-6,-94],[26,-118]],[[62,-114],[82,-94]],[[-72,-84],[-40,-116]]])s+=ln(H(q),3.6,HD);
 s+=line(H(sp([[-22,-68],[-12,-79],[4,-83],[20,-79],[30,-69]])),'#8f3018',9)+line(H(sp([[58,-68],[67,-77],[78,-79],[90,-70]])),'#8f3018',8);
 return shadow(292,900,130)+`<defs><filter id="shaky" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#shaky)">${s}</g>`;};
// a cloud shape: round bumps along the corners
const puff=(P,k)=>{const o=[],N=P.length;for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/L,-(b[0]-a[0])/L];for(let t=0;t<12;t++){const u=t/12,h=Math.sin(Math.PI*u)**.7*L*-k*1.35;o.push([mix(a[0],b[0],u)+n[0]*h*(-1)*S0(P),mix(a[1],b[1],u)+n[1]*h*(-1)*S0(P)]);}}return o;};
const S0=P=>{let a=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];});return a>0?1:-1;};
const steam2=(x,y,c,w=4,h=44)=>[[-10,0],[10,-5]].map(([a,b])=>line(wave(x+a,y+b,h),c,w,'opacity=".5"')).join("");
