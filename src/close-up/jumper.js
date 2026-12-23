// For somebody close by behind a table. Whole people who stand and walk come from src/drawing/flat.js.
// The upper body in a knitted jumper: chest, sloping shoulders and two sleeves as ONE soft shape with bones inside.
//
// You place three points per arm in the picture (y down, as in SVG): shoulder S, elbow E, wrist W.
// The depth follows by itself from the bone lengths, so an arm never gets shorter or longer: it leans towards us.
// First arm = the one on the LEFT of the picture.
const Jumper = (() => {
  const { sub, len, unit } = Engine.vec, { hex } = Engine;
  const COLOURS = {
    base: "#3e5090", dark: "#2a366b", light: "#586bb0", stitch: "#8094d9",       // wool
    cuff: "#374993", cuffDark: "#212b63", cuffLight: "#5266b3",                   // ribbed cuffs
    patternA: "#f4e3c1", patternB: "#e5402c", seam: "#1a2147", line: "#1f1830", crease: "#1a1f45",
  };
  const PATTERN = { plain: 0, zigzag: 1, stripes: 2 };
  // sizes in jumper units; shoulders are normally at x +-130 and y 58 above the middle of the chest
  const UPPER_ARM = 214, FOREARM = 252;

  let engine;
  // What no arm can do, for a body that faces us. arms = the same points as for draw; side 0 = the arm on the left of the picture, 1 = right.
  // An elbow in front of the belly with the forearm going OUT looks like an arm that grows out of the stomach: to reach to the side the elbow goes along.
  // -> [] or what is wrong, in words. draw() stops on it (`anyway: true` draws it all the same)
  function wrong(arms, { scale = 1, upperArm = UPPER_ARM, forearm = FOREARM } = {}) {
    return arms.flatMap(({ S, E, W }, i) => {
      const out = (p, q) => ((i ? 1 : -1) * (p[0] - q[0])) / scale, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) / scale, name = i ? "right arm in the picture: " : "left arm in the picture: ", bad = [];
      if (out(W, E) > 60 && out(E, S) < 20) bad.push(name + `the hand goes ${Math.round(out(W, E))} out to the side, but the elbow is not beside the body (${Math.round(out(E, S))}, needs 20 or more past the shoulder)`);
      if (far(S, E) > upperArm * 1.04) bad.push(name + `shoulder to elbow is ${Math.round(far(S, E))}, the upper arm is only ${upperArm}`);
      if (far(E, W) > forearm * 1.04) bad.push(name + `elbow to wrist is ${Math.round(far(E, W))}, the forearm is only ${forearm}`);
      return bad;
    });
  }
  // arms = [{ S, E, W }, { S, E, W }]
  //   origin   middle of the chest in the picture     scale  drawing units per jumper unit
  //   body, arm  thickness (1 = a broad man)          pattern "plain" | "zigzag" | "stripes"
  //   seam     0..1 line where the sleeve is sewn on  knit   0..1 how strong the little stitches show
  //   bottom   y where the jumper is cut off (for a table edge or a waist)
  //   splitX   x that lies between the two wrists; needed to give each cuff its own layer
  //   turn     which way the body faces: 0 = us, 90 = to the right. Then give the points a depth too
  //   hem      where the jumper ends, below the middle of the chest, with a ribbed edge (for a standing person)
  //   half, px how far the picture reaches from its middle, and its pixels: without them it grows along with a long reach
  //   hips     [half the distance between the hip joints, how far they lie below the middle of the chest]: the wool covers them
  // -> { all, arms, cuffs: [left, right], joints: [{ E, W, dir, towardsUs }] }   layers are SVG strings
  function draw(arms, options = {}) {
    const o = { origin: [302, 800], scale: 1, upperArm: UPPER_ARM, forearm: FOREARM, body: 1, arm: 1, pattern: "zigzag", seam: 1, knit: 1, colours: {},
      centre: [16, 6], half: 330, px: 1500, line: 3.1, bottom: null, splitX: null, turn: 0, hem: null, hips: [50, 226], id: "jumper", ...options };
    const bad = o.turn || o.anyway ? [] : wrong(arms, o); if (bad.length) throw Error("Jumper: " + bad.join("; ") + ". When you looked and it is right (a wave with the elbow at the side), say so: anyway: true");
    if (!options.half) { // a sleeve that reaches past the picture would be cut off
      const reach = Math.max(...arms.flatMap(({ E, W }) => [E, W].flatMap(p => [Math.abs((p[0] - o.origin[0]) / o.scale - o.centre[0]), Math.abs((p[1] - o.origin[1]) / o.scale - o.centre[1])]))) + 62, more = Math.max(0, Math.ceil((reach - 330) / 66));
      o.half = 330 + 66 * more; if (!options.px) o.px = 1500 + 300 * more;
    }
    if (o.hem !== null) o.seam = options.seam ?? 0; // no sewing line on the shoulder: at this size it looks like a loose stroke
    const k = { ...COLOURS, ...o.colours }, [ox, oy] = o.origin, s = o.scale;
    const inside = (p) => [(p[0] - ox) / s, (oy - p[1]) / s, (p[2] || 0) / s], outside = (p) => [p[0] * s + ox, oy - p[1] * s, p[2] * s];
    const depth = (length, p, q) => Math.sqrt(Math.max(9, length * length - (p[0] - q[0]) ** 2 - (p[1] - q[1]) ** 2));
    const J = arms.map((a) => {
      const S = inside(a.S), E = inside(a.E), W = inside(a.W);
      if (a.E.length < 3) E[2] = S[2] + depth(o.upperArm, S, E);
      if (a.W.length < 3) W[2] = E[2] + depth(o.forearm, E, W);
      return { S, E, W };
    });
    const c3 = (name) => ["3f", hex(k[name])];
    const across = sub(J[1].S, J[0].S), a = (o.turn * Math.PI) / 180;
    const paint = (only) => engine.surface(o.px, {
      uOnly: ["1i", only], uTurn: ["2f", [Math.cos(a), Math.sin(a)]], uHem: ["1f", o.hem ?? 1e4], uHips: ["2f", o.hips],
      uSh: ["2f", o.turn ? [len(across) / 2, (J[0].S[1] + J[1].S[1]) / 2] : [J[1].S[0], J[1].S[1]]],
      S: ["3f", J.flatMap((j) => j.S)], E: ["3f", J.flatMap((j) => j.E)], W: ["3f", J.flatMap((j) => j.W)],
      C: ["2f", [o.centre[0], -o.centre[1]]], H: ["1f", o.half], LD: ["3f", unit([-0.45, 0.55, 0.7])],
      uBody: ["1f", o.body], uArm: ["1f", o.arm], uPattern: ["1i", PATTERN[o.pattern] ?? 0], uSeam: ["1f", o.seam], uKnit: ["1f", o.knit],
      cBase: c3("base"), cDark: c3("dark"), cLight: c3("light"), cStitch: c3("stitch"), cCuff: c3("cuff"), cCuffDark: c3("cuffDark"),
      cCuffLight: c3("cuffLight"), cPatA: c3("patternA"), cPatB: c3("patternB"), cSeam: c3("seam"),
    });
    const perUnit = o.px / (2 * o.half), x = ox + (o.centre[0] - o.half) * s, y = oy + (o.centre[1] - o.half) * s, side = 2 * o.half * s;
    const layer = (mode, only = -1) => {
      const url = Engine.sure(() => { engine = Engine.ready(engine, SURFACE, INK); paint(only); engine.ink({ R: ["1f", (o.line / 2) * perUnit], Ri: ["1f", Math.max(3.1, o.line) * 0.4 * perUnit], U: ["1f", 1 / perUnit], mode: ["1f", mode], uFade: ["1f", o.hem && o.turn && mode > 0.5 && mode < 2.5 ? 1 : 0], K: c3("line"), K2: c3("crease") }); return engine.canvas; }, "a jumper");
      return `<image href="${url}" x="${x}" y="${y}" width="${side}" height="${side}"/>`;
    };
    const clip = (name, rect, inner) => `<clipPath id="${o.id}-${name}"><rect ${rect}/></clipPath><g clip-path="url(#${o.id}-${name})">${inner}</g>`;
    const all = layer(0), free = layer(1), open = layer(2), holed = o.turn ? layer(3) : "", split = o.splitX ?? ox + 16 * s;
    const single = o.turn ? [0, 1].map((i) => layer(2, i)) : null; // one arm at a time: from the side they overlap
    const height = `y="${y}" height="${side}"`;
    return {
      all: o.bottom === null ? all : clip("body", `x="${x}" y="${y}" width="${side}" height="${Math.max(0, o.bottom - y)}"`, all),
      arms: free,
      holed, // everything, with the sleeve openings left open
      cuffs: single ?? [clip("left", `x="${x}" width="${split - x}" ${height}`, open), clip("right", `x="${split}" width="${x + side - split}" ${height}`, open)],
      joints: J.map((j) => { const dir = unit(sub(j.E, j.W)); return { E: outside(j.E), W: outside(j.W), dir, towardsUs: -dir[2] > 0.6 }; }),
    };
  }
  // Puts body, table (or anything else in between), hands and cuffs in the right order.
  // hands = [{ pose, view }, { pose, view }]; the forearm direction and the wrist place are filled in for you.
  // -> behind: draw it first, front: draw it last. A standing or walking person (with `turn` and `hem`) has three layers around
  //    the legs: far (the arm on the other side), then the legs, then behind (body over the hips), then the head, then front
  function dress(arms, hands, options = {}) {
    const j = draw(arms, options), far = ["", ""], near = ["", ""], side = Math.sin(((options.turn || 0) * Math.PI) / 180), away = side > 0.15 ? 1 : side < -0.15 ? 0 : -1;
    hands.forEach((h, i) => {
      if (!h) return;
      // An arm seen from the side: the sleeve covers the wrist (1). An arm that comes towards us: the hand lies over the
      // edge of the sleeve (0). In between the edge fades in, so nothing jumps while an arm moves.
      const dir = j.joints[i].dir, cover = options.turn ? 1 : Math.max(0, Math.min(1, (0.83 + dir[2]) / 0.12)), k = 5 * (options.scale || 1);
      const at = [arms[i].W[0] + dir[0] * k * cover, arms[i].W[1] - dir[1] * k * cover]; // a little into the sleeve: no dark gap
      const picture = Hand.image(h.pose, at, { arm: dir, armLength: 0.1 + 0.24 * cover, ...h.view });
      if (i === away) far[i] = picture; // seen through the open sleeve, behind the legs
      else near[i] = picture + (cover > 0 ? `<g opacity="${cover.toFixed(3)}">${j.cuffs[i]}</g>` : "");
    });
    if (options.turn && options.hem) {
      const y = (options.origin?.[1] ?? 800) + options.hem * (options.scale || 1), id = `${options.id || "jumper"}-hips`;
      return { far: j.all + far.join("") + j.holed, behind: `<clipPath id="${id}"><rect x="-9999" y="-9999" width="19998" height="${9999 + y + 3}"/></clipPath><g clip-path="url(#${id})">${j.holed}</g>`, front: near.join(""), joints: j.joints };
    }
    return { far: "", behind: j.all, front: (options.turn ? "" : j.arms) + near.join(""), joints: j.joints };
  }

  const SURFACE = `#version 300 es
precision highp float;
in vec2 v;
layout(location=0)out vec4 oC;
layout(location=1)out vec4 oG;
uniform vec3 S[2],E[2],W[2];
uniform vec2 C;
uniform float H;
uniform vec3 LD;
uniform float uBody,uArm;
uniform vec3 cBase,cDark,cLight,cStitch,cCuff,cCuffDark,cCuffLight,cPatA,cPatB,cSeam;
uniform int uPattern;
uniform float uSeam,uKnit,uHem;
uniform vec2 uTurn,uSh,uHips;
uniform int uOnly;
vec3 facing(vec3 p) { return vec3(uTurn.x*p.x-uTurn.y*p.z,p.y,uTurn.y*p.x+uTurn.x*p.z); }
float rc(vec3 p,vec3 a,vec3 b,float r1,float r2) {
  vec3 ba=b-a;
  float L=length(ba);
  vec3 u=ba/L;
  float rr=(r1-r2)/L,c=sqrt(max(0.,1.-rr*rr));
  vec3 pa=p-a;
  float y=dot(pa,u),x=length(pa-u*y);
  float k=dot(vec2(x,y),vec2(-rr,c));
  if(k<0.)return length(vec2(x,y))-r1;
  if(k>c*L)return length(vec2(x,y-L))-r2;
  return dot(vec2(x,y),vec2(c,rr))-r1;
}
float sm(float a,float b,float k) {
  float h=max(k-abs(a-b),0.)/k;
  return min(a,b)-h*h*k*.25;
}
float el(vec3 p,vec3 c,vec3 r) {
  p-=c;
  float k0=length(p/r),k1=length(p/(r*r));
  return k0*(k0-1.)/max(k1,1e-5);
}
float torso(vec3 p) {
  if(uOnly>=0)return 1e3;
  float vz=p.z;
  p=facing(p);
  vec3 w=p;
  p.z*=1.+.32*abs(uTurn.y);
  float x=sqrt(p.x*p.x+900.)-6.;
  vec3 q=vec3(x,p.y,p.z);
  float d=rc(q,vec3(58,14,0)*uBody,vec3(66.*uBody,-300,0),82.*uBody,88.*uBody);
  d=sm(d,rc(p,vec3(0,10,6),vec3(0,-300,8),84.*uBody,92.*uBody),70.);
  d=sm(d,rc(q,vec3(24,104,-8),vec3(uSh.x-6.,uSh.y+2.,-4),40.,47.*uArm),46.);
  if(uHem<5e3) {
    // the wool goes round the hips and the seat: always a little wider than the trousers under it
    vec3 h=vec3(sqrt(w.x*w.x+100.)-6.,w.y+uHips.y,w.z);
    float g=rc(h,vec3(30,40,0),vec3(uHips.x,-90,-2),58.,66.);
    g=sm(g,el(h,vec3(32,-14,-22),vec3(48,66,50)),30.);
    d=sm(d,g,60.);
    d+=5.*smoothstep(-uHem+44.,-uHem+38.,p.y);
    d=max(d,-uHem-p.y-.13*vz);
  }
  return d;
}
// wool folds: rays from the inside of the elbow, only when the arm bends
float folds(vec3 p,int i) {
  vec3 a=normalize(S[i]-E[i]),b=normalize(W[i]-E[i]),n=a+b;
  float bend=clamp(length(n)*.9,0.,1.);
  n=normalize(n+vec3(0,0,.001));
  vec3 t=normalize(a-b);
  vec3 q=p-E[i];
  float u=dot(q,t),w=dot(q,n);
  vec2 k=vec2(u,82.-w);
  float an=atan(k.x,k.y),R=length(k);
  float m=smoothstep(-30.,24.,w)*smoothstep(24.,52.,R)*smoothstep(128.,70.,R)*bend;
  return 4.4*m*cos(an*7.2)*smoothstep(1.35,.8,abs(an))+1.2*m;
}
// returns distance, along the arm (0..1), part (1 sleeve, 2 cuff, 3 inside of the cuff)
vec3 arm(vec3 p,int i) {
  vec3 dir=normalize(W[i]-E[i]),c=W[i]-dir*48.,e=W[i]+dir*6.;
  float lu=length(E[i]-S[i]),lf=length(W[i]-E[i]);
  float u=rc(p,S[i],E[i],52.*uArm,45.*uArm),f=rc(p,E[i],c,46.*uArm,38.*uArm);
  float d=sm(u,f,16.);
  d-=folds(p,i);
  float bl=rc(p,c-dir*20.,c-dir*3.,42.*uArm,40.*uArm);
  d=sm(d,bl,14.);
  float k=max(rc(p,c-dir*6.,e+dir*30.,34.*uArm,22.5*uArm),dot(p-e,dir));
  float part=1.;
  float tu=clamp(dot(p-S[i],E[i]-S[i])/(lu*lu),0.,1.),tf=clamp(dot(p-E[i],dir)/lf,0.,1.);
  float s=u<f?tu*.5:.5+tf*.5;
  if(k<d) {
    d=k;
    part=dot(p-e,dir)>-1.?3.:2.;
  }
  return vec3(d,s,part);
}
vec4 map(vec3 p) {
  float t=torso(p),d=t;
  vec4 r=vec4(d,0,0,0);
  for(int i=0;i<2;i++) {
    if(uOnly>=0&&uOnly!=i)continue;
    vec3 a=arm(p,i);
    // the sleeve grows out of the body at the shoulder and lets go of it little by little: no step under the arm
    float w=clamp(dot(p-S[i],E[i]-S[i])/dot(E[i]-S[i],E[i]-S[i]),0.,1.);
    float top=rc(p,S[i],E[i],52.*uArm,45.*uArm);
    float j=sm(t,top,mix(44.,.5,smoothstep(.12,uHips.x>0.?.62:.5,w)));
    float dd=min(a.x,j);
    if(dd<r.x) {
      r=vec4(dd,a.y,(a.x<=j+3.||top<t-6.)?a.z:0.,float(i+1));
      if(r.z==0.)r.y=0.;
    }
  }
  return r;
}
float tri(float x) {
  return abs(fract(x)-.5)*2.;
}
float vknit(vec2 q) {
  vec2 c=vec2(16.,15.);
  vec2 g=vec2(fract(q.x/c.x)-.5,fract(q.y/c.y)-.5)*c;
  float d=abs(g.y+3.-abs(g.x)*1.45)*.57;
  return smoothstep(1.5,.5,d)*step(abs(g.x),6.);
}
void main() {
  vec3 ro=vec3(v*H+C,620.),rd=vec3(0,0,-1);
  float t=60.;
  vec4 r;
  bool hit=false;
  for(int i=0;i<150;i++) {
    r=map(ro+rd*t);
    if(r.x<.22) {
      hit=true;
      break;
    }
    t+=r.x*.78;
    if(t>1000.)break;
  }
  if(!hit) {
    oC=vec4(0);
    oG=vec4(0,0,1,-9999.);
    return;
  }
  vec3 p=ro+rd*t;
  vec2 e=vec2(.8,-.8);
  vec3 n=normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
  float ao=0.,k=1.;
  for(int i=1;i<6;i++) {
    float h=8.*float(i);
    ao+=(h-map(p+n*h).x)*k;
    k*=.72;
  }
  ao=clamp(1.-ao*.0145,0.,1.);
  float l=dot(n,LD);
  vec3 cS=cBase,cD=cDark,cL=cLight,lin=cStitch;
  bool cuff=r.z>1.5;
  if(cuff) {
    cS=cCuff;
    cD=cCuffDark;
    cL=cCuffLight;
  }
  float sh=smoothstep(-.02,.20,l)*smoothstep(.22,.62,ao);
  vec3 c=mix(cD,cS,sh);
  c=mix(c,cL,smoothstep(.62,.97,l)*.62*sh);
  float kn=0.;
  int ai=int(r.w)-1;
  if(r.z<.5) {
    vec3 pt=facing(p);
    float px=pt.x;
    if(uTurn.y!=0.) {                          // follow the wool round the side of the body
      float ax=abs(pt.x)-58.*uBody;
      if(ax>0.)px=sign(pt.x)*(58.*uBody+84.*uBody*atan(ax,pt.z*1.2));
    }
    vec2 q=vec2(px,-p.y);
    kn=vknit(q+vec2(8,3));
    float z1=abs((-p.y)-(6.+17.*(1.-2.*tri((px+14.)/56.)))),z2=abs((-p.y)-(46.+8.*(1.-2.*tri((px+14.)/56.))));
    float s1=.62,s2=.87;
    float g=.55+.45*sh;
    if(uPattern==1&&abs(px)<(uTurn.y!=0.?400.:200.)) {
      c=mix(c,cPatA*g,smoothstep(6.8,5.8,z1*s1));
      c=mix(c,cPatB*g,smoothstep(2.6,1.7,z1*s1));
      c=mix(c,cPatA*g,smoothstep(3.2,2.3,z2*s2));
      kn*=step(7.,z1*s1)*step(3.6,z2*s2);
    }
    if(uPattern==2) {
      float st=abs(fract((-p.y+18.)/52.)-.5)*52.;
      float on=smoothstep(12.5,11.5,st);
      c=mix(c,cPatA*g,on);
      kn*=1.-on*.6;
    }
    if(-p.y>uHem-40.) {                        // ribbed edge
      float gs=.55+.45*sh;
      c=mix(cCuffDark,cCuff,sh);
      float rb=abs(fract(px/9.)-.5)*9.;
      c=mix(c,lin,smoothstep(2.3,1.2,rb)*.5*gs);
      kn=0.;
    }
  }
  else {
    vec3 A=r.y<.5?S[ai]:E[ai],B=r.y<.5?E[ai]:W[ai];
    vec3 d=normalize(B-A),q=p-A;
    float al=dot(q,d);
    q-=d*al;
    vec3 sd=normalize(cross(d,vec3(0,0,1))+vec3(1e-4,0,0)),up=cross(sd,d);
    float th=atan(dot(q,sd),dot(q,up));
    if(cuff) {
      float rb=abs(fract(th*33./7.4)-.5)*7.4;
      c=mix(c,lin,smoothstep(2.1,1.1,rb)*.62*(.4+.6*sh));
      if(r.z>2.5)c=vec3(.07,.08,.17);
    }
    else {
      kn=vknit(vec2(th*44.,al));
      if(uPattern==2) {
        float st=abs(fract((al+(r.y<.5?0.:26.))/52.)-.5)*52.;
        float on=smoothstep(12.5,11.5,st);
        c=mix(c,cPatA*(.55+.45*sh),on);
        kn*=1.-on*.6;
      }
    }
    // the seam where the sleeve is sewn on
    if(r.y<.25) {
      float sq=abs(dot(p-S[ai],normalize(E[ai]-S[ai]))-14.);
      float dsh=1.;
      c=mix(c,cSeam,smoothstep(1.9,.8,sq)*.75*uSeam);
    }
  }
  c=mix(c,lin,kn*.26*uKnit*(.35+.65*sh));
  oC=vec4(c,r.z<.5?.1:(r.z>2.5?1.:.3+.6*r.y));
  oG=vec4(n,-t);
}`;

  const INK = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D C,G;
uniform vec2 px;
uniform float R,Ri,U,mode,uFade;
uniform vec3 K,K2;
// mode 3: everything except the inside of the cuffs. mode 0: everything. 1: only the free part of the arms. 2: the same, with the cuff opening left open for the hand
void main() {
  vec2 u=v*.5+.5;
  vec4 g=texture(G,u),c0=texture(C,u);
  bool any=g.w>-5000.;
  bool in0=any;
  if(mode>.5&&mode<2.5)in0=any&&c0.a>.47;
  if(mode>1.5)in0=in0&&c0.a<.97;
  float edge=0.,cr=0.,al=any&&c0.a<.97?c0.a:0.;
  for(int i=0;i<20;i++) {
    float a=float(i)*.31415927;
    vec2 d=vec2(cos(a),sin(a))*px*R;
    float w=texture(G,u+d).w,q=texture(C,u+d).a;
    bool s=w>-5000.;
    if(s&&q<.97)al=max(al,q);
    if(mode>2.5)s=s&&q<.97;
    if(mode>.5&&mode<2.5) {
      bool ar=s&&q>.2;
      if(in0) {
        if(!ar||(mode>1.5&&q>.97))edge=1.;
      }
      else if(s&&q>.5&&!(any&&c0.a>.2&&c0.a<.97)&&!(mode>1.5&&q>.97))edge=1.;
    }
    else if(s!=in0)edge=1.;
  }
  if(in0) {
    for(int i=0;i<10;i++) {
      float a=float(i)*.31415927;
      vec2 d=vec2(cos(a),sin(a))*px*Ri;
      float p=texture(G,u+d).w,q=texture(G,u-d).w;
      if(p<-5000.||q<-5000.)continue;
      cr=max(cr,smoothstep(.62,1.25,(p+q-2.*g.w)/(Ri*U)));
    }
  }
  float a=in0?1.:edge;
  if(uFade>.5)a*=smoothstep(.62,.8,al);        // a standing person: this second layer only has to cover the wrist, so it fades in down the forearm
  vec3 c=in0?c0.rgb:K;
  c=mix(c,K2,cr*(1.-edge));
  c=mix(c,K,edge);
  o=vec4(c*a,a);
}`;

  return { draw, dress, wrong, COLOURS };
})();
