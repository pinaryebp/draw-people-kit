// Talking: a voice file becomes mouth shapes over time, and the lips move with the sound. Load this file after acting.js.
//
//   node tools/talk.js voice.wav --text "Hello, my friend." --out hello-words.js      once: it listens with Rhubarb Lip Sync and writes the mouths
//   <script src=hello-words.js></script>                                             after talk.js: the page now has Talk.said.hello
//   Act.play({ ..., talk: [[1.5, Talk.said.hello]] }, seconds)                       starts to speak at 1.5 s. Blinks, looks, gestures and moods go on as before
//   node tools/render.js page.html --frames 144 --audio voice.wav --audio-at 1.5 --out film.mp4      the film with its sound
//
// Without Act.play:
//   const line = Talk.line(Talk.said.hello, { start: 1.5 });      line.at(t) -> { part, jaw, wide, round, press, bite, tongue, on }, line.from, line.to (seconds)
//   Face.draw({ turn: 30, smile: .3, ...line.at(t) }, look, o)    or   Flat.person(who, { ..., face: { ...s.face, ...line.at(t) } })
//   Talk.onto(face, [[1.5, Talk.said.hello]], t)                  puts the mouth into a face of Act.at(t); this is what Act.play does
//
// said    { seconds, text, cues: [[when, shape], ...] }: the file of tools/talk.js. A list written by hand works too: { cues: [[0, "A"], [.1, "D"], [.4, "X"]] }
// shape   Rhubarb's nine letters, as numbers for the face (Talk.SHAPES):
//         A closed lips (M, B, P)   B a little open, teeth together (most consonants)   C open (EH, AE)   D wide open (AA)   E rounded (AO, ER)
//         F puckered (OO, W)   G upper teeth on the lower lip (F, V)   H open with the tongue up (L)   X rest, between words and at the end
// start   when the voice starts, seconds.   size  how far lips and jaw open (1; .7 for somebody quiet, 1.2 for somebody loud)
//
// How it moves (recipe, "Talking"): mouths run into each other in about 0.09 s, the lips make the shape before the jaw drops, between words they close.
// Closed lips (A) and teeth on the lip (G) are there when their sound starts and stay for 0.06 s, so even a very short M, B, P, F or V is in a frame at 24 a second.
// After the last sound the mouth closes and the face has its own mouth again (on goes back to 0).
// Nothing is random: the same second always gives the same mouth.
const Talk=(()=>{
 const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,S=(a,b,v)=>{const t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t);};
 const SHAPES={A:{press:.8},B:{part:.42,jaw:.08,wide:.35},C:{part:.7,jaw:.3,wide:.3},D:{part:1,jaw:.62},E:{part:.9,jaw:.42,round:.65},F:{part:.35,jaw:.08,round:1},G:{bite:1},H:{part:.8,jaw:.25,wide:.1,tongue:1},X:{}};
 const LIPS=["part","wide","round","press","bite","tongue"],NAMES={jaw:"jaw_open",part:"lip_open",wide:"mouth_wide",round:"lip_round",press:"lip_press",bite:"lip_bite",tongue:"tongue_up"},HOLD=.06,said={};
 function line(what,o={}){
  const start=o.start||0,size=o.size??1,cues=(what.cues||what).map(([t,s])=>[t,s]).sort((a,b)=>a[0]-b[0]),last=cues.length?cues[cues.length-1]:[0,"X"];
  if(last[1]!=="X")cues.push([Math.max(what.seconds||0,last[0]+.12),"X"]); // always close at the end
  const sound=cues.filter(c=>c[1]!=="X"),from=sound.length?sound[0][0]:0,to=cues[cues.length-1][0],jaw=[],lips=[];
  let free=-9,before=0; // free = the moment the mouth may leave a closed shape
  for(const[t,s]of cues){const m=SHAPES[s]||SHAPES.X,j=(m.jaw||0)*size,rest=s==="X",shut=s==="A"||s==="G";
   const a=shut?t-.08:Math.max(free,t-(rest?.02:j<before?.07:.04)),l=shut?t-.08:Math.max(free,t-(rest?.02:.09)),len=shut?.08:rest?.16:free>0?.11:.09; // out of closed lips a little slower, so they do not pop open
   jaw.push([a,a+len,j]);lips.push([l,l+(shut||rest||free>0?len:.08),m]);before=j;free=shut?t+HOLD:-9;}
  const glide=(keys,get,t)=>{let v=0;for(const k of keys){if(k[0]>=t)continue;v=mix(v,get(k[2]),S(k[0],k[1],t));}return v;};
  return{from:start+from,to:start+to,at(time){const t=time-start,out={jaw:glide(jaw,j=>j,t),on:sound.length?S(from-.14,from-.04,t)*(1-S(to+.1,to+.4,t)):0};
   for(const n of LIPS)out[n]=glide(lips,m=>n==="part"?Math.min(1,(m.part||0)*size):m[n]||0,t);return out;}};}
 // the same line is only worked out once
 const kept=new WeakMap(),made=(what,start,o={})=>{let m=kept.get(what);if(!m)kept.set(what,m={});const k=start+"|"+(o.size??1);return m[k]||(m[k]=line(what,{...o,start}));};
 // talks: [[start, said, { size }], ...]. While somebody speaks, the mouth belongs to the words; smile, cheeks, brows, eyes and blinks stay with the mood, the open mouth of a laugh or of surprise makes room
 function onto(face,talks,t){for(const[start,what,o]of talks){const m=made(what,start,o).at(t);if(m.on<.001)continue;
   for(const n in NAMES)face[NAMES[n]]=mix(face[NAMES[n]]||0,m[n],m.on);face.lip_part=mix(face.lip_part||0,m.jaw,m.on);if(face.mouth_open)face.mouth_open*=1-m.on;
   for(const s of["smile.L","smile.R"])if(face[s]>0)face[s]*=1-.5*m.on*m.round;} // a round mouth cannot smile wide
  return face;}
 return{line,onto,SHAPES,said};})();
if(typeof module!=="undefined")module.exports=Talk;
