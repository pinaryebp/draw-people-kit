// the kit as it is, and the joints of this one moment for all other styles
const WHO=()=>People.make({portrait:{hair:"bun",knot:1.1,freckles:1,colours:{hair:C.hair,iris:"#4a7a6c"}},skin:C.skin,top:C.top,knit:"none",trousers:C.tr,shoes:C.shoe,legs:"jeans",turnup:true});
let BASE;async function base(){if(BASE)return BASE;const who=WHO();await Rig.ready;const go=Act.play({size:1,style:"calm",walk:{face:30},hold:{L:{what:"mug by handle",colour:C.mug}},act:[[1,"wave",{arm:"R",times:3}]],mood:[[0,"happy"]],tune:{seed:3}},6),q=go.at(1.7);
 const o={x:300,y:900,size:462,turn:q.turn,pose:q.pose,face:q.face,id:"kit",eye:{y:900-1.3*462,far:7}};return BASE={who,o,J:Flat.parts(who,o).joints};}
const shadow=(x,y,rx,ry=rx*.13,c="#7a6a5a",a=.22)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${a}"/>`;
// the same bones and the same angles, other lengths: this is how one skeleton gives other proportions
function bones(J,o){const v=(a,b,k)=>[(J[b][0]-J[a][0])*k,(J[b][1]-J[a][1])*k],add=(p,q)=>[p[0]+q[0],p[1]+q[1]],j={};
 const leg=Math.max(...["left","right"].map(s=>v("hip-"+s,"knee-"+s,o.leg)[1]+v("knee-"+s,"ankle-"+s,o.leg)[1]));
 j.hips=[o.x,900-o.ankle-leg];j.neck=add(j.hips,v("hips","neck",o.torso));
 for(const s of["left","right"]){const k=s==="left"?"L":"R";j["hip"+k]=[j.hips[0]+(J["hip-"+s][0]-J.hips[0])*o.hipW,j.hips[1]];j["knee"+k]=add(j["hip"+k],v("hip-"+s,"knee-"+s,o.leg));j["ankle"+k]=add(j["knee"+k],v("knee-"+s,"ankle-"+s,o.leg));
  j["sh"+k]=[j.neck[0]+(J["shoulder-"+s][0]-J.neck[0])*o.shW,j.neck[1]+(o.drop||14)];j["el"+k]=add(j["sh"+k],v("shoulder-"+s,"elbow-"+s,o.arm));j["wr"+k]=add(j["el"+k],v("elbow-"+s,"wrist-"+s,o.arm*(o.fore||1)));}
 return j;}
const s1=async b=>{const o={...b.o,x:300,y:906,size:505,eye:{y:906-1.3*505,far:7}},h=Flat.parts(b.who,o).joints.head,m=p=>put(p,h[0]-22,h[1]-104,-17);
 return shadow(312,906,130)+line(m([[-56,0],[60,0]]),"#4a3320",12)+line(m([[-56,0],[60,0]]),C.mug,8.5)+ol(m([[58,-5.5],[76,0],[58,5.5]]),"#f4d9b8","#4a3320",1.4)+fill(m([[69,-2.4],[77,0],[69,2.4]]),"#4a3320")+Flat.person(b.who,o);};
