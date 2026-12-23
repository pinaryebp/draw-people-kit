// A film from a story that is only data: who, where, which pose at which second, which shot, which words. For the flat people and for the ink people.
// Load the people first (as in examples/story-film.html), then this file. How to write a story: docs/film.md
//
//   Shots.page(STORY)                                  a whole page: the picture, a play button, and frame(i) for tools/render.js
//   const film = Shots.film(STORY); await film.draw(canvas, 2.5, { shape: "wide" });      or paint one moment yourself
//   Shots.check(STORY)                                 the mistakes in a story, in plain words ([] = none)
//
// The world is measured in metres: x = to the right, 0 = the middle, the floor is flat. Seconds everywhere. The same second always gives the same picture.
const Shots = (() => {
  const M = 400, FLAT = 1.75; // drawing units for one metre; how tall a flat person of size 1 is
  const SIZES = { tall: [1080, 1920], wide: [1920, 1080], square: [1080, 1080] };
  // where words may stand, as parts of the picture. Tall: the buttons and the text of the phone apps lie over the rest. Wide and square: 5 % on every side
  const SAFE = { tall: { top: .14, bottom: .35, side: .06 }, wide: { top: .05, bottom: .05, side: .05 }, square: { top: .05, bottom: .05, side: .05 } };
  // how much air there is round what we look at: [up and down, left and right]
  const AIR = { wide: [1.3, 1.08], face: [1.9, 1.55], hand: [2.2, 2.1] };
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  const names = () => ({ ink: (typeof Ink !== "undefined" && Ink.cast) || {}, flat: (typeof People !== "undefined" && People.cast) || {} }); // Chrome has an "Ink" of its own, without a cast

  // ---------- is the story right? Every mistake in words that say what to change
  const WORDS = {
    story: ["seconds", "shape", "back", "people", "shots", "words", "font"], back: ["wall", "floor", "svg"], shot: ["at", "size", "who", "hand", "only", "push", "room", "dx", "dy"], word: ["from", "to", "text", "place"],
    ink: ["name", "id", "x", "z", "tall", "flip", "colours", "do", "blink", "life"], flat: ["name", "id", "x", "z", "tall", "face", "walk", "look", "act", "hold", "mood", "talk", "rest", "style", "tune"],
  };
  function check(story) {
    const bad = [], { ink, flat } = names(), only = (o, list, what) => { for (const k in o) if (!list.includes(k)) bad.push(`${what} does not know "${k}". It knows: ${list.join(", ")}`); }, ids = [];
    only(story, WORDS.story, "The story"); only(story.back, WORDS.back, "back");
    if (!(story.seconds > 0)) bad.push("Say how long the film is: seconds: 8");
    if (story.shape && !SIZES[story.shape]) bad.push(`There is no shape "${story.shape}". Choose: ${Object.keys(SIZES).join(", ")}`);
    if (!story.people?.length) bad.push("The story has no people");
    for (const p of story.people || []) {
      const id = p.id || p.name;
      if (!ink[p.name] && !flat[p.name]) bad.push(`There is nobody called "${p.name}". Choose: ${[...Object.keys(ink), ...Object.keys(flat)].join(", ")}`);
      else only(p, ink[p.name] ? WORDS.ink : WORDS.flat, `"${id}" (${ink[p.name] ? "an ink person" : "a flat person"})`);
      if (ids.includes(id)) bad.push(`"${id}" is there twice. Give one of them another id: { name: "${p.name}", id: "twin" }`); ids.push(id);
    }
    const shots = story.shots || [];
    if (shots.length && shots[0].at !== 0) bad.push("The first shot must start at second 0");
    shots.forEach((s, i) => {
      const n = `Shot ${i + 1}`; only(s, WORDS.shot, n);
      if (!AIR[s.size]) bad.push(`${n}: there is no size "${s.size}". Choose: ${Object.keys(AIR).join(", ")}`);
      if (!(s.at >= 0) || (i && s.at <= shots[i - 1].at)) bad.push(`${n} must start later than the shot before it`);
      if (s.at >= story.seconds) bad.push(`${n} starts after the end of the film`);
      if (s.size && s.size !== "wide" && !ids.includes(s.who)) bad.push(`${n}: say who we look at. who: ${ids.map((k) => `"${k}"`).join(" or ")}`);
      if (s.hand && !["L", "R"].includes(s.hand)) bad.push(`${n}: hand is "L" or "R", the person's own left or right`);
      for (const k of s.only || []) if (!ids.includes(k)) bad.push(`${n}: only knows ${ids.join(", ")}, not "${k}"`);
    });
    (story.words || []).forEach((w, i) => { only(w, WORDS.word, `Words ${i + 1}`); if (!(w.to > w.from)) bad.push(`Words ${i + 1} ("${w.text}") need from and to, and to must be later`); if (w.place && !["top", "bottom"].includes(w.place)) bad.push(`Words ${i + 1}: place is "top" or "bottom"`); });
    return bad;
  }

  // ---------- the people. Every kind gives the same four things: svg(t, sharp) the drawing, body(t), face(t) and hand(t, "L") the box we look at [left, top, right, bottom]
  let stage;
  function inkPerson(p, cuts) {
    stage ||= Ink.el("svg", { width: 10, height: 10, style: "position:absolute;left:-9999px;top:0;overflow:visible" }, document.body);
    const spec = Ink.cast[p.name], tall = (p.tall || 1.7) * M, x = (p.x || 0) * M, y = (p.z || 0) * M * .15, who = Ink.person(p.name, stage, { x, y, tall, flip: !!p.flip, ...(p.colours ? { colours: p.colours } : {}) });
    // a pose that starts on a cut is there at once, and nothing of it is seen before the cut: every pose of a cut begins a new piece of the play
    const steps = [...(p.do || [[0, "stand"]])].sort((a, b) => a[0] - b[0]), starts = [0, ...cuts.filter((c) => c > 0 && steps.some(([s]) => Math.abs(s - c) < .005))];
    const pieces = starts.map((from, i) => ({ from: from - .001, do: steps.filter(([s], j) => (s >= from - .005 && s < (starts[i + 1] ?? 1e9) - .005) || (!i && !j)) }));
    let now; const at = (t) => { const q = pieces.findLast((k) => k.from <= t) || pieces[0]; if (q !== now) { who.play({ do: q.do, blink: p.blink || [], ...(p.life === undefined ? {} : { life: p.life }) }); now = q; } who.at(t); };
    // a box in the numbers of one part, as a box in the world: the part can be turned, moved and mirrored
    const world = (part, b) => { const m = stage.getCTM().inverse().multiply(part.getCTM()), P = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(([u, v]) => [m.a * u + m.c * v + m.e, m.b * u + m.d * v + m.f]), X = P.map((k) => k[0]), Y = P.map((k) => k[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
    return { id: p.id || p.name, z: p.z || 0, svg: (t) => { at(t); return new XMLSerializer().serializeToString(who.all); }, body: () => [x - tall * .42, y - tall, x + tall * .42, y],
      face(t) { at(t); const [u, chin] = spec.spots.head, h = (chin - spec.head) / 2; return world(who.parts.head, [u - h, spec.head, u + h, chin]); },
      // the hand from the wrist to the finger tips, and a thing that hangs in it. (getBBox would also count what is cut off in the drawing, and that is far too much)
      hand(t, s) { at(t); const g = who.parts["arm" + s].querySelector(':scope > g[transform*="rotate"]'), k = spec.arms[s].hand || 1, held = g.querySelector(".hang"), A = world(g, [-105 * k, -195 * k, 105 * k, 10 * k]), B = held ? world(held, [-70, -90, 70, 90]) : A; return A.map((v, i) => Math[i < 2 ? "min" : "max"](v, B[i])); } };
  }
  function flatPerson(p, cuts, seconds) {
    const { name, id = name, x = 0, z = 0, tall, face = 0, walk, ...plan } = p, who = People.cast[name], size = tall ? tall / FLAT : who.tall, k = M * size;
    const go = Act.play({ size, ...plan, walk: walk || { from: [x, z], face } }, seconds + 1), at = (t) => { const n = go.at(t), X = n.x * M, Y = n.z * M * .15; return { ...n, X, Y }; };
    // where a bone is in the picture
    const spot = (n, bone) => { const q = Rig.where(n.pose, bone)[0].at, a = n.turn * Math.PI / 180; return [n.X + (q[0] * Math.cos(a) - q[1] * Math.sin(a)) * k, n.Y - q[2] * k]; }, box = ([u, v], r) => [u - r * k, v - r * k, u + r * k, v + r * k];
    const drawn = (n, more) => Flat.person(who, { x: n.X, y: n.Y, size: k, turn: n.turn, pose: n.pose, face: n.face, id: "p" + id, eye: { x: 0, y: -1.3 * M, far: 7 }, ...more });
    return { id, get z() { return go.at(0).z; }, svg(t, sharp) { const n = at(t); return `<ellipse cx="${n.X}" cy="${n.Y + 4}" rx="${k * .24}" ry="${k * .038}" fill="#5a4a3c" opacity=".2"/>` + drawn(n, { sharp }); },
      body: (t) => { const n = at(t), h = FLAT * k; return [n.X - h * .38, n.Y - h, n.X + h * .38, n.Y]; }, face: (t) => { const [u, v] = spot(at(t), "Head"); return box([u, v - .1 * k], .18); }, hand: (t, s) => { const seen = {}; drawn(at(t), { hands: false, seen }); return box(seen[s].at, .13); } }; // the hand as it is drawn: a hand that holds a thing is not where the skeleton has it
  }

  // ---------- the camera of one shot: [middle x, middle y, height] in the world. It stands still (or moves in slowly) and what we look at stays inside for the whole shot
  function camera(shot, end, people, shape) {
    const [W, H] = SIZES[shape], a = W / H, last = end - .001, times = [0, .25, .5, .75, 1].map((k) => shot.at + (last - shot.at) * k), seen = people.filter((p) => !shot.only || shot.only.includes(p.id));
    const boxes = shot.size === "wide" ? seen.map((p) => p.body(last)) : times.map((t) => people.find((p) => p.id === shot.who)[shot.size](t, shot.hand || "R"));
    const [l, u, r, d] = [0, 1, 2, 3].map((i) => Math[i < 2 ? "min" : "max"](...boxes.map((b) => b[i]))), [air, side] = AIR[shot.size], h = Math.max((d - u) * air, (r - l) * side / a) * (shot.room || 1);
    // a little under the middle: in a tall film the words stand above it
    return [(l + r) / 2 + (shot.dx || 0) * M, (u + d) / 2 - h * (shape === "tall" ? .06 : shot.size === "wide" ? .0 : .02) + (shot.dy || 0) * M, h];
  }

  // ---------- the words, painted on the canvas after the people (a drawing inside a picture knows only the fonts of the computer)
  function words(x, story, t, shape) {
    const w = (story.words || []).find((k) => t >= k.from && t < k.to); if (!w) return;
    const [W, H] = SIZES[shape], S = SAFE[shape], wide = W * (1 - 2 * S.side), place = w.place || (shape === "tall" ? "top" : "bottom"), k = ease((t - w.from) / .18);
    let size = shape === "wide" ? 72 : 84, lines; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineJoin = "round";
    for (;; size *= .9) { // longer words get more lines, and only then smaller letters
      x.font = `400 ${size}px ${story.font || '"Comic Neue", "Nunito", "Quicksand", system-ui, sans-serif'}`; lines = [""];
      for (const part of String(w.text).split(/\s+/)) { const more = (lines.at(-1) + " " + part).trim(); if (x.measureText(more).width + size * .3 <= wide || !lines.at(-1)) lines[lines.length - 1] = more; else lines.push(part); }
      if ((lines.length <= 3 && Math.max(...lines.map((l) => x.measureText(l).width)) + size * .3 <= wide) || size < 30) break;
    }
    const high = size * 1.18, top = place === "top" ? H * S.top + size : H * (1 - S.bottom) - (lines.length - 1) * high - size * .3;
    x.save(); x.globalAlpha = k; x.lineWidth = size * .2; x.strokeStyle = "#fff8ea"; x.fillStyle = "#21161a";
    lines.forEach((l, i) => { const y = top + i * high + (1 - k) * 20; x.strokeText(l, W / 2, y); x.fillText(l, W / 2, y); }); x.restore();
  }

  function film(story) {
    const bad = check(story); if (bad.length) throw Error("The story has " + (bad.length > 1 ? bad.length + " mistakes" : "a mistake") + ":\n" + bad.map((b) => "- " + b).join("\n"));
    const shots = story.shots?.length ? story.shots : [{ at: 0, size: "wide" }], cuts = shots.map((s) => s.at), ink = names().ink, eyes = {}; let people;
    const some = (p) => ink[p.name] ? inkPerson(p, cuts) : flatPerson(p, cuts, story.seconds), ready = (story.people.every((p) => ink[p.name]) ? Promise.resolve() : Rig.ready).then(() => { people = story.people.map(some); });
    // the whole picture as SVG text. see.alpha = no background
    function svg(t, { shape = story.shape || "tall", alpha } = {}) {
      const [W, H] = SIZES[shape], i = Math.max(0, shots.findLastIndex((s) => s.at <= t + 1e-6)), s = shots[i], end = shots[i + 1]?.at ?? story.seconds, push = s.push || 1; // + 1e-6: 31 / 10 seconds is not quite 3.1 in a computer
      const [cx, cy, h0] = eyes[shape + i] ||= camera(s, end, people, shape), h = h0 / Math.pow(push, lim((t - s.at) / (end - s.at), 0, 1)), w = h * W / H, b = story.back || {}, inked = story.people.some((p) => ink[p.name]);
      const sharp = Math.max(2.2, H / h0 * Math.max(1, push)); // picture pixels for one unit, for the flat hands: the same for the whole shot
      const back = alpha ? "" : `<path d="M-9000 -9000H9000V9000H-9000z" fill="${b.wall || "#f3e6cf"}"/><path d="M-9000 -70H9000V9000H-9000z" fill="${b.floor || "#d9b98c"}"/>${inked ? `<path d="M-9000 -70H9000" stroke="#21161a" stroke-width="5"/>` : ""}${b.svg || ""}`;
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${cx - w / 2} ${cy - h / 2} ${w} ${h}">${back}${people.filter((p) => !s.only || s.only.includes(p.id)).sort((p, q) => p.z - q.z).map((p) => p.svg(t, sharp)).join("")}</svg>`;
    }
    async function draw(canvas, t, see = {}) {
      await ready; const shape = see.shape || story.shape || "tall", [W, H] = SIZES[shape], picture = await Engine.picture(svg(t, { ...see, shape }));
      canvas.width = W; canvas.height = H; const x = canvas.getContext("2d"); x.drawImage(picture, 0, 0, W, H); words(x, story, t, shape); return canvas;
    }
    return { ready, svg, draw, seconds: story.seconds, shape: story.shape || "tall" };
  }

  // ---------- a page that shows the film: a picture, a play button, and frame(i) for tools/render.js. A mistake in the story is written on the page
  function page(story) {
    const add = (name, to, more = {}) => to.appendChild(Object.assign(document.createElement(name), more)), box = add("main", document.body), say = (e) => { box.replaceChildren(); add("pre", box, { textContent: e.message, style: "font:16px/1.6 system-ui,sans-serif;white-space:pre-wrap;max-width:46em;padding:1em" }); };
    window.frame = async () => { throw Error("The film is not ready"); };
    let it; try { it = film(story); } catch (e) { say(e); window.frame = async () => { throw e; }; return; }
    const asked = () => ({ fps: 24, ...window.FILM }), cv = add("canvas", box, { style: "display:block;max-width:100%;max-height:82vh;margin:0 auto" }), row = add("p", box, { style: "text-align:center" }); let shape = window.FILM?.shape || it.shape, from = 0, busy = false;
    window.frame = async (i) => { const F = asked(), c = await it.draw(document.createElement("canvas"), i / F.fps, { shape: F.shape || it.shape, alpha: F.alpha }); return c.toDataURL(F.alpha ? "image/png" : "image/jpeg", .94).split(",")[1]; };
    const show = async (t) => { if (busy) return; busy = true; try { await it.draw(cv, t, { shape }); } catch (e) { from = 0; say(e); } busy = false; };
    const play = async () => { if (!from) return; await show((performance.now() - from) / 1000 % it.seconds); requestAnimationFrame(play); }, button = (text, does) => add("button", row, { textContent: text, onclick: does, style: "font:16px system-ui,sans-serif;padding:.7em 1.2em;margin:.3em;min-height:44px" });
    button("Play or stop", () => { if (from) from = 0; else { from = performance.now(); play(); } }); for (const n in SIZES) button(n, () => { shape = n; if (!from) show(0); });
    if (!navigator.webdriver) show(0); return it;
  }
  return { SIZES, SAFE, check, film, page };
})();
