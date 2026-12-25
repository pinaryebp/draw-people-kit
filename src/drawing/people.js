// The cast: every person is one small list of settings. The films, the rig sheets and the Toonbox app (app/toonbox.html) all read this shape.
//   Flat.person(People.cast.bun, {...})     People.make(settings)  fills in what is missing, so a saved person of an older version still works
//   People.clean(anything)  the same for what comes from outside: wrong words and numbers are left out     People.wrong(settings)  what is not right, in plain words
// To add somebody made in the Toonbox app: paste the settings here with a name. Draw at size * who.tall, and walk with Act.play({ size: who.tall }).
//   hair "bun" | "short" | "long" | "curly" | "hijab"     glasses "none" | "round" | "square", colours.glasses = the frame     portrait.beard "none" | "short" | "full", colours.beard (left out: the colour of the hair)     legs "jeans" | "chinos" | "smart"     knit "cable" | "aran" | "none" | "hoodie"     broad 0..1
//   the body, 1 = as drawn: shoulders .88..1.12 (narrow, wide)     waist 0..2 (straight, curved)     hips .87..1.17 (slim, strong: hips and legs)     legLength .95..1.06
//   detail 0..1: a simple drawing with flat colours and only the main lines .. everything (1). Less is also quicker to draw
//   portrait.age 0..1: a young adult .. about sixty, small lines beside the mouth and the eyes, and on to 1.6: seventy and more, lines on the forehead too     portrait.grey 0..1: silver in the hair
//   portrait.size: the measures in Face.MEASURES (forehead, cheeks, chin, jaw, jawShape (soft, square), nose, eyes, mouth ...), 1 = as drawn; stay between .8 and 1.2     head, tall: 1 = normal
//   portrait.views: { side: { nose: .9 } } the same for one view only: front, little, half, side, down
//   portrait.points: { all: { "eye.2": [1, -3] }, side: { "face.6": [-4, 0] } } lines pulled into another shape by hand, of the head and of the clothes ("sleeve.1", an added dot "sleeve.1.5", a dot taken away "sleeve.1": 0), see Face.LINES. The dots in the app write them
//   portrait.layers: { brows: 4, glasses: -1 } pieces of the head that many places forward or back, see Face.LAYERS
//   layers: { Stand: { "60": { "arm-left": "behind", leg: "right" } } } which arm and which leg lies in front, for one movement seen from one angle. The drawing gets it as order: People.orderOf(who, "Stand", 60)
//   for the new look only (src/skin, docs/new-look-bodies.md): colours: { trousers: "#374355" } any of Face.COLOURS     features: { nose: "wide", lips: "full", brows: { like: "thick", tilt: 3 }, blush: .7 } the words in Face.FEATURES, the numbers inside Face.LIMITS. The flat people keep them and do not show them
// People.CHOICES = every setting there is, with its choices, its limits and the plain word for it. The app, the docs and the errors read this one list:
//   { "portrait.hair": { tab: "Hair", say: "Style", of: [["bun", "Bun"], ...] } }     of = one of these: [the word in the code, the word for people]
//   { tall: { tab: "Body", say: "Height", from: .9, to: 1.1, low: "short", high: "tall" } }     a number between two ends, asDrawn = the number that changes nothing
//   { skin: { tab: "Face", say: "Skin", colours: ["#f8d3bf", ...] } }     good ones to pick from, any other "#rrggbb" works too
//   only: ["portrait.hair", ["bun"]] = this setting shows with these words only     part = the small group inside a tab     type = "pick" | "dots" | "slide"
//   act, arm, hold, rest, style, mood, move = the words of a plan for the skeleton (they are written in src/skeleton/acting.js and moves.js)
const People = (() => {
  const HAIR = ["#2b2022", "#3a2820", "#54382a", "#7d5233", "#b9592f", "#c98d4b", "#e0bd7c", "#9b9ca3"], CLOTH = ["#3a9088", "#438396", "#4f6fa3", "#80547c", "#d5604f", "#dcab4a", "#7d9a5b", "#e9a9a0", "#efe7da", "#3b4252"];
  const pick = (tab, say, of, more) => ({ tab, say, type: "pick", of, ...more }), dots = (tab, say, colours, more) => ({ tab, say, type: "dots", colours, ...more }), slide = (tab, say, from, to, low, high, asDrawn, more) => ({ tab, say, type: "slide", from, to, low, high, asDrawn, ...more });
  const YES = [[1, "Yes"], [0, "No"]], hair = (...words) => ({ only: ["portrait.hair", words] }), seen = hair("bun", "short", "long", "curly"), size = (part, say, from, to, low, high) => slide("Shape", say, from, to, low, high, 1, { part });
  const CHOICES = {
    "portrait.hair": pick("Hair", "Style", [["bun", "Bun"], ["short", "Short"], ["long", "Long"], ["curly", "Curly"], ["hijab", "Headscarf"]]),
    "portrait.colours.hair": dots("Hair", "Hair colour", HAIR, seen),
    "portrait.grey": slide("Hair", "Grey", 0, 1, "none", "silver", 0, seen),
    "portrait.colours.cloth": dots("Hair", "Scarf colour", CLOTH, hair("hijab")),
    "portrait.knot": slide("Hair", "Bun", .7, 1.3, "small", "big", 1, hair("bun")),
    "portrait.loose": pick("Hair", "Loose strands", YES, hair("bun")),
    skin: dots("Face", "Skin", ["#f8d3bf", "#f3c3a0", "#e6b088", "#d99c6c", "#c08457", "#a06a45", "#7f5236", "#5f3d2a"]),
    "portrait.age": slide("Face", "Age", 0, 1.6, "young", "older", 0),
    "portrait.colours.iris": dots("Face", "Eyes", ["#3a2618", "#5a3a26", "#7a6236", "#55794f", "#5d8a94", "#4a6fa0"]),
    "portrait.colours.lips": dots("Face", "Lips", ["#e39a8c", "#cf7f74", "#c4705f", "#b8565a", "#a3484e", "#8a4a42"]),
    "portrait.freckles": pick("Face", "Freckles", YES),
    "portrait.beard": pick("Face", "Beard", [["none", "None"], ["short", "Short"], ["full", "Full"]]),
    "portrait.colours.beard": dots("Face", "Beard colour", HAIR, { only: ["portrait.beard", ["short", "full"]] }),
    "portrait.glasses": pick("Face", "Glasses", [["none", "None"], ["round", "Round"], ["square", "Square"]]),
    "portrait.colours.glasses": dots("Face", "Frame colour", ["#4a3a3c", "#8a5a34", "#c29a4a", "#8b8f99", "#2f3b52", "#8e3f46", "#4f7a6c", "#d79c94"], { only: ["portrait.glasses", ["round", "square"]] }),
    tall: slide("Body", "Height", .9, 1.1, "short", "tall", 1),
    broad: slide("Body", "Build", 0, 1, "slim", "broad", 0),
    shoulders: slide("Body", "Shoulders", .88, 1.12, "narrow", "wide", 1),
    waist: slide("Body", "Waist", 0, 2, "straight", "curved", 1),
    hips: slide("Body", "Hips", .87, 1.17, "slim", "strong", 1),
    legLength: slide("Body", "Legs", .95, 1.06, "short", "long", 1),
    headSize: slide("Body", "Head", .93, 1.07, "small", "big", 1),
    handSize: slide("Body", "Hands", .8, 1.25, "small", "big", 1),
    handThick: slide("Body", "Fingers", -1, 1, "slim", "thick", 0),
    handSpread: slide("Body", "Between the fingers", -1, 1, "close", "wide", 0),
    thumb: slide("Body", "Thumb", -1, 1, "close", "away", 0),
    detail: slide("Body", "Detail", 0, 1, "simple", "all", 1),
    knit: pick("Clothes", "Top", [["cable", "Cables"], ["aran", "Diamonds"], ["none", "Plain"], ["hoodie", "Hoodie"]]),
    top: dots("Clothes", "Top colour", CLOTH),
    legs: pick("Clothes", "Trousers", [["jeans", "Jeans"], ["chinos", "Chinos"], ["smart", "Smart"]]),
    trousers: dots("Clothes", "Trouser colour", ["#4b6f8d", "#344c69", "#323547", "#b89a6c", "#7c8a6a", "#8d6f63", "#d9d2c5"]),
    turnup: pick("Clothes", "Rolled up", YES),
    shoes: dots("Clothes", "Shoes", ["#f3f1ee", "#8a5d42", "#33343f", "#c65b4e", "#4f8f92", "#dcab4a"]),
    "portrait.size.forehead": size("Head", "Forehead", .6, 1.4, "small", "big"),
    "portrait.size.face": size("Head", "Face", .9, 1.1, "slim", "wide"),
    "portrait.size.cheeks": size("Head", "Cheeks", .84, 1.16, "slim", "round"),
    "portrait.size.jaw": size("Head", "Jaw", .82, 1.18, "short", "long"),
    "portrait.size.jawShape": size("Head", "Jaw shape", .7, 1.4, "soft", "square"),
    "portrait.size.chin": size("Head", "Chin", .65, 1.35, "narrow", "wide"),
    "portrait.size.nose": size("Nose", "Size", .75, 1.25, "small", "big"),
    "portrait.size.noseWide": size("Nose", "Width", .7, 1.3, "narrow", "wide"),
    "portrait.size.noseLong": size("Nose", "Length", .8, 1.2, "short", "long"),
    "portrait.size.noseOut": size("Nose", "From the side", .5, 1.5, "flat", "stands out"),
    "portrait.size.eyes": size("Eyes", "Size", .8, 1.2, "small", "big"),
    "portrait.size.apart": size("Eyes", "Distance", .88, 1.12, "close", "apart"),
    "portrait.size.eyeline": size("Eyes", "Height", .85, 1.15, "high", "low"),
    "portrait.size.brows": size("Eyes", "Brows", .6, 1.5, "thin", "thick"),
    "portrait.size.mouth": size("Mouth", "Width", .8, 1.2, "small", "wide"),
    "portrait.size.mouthline": size("Mouth", "Height", .9, 1.1, "high", "low"),
    "portrait.size.lips": size("Mouth", "Lips", .6, 1.4, "thin", "full"),
    mood: { tab: "Mood", say: "Mood", type: "pick", of: [["calm", "Calm"], ["soft smile", "Soft smile"], ["happy", "Happy"], ["laugh", "Laughing"], ["surprised", "Surprised"], ["sad", "Sad"], ["doubt", "Doubt"], ["sleepy", "Sleepy"], ["neutral", "Neutral"]] },
    ...(typeof Act === "undefined" ? {} : Act.CHOICES), ...(typeof Moves === "undefined" ? {} : Moves.CHOICES),
  };
  // ---- wrong words. wrong(settings) = a list of what is not right, in plain words (an empty list = all good). check(settings) stops with it, Flat.person does that for everybody it draws.
  const isColour = v => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v), settings = Object.keys(CHOICES).filter(k => ["Hair", "Face", "Body", "Clothes", "Shape"].includes(CHOICES[k].tab)), obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const under = start => settings.filter(k => k.startsWith(start) && !k.slice(start.length).includes(".")).map(k => k.slice(start.length)), SIZES = under("portrait.size."), NUMBERS = ["head", "neckWide", "slimHands", "stance", "knuckles"], ENDS = { cuff: ["knit", "hoodie", "hem"], sleeve: ["normal", "long", "pushed"] }; // five numbers and how a sleeve ends (both explained in flat.js), for who writes code only, see WHO in flat.js
  const LISTS = { "": [...under(""), ...NUMBERS, ...Object.keys(ENDS), "name", "portrait", "layers", "colours", "features"], "portrait.": [...under("portrait."), "size", "colours", "views", "points", "layers", "broad", "detail"], "portrait.colours.": [...under("portrait.colours."), "skin"], "portrait.size.": SIZES, "portrait.views.": ["front", "little", "half", "side", "down"] };
  const get = (o, p) => p.split(".").reduce((a, k) => a?.[k], o), put = (o, p, v) => { const K = p.split("."), z = K.pop(); K.reduce((a, k) => a[k] ??= {}, o)[z] = v; };
  const fits = (k, v) => { const c = CHOICES[k]; return c.type === "dots" ? isColour(v) : c.type === "slide" ? typeof v === "number" && isFinite(v) : c.of.some(([w]) => w === v || typeof w === "number" && typeof v === "boolean" && !!w === v) || k === "knit" && v === "plain"; };
  // ---- colours and features of the new look. Their values end up in the text of an SVG, and saved people come from outside: so only known names, only "#rrggbb", only known words and real numbers. short() = a wrong value as text, never long
  const own = (o, k) => Object.hasOwn(obj(o), k) ? o[k] : undefined, short = v => { let t; try { t = JSON.stringify(v); } catch {} t = String(t); return t.length > 60 ? t.slice(0, 60) + " ..." : t; };
  const wrongLook = q => {
    const L = [], list = (o, what, like) => { if (o === undefined) return []; if (obj(o) !== o) { L.push(`${what} must be a list like ${like}. It is ${short(o)}.`); return []; } return Object.keys(o); }, unknown = (k, words, what) => L.push(`${what} does not know ${short(k)}. There is: ${words.join(", ")}.`);
    const number = (v, [a, b], at) => { if (typeof v !== "number" || !(v >= a && v <= b)) L.push(`${at} must be a number from ${a} to ${b}. It is ${short(v)}.`); };
    for (const k of list(own(q, "colours"), "colours", `{ trousers: "#374355" }`)) if (!Face.COLOURS.includes(k)) unknown(k, Face.COLOURS, "colours"); else if (!isColour(q.colours[k])) L.push(`colours.${k} must be a colour as "#rrggbb", for example "#374355". It is ${short(q.colours[k])}.`);
    for (const k of list(own(q, "features"), "features", `{ lips: "full" }`)) { const words = own(Face.FEATURES, k), v = q.features[k], at = `features.${k}`; if (words === undefined) unknown(k, Object.keys(Face.FEATURES), "features"); else if (typeof words === "number") number(v, Face.LIMITS[k], at); else if (typeof v === "string") { if (!Object.hasOwn(words, v)) unknown(v, Object.keys(words), at); } else for (const n of list(v ?? null, at, `{ like: "usual" }, or a word`)) if (n === "like") { if (typeof v.like !== "string" || !Object.hasOwn(words, v.like)) unknown(v.like, Object.keys(words), at); } else if (!Object.hasOwn(Face.LIMITS[k], n)) unknown(n, ["like", ...Object.keys(Face.LIMITS[k])], at); else number(v[n], Face.LIMITS[k][n], `${at}.${n}`); }
    return L; };
  // the same for clean(): what is known is copied, name by name; a number past its end stops at that end. Nothing known = undefined
  const some = o => Object.keys(o).length ? o : undefined, cleanLook = {
    colours: q => { const c = own(q, "colours"), out = {}; for (const k of Face.COLOURS) if (isColour(own(c, k))) out[k] = c[k]; return some(out); },
    features: q => { const f = own(q, "features"), out = {}, number = (v, [a, b]) => typeof v === "number" && isFinite(v) ? Math.min(b, Math.max(a, v)) : undefined; for (const k in Face.FEATURES) { const v = own(f, k), words = Face.FEATURES[k]; if (typeof words === "number") { const n = number(v, Face.LIMITS[k]); if (n !== undefined) out[k] = n; } else if (typeof v === "string") { if (Object.hasOwn(words, v)) out[k] = v; } else { const w = {}, like = own(v, "like"); if (typeof like === "string" && Object.hasOwn(words, like)) w.like = like; for (const m in Face.LIMITS[k]) { const n = number(own(v, m), Face.LIMITS[k][m]); if (n !== undefined) w[m] = n; } if (some(w)) out[k] = w; } } return some(out); } };
  function wrong(q) {
    const L = [], say = f => { try { f(); } catch (e) { L.push(e.message); } }, inside = (o, start, what) => { if (o !== undefined && obj(o) !== o) L.push(`${what} must be a list of settings, it is ${JSON.stringify(o)}.`); else for (const k in obj(o)) say(() => Rig.oneOf(k, LISTS[start], what)); };
    if (obj(q) !== q) return [`A person is a list of settings: People.make({ portrait: { hair: "bun" }, top: "#438396" }).`];
    inside(q, "", "setting for a person"); const p = obj(q.portrait); inside(q.portrait, "portrait.", "setting in portrait"); inside(p.colours, "portrait.colours.", "colour in portrait.colours"); inside(p.size, "portrait.size.", "measure in portrait.size"); inside(p.views, "portrait.views.", "view in portrait.views");
    for (const v in obj(p.views)) { inside(p.views[v], "portrait.size.", `measure in portrait.views.${v}`); for (const m in obj(p.views[v])) if (!isFinite(p.views[v][m])) L.push(`portrait.views.${v}.${m} must be a number, 1 = as drawn. It is ${JSON.stringify(p.views[v][m])}.`); }
    if (p.points !== undefined) L.push(...Face.wrongPoints(p.points));
    if (p.layers !== undefined) L.push(...Face.wrongLayers(p.layers));
    if (q.layers !== undefined) { if (obj(q.layers) !== q.layers) L.push(`layers must be a list: { Stand: { "60": { "arm-left": "behind" } } }. It is ${JSON.stringify(q.layers)}.`); else for (const m in q.layers) for (const a in obj(q.layers[m])) for (const n in obj(q.layers[m][a])) if (!ORDER[n]?.includes(q.layers[m][a][n])) L.push(`layers.${m}.${a}.${n} cannot be ${JSON.stringify(q.layers[m][a][n])}. Use { "arm-left": "behind", "front" or "over", "arm-right": the same, leg: "left" or "right" }.`); }
    L.push(...wrongLook(q));
    for (const k of [...settings, ...NUMBERS]) { const v = get(q, k), c = CHOICES[k]; if (v === undefined || c && fits(k, v)) continue; const is = `It is ${JSON.stringify(v)}.`;
      if (!c || c.type === "slide") { if (typeof v !== "number" || !isFinite(v)) L.push(`${k} must be a number${c ? ` from ${c.from} (${c.low}) to ${c.to} (${c.high})` : ""}. ${is}`); } else if (c.type === "dots") L.push(`${k} must be a colour as "#rrggbb", for example "${c.colours[0]}". ${is}`); else say(() => Rig.oneOf(v, c.of.map(w => w[0]), k)); }
    if (q.cuff !== undefined && obj(q.cuff) !== q.cuff) say(() => Rig.oneOf(q.cuff, ENDS.cuff, "cuff")); if (q.sleeve !== undefined && !isFinite(q.sleeve)) say(() => Rig.oneOf(q.sleeve, ENDS.sleeve, "sleeve"));
    if (p.colours?.skin !== undefined && !isColour(p.colours.skin)) L.push(`portrait.colours.skin must be a colour as "#rrggbb". It is ${JSON.stringify(p.colours.skin)}.`);
    return L; }
  const check = q => { const L = wrong(q); if (L.length) throw Error(L.join("\n")); return q; };
  // which arm and which leg lies in front: { movement: { angle: { "arm-left": "behind" } } }
  const ORDER = { __proto__: null, "arm-left": ["behind", "front", "over"], "arm-right": ["behind", "front", "over"], leg: ["left", "right"] }, near = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  const orderOf = (who, move, turn) => { const L = Object.hasOwn(obj(who?.layers), move) ? obj(who.layers[move]) : {}, a = Object.keys(L).sort((p, q) => near(+p, turn) - near(+q, turn))[0]; return a !== undefined && near(+a, turn) <= 15 ? L[a] : {}; };
  // at most 80 angles, so that a saved person stays small
  const cleanOrder = q => { const out = {}; let n = 0; for (const [m, A] of Object.entries(obj(q))) if (/^[A-Za-z][\w ,.'-]{0,39}$/.test(m)) for (const [a, L] of Object.entries(obj(A))) { if (!/^-?\d{1,3}$/.test(a) || Math.abs(+a) > 180 || n > 79) continue; const w = {}; for (const k in ORDER) if (Object.hasOwn(obj(L), k) && ORDER[k].includes(L[k])) w[k] = L[k]; if (Object.keys(w).length) { (Object.hasOwn(out, m) ? out[m] : out[m] = {})[+a] = w; n++; } } return out; };
  // clean(anything) = a person that can always be drawn: for what comes from outside (a saved person, a pasted text, a link). Known words stay, numbers are kept between their ends, all the rest is left out. It never stops
  function clean(q) {
    q = obj(q); const p = obj(q.portrait), c = obj(p.colours), src = { ...q, skin: q.skin ?? c.skin, portrait: { ...p, colours: c, size: obj(p.size) } }, w = { name: typeof q.name === "string" ? q.name.slice(0, 30) : "" };
    const tidy = (k, v) => { const o = CHOICES[k]; if (o.type === "slide") { v = v === null || v === "" || typeof v === "object" ? NaN : +v; return isFinite(v) ? Math.min(o.to, Math.max(o.from, v)) : undefined; } if (o.type === "dots") return isColour(v) ? v : undefined; if (v === null || typeof v === "object") return; return o.of.find(([a]) => a === v || String(a) === String(typeof v === "boolean" ? +v : v))?.[0]; };
    for (const k of settings) { const v = tidy(k, get(src, k)); if (v !== undefined && !(k.startsWith("portrait.size.") && v === 1)) put(w, k, v); }
    for (const v of LISTS["portrait.views."]) for (const m of SIZES) { const n = tidy("portrait.size." + m, obj(obj(p.views)[v])[m]); if (n !== undefined && n !== 1) put(w, `portrait.views.${v}.${m}`, n); }
    for (const k in ENDS) if (ENDS[k].includes(q[k])) w[k] = q[k];
    const pulled = Face.cleanPoints(p.points); if (Object.keys(pulled).length) put(w, "portrait.points", pulled);
    const moved = Face.cleanLayers(p.layers); if (Object.keys(moved).length) put(w, "portrait.layers", moved);
    const order = cleanOrder(q.layers); if (Object.keys(order).length) w.layers = order;
    for (const k in cleanLook) { const v = cleanLook[k](q); if (v) w[k] = v; }
    return make(w); }
  const make = q => {
    const p = q.portrait || {}, c = p.colours || {}, skin = q.skin || c.skin || "#f8d3bf";
    return { tall: 1, top: "#438396", trousers: "#b89a6c", shoes: "#8a5d42", legs: "jeans", knit: "cable", broad: 0, shoulders: 1, waist: 1, hips: 1, legLength: 1, detail: 1, ...q, skin,
      portrait: { hair: "bun", glasses: "none", beard: "none", freckles: 0, knot: 1, loose: 1, age: 0, grey: 0, ...p, size: { ...p.size }, colours: { hair: "#b9592f", iris: "#5d8a94", lips: "#cf7f74", cloth: "#3a9088", glasses: "#4a3a3c", ...c, skin } } };
  };
  const cast = {
    bun: { name: "Bun", portrait: { hair: "bun", knot: 1.05, freckles: 1 }, skin: "#f8d3bf", top: "#438396", trousers: "#b89a6c", shoes: "#8a5d42", legs: "chinos", turnup: true },
    quiff: { name: "Quiff", tall: 1.045, portrait: { hair: "short", colours: { hair: "#5a3d2b", iris: "#5a3a24", lips: "#c97f6c" } }, skin: "#f3c3a0", top: "#80547c", knit: "aran", trousers: "#4b6f8d", shoes: "#f3f1ee", legs: "jeans", broad: 1 },
    long: { name: "Long hair", portrait: { hair: "long", colours: { hair: "#54382a", iris: "#5a3a26", lips: "#c4705f" } }, skin: "#e6b088", top: "#d5604f", trousers: "#344c69", shoes: "#f3f1ee", legs: "jeans" },
    scarf: { name: "Headscarf", portrait: { hair: "hijab", colours: { hair: "#3a2820", iris: "#4a3020", lips: "#c06a5c", cloth: "#3a9088" } }, skin: "#d99c6c", top: "#dcab4a", trousers: "#323547", shoes: "#f3f1ee", legs: "smart" },
    silver: { name: "Silver hair", tall: .98, portrait: { hair: "long", age: .85, grey: .95, glasses: "round", size: { brows: .85, jawShape: .9 }, colours: { hair: "#7d5233", iris: "#5d8a94", lips: "#c4705f", glasses: "#8e3f46" } }, skin: "#f3c3a0", top: "#4f6fa3", knit: "cable", trousers: "#d9d2c5", shoes: "#8a5d42", legs: "smart", shoulders: .95, waist: 1.2, hips: 1.05, legLength: .98 },
    broad: { name: "Broad", tall: 1.05, headSize: 1.03, portrait: { hair: "short", size: { jawShape: 1.35, chin: 1.12, brows: 1.15, nose: 1.05 }, colours: { hair: "#2b2022", iris: "#3a2618", lips: "#a3605a" } }, skin: "#a06a45", top: "#7d9a5b", knit: "hoodie", trousers: "#323547", shoes: "#f3f1ee", legs: "chinos", turnup: false, broad: 1, shoulders: 1.05, waist: .6, hips: 1.08 },
    strong: { name: "Strong", tall: 1.07, portrait: { hair: "curly", size: { jawShape: 1.2, cheeks: 1.04 }, colours: { hair: "#2b2022", iris: "#5a3a26", lips: "#a3484e" } }, skin: "#7f5236", top: "#dcab4a", knit: "none", trousers: "#344c69", shoes: "#f3f1ee", legs: "jeans", broad: .1, shoulders: 1.07, waist: 2, hips: 1.12, legLength: 1.04 },
  };
  // the children of the new look (src/skin): a girl of six, a boy of ten, a toddler and a baby. They have bodies of their own there and are not drawn by flat.js, so they are not in the cast. The colours of their trousers and shoes are in their body file; `colours` changes them
  const young = {
    six: { name: "Girl of six", skin: "#f3c6a6", top: "#c8453c", portrait: { hair: "long", colours: { hair: "#3a2a24", iris: "#5a3a26", lips: "#cf7f74" } } },
    ten: { name: "Boy of ten", skin: "#c98d62", top: "#5f8f68", portrait: { hair: "curly", colours: { hair: "#2f2622", iris: "#4a3020", lips: "#b56a5c" } } },
    toddler: { name: "Toddler", skin: "#f6cfb4", top: "#e2b04a", portrait: { hair: "short", colours: { hair: "#a9764a", iris: "#5d8a94", lips: "#d2857a" } } },
    baby: { name: "Baby", skin: "#f8d5bf", top: "#a9cbe0", portrait: { hair: "short", colours: { hair: "#b98f68", iris: "#5a7f92", lips: "#d98d82" } } },
  };
  for (const k in cast) cast[k] = check(make(cast[k]));
  for (const k in young) young[k] = check(make(young[k]));
  return { cast, young, make, CHOICES, wrong, check, clean, orderOf };
})();
if (typeof module !== "undefined") module.exports = { People };
