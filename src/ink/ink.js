// Ink people: funny characters with a thick and thin ink line, as rigs. This file has the pen, the arms, the hands and the rig.
// A character (teyze.js, nephew.js, amca.js) is a drawing in loose parts plus a list of controls. How to use and how to make one: docs/ink-people.md
//   const who = Ink.person("teyze", svg, { x: 400, y: 900, tall: 600 });     // x and y = the floor between the feet, tall = floor to head
//   who.pose("shout");  who.pose({ armR: 170, handR: "palm", mouthOpen: .1 });
//   who.play({ do: [[0, "stand"], [1, "wave"], [3, "shout"]], blink: [.6], loop: 4 }).at(seconds);
const Ink = (() => {
  const NS = "http://www.w3.org/2000/svg", INK = "#21161a", f = (v) => v.toFixed(1), RAD = Math.PI / 180;
  let ids = 0, seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, id = () => "ink" + (++ids);
  const el = (name, attributes, to) => { const e = document.createElementNS(NS, name); for (const k in attributes) e.setAttribute(k, attributes[k]); if (to) to.appendChild(e); return e; };

  // ---------- the pen
  // a smooth path through points [x, y]; [x, y, 1] is a sharp corner
  function P(pts, closed = true) {
    const n = pts.length, at = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const tan = (p, r) => { const x = r[0] - p[0], y = r[1] - p[1], l = Math.hypot(x, y) || 1; return [x / l * L * .36, y / l * L * .36]; }, straight = [(c[0] - b[0]) * .3, (c[1] - b[1]) * .3];
      const u = b[2] ? straight : tan(a, c), v = c[2] ? straight : tan(b, e);
      d += `C${f(b[0] + u[0])} ${f(b[1] + u[1])} ${f(c[0] - v[0])} ${f(c[1] - v[1])} ${f(c[0])} ${f(c[1])}`;
    }
    return d + (closed ? "Z" : "");
  }
  // a line that gets thicker and thinner. Closed: heavier underneath. Open: thin at both ends
  let probe;
  function brush(d, w, closed, to, colour = INK, taper = .35) {
    probe ||= el("path", {}, el("svg", { width: 0, height: 0, style: "position:absolute" }, document.body)); probe.setAttribute("d", d);
    const L = probe.getTotalLength(), n = Math.max(8, Math.round(L / 4)), q = [], l = [], r = [], ph = rnd() * 9;
    for (let i = 0; i <= n; i++) { const a = probe.getPointAtLength(L * i / n); q.push([a.x, a.y]); }
    let area = 0; for (let i = 0; i < n; i++) area += q[i][0] * q[i + 1][1] - q[i + 1][0] * q[i][1];
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i <= n; i++) {
      const a = q[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = q[closed ? (i + 1) % n : Math.min(n, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / m * s, ny = -(b[0] - a[0]) / m * s, t = i / n;
      let k = closed ? .78 + .42 * Math.max(0, -.45 * nx + .89 * ny) : Math.min(1, Math.min(t, 1 - t) / taper + .12);
      k *= 1 + .1 * Math.sin(t * L / 46 + ph) + .05 * Math.sin(t * L / 17 + ph * 2);
      const h = w * k / 2; l.push(`${f(q[i][0] + nx * h)} ${f(q[i][1] + ny * h)}`); r.push(`${f(q[i][0] - nx * h)} ${f(q[i][1] - ny * h)}`);
    }
    el("path", { d: `M${l.join("L")}L${r.reverse().join("L")}Z`, fill: colour }, to);
  }
  const line = (to, pts, w = 4.5, colour) => brush(P(pts, false), w, false, to, colour);
  // one piece: colour, pattern, shadow, light, lines inside, then the ink line on top. w: 0 = no ink line
  function part(to, pts, fill, o = {}) {
    const d = P(pts), clip = id(); el("path", { d }, el("clipPath", { id: clip }, to)); el("path", { d, fill }, to);
    const c = el("g", { "clip-path": `url(#${clip})` }, to);
    o.pattern?.(c);
    for (const s of o.shade || []) el("path", { d: P(s), fill: o.tone || "#5a1f3c", "fill-opacity": o.dark || .24 }, c);
    for (const s of o.light || []) el("path", { d: P(s), fill: "#fff", "fill-opacity": .2 }, c);
    // rim: [x, y] = a shadow along the whole edge, on the side away from the light, with the shape of the piece itself
    if (o.rim) el("path", { d: "M-999 -999H1999V1999H-999Z" + P(pts.map(([x, y, k]) => [x + o.rim[0], y + o.rim[1], k])), "fill-rule": "evenodd", fill: o.tone || "#5a1f3c", "fill-opacity": o.dark || .24 }, c);
    o.inside?.(c);
    if (o.w !== 0) brush(d, o.w || 9, true, to);
    return c;
  }
  function flower(to, x, y, r, colour, middle, turn = 0) {
    const k = el("g", { transform: `translate(${x} ${y}) rotate(${turn})` }, to);
    for (let i = 0; i < 5; i++) el("ellipse", { cx: 0, cy: -r * .62, rx: r * .36, ry: r * .5, fill: colour, transform: `rotate(${i * 72 + rnd() * 8})` }, k);
    el("circle", { r: r * .28, fill: middle }, k);
  }
  const leaf = (to, x, y, r, colour, turn) => el("path", { d: `M0 0Q${r * .5} ${-r * .5} 0 ${-r}Q${-r * .5} ${-r * .5} 0 0Z`, fill: colour, transform: `translate(${x} ${y}) rotate(${turn})` }, to);
  // a warm cheek or nose: el("ellipse", { ..., fill: blush(g) }, g)
  function blush(to) { const g = el("radialGradient", { id: id() }, el("defs", {}, to)); el("stop", { offset: 0, "stop-color": "#e8563f", "stop-opacity": .5 }, g); el("stop", { offset: 1, "stop-color": "#e8563f", "stop-opacity": 0 }, g); return `url(#${g.id})`; }

  // ---------- ready pieces for a new character. G = the list of parts, B = blush(all). The size comes from the numbers, so every face is still another face
  const LINE = "#b4472f"; // the shadow colour on skin
  // an eye with a pupil that moves (G[n] and G[n + "p"]). lid: 0 = wide open, .5 = sleepy; look: where the pupil is when lookX = 0; lashes for a young woman
  function eye(G, to, n, x, y, rx, ry, skin, o = {}) {
    const e = G[n] = el("g", {}, to), d = P([[x - rx, y + 4], [x - rx * .72, y - ry * .66], [x, y - ry], [x + rx * .76, y - ry * .62], [x + rx, y + 4], [x + rx * .6, y + ry * .8], [x, y + ry], [x - rx * .6, y + ry * .8]]), clip = id();
    el("path", { d }, el("clipPath", { id: clip }, e)); el("path", { d, fill: "#fffdf8" }, e); const c = el("g", { "clip-path": `url(#${clip})` }, e), p = G[n + "p"] = el("g", {}, c), k = o.pupil || Math.min(rx, ry) * .4, X = x + rx * (o.look ?? .25);
    el("circle", { cx: X, cy: y + 3, r: k, fill: INK }, p); el("circle", { cx: X + k * .38, cy: y + 3 - k * .42, r: k * .32, fill: "#fff" }, p);
    if (o.lid) { const Y = y - ry + 2 * ry * o.lid; part(c, [[x - rx * 1.5, y - ry * 1.6], [x + rx * 1.5, y - ry * 1.6], [x + rx * 1.5, Y + 4], [x, Y - 5], [x - rx * 1.5, Y + 6]], skin, { tone: LINE, w: 5, shade: [[[x - rx * 2, y - ry * 2], [x + rx * 2, y - ry * 2], [x + rx * 2, Y - 8], [x - rx * 2, Y - 6]]] }); }
    brush(d, 6.5, true, e);
    for (const s of o.lashes ? [0, 1, 2] : []) { const q = o.lashes; line(e, [[x + q * rx * (.55 + s * .2), y - ry * (.84 - s * .28)], [x + q * rx * (.8 + s * .22), y - ry * (1.08 - s * .3)], [x + q * rx * (1.02 + s * .22), y - ry * (1.32 - s * .36)]], 6); }
    return e;
  }
  // two brows. browTurn 0 = angry, 1 = as calm as they are drawn here. at = [[x, y] of browR (on our left), [x, y] of browL], w and h = half their size
  function brows(G, face, at, w, h, colour, turn = 17) {
    const all = G.brows = el("g", {}, face);
    ["browR", "browL"].forEach((n, i) => { const [x, y] = at[i], s = i ? -1 : 1, g = el("g", { transform: `rotate(${s * turn} ${x} ${y})` }, G[n] = el("g", {}, all)); part(g, [[x - w, y + h * .7], [x - w * .8, y - h * .5], [x - w * .1, y - h], [x + w * .8, y - h * .6], [x + w, y + h * .5], [x + w * .1, y + h * .2]], colour, { w: 5.5 }); });
  }
  // a big round nose with a shine. side: 1 = he looks to our right, -1 = to our left. r = half its width, long = how far the bridge goes up
  function nose(G, face, x, y, r, skin, B, side = 1, long = 1.6) {
    const g = G.nose = el("g", {}, face), q = (l) => l.map(([a, b]) => [x + a * r * side, y + b * r]), c = part(g, q([[-.3, -long], [.3, -long], [.8, -.7], [1.05, .1], [.7, .85], [0, 1], [-.75, .85], [-1.05, .1], [-.8, -.6]]), skin, { w: 0, tone: LINE, shade: [q([[-1.3, .45], [0, .75], [1.2, .3], [1.3, 1.4], [-1.3, 1.4]])] });
    el("ellipse", { cx: x, cy: y + r * .1, rx: r * .95, ry: r * .8, fill: B }, c); el("ellipse", { cx: x + .42 * r * side, cy: y - r * .32, rx: r * .24, ry: r * .15, fill: "#fff", "fill-opacity": .65, transform: `rotate(${35 * side} ${x + .42 * r * side} ${y - r * .32})` }, c);
    line(g, q([[.25, -long], [.62, -.85], [1.04, -.1], [.95, .6], [.3, 1], [-.35, .92]]), 8); line(g, q([[-.72, -.2], [-1.06, .2], [-.95, .68], [-.55, .82]]), 7); line(g, q([[-.25, .78], [.05, .6], [.4, .72]]), 5);
  }
  const ear = (to, x, y, r, skin, side = -1) => part(to, [[x - side * r * .6, y - r], [x + side * r * .3, y - r * 1.05], [x + side * r, y - r * .4], [x + side * r * .8, y + r * .4], [x + side * r * .2, y + r], [x - side * r * .6, y + r * .8]], skin, { tone: LINE, w: 7.5, inside: (c) => { line(c, [[x - side * r * .2, y - r * .5], [x + side * r * .5, y - r * .55], [x + side * r * .4, y + r * .1]], 4.5); line(c, [[x + side * r * .4, y + r * .1], [x, y + r * .25], [x + side * r * .1, y + r * .6]], 4); } });
  // a shoe that points to one side, the heel at x, the floor at y. sole: colour of a rubber sole, toe: colour of a rubber toe, laces
  function shoe(to, x, y, long, colour, side = 1, o = {}) {
    const q = (l) => l.map(([a, b, k]) => [x + a * long * side, y + b * long, k]), h = o.high || .44;
    part(to, q([[-.08, -.1], [-.06, -h], [.3, -h - .02], [.44, -.3], [.8, -.24], [1, -.12], [.98, 0], [.4, .01], [0, 0]]), colour, { w: 8.5, tone: "#1c0a14", dark: .3, shade: [q([[-.2, -.12], [.5, -.1], [1.1, -.16], [1.1, .1], [-.2, .1]])], inside: (c) => {
      if (o.toe) part(c, q([[.76, -.3], [1.1, -.3], [1.1, .1], [.74, .1]]), o.toe, { w: 5 }); if (o.sole) part(c, q([[-.2, -.075], [.5, -.07], [1.1, -.085], [1.1, .1], [-.2, .1]]), o.sole, { w: 5 }); for (const k of o.laces ? [0, 1, 2] : []) line(c, q([[.32 + k * .11, -.42 + k * .05], [.42 + k * .1, -.3 + k * .02]]), 5, "#fff"); } });
  }
  // points round an oval that goes in and out: a cloud of curls, a fluffy slipper. n = how many curls, deep = how far in (.1 to .2)
  const cloud = (cx, cy, rx, ry, n, deep) => Array.from({ length: n * 4 }, (_, i) => { const a = i / n * Math.PI / 2, k = i % 4, r = k ? (k === 2 ? 1 : .97 - deep * .12) : 1 - deep, p = [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; return k ? p : [...p, 1]; });
  const pen = { INK, LINE, el, P, brush, line, part, flower, leaf, blush, rnd, id, eye, brows, nose, ear, shoe, cloud };
  // the usual controls. far = [how far a pupil goes to the side, up and down]; more = { brows: [["cap", { y: .25 }]] } lets a control move extra parts; range = { lean: [-6, 6] }
  function usual({ far = [14, 8], more = {}, range = {} } = {}) {
    const both = (v) => [["eL", v], ["eR", v]], c = {
      lean: { range: [-10, 10], moves: [["up", { turn: 1 }]] }, crouch: { range: [0, 14], moves: [["up", { y: 1 }], ["legs", { high: -.002 }]] }, head: { range: [-10, 10], moves: [["head", { turn: 1 }]] }, headDown: { range: [-6, 16], moves: [["head", { y: 1 }]] },
      brows: { range: [-20, 10], moves: [["brows", { y: 1 }]] }, browTurn: { range: [-.3, 1.6], moves: [["browR", { turn: -17 }], ["browL", { turn: 17 }]] }, eyes: { range: [-.4, .25], moves: both({ wide: .7, high: 1 }) }, blink: { range: [0, 1], moves: both({ high: -.92 }) },
      lookX: { range: [-1, 1], moves: [["eLp", { x: far[0] }], ["eRp", { x: far[0] }]] }, lookY: { range: [-1, 1], moves: [["eLp", { y: far[1] }], ["eRp", { y: far[1] }]] }, mouthOpen: { range: [-.5, .5], moves: [["mouth", { high: 1 }]] }, mouthWide: { range: [-.25, .15], moves: [["mouth", { wide: 1 }]] }, nose: { range: [-.1, .1], moves: [["nose", { wide: 1, high: 1 }]] },
      shake: { range: [0, 1], hz: 4, moves: [["head", { turn: 2 }]] }, tremble: { range: [0, 1], hz: 11, moves: [["up", { x: 2.5 }]] }, chew: { range: [0, 1], hz: 3, moves: [["mouth", { wide: .08, high: .1 }]] }, talk: { range: [0, 1], hz: 4, moves: [["mouth", { high: .22 }]] } };
    for (const k in more) c[k].moves.push(...more[k]); for (const k in range) c[k].range = range[k]; return c;
  }

  // ---------- hands. The wrist is 0,0 and the fingers go up (-y). `of` = the arm it is drawn for; the other arm gets the mirror picture.
  // So the thumb is always on the right side: choose the hand by what we see of it (back or palm), never mirror one yourself.
  const TONE = "#b4472f";
  const at = (to, x, y, turn = 0) => el("g", { transform: `rotate(${turn}) translate(${-x} ${-y})` }, to);
  const NAIL = "#fbd9bf", RIM = { tone: TONE, rim: [9, -5] };
  // A cartoon hand: narrow wrist, wide soft palm, round fingers, and one ink line round the whole hand, so that every finger grows out of it.
  // Everything here is the hand with the thumb on OUR right, fingers up. A finger = [x, y of its root, turn, half width, length]
  const spot = ([x, y, turn], [a, b]) => { const c = Math.cos(turn * RAD), s = Math.sin(turn * RAD); return [x + a * c - b * s, y + a * s + b * c]; };
  const sausage = (q) => { const [, , , w, L] = q; return [[-w * 1.03, -L * .45], [-w * .95, -L + w], [-w * .55, -L + w * .2], [0, -L], [w * .55, -L + w * .2], [w * .95, -L + w], [w * 1.03, -L * .45]].map((p) => spot(q, p)); };
  const nail = (to, q, k = 1) => { const [, , , w, L] = q; part(to, [[-w * .5, -L + w * 1.05], [0, -L + w * .55], [w * .5, -L + w * 1.05], [w * .46, -L + w * 1.8], [0, -L + w * 2.05], [-w * .46, -L + w * 1.8]].map((p) => spot(q, p)), NAIL, { w: 3.5 * k }); };
  // the outline: up the outer side, over the fingers (from the little one to the first), down round the thumb
  function outline(fingers, thumb) {
    const pts = [[-31, 10], [-37, -10], [-57, -36], [-64, -70]]; let last = null;
    for (const q of fingers) { if (last) { const a = spot(last, [last[3], 0]), b = spot(q, [-q[3], 0]); pts.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]); } else if (q[0] > -40) pts.push([-54, -96], [q[0] - q[3] - 6, -106]); pts.push(...sausage(q)); last = q; }
    if (!last) pts.push([-54, -96], [0, -108], [48, -94]);
    if (thumb) pts.push(last && last[0] > 25 ? [58, -72] : [54, -84], ...sausage(thumb), [50, -20]); else pts.push([61, -76], [60, -44], [50, -20]);
    return [...pts, [36, -4], [31, 10]];
  }
  const SPREAD = [[-50, -92, -34, 14, 62], [-22, -108, -14, 16, 84], [10, -112, 3, 17, 92], [42, -102, 19, 16, 80]], LOOSE = [[-45, -92, -11, 14, 50], [-17, -103, -4, 15.5, 62], [14, -105, 3, 16, 66], [42, -97, 10, 15, 58]], THUMB = [44, -44, 57, 18, 76];
  function flat(to, skin, fingers, thumb, palm) {
    part(to, outline(fingers, thumb), skin, { ...RIM, w: 7.5 });
    if (palm) { line(to, [[-42, -84], [-4, -96], [34, -86]], 4.5); line(to, [[34, -74], [12, -56], [6, -34], [12, -14]], 5); }
    else { for (const q of fingers) { nail(to, q); line(to, [[-q[3] * .4, -q[4] * .42 + 3], [0, -q[4] * .42], [q[3] * .4, -q[4] * .42 + 3]].map((p) => spot(q, p)), 3); } if (thumb) { nail(to, thumb); line(to, [[56, -70], [46, -52], [44, -30]], 5); } for (const q of fingers) { const [x, y] = spot(q, [0, 12]); line(to, [[x - 7, y + 3], [x, y - 1], [x + 7, y + 3]], 3.5); } }
  }
  // ---- a closed hand, palm side, thumb on OUR right: a wide soft ball. The bent fingers are LONG: from the knuckle at the top down to the middle of the palm.
  // The thumb is thick, grows out of the side of the hand and lies ACROSS the fingers, its tip points to the little finger.
  // a round finger from a to b, half as wide as w
  function tube(to, a, b, w, skin, rim = [6, -6]) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], at = (p, k, m) => [p[0] + u[0] * k * w + n[0] * m * w, p[1] + u[1] * k * w + n[1] * m * w];
    part(to, [at(a, 1, 1), at(a, .3, .72), at(a, 0, 0), at(a, .3, -.72), at(a, 1, -1), at(b, -1, -1), at(b, -.3, -.72), at(b, 0, 0), at(b, -.3, .72), at(b, -1, 1)], skin, { tone: TONE, rim, w: 6.5 });
  }
  const BENT = [[[-51, -98], [-37, -40], 15], [[-25, -113], [-14, -37], 16], [[7, -119], [11, -39], 16.5], [[40, -112], [40, -42], 17]]; // little finger ... first finger: knuckle, tip, half width
  const BALL = (up) => { // the outline: round the fingers that stand, else over the knuckles
    const pts = [[-32, 10], [-36, -6], [-55, -26], [-57, -52], [-57, -84]]; let n = 0;
    if (!up.length) pts.push([-44, -98], [-10, -106], [30, -104]); else pts.push([-44, -94], spot(up[0], [-up[0][3] - 6, 2]), spot(up[0], [-up[0][3], -14]));
    for (const q of up) { if (n++) { const p = up[n - 2], a = spot(p, [p[3], -4]), b = spot(q, [-q[3], -4]); pts.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]); } pts.push(...sausage(q)); }
    return pts;
  };
  // up = fingers that stand, bent = how many are folded (from the little one), thumb = x of its tip when it lies across, or a finger that stands out
  function closed(to, skin, up, bent, thumb) {
    const out = Array.isArray(thumb);
    part(to, [...BALL(up), ...(out ? [[50, -90], [54, -78], ...sausage(thumb), [62, -26]] : [[66, -84], [76, -58], [68, -30]]), [46, -8], [36, -2], [32, 10]], skin, { ...RIM, w: 7.5 });
    for (let k = bent - 1; k >= 0; k--) tube(to, ...BENT[k], skin);
    if (out) { line(to, [[50, -52], [34, -34], [22, -20]], 5); return; }
    const top = [[75, -62], [66, -82], [46, -87], [thumb + 16, -85], [thumb + 3, -79], [thumb - 1, -68], [thumb + 5, -56], [thumb + 20, -51], [48, -54]];
    part(to, [...top, [58, -40], [72, -44]], skin, { w: 0, tone: TONE, shade: [[[thumb - 6, -62], [thumb + 20, -58], [56, -62], [56, -46], [thumb - 6, -46]]] }); line(to, top, 7);
    line(to, [[42, -58], [50, -52], [56, -42]], 4.5); line(to, [[thumb + 18, -51], [thumb + 4, -38], [thumb - 1, -20]], 5.5);
    part(to, [[thumb + 5, -80], [thumb + 15, -83], [thumb + 22, -78], [thumb + 19, -71], [thumb + 9, -69], [thumb + 3, -73]], NAIL, { w: 3.5 });
  }
  // the same closed hand from the other side: knuckles, no finger tips. thumb = out to the side, or null = hidden in front
  const KNUCKLES = [[-50, -84, -14, 16, 26], [-18, -94, -5, 17, 29], [15, -95, 4, 17, 29], [47, -86, 13, 16.5, 27]];
  function closedBack(to, skin, thumb) {
    part(to, [[-32, 10], [-36, -6], [-58, -28], [-68, -58], ...KNUCKLES.flatMap((q, i) => { const p = KNUCKLES[i - 1]; return [...(p ? [[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 13, 1]] : []), ...sausage(q).slice(1, 6)]; }), ...(thumb ? [[62, -74], ...sausage(thumb), [60, -26]] : [[70, -58], [60, -28]]), [44, -8], [36, -2], [32, 10]], skin, { ...RIM, w: 7.5 });
    KNUCKLES.slice(1).forEach((q, i) => { const p = KNUCKLES[i], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; line(to, [[x, y - 12], [x * .94, y + 6], [x * .84, y + 22]], 5); });
    if (thumb) { nail(to, thumb); line(to, [[54, -66], [42, -52], [38, -32]], 5); }
  }
  // a finger or thumb as an open line: the ink goes round `pts`, the skin also fills `root`, so that it grows out of the hand
  const limb = (to, pts, root, skin, w = 7) => { part(to, [...pts, ...root], skin, { ...RIM, w: 0 }); line(to, pts, w); };
  // a thing that always hangs straight down (or stands straight up), however the arm turns. x, y = where the hand holds it. drawArm turns it
  const hang = (to, thing, x, y, turn) => thing?.(el("g", { class: "thing hang", "data-x": x, "data-y": y, transform: `translate(${x} ${y}) rotate(${-turn})` }, to));
  const hands = {
    open: { of: "L", say: "open, we see the back", draw: (to, skin) => flat(to, skin, SPREAD, THUMB, false) },
    palm: { of: "R", say: "open, we see the palm", draw: (to, skin) => flat(to, skin, SPREAD, THUMB, true) },
    rest: { of: "L", say: "loose, for an arm that hangs, we see the back", draw: (to, skin) => flat(to, skin, LOOSE, [52, -36, 34, 15, 56], false) },
    point: { of: "R", say: "the first finger points, we see the bent fingers", draw: (to, skin) => closed(to, skin, [[42, -96, 5, 17, 94]], 3, 2) },
    peace: { of: "R", say: "two fingers up, we see the palm side", draw: (to, skin) => closed(to, skin, [[8, -102, -12, 17, 96], [42, -98, 14, 17, 92]], 2, -18) },
    punch: { of: "R", say: "an empty fist, we see the bent fingers", draw: (to, skin) => closed(to, skin, [], 4, 14) },
    "punch back": { of: "L", say: "an empty fist, we see the back of the hand", draw: (to, skin) => closedBack(to, skin, null) },
    // the thumb stands square to the arm, so it goes up when the lower arm lies flat (arm + elbow = 90).
    // On OUR left side the right hand shows its fingers and the left hand its back. On our right side it is the other way round
    thumb: { of: "R", say: "thumbs up, we see the bent fingers", draw: (to, skin) => closed(to, skin, [], 4, [44, -56, 84, 20, 88]) },
    "thumb back": { of: "L", say: "thumbs up, we see the back of the hand", draw: (to, skin) => closedBack(to, skin, [46, -50, 84, 19, 82]) },
    fist: { of: "R", say: "closed round a thing that stands up; we see the palm side", draw(to, skin, thing) {
      part(to, [[-32, 10], [-36, -6], [-52, -24], [-60, -60], [-58, -104], [-40, -130], [0, -134], [40, -126], [60, -100], [66, -60], [56, -24], [38, -4], [32, 10]], skin, { ...RIM, w: 7.5 });
      thing?.(el("g", { class: "thing" }, at(to, 200, 368)));
      tube(to, [-62, -112], [34, -118], 15.5, skin, [2, -8]); // the first finger: under the thumb
      const th = [[40, -4], [60, -24], [71, -58], [69, -94], [56, -124], [32, -142], [8, -146], [-7, -138], [-8, -124], [4, -115], [22, -112], [30, -100], [28, -76], [18, -50], [16, -24]];
      part(to, th, skin, { ...RIM, w: 0 }); line(to, th.slice(0, 13), 7.5); // the thumb and the soft pad under it are one piece
      part(to, [[-1, -140], [9, -141], [16, -135], [13, -126], [3, -122], [-4, -128]], NAIL, { w: 3.5 });
      for (const [a, b, w] of [[[-69, -84], [34, -87], 15.5], [[-66, -56], [30, -58], 15], [[-58, -30], [22, -31], 13.5]]) tube(to, a, b, w, skin, [2, -8]);
    } },
    // seen from the side of the thumb. The arm goes out to the side, the hand comes from above
    pinch: { of: "L", seen: 90, say: "thumb and first finger hold a small thing by its edge, the others stand out; for a lower arm that lies flat or a little up", draw(to, skin, thing) {
      const fan = [[-34, -90, -20, 13.5, 78], [-14, -100, -6, 15, 92], [10, -100, 8, 15, 90]], valley = (p, q) => { const a = spot(p, [p[3], -6]), b = spot(q, [-q[3], -6]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]; };
      part(to, [[-31, 10], [-35, -8], [-50, -36], [-53, -72], ...fan.flatMap((q, i) => [...(i ? [valley(fan[i - 1], q)] : []), ...sausage(q)]), [34, -96], [40, -66], [40, -30], [36, -4], [31, 10]], skin, { ...RIM, w: 7.5 }); for (const q of fan) nail(to, q);
      limb(to, [[0, -104], [16, -136], [46, -154], [80, -148], [102, -130], [102, -114], [90, -108], [72, -118], [54, -120], [42, -106], [38, -86]], [[20, -70]], skin);
      hang(to, thing, 92, -112, 90);
      limb(to, [[28, -62], [44, -76], [62, -90], [78, -108], [94, -112], [104, -100], [99, -80], [82, -52], [60, -26], [40, -6], [32, 10]], [[0, 6], [4, -40]], skin);
      part(to, [[84, -104], [95, -106], [99, -97], [94, -86], [85, -87], [80, -95]], NAIL, { w: 3.5 });
    } },
    ok: { of: "R", say: "everything fine: thumb and first finger make a ring, we see the palm", draw(to, skin) {
      const up = [[-48, -92, -24, 14, 66], [-20, -106, -10, 16, 84], [12, -108, 3, 16.5, 84]];
      part(to, [...BALL(up), [40, -96], [50, -70], [54, -36], [42, -8], [36, -2], [32, 10]], skin, { ...RIM, w: 7.5 });
      limb(to, [[30, -112], [46, -132], [76, -138], [102, -120], [110, -94], [100, -82], [88, -90], [82, -106], [66, -112], [54, -100], [52, -82]], [[34, -70]], skin);
      limb(to, [[44, -52], [60, -56], [76, -66], [90, -86], [106, -90], [113, -76], [104, -52], [82, -30], [58, -14], [38, -2]], [[20, -10], [24, -40]], skin);
      line(to, [[-36, -84], [-4, -92], [28, -84]], 4.5); line(to, [[36, -66], [14, -50], [8, -30], [12, -14]], 5);
    } },
    handle: { of: "R", seen: -90, say: "round the handle of a mug, thumb on top; for a lower arm that lies flat (arm + elbow = 90)", draw(to, skin, thing) { hang(to, thing, 2, -112, -90); closed(to, skin, [], 4, [57, -66, 3, 17.5, 62]); } },
    "handle back": { of: "L", seen: -90, say: "the same grip from the other side: we see the back of the hand; for the left arm of somebody who looks to our left", draw(to, skin, thing) { hang(to, thing, 2, -104, -90); closedBack(to, skin, [56, -62, 2, 17.5, 62]); } },
    phone: { of: "L", say: "round a phone: we see the back of the hand and of the phone, the thumb goes round the edge to the screen; for an arm that is up", draw(to, skin, thing) {
      const thumb = [48, -40, 21, 17, 104]; part(to, [[30, -10], [26, -50], ...sausage(thumb), [66, -30], [50, -8]], skin, { ...RIM, w: 7.5 });
      thing?.(el("g", { class: "thing", transform: "translate(2 -158) rotate(-4)" }, to)); flat(to, skin, [[-44, -80, -20, 14, 64], [-19, -95, -17, 15.5, 82], [11, -100, -14, 16, 88], [40, -94, -11, 15.5, 76]], null, false);
    } },
    // for a cheek, a table, a wall
    together: { of: "L", say: "flat, the fingers together, we see the back", draw: (to, skin) => flat(to, skin, [[-44, -92, -5, 14, 56], [-16, -104, -1, 15, 74], [13, -106, 2, 15.5, 78], [41, -98, 6, 15, 64]], [48, -46, 36, 16, 66], false) },
    hook: { of: "L", seen: 180, say: "a thing hangs in the bent fingers; for an arm that hangs: we see the back of the hand, the thumb on the side of the body", draw(to, skin, thing) { hang(to, thing, 2, -84, 180); closedBack(to, skin, [58, -42, 7, 17, 48]); } },
    "hook palm": { of: "R", seen: 180, say: "a thing hangs in the bent fingers; the same grip from the other side: we see the palm; only for the far arm of somebody who stands sideways", draw(to, skin, thing) {
      part(to, [...BALL([]), [62, -92], [66, -58], [56, -26], [42, -6], [32, 10]], skin, { ...RIM, w: 7.5 });
      hang(to, thing, -4, -92, 180);
      for (let k = 3; k >= 0; k--) tube(to, ...BENT[k], skin);
      const th = [[50, -8], [68, -36], [72, -66], [64, -90], [50, -96], [38, -88], [38, -70], [42, -52], [34, -34], [26, -22]]; part(to, th, skin, { ...RIM, w: 0 }); line(to, th, 7); // the thumb rests next to the first finger
    } },
  };

  // ---------- things to hold. `hand` = the hand that can hold it. In a fist: draw it round 206,270, standing up. In all the other hands: 0,0 is the point that is held, and the thing stands straight up
  const things = {
    slipper: { hand: "fist", draw(g) {
      part(g, [[150, 150], [118, 120], [104, 66], [122, 16], [168, -8], [214, 4], [214, 120], [180, 170]], "#cf4a5a", { w: 9, shade: [[[90, 90], [140, 110], [180, 180], [90, 180]]] });
      part(g, Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, r = i % 2 ? 22 : 31; return [108 + Math.cos(a) * r, 46 + Math.sin(a) * r]; }), "#f7c9cf", { w: 7, shade: [[[70, 56], [110, 62], [150, 56], [150, 90], [70, 90]]] });
      part(g, [[172, 284], [164, 226], [156, 170], [138, 104], [142, 42], [186, 4], [244, 12], [276, 62], [270, 130], [250, 196], [244, 258], [214, 296]], "#e9b872", { w: 9.5 });
      part(g, [[184, 270], [178, 218], [170, 162], [154, 102], [160, 54], [192, 24], [234, 30], [258, 68], [252, 128], [234, 190], [228, 254], [208, 280]], "#b98a5e", { w: 4.5, shade: [[[150, 60], [182, 120], [196, 290], [150, 290]]],
        inside: (c) => { for (let i = 0; i < 7; i++) line(c, [[172 + i * 1.5, 54 + i * 15], [206, 62 + i * 15], [242 - i * .8, 52 + i * 15]], 5, "#75502f"); } });
    } },
    // a small tea glass with a thin waist. It is hot: held by the rim, never in a fist
    tea: { hand: "pinch", draw(to) { const g = at(to, 178, 150);
      part(g, [[160, 140, 1], [254, 140, 1], [247, 172], [230, 208], [240, 244], [246, 280], [230, 298], [184, 298], [168, 280], [174, 244], [184, 208], [167, 172]], "#dcebec", { w: 7, inside: (c) => { part(c, [[150, 166, 1], [264, 166, 1], [247, 180], [230, 208], [240, 244], [246, 288], [168, 288], [174, 244], [184, 208], [167, 180]], "#b8431f", { w: 0 }); el("ellipse", { cx: 207, cy: 166, rx: 42, ry: 7, fill: "#d9703a" }, c); line(c, [[182, 174], [194, 198], [196, 212]], 6, "#fff"); } });
    } },
    mug: { hand: "handle", also: "handle back", draw(g, { colour = "#4f9aa8" } = {}) {
      part(g, [[-46, -50], [4, -50], [32, -26], [36, 2], [30, 32], [4, 56], [-46, 54], [-46, 28], [-6, 28], [8, 14], [10, -4], [4, -20], [-8, -26], [-46, -26]], colour, { w: 8 });
      part(g, [[-164, -70], [-160, 56], [-148, 74], [-98, 80], [-48, 74], [-36, 56], [-32, -70], [-98, -84]], colour, { w: 8, shade: [[[-72, -80], [-66, 90], [-20, 90], [-20, -80]]] }); part(g, [[-164, -70], [-98, -84], [-32, -70], [-98, -56]], "#f3ead9", { w: 6, inside: (c) => el("ellipse", { cx: -98, cy: -63, rx: 56, ry: 7, fill: "#6d3a22" }, c) });
      line(g, [[-122, -100], [-132, -120], [-118, -138], [-128, -160]], 6, "#b9a7a0"); line(g, [[-78, -102], [-88, -124], [-74, -144], [-83, -166]], 6, "#b9a7a0");
    } },
    phone: { hand: "phone", draw(g) {
      part(g, [[-54, -106], [-40, -118], [40, -118], [54, -106], [56, 90], [40, 104], [-40, 104], [-56, 90]], "#5b6270", { w: 8, shade: [[[-70, 60], [70, -20], [70, 130], [-70, 130]]] }); part(g, [[-40, -100], [-16, -104], [-12, -80], [-16, -58], [-38, -56], [-43, -78]], "#7a8291", { w: 4 }); for (const y of [-90, -70]) el("circle", { cx: -28, cy: y, r: 6.5, fill: INK }, g);
    } },
    bag: { hand: "hook", also: "hook palm", draw(g, { colour = "#c99b62" } = {}) {
      for (const [x, w] of [[14, 12], [-10, 14]]) line(g, [[x - 48, 84], [x - 40, 30], [x - 8, 2], [x + 20, 2], [x + 44, 30], [x + 50, 84]], w * .7, x > 0 ? "#6b4a2a" : "#8a6238");
      part(g, [[-78, 74, 1], [78, 74, 1], [86, 212, 1], [-84, 212, 1]], colour, { w: 8, shade: [[[46, 60], [58, 280], [120, 280], [100, 60]]], inside: (c) => line(c, [[44, 76], [50, 140], [52, 212]], 5) });
    } },
    // a stiff handbag with a flap and a gold lock
    handbag: { hand: "hook", also: "hook palm", draw(g, { colour = "#7d4330" } = {}) {
      line(g, [[-62, 92], [-50, 30], [-14, 2], [14, 2], [50, 30], [62, 92]], 19); line(g, [[-62, 92], [-50, 30], [-14, 2], [14, 2], [50, 30], [62, 92]], 9, colour);
      part(g, [[-86, 84], [86, 84], [112, 210], [104, 228], [-104, 228], [-112, 210]], colour, { w: 9, rim: [-14, -12], inside: (c) => part(c, [[-100, 74], [100, 74], [98, 130], [30, 158], [-30, 158], [-98, 130]], colour, { w: 7, rim: [-8, -8] }) }); part(g, [[-14, 142], [14, 142], [16, 172], [-16, 172]], "#f0c75a", { w: 5.5 });
    } },
    // a walking stick. long: from the hand to the floor
    cane: { hand: "handle", also: "handle back", draw(g, { long = 440, colour = "#8a5a34" } = {}) {
      part(g, [[6, -60], [6, long], [32, long], [34, -60], [30, -104], [-6, -128], [-58, -120], [-74, -92], [-52, -82], [-28, -94], [0, -86]], colour, { w: 8, rim: [-8, -4] }); part(g, [[4, long - 26, 1], [35, long - 26, 1], [36, long + 6], [3, long + 6]], "#3a2c30", { w: 6 });
    } },
    "ice cream": { hand: "fist", draw(g, { colours = ["#f7b7c4", "#fbf3df"] } = {}) {
      part(g, [[158, 170, 1], [254, 170, 1], [214, 396], [204, 402], [196, 396]], "#d99a4e", { w: 8, rim: [-10, -6], inside: (c) => { for (let i = 0; i < 8; i++) { line(c, [[130 + i * 26, 150], [160 + i * 26, 290], [190 + i * 26, 420]], 3.5, "#9a5f28"); line(c, [[290 - i * 26, 150], [260 - i * 26, 290], [230 - i * 26, 420]], 3.5, "#9a5f28"); } } });
      colours.forEach((k, i) => part(g, [[146 + i * 8, 172 - i * 84], [140 + i * 8, 128 - i * 80], [166 + i * 5, 92 - i * 74], [206, 78 - i * 72], [246 - i * 5, 92 - i * 74], [272 - i * 8, 128 - i * 80], [266 - i * 8, 172 - i * 84], [246, 184 - i * 84], [226, 174 - i * 84], [204, 190 - i * 84], [180, 176 - i * 84], [162, 186 - i * 84]], k, { w: 8, rim: [-12, -10] }));
    } },
    // the round tea tray that hangs on three wires, as in every bazaar
    "tea tray": { hand: "hook", also: "hook palm", draw(g) {
      for (const x of [-104, 0, 104]) { line(g, [[0, 4], [x * .6, 100], [x, x ? 214 : 190]], 11); line(g, [[0, 4], [x * .6, 100], [x, x ? 214 : 190]], 5, "#d7dde0"); }
      for (const x of [-62, 0, 62]) { part(g, [[x - 24, 140, 1], [x + 24, 140, 1], [x + 18, 172], [x + 22, 206], [x - 22, 206], [x - 18, 172]], "#dcebec", { w: 6, inside: (c) => part(c, [[x - 30, 154, 1], [x + 30, 154, 1], [x + 18, 172], [x + 22, 206], [x - 22, 206], [x - 18, 172]], "#b5401f", { w: 3 }) }); line(g, [[x - 6, 130], [x - 12, 114], [x - 2, 100]], 4.5, "#b9a7a0"); }
      part(g, [[-126, 206], [0, 214], [126, 206], [118, 232], [0, 242], [-118, 232]], "#c3ccd1", { w: 8, rim: [-6, -10], tone: "#26303a" });
    } },
    // a long stick with an ice cream on its end, to play the old trick with
    "long ice cream": { hand: "fist", draw(g) {
      part(g, [[196, 440], [218, 440], [214, -250], [200, -250]], "#c3ccd1", { w: 8, rim: [-6, 0], tone: "#26303a" });
      part(g, [[160, -290, 1], [254, -290, 1], [214, -160], [202, -160]], "#d99a4e", { w: 8, rim: [-10, -4] }); part(g, [[148, -290], [142, -336], [170, -376], [206, -390], [244, -376], [272, -336], [266, -290], [240, -274], [206, -284], [172, -274]], "#fbf3df", { w: 8, rim: [-12, -10] }); part(g, [[176, -350], [180, -386], [206, -402], [236, -386], [240, -350], [220, -338], [196, -340]], "#8fce9b", { w: 7, rim: [-8, -6] });
    } },
    // a wire basket with three flasks of coffee
    flasks: { hand: "hook", also: "hook palm", draw(g, { colours = ["#d8473f", "#2f86b5", "#efb93c"] } = {}) {
      line(g, [[-110, 150], [-96, 40], [-20, 2], [20, 2], [96, 40], [110, 150]], 15); line(g, [[-110, 150], [-96, 40], [-20, 2], [20, 2], [96, 40], [110, 150]], 6, "#d7dde0");
      colours.forEach((k, i) => { const x = i * 72 - 72; part(g, [[x - 22, 66, 1], [x + 22, 66, 1], [x + 24, 100], [x - 24, 100]], "#f4efe6", { w: 6.5, rim: [-6, 0] }); part(g, [[x - 28, 100], [x + 28, 100], [x + 32, 128], [x + 32, 268], [x - 32, 268], [x - 32, 128]], k, { w: 7.5, rim: [-10, 0], inside: (c) => el("path", { d: `M${x - 40} 170H${x + 40}V200H${x - 40}Z`, fill: "#fff", "fill-opacity": .55 }, c) }); });
      for (const y of [150, 236]) { line(g, [[-108, y], [0, y + 10], [108, y]], 13); line(g, [[-108, y], [0, y + 10], [108, y]], 5, "#d7dde0"); }
    } },
    // a small paper cup
    cup: { hand: "pinch", draw(to, { drink = "#5b3220" } = {}) { const g = at(to, 178, 160);
      part(g, [[164, 146], [254, 146], [242, 262], [232, 270], [186, 270], [176, 262]], "#fbf7ef", { w: 7.5, rim: [-10, -4] }); part(g, [[162, 146], [208, 136], [256, 146], [208, 158]], "#fbf7ef", { w: 6, inside: (c) => el("ellipse", { cx: 209, cy: 149, rx: 36, ry: 6, fill: drink }, c) }); line(g, [[196, 126], [186, 106], [198, 88]], 5, "#b9a7a0"); line(g, [[226, 126], [216, 104], [228, 84]], 5, "#b9a7a0");
    } },
    cupcake: { hand: "pinch", draw(to, { colour = "#f7a8c4" } = {}) { const g = at(to, 178, 236);
      part(g, [[164, 206, 1], [262, 206, 1], [246, 286], [180, 286]], "#7fc4cf", { w: 7.5, rim: [-8, -4], inside: (c) => { for (let i = 0; i < 5; i++) line(c, [[176 + i * 18, 200], [186 + i * 13, 294]], 4); } });
      for (const [w, y] of [[60, 196], [44, 164], [26, 134]]) part(g, [[213 - w, y + 8], [213 - w * .8, y - 18], [213, y - 28], [213 + w * .8, y - 18], [213 + w, y + 8], [213, y + 20]], colour, { w: 7.5, rim: [-10, -8] }); el("circle", { cx: 213, cy: 100, r: 14, fill: "#d23b3b", stroke: INK, "stroke-width": 7 }, g);
    } },
    burger: { hand: "pinch", draw(to) { const g = at(to, 178, 236);
      part(g, [[142, 236], [284, 236], [282, 262], [262, 276], [164, 276], [144, 262]], "#e0a052", { w: 7.5, rim: [-10, -6] }); part(g, [[138, 214], [288, 214], [290, 238], [136, 238]], "#7a4326", { w: 7, rim: [-8, -4] });
      part(g, [[134, 206], [292, 206], [280, 226], [262, 214], [244, 232], [222, 214], [200, 230], [180, 214], [158, 228]], "#f5c33f", { w: 6 }); part(g, [[128, 200], [150, 190], [276, 190], [298, 200], [280, 212], [256, 204], [232, 214], [206, 204], [180, 214], [156, 204], [142, 212]], "#7fb84e", { w: 6 });
      part(g, [[138, 194], [140, 156], [172, 130], [214, 122], [256, 130], [286, 156], [288, 194], [214, 200]], "#e9ad5e", { w: 8, rim: [-12, -8], inside: (c) => { for (const [x, y] of [[184, 150], [214, 142], [244, 152], [200, 168], [232, 170], [262, 172], [166, 172]]) el("ellipse", { cx: x, cy: y, rx: 6, ry: 3.6, fill: "#fdf0cf" }, c); } });
    } },
    briefcase: { hand: "hook", also: "hook palm", draw(g, { colour = "#7a4a2c" } = {}) {
      line(g, [[-34, 66], [-30, 14], [0, 4], [30, 14], [34, 66]], 16); line(g, [[-34, 66], [-30, 14], [0, 4], [30, 14], [34, 66]], 7, colour);
      part(g, [[-112, 62, 1], [112, 62, 1], [116, 200, 1], [-116, 200, 1]], colour, { w: 9, rim: [-10, -8], inside: (c) => { line(c, [[-120, 116], [120, 116]], 5.5); } }); for (const x of [-62, 62]) part(g, [[x - 14, 104, 1], [x + 14, 104, 1], [x + 14, 130, 1], [x - 14, 130, 1]], "#f0c75a", { w: 5 });
    } },
    bottle: { hand: "fist", draw(g, { colour = "#7cc4e0" } = {}) {
      part(g, [[172, 26, 1], [244, 26, 1], [262, 60], [262, 290, 1], [154, 290, 1], [154, 60]], colour, { w: 8, rim: [-10, 0], inside: (c) => { el("path", { d: "M140 92H280V150H140Z", fill: "#fff", "fill-opacity": .85 }, c); line(c, [[176, 54], [174, 84]], 7, "#fff"); } }); part(g, [[176, -8, 1], [240, -8, 1], [250, 30, 1], [166, 30, 1]], "#e8574a", { w: 7.5 }); part(g, [[196, -34], [220, -34], [222, -8, 1], [194, -8, 1]], "#fff", { w: 6 });
    } },
    mic: { hand: "fist", draw(g) {
      part(g, [[180, 160, 1], [234, 160, 1], [226, 260], [222, 392], [208, 398], [194, 392], [188, 260]], "#4a4d57", { w: 8, shade: [[[212, 150], [208, 400], [250, 400], [250, 150]]] });
      part(g, [[158, 112], [166, 72], [207, 54], [248, 72], [256, 112], [240, 150], [207, 160], [174, 150]], "#7b7f8b", { w: 8, inside: (c) => { for (let i = -5; i < 7; i++) { line(c, [[150 + i * 18, 50], [190 + i * 18, 110], [230 + i * 18, 170]], 2.5); line(c, [[260 - i * 18, 50], [220 - i * 18, 110], [180 - i * 18, 170]], 2.5); } } }); part(g, [[166, 140, 1], [248, 140, 1], [242, 164, 1], [172, 164, 1]], "#b9bdc7", { w: 6 });
    } },
    spoon: { hand: "fist", draw(g) {
      part(g, [[198, 330], [196, 220], [200, 142], [180, 118], [170, 76], [182, 30], [207, 14], [232, 30], [244, 76], [234, 118], [214, 142], [218, 220], [216, 330]], "#b9854f", { w: 8, inside: (c) => part(c, [[186, 76], [194, 42], [207, 32], [220, 42], [228, 76], [220, 106], [207, 114], [194, 106]], "#94643a", { w: 4 }) });
    } },
    "rolling pin": { hand: "fist", draw(g) {
      part(g, [[190, 330], [190, 180], [224, 180], [224, 330]], "#a8743f", { w: 8 }); part(g, [[194, -20], [198, -56], [207, -64], [216, -56], [220, -20]], "#a8743f", { w: 7 });
      part(g, [[164, 160], [168, 176], [246, 176], [250, 160], [250, -8], [246, -24], [168, -24], [164, -8]], "#dba566", { w: 9, shade: [[[220, -40], [218, 190], [262, 190], [262, -40]]], inside: (c) => { line(c, [[186, 10], [189, 40], [185, 76]], 3.5, "#a8743f"); line(c, [[200, 90], [197, 120], [201, 150]], 3.5, "#a8743f"); } });
    } },
    // a string of beads with a tassel
    beads: { hand: "hook", also: "hook palm", draw(g, { colour = "#9a4a22" } = {}) {
      for (let i = 0; i < 27; i++) { const a = i / 27 * 6.283; part(g, Array.from({ length: 6 }, (_, k) => [Math.sin(a) * (30 + 14 * (1 - Math.cos(a)) / 2) + Math.cos(k * 1.047) * 9.5, 84 - Math.cos(a) * 88 + Math.sin(k * 1.047) * 9.5]), colour, { w: 3.5 }); }
      part(g, [[-6, 180], [6, 180], [14, 226], [0, 220], [-14, 226]], colour, { w: 4.5 });
    } },
    simit: { hand: "hook", also: "hook palm", draw(to, { bites = 1 } = {}) { const g = at(to, 645, 837);
      const X = 662, Y = 884, on = (a, x, y) => [X + Math.cos(a) * x, Y + Math.sin(a) * y], mix = (a, b, k, y) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + y], bite = (a, b) => [mix(a, b, .2, 7), mix(a, b, .5, -9), mix(a, b, .8, 7)];
      const seeds = (c) => { for (let i = 0; i < 95; i++) { const a = rnd() * 6.283, r = 30 + rnd() * 46; el("ellipse", { rx: 4.2, ry: 2.4, fill: "#f7e3b5", transform: `translate(${X + Math.cos(a) * r} ${Y + Math.sin(a) * r * .95}) rotate(${rnd() * 180})` }, c); } }, look = { w: 8.5, shade: [[[570, 898], [662, 936], [762, 898], [762, 980], [570, 980]]], pattern: seeds };
      const out = Array.from({ length: 22 }, (_, i) => on(.95 + i / 21 * 4.75, 74, 70)), inn = Array.from({ length: 16 }, (_, i) => on(5.6 - i / 15 * 4.55, 30, 27)); out[0][2] = out[21][2] = inn[0][2] = inn[15][2] = 1;
      if (bites) part(g, [...out, ...bite(out[21], inn[0]), ...inn, ...bite(inn[15], out[0])], "#c9762f", look);
      else { const a = Array.from({ length: 23 }, (_, i) => on(i / 22 * 6.27, 74, 70)), b = Array.from({ length: 17 }, (_, i) => on(6.27 - i / 16 * 6.27, 30, 27)); a[0][2] = a[22][2] = b[0][2] = b[16][2] = 1; part(g, [...a, ...b], "#c9762f", { ...look, w: 0 }); brush(P(a.slice(0, 22).map(([x, y]) => [x, y])), 8.5, true, g); brush(P(b.slice(0, 16).map(([x, y]) => [x, y])), 6.5, true, g); }
    } },
  };

  // the pen wobbles a little. Every hand (with its thing) starts from the same wobble, so it looks the same whatever was drawn before it
  for (const h of Object.values(hands)) { const draw = h.draw; h.draw = (...a) => { seed = 77; draw(...a); }; }

  // ---------- mouths for everybody, round 0,0. "own" = the mouth the character was drawn with
  const teeth = (c, pts) => el("path", { d: P(pts), fill: "#fffaf0", stroke: INK, "stroke-width": 3.5 }, c), DARK = "#6d1826";
  const mouths = {
    smile: (g) => { line(g, [[-62, -12], [-34, 12], [0, 20], [34, 12], [62, -12]], 7); line(g, [[-72, -18], [-62, -12], [-58, 0]], 4.5); line(g, [[72, -18], [62, -12], [58, 0]], 4.5); },
    laugh: (g) => part(g, [[-68, -22, 1], [-30, -14], [30, -14], [68, -22, 1], [54, 24], [0, 50], [-54, 24]], DARK, { w: 7, inside: (c) => { el("ellipse", { cx: 0, cy: 46, rx: 36, ry: 20, fill: "#e8707a" }, c); teeth(c, [[-72, -30, 1], [72, -30, 1], [60, 0], [0, 8], [-60, 0]]); } }),
    closed: (g) => { line(g, [[-50, 2], [-20, 5], [20, 4], [50, 0]], 7); line(g, [[-20, 24], [0, 28], [20, 24]], 4); },
    sad: (g) => { line(g, [[-52, 20], [-28, 0], [0, -7], [28, 0], [52, 20]], 7); line(g, [[-18, 24], [0, 20], [18, 24]], 4); },
    o: (g) => part(g, [[0, -26], [24, -6], [22, 22], [0, 36], [-22, 22], [-24, -6]], DARK, { w: 7, inside: (c) => el("ellipse", { cx: 0, cy: 34, rx: 20, ry: 12, fill: "#e8707a" }, c) }),
  };

  const LOW = { smile: 20, laugh: 50, closed: 28, sad: 24, o: 36 }; // the lowest y of each

  // ---------- an arm: shoulder, elbow, wrist. The sleeve is drawn new for every picture, so it bends like cloth and never comes apart
  // arm = 0 hangs down, 90 straight out to the side, 180 up. elbow = 0 straight, + the hand goes out and up, - the hand goes in to the body.
  // wrist = 0 straight, + bends to the head, - away from it. The same numbers give the mirror picture on the other arm.
  function bones(a, v) {
    const dir = (deg) => [a.out * Math.sin(deg * RAD), Math.cos(deg * RAD)], u = dir(v.arm), w = dir(v.arm + v.elbow), S = a.shoulder, E = [S[0] + u[0] * a.upper, S[1] + u[1] * a.upper];
    return { S, E, W: [E[0] + w[0] * a.fore, E[1] + w[1] * a.fore], u, w, turn: Math.atan2(w[0], -w[1]) / RAD - a.out * v.wrist };
  }
  function drawArm(to, a, v, hand) {
    const { S, E, W, u, w, turn } = bones(a, v), [sw, ew, ww] = a.wide.map((k) => k / 2), n = (d) => [-d[1], d[0]], add = (p, d, k, e = [0, 0], m = 0) => [p[0] + d[0] * k + e[0] * m, p[1] + d[1] * k + e[1] * m];
    const bend = Math.sign(u[0] * w[1] - u[1] * w[0]) || 1, nu = n(u).map((k) => k * -bend), nw = n(w).map((k) => k * -bend); // nu, nw point to the outside of the elbow
    const b = Math.abs(v.elbow) * RAD, tip = [u[0] - w[0], u[1] - w[1]], tl = Math.hypot(...tip), T = tl > .05 ? tip.map((k) => k / tl) : nu, inside = Math.min(ew / Math.max(.35, Math.cos(b / 2)), ew * 2.6);
    const U = a.upper, F = a.fore, out = [add(S, nu, sw * .75, u, -sw * .7), add(S, nu, sw, u, U * .15), add(S, nu, (sw + ew) / 2, u, U * .62), add(E, nu, ew * .98, u, -ew * .2), add(E, T, ew * (1 + .12 * Math.sin(b / 2))), add(E, nw, ew * .98, w, ew * .2), add(E, nw, (ew + ww) / 2 * 1.04, w, F * .5), add(W, nw, ww)];
    const inn = [add(W, nw, -ww), add(E, nw, -(ew + ww) / 2, w, Math.min(F * .84, Math.max(F * .55, inside * Math.sin(b / 2) + 12))), tl > .3 ? add(E, T, -inside) : add(E, nu, -ew), add(S, nu, -(sw + ew) / 2, u, Math.max(U * .16, Math.min(U * .5, U - inside * Math.sin(b / 2) - 12))), add(S, nu, -sw, u, U * .12), add(S, nu, -sw * .75, u, -sw * .7), add(S, u, -sw)];
    // the shadow lies on the side that looks down and to the left
    const down = -nu[0] * .4 + nu[1] * .9 - nw[0] * .4 + nw[1] * .9 >= 0 ? 1 : -1, shade = down > 0 ? [[...out.slice(1).map((p, i) => add(p, i < 3 ? nu : nw, 20)), add(W, nw, ww * .15), add(E, nw, ew * .1, w, F * .5), add(E, T, ew * .15), add(S, nu, sw * .15, u, U * .4), add(S, nu, sw * .4)]]
      : [[add(S, nu, -sw * 1.4), add(S, nu, -ew * 1.4, u, U * .5), add(E, T, -inside * 1.3), add(E, nw, -ew * 1.4, w, F * .5), add(W, nw, -ww * 1.5), add(W, nw, -ww * .2), add(E, nw, -ew * .25, w, F * .5), add(E, T, -inside * .4), add(S, nu, -sw * .25, u, U * .4)]];
    to.replaceChildren(); seed = 1234 + a.shoulder[0];
    const h = el("g", { transform: `translate(${f(W[0])} ${f(W[1])}) rotate(${f(turn)})` }, to); h.appendChild(hand); { const q = hand.querySelector(".hang"); if (q) q.setAttribute("transform", `translate(${q.dataset.x} ${q.dataset.y}) rotate(${f((hand.dataset.mirror ? 1 : -1) * turn)})`); } // hand first, the sleeve covers the wrist
    part(to, [...out, ...inn], a.colour, { tone: a.tone, shade, w: a.line || 9, pattern: a.band && ((c) => el("path", { d: P([add(S, nu, sw * 1.6, u, U * .5), add(S, nu, sw * 1.6, u, U * .82), add(S, nu, -sw * 1.6, u, U * .82), add(S, nu, -sw * 1.6, u, U * .5)].map((p) => [...p, 1])), fill: a.band }, c)),
      inside: (c) => { if (b > .5) { const p = add(E, T, -inside); line(c, [p, add(E, T, -inside * .45, nw, ew * .1), add(E, T, 0, nw, ew * .45)], 5); line(c, [add(p, u, -16), add(E, T, -inside * .5, u, -ew * .55), add(E, T, 0, u, -ew * .5)], 4.5); } else line(c, [add(E, nu, ew), add(E, nu, ew * .4, u, 6), add(E, nu, -ew * .2, u, 2)], 4); line(c, [add(W, nw, ww * .7, w, -34), add(W, nw, ww * .2, w, -28), add(W, nw, -ww * .2, w, -32)], 4); } });
    const c0 = ww * 1.12, k = 17; part(to, [add(W, nw, c0, w, -k), add(W, nw, c0 * 1.04, w, 3), add(W, nw, c0 * .9, w, k), add(W, nw, -c0 * .9, w, k), add(W, nw, -c0 * 1.04, w, 3), add(W, nw, -c0, w, -k)], a.cuff, { w: 7, inside: (c) => { for (let i = -3; i <= 3; i++) line(c, [add(W, nw, i * ww * .3, w, -k + 3), add(W, nw, i * ww * .3, w, k - 3)], 3); } });
  }

  // ---------- the rig
  // The same control names for every character, so a pose or a film for one also works for another. 0 = as drawn.
  const ARM = { arm: [-35, 178], elbow: [-140, 145], wrist: [-55, 55] };
  const CONTROLS = ["lean", "crouch", "head", "headDown", "brows", "browTurn", "eyes", "blink", "lookX", "lookY", "mouthOpen", "mouthWide", "nose", "shake", "tremble", "chew", "talk"];
  const WORDS = { loose: "rest", raised: "palm", thumbs: "thumb", angry: "punch", "thumbs down": "thumb back", "by the handle": "handle" }; // words for a hand; arms.R and arms.L can name another one
  const cast = {}, ease = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), known = (list, name, what) => { if (!(name in list)) throw Error(`Ink: there is no ${what} "${name}". There is: ${Object.keys(list).join(", ")}`); return list[name]; };
  // poses for everybody. A character can have its own with the same name. They are written for somebody whose free arm is R; with front: "L" in the
  // character the two arms change places (not for the poses that name an arm). The words loose, raised, thumbs and angry pick the hand that looks right on that arm.
  // armR: "down" hangs beside this body, "carry" hangs too but keeps a bag off the floor. toR and toL bring a wrist to a spot of the body: "hip", "heart", "mouth" (arms.R.places)
  // or [x, y]. handR: "loose" and "raised" = the hand that fits this arm when it hangs and when it is up (arms.R.loose, arms.R.raised), so the right side of it shows.
  const DOWN = (s) => ({ ["arm" + s]: "down", ["elbow" + s]: -6, ["wrist" + s]: 0, ["hand" + s]: "loose", ["hold" + s]: "" }), CALM = { mouth: "closed", mouthOpen: 0, browTurn: .8, brows: -2 };
  const poses = {
    stand: { ...DOWN("R"), ...DOWN("L"), ...CALM },
    "wave L": { ...DOWN("R"), ...CALM, armL: 74, elbowL: 100, wristL: 0, handL: "raised", holdL: "", mouth: "smile", browTurn: 1 },
    "wave R": { ...DOWN("L"), ...CALM, armR: 74, elbowR: 100, wristR: 0, handR: "raised", holdR: "", mouth: "smile", browTurn: 1 },
    hips: { ...CALM, browTurn: 0, toR: "hip", wristR: 0, handR: "loose", holdR: "", toL: "hip", wristL: 0, handL: "loose", holdL: "" },
    heart: { ...DOWN("L"), ...CALM, toR: "heart", wristR: 0, handR: "open", holdR: "", mouth: "smile", browTurn: 1 },
    shrug: { ...CALM, armR: 30, elbowR: 78, wristR: -22, handR: "raised", holdR: "", armL: 30, elbowL: 78, wristL: -22, handL: "raised", holdL: "", head: 5, brows: -8, browTurn: 1 },
    laugh: { ...DOWN("L"), ...CALM, toR: "heart", wristR: 0, handR: "open", holdR: "", mouth: "laugh", browTurn: 1, brows: -5, eyes: -.3, head: -5, talk: .6 },
    "thumbs up": { ...DOWN("L"), ...CALM, armR: 26, elbowR: 64, wristR: 0, handR: "thumbs", holdR: "", mouth: "smile", browTurn: 1 },
    "thumbs down": { ...DOWN("L"), armR: 40, elbowR: 50, wristR: 0, handR: "thumbs down", holdR: "", mouth: "sad", mouthOpen: 0, browTurn: .2, brows: 2 },
    ok: { ...DOWN("L"), ...CALM, armR: 56, elbowR: 118, wristR: 0, handR: "ok", holdR: "", mouth: "smile", browTurn: 1 },
    phone: { ...DOWN("L"), ...CALM, armR: 38, elbowR: 118, wristR: 0, handR: "phone", holdR: "phone", headDown: 6, lookX: -.9, lookY: .2, brows: 0 },
    mug: { ...DOWN("L"), ...CALM, armR: 12, elbowR: 78, wristR: 0, handR: "by the handle", holdR: "mug", mouth: "smile", browTurn: 1 },
    bag: { ...DOWN("L"), ...CALM, armR: "carry", wristR: 0, handR: "hook", holdR: "bag" },
    sing: { ...DOWN("L"), ...CALM, armR: 30, elbowR: 132, wristR: 4, handR: "fist", holdR: "mic", mouth: "laugh", browTurn: 1, brows: -6, eyes: -.4, head: -6, talk: 1 },
    peace: { ...DOWN("L"), ...CALM, armR: 48, elbowR: 126, wristR: 0, handR: "peace", holdR: "", mouth: "laugh", browTurn: 1 },
    angry: { ...DOWN("L"), armR: 60, elbowR: 118, wristR: 0, handR: "angry", holdR: "", mouth: "sad", mouthOpen: 0, browTurn: -.2, brows: 3 },
    sad: { ...DOWN("R"), ...DOWN("L"), mouth: "sad", mouthOpen: 0, browTurn: 1, headDown: 12, lookY: 1, lean: 8 },
  };
  const add = (name, spec) => { for (const k of ["draw", "stands", "head", "spots", "controls", "arms", "rest", "poses", "colours"]) if (!spec[k]) throw Error(`Ink: "${name}" has no ${k}, see docs/ink-people.md`); for (const k of CONTROLS) if (!spec.controls[k]) throw Error(`Ink: "${name}" has no control "${k}"`); cast[name] = spec; };

  function person(name, to, o = {}) {
    const spec = known(cast, name, "character"), who = {}; seed = 7;
    for (const k in o.colours || {}) known(spec.colours, k, "colour");
    const colours = { ...spec.colours, ...o.colours }, all = el("g", { class: "ink-" + name }, to), parts = spec.draw(all, colours, pen), drawn = {};
    for (const n in mouths) { const [x, y] = spec.spots.mouth, k = spec.mouth || 1; mouths[n](el("g", { "data-mouth": n, transform: `translate(${x} ${y}) scale(${k})` }, parts.mouth)); }
    // closed eyes: the eye goes away and one thick line comes in its place
    for (const n in spec.shut || {}) { const [x, y] = spec.spots[n], w = spec.shut[n]; line(drawn["shut" + n] = el("g", {}, parts.face), [[x - w, y - 2], [x - w * .4, y + 8], [x + w * .4, y + 8], [x + w, y - 2]], 8); }
    const range = (k) => ARM[k.slice(0, -1)] || known(spec.controls, k, "control").range, limits = { handR: hands, handL: hands };
    const reach = (s, spot, inside) => {
      const a = spec.arms[s], place = typeof spot === "string" ? known(a.places, spot, `place for arm ${s}`) : spot; inside ??= typeof spot === "string";
      const X = (place[0] - a.shoulder[0]) * a.out, Y = place[1] - a.shoulder[1], D = Math.min(a.upper + a.fore - 1, Math.max(Math.abs(a.upper - a.fore) + 1, Math.hypot(X, Y))), b = Math.acos((D * D - a.upper ** 2 - a.fore ** 2) / (2 * a.upper * a.fore)) * (inside ? -1 : 1);
      return clean({ ["arm" + s]: (Math.atan2(X, Y) - Math.atan2(a.fore * Math.sin(b), a.upper + a.fore * Math.cos(b))) / RAD, ["elbow" + s]: b / RAD });
    };
    // "carry": the arm hangs, but lifts a bag that would go below the floor (325 = from the wrist to the bottom of the bag, for a hand of size 1)
    const carry = (s) => { const a = spec.arms[s]; let arm = 14; while (arm < 60 && bones(a, { arm, elbow: arm * .9 - 21, wrist: 0 }).W[1] + 325 * a.hand > spec.stands[1]) arm += 1; return { ["arm" + s]: arm, ["elbow" + s]: arm * .9 - 21 }; };
    const clean = (p) => { const v = {}; for (const k in p) if (k === "toR" || k === "toL") Object.assign(v, reach(k.at(-1), p[k])); else if (k === "mouth") { if (p[k] !== "own") known(mouths, p[k], "mouth"); v[k] = p[k]; } else if (limits[k] && p[k] in WORDS) v[k] = spec.arms[k.at(-1)][p[k]] || WORDS[p[k]]; else if (limits[k]) { known(limits[k], p[k], "hand"); v[k] = p[k]; } else if (k === "holdR" || k === "holdL") { if (p[k]) known(things, p[k], "thing"); v[k] = p[k]; } else if (p[k] === "down" && spec.arms[k.slice(3)] && k.startsWith("arm")) v[k] = spec.arms[k.slice(3)].down ?? 10; else if (p[k] === "carry" && spec.arms[k.slice(3)] && k.startsWith("arm")) Object.assign(v, carry(k.slice(3))); else { const [a, b] = range(k); if (!Number.isFinite(p[k])) throw Error(`Ink: ${k} must be a number, not ${p[k]}`); v[k] = Math.max(a, Math.min(b, p[k])); } return v; };
    const front = (pose) => { const p = known(poses, pose, "pose"); return spec.front !== "L" || / [LR]$/.test(pose) ? p : Object.fromEntries(Object.entries(p).map(([k, v]) => [k.replace(/[RL]$/, (s) => s === "R" ? "L" : "R"), v])); };
    // a pose is a name, a list of controls, or both: { pose: "shout", lookX: 1 }
    const read = (p) => { if (typeof p === "string") p = { pose: p }; const { pose, ...more } = p, from = pose ? spec.poses[pose] || front(pose) : {}, all = { ...spec.rest };
      for (const s of ["R", "L"]) if ("arm" + s in from || "to" + s in from) { delete all["to" + s]; delete all["arm" + s]; delete all["elbow" + s]; } // the arm of the pose, not half of the arm at rest
      Object.assign(all, from);
      for (const s of ["R", "L"]) if ("to" + s in more) { delete all["arm" + s]; delete all["elbow" + s]; } else if ("arm" + s in more || "elbow" + s in more) if ("to" + s in all) { Object.assign(all, reach(s, all["to" + s]), "elbow" + s in more ? {} : { ["elbow" + s]: 0 }); delete all["to" + s]; } // what you say yourself wins; an arm without an elbow is a straight arm
      const v = clean({ mouth: "own", ...all, ...more }); for (const s of ["R", "L"]) fits(v["hand" + s] || "rest", v["hold" + s]); return v; };
    const mix = (a, b, k) => { const v = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[n] ?? 0, q = b[n] ?? 0; v[n] = typeof p === "string" || typeof q === "string" ? (k < .5 ? a[n] ?? "" : b[n] ?? "") : p + (q - p) * k; } return v; };
    const fits = (kind, hold) => { const thing = hold && things[hold]; if (thing && thing.hand !== kind && thing.also !== kind) throw Error(`Ink: "${hold}" needs the hand "${thing.hand}", not "${kind}"`); return thing; };
    const hand = (side, kind, hold) => { const key = side + kind + hold, h = hands[kind], thing = fits(kind, hold); if (!drawn[key]) { const look = { ...(spec.things || {})[hold] }; if (look.colour in colours) look.colour = colours[look.colour]; const g = el("g", h.of === side ? {} : { "data-mirror": 1 }); const inner = el("g", { transform: `scale(${(h.of === side ? 1 : -1) * spec.arms[side].hand} ${spec.arms[side].hand})` }, g); h.draw(inner, colours.skin, thing ? (t) => thing.draw(t, look) : null); drawn[key] = g; } return drawn[key]; };
    // put these values on the drawing. seconds only drives what goes on by itself: breath, shake, tremble, chew, talk
    function show(v, seconds = 0) {
      const m = {}; for (const n in spec.spots) m[n] = { turn: 0, x: 0, y: 0, wide: 1, high: 1 };
      m.up.y += 1.5 * Math.sin(seconds * Math.PI);
      for (const k in spec.controls) { const c = spec.controls[k], value = (v[k] || 0) * (c.hz ? Math.sin(seconds * 6.283 * c.hz) : 1); if (value) for (const [n, does] of c.moves) for (const w in does) m[n][w] += does[w] * value; }
      // a mouth never opens over the chin line. chin: [y of the chin, lowest y of the own mouth]: half of what is too much goes up, the rest makes the mouth less high
      { const [chin, own] = spec.chin || [], kind = v.mouth || "own", y = spec.spots.mouth[1], low = kind === "own" ? own - y : LOW[kind] * (spec.mouth || 1), over = y + m.mouth.y + low * m.mouth.high + 15 - chin; if (over > 0) { const up = Math.min(12, over / 2); m.mouth.y -= up; m.mouth.high -= (over - up) / low; } }
      for (const n in m) { const [x, y] = spec.spots[n], q = m[n]; parts[n].setAttribute("transform", `translate(${f(x + q.x)} ${f(y + q.y)}) rotate(${q.turn.toFixed(2)}) scale(${Math.max(.06, q.wide).toFixed(3)} ${Math.max(.06, q.high).toFixed(3)}) translate(${-x} ${-y})`); }
      for (const s of ["R", "L"]) { const a = spec.arms[s], q = (k) => (v[k + s] || 0), w = Math.sin(seconds * 6.283 * 4) * (v.shake || 0), t = Math.sin(seconds * 6.283 * 11) * (v.tremble || 0), on = s === (spec.shakes || "R") ? 1 : .15; drawArm(parts["arm" + s], { ...a, colour: colours[a.colour], cuff: colours[a.cuff], band: a.band && colours[a.band] }, { arm: q("arm") + w * 4 * on, elbow: q("elbow") + w * 6 * on + t * 1.5, wrist: q("wrist") + w * 7 * on + t * 3 }, hand(s, v["hand" + s] || "rest", v["hold" + s] || "")); }
      for (const n in spec.shut || {}) { const shut = v.blink > .75; drawn["shut" + n].style.display = shut ? "" : "none"; parts[n].style.display = shut ? "none" : ""; }
      const m0 = v.mouth || "own"; for (const c of parts.mouth.children) c.style.display = (c.getAttribute("data-mouth") || "own") === m0 ? "" : "none";
      spec.marks?.(parts, v, seconds, (s) => bones(spec.arms[s], { arm: v["arm" + s] || 0, elbow: v["elbow" + s] || 0, wrist: 0 }).W);
      who.now = v; return who;
    }
    let plan = null; const where = { x: 0, y: 0, tall: 600, flip: false };
    return Object.assign(who, {
      name, all, parts, controls: { ...Object.fromEntries(Object.entries(spec.controls).map(([k, c]) => [k, c.range])), ...Object.fromEntries(["R", "L"].flatMap((s) => Object.entries(ARM).map(([k, r]) => [k + s, r]))) }, poses: [...new Set([...Object.keys(spec.poses), ...Object.keys(poses)])],
      // x, y = the floor between the feet; tall = from the floor to the top of the head; flip = looks the other way (then her right arm is on the other side too)
      // what you leave out stays as it was
      place(to = {}) { const { x, y, tall, flip } = Object.assign(where, to), k = tall / (spec.stands[1] - spec.head); all.setAttribute("transform", `translate(${x} ${y}) scale(${flip ? -k : k} ${k}) translate(${-spec.stands[0]} ${-spec.stands[1]})`); return who; },
      pose: (p, seconds = 0) => show(read(p), seconds),
      // do: [[second, pose, how long the change takes (.25)], ...], blink: [seconds], loop: the film starts again after so many seconds
      play({ do: steps = [[0, {}]], blink = [], loop = 0 }) { if (!steps.length) throw Error("Ink: a film needs at least one step, like do: [[0, \"start\"]]"); plan = { steps: steps.map(([t, p, d = .25]) => [t, read(p), Math.max(.01, d)]).sort((a, b) => a[0] - b[0]), blink, loop }; return who; },
      at(seconds) {
        if (!plan) who.play(spec.film);
        const { steps, blink, loop } = plan, t = loop ? ((seconds % loop) + loop) % loop : seconds; let v = loop ? steps.at(-1)[1] : steps[0][1];
        for (const [from, p, long] of steps) v = mix(v, p, ease((t - from) / long));
        const shut = Math.max(0, ...blink.map((b) => ease((t - b) / .08) * (1 - ease((t - b - .1) / .14)))); return show({ ...v, blink: Math.max(v.blink || 0, shut) }, t);
      },
      // the arm angles that bring the wrist to a spot of the body or to [x, y] in the character's own drawing. inside = the elbow points out and the hand comes back in
      reach,
      // where a wrist is now, in the character's own drawing
      wrist: (s) => bones(spec.arms[s], { arm: who.now["arm" + s] || 0, elbow: who.now["elbow" + s] || 0, wrist: 0 }).W,
    }).place(Object.fromEntries(["x", "y", "tall", "flip"].filter((k) => o[k] !== undefined).map((k) => [k, o[k]]))).pose(spec.poses.start ? "start" : {});
  }
  return { ...pen, usual, hands, things, mouths, poses, cast, CONTROLS, add, person };
})();
