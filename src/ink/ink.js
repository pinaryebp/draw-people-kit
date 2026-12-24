// Ink people: funny characters with a thick and thin ink line, as rigs. This file has the pen, the arms, the hands and the rig.
// A character (teyze.js, nephew.js, amca.js) is a drawing in loose parts plus a list of controls. How to use and how to make one: docs/ink-people.md
//   const who = Ink.person("teyze", svg, { x: 400, y: 900, tall: 600 });     // x and y = the floor between the feet, tall = floor to head
//   who.pose("shout");  who.pose({ armR: 170, handR: "palm", mouthOpen: .1 });
//   who.play({ do: [[0, "stand"], [1, "wave R"], [3, "shout"]], blink: [.6], loop: 4 }).at(seconds); // life: 0 = only the poses, nothing by itself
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
  // n + 1 points along a path, equally far apart. n(length) says how many. We count them ourselves: a browser needs a hundred times longer for it, and Node has no
  // getPointAtLength. Knows every word of a path: M L H V C S Q T A Z, big (from the corner of the page) and small (from where the pen is)
  function walk(d, count) {
    const words = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [], parts = []; let i = 0, x = 0, y = 0, X = 0, Y = 0, c = "", back = null, kind = ""; // parts: [how long, t => point]
    const next = () => { const v = +words[i++]; if (!Number.isFinite(v)) throw Error(`Ink: a path with a mistake in it: "${d.slice(0, 80)}"`); return v; }, flag = () => { const w = words[i]; if (w.length > 1 && /^[01]/.test(w)) { words[i] = w.slice(1); return +w[0]; } return next(); };
    const straight = (a, b) => { const x0 = x, y0 = y; if (a !== x || b !== y) parts.push([Math.hypot(a - x, b - y), (t) => [x0 + (a - x0) * t, y0 + (b - y0) * t]]); x = a; y = b; };
    const bent = (at, a, b) => { let L = 0, two = 0, p = [x, y], o = p; const T = [0]; for (let k = 1; k <= 24; k++) { const q = at(k / 24); T.push(L += Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; if (k % 2 === 0) { two += Math.hypot(q[0] - o[0], q[1] - o[1]); o = q; } }
      parts.push([L + (L - two) / 3, (t) => { let k = 1; const want = t * L; /* 24 straight pieces are a little shorter than the curve; what 12 pieces miss more tells how much */ while (k < 24 && T[k] < want) k++; return at((k - 1 + (want - T[k - 1]) / (T[k] - T[k - 1] || 1)) / 24); }]); x = a; y = b; };
    const curve = (a, b, u, v, g, h) => { const x0 = x, y0 = y; bent((t) => { const s = 1 - t, A = s * s * s, B = 3 * s * s * t, C = 3 * s * t * t, D = t * t * t; return [A * x0 + B * a + C * u + D * g, A * y0 + B * b + C * v + D * h]; }, g, h); back = [u, v]; };
    const arc = (rx, ry, turn, large, sweep, g, h) => {
      rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry || (g === x && h === y)) return straight(g, h);
      const co = Math.cos(turn * RAD), si = Math.sin(turn * RAD), dx = (x - g) / 2, dy = (y - h) / 2, u = co * dx + si * dy, v = co * dy - si * dx, big = Math.sqrt(Math.max(1, u * u / rx / rx + v * v / ry / ry)); rx *= big; ry *= big;
      const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u))), a = k * rx * v / ry, b = -k * ry * u / rx, cx = co * a - si * b + (x + g) / 2, cy = si * a + co * b + (y + h) / 2;
      const from = Math.atan2((v - b) / ry, (u - a) / rx); let by = Math.atan2((-v - b) / ry, (-u - a) / rx) - from; if (sweep && by < 0) by += 2 * Math.PI; if (!sweep && by > 0) by -= 2 * Math.PI;
      bent((t) => { const q = from + by * t, m = rx * Math.cos(q), n = ry * Math.sin(q); return [cx + co * m - si * n, cy + si * m + co * n]; }, g, h);
    };
    while (i < words.length) {
      if (/[a-z]/i.test(words[i])) c = words[i++]; else if (c === "M") c = "L"; else if (c === "m") c = "l"; else if (!c || /z/i.test(c)) throw Error(`Ink: a path has to begin with M, and after Z comes a letter: "${d.slice(0, 80)}"`); // more numbers after M are lines
      const C = c.toUpperCase(), rel = c !== C, ox = rel ? x : 0, oy = rel ? y : 0, was = kind; kind = C;
      if (C === "M") { x = X = ox + next(); y = Y = oy + next(); } else if (C === "L") straight(ox + next(), oy + next()); else if (C === "H") straight(ox + next(), y); else if (C === "V") straight(x, oy + next()); else if (C === "Z") straight(X, Y);
      else if (C === "C") curve(ox + next(), oy + next(), ox + next(), oy + next(), ox + next(), oy + next());
      else if (C === "S") { const m = /[CS]/.test(was) ? [2 * x - back[0], 2 * y - back[1]] : [x, y]; curve(...m, ox + next(), oy + next(), ox + next(), oy + next()); }
      else if (C === "Q" || C === "T") { const m = C === "Q" ? [ox + next(), oy + next()] : /[QT]/.test(was) ? [2 * x - back[0], 2 * y - back[1]] : [x, y], g = ox + next(), h = oy + next(); curve(x + (m[0] - x) * 2 / 3, y + (m[1] - y) * 2 / 3, g + (m[0] - g) * 2 / 3, h + (m[1] - h) * 2 / 3, g, h); back = m; }
      else if (C === "A") arc(next(), next(), next(), flag(), flag(), ox + next(), oy + next()); else throw Error(`Ink: a path can not have the letter "${c}": "${d.slice(0, 80)}"`);
    }
    const L = parts.reduce((a, p) => a + p[0], 0), n = count(L), points = []; let k = 0, done = 0;
    for (let i = 0; i <= n; i++) { const want = L * i / n; while (k < parts.length - 1 && done + parts[k][0] < want) done += parts[k++][0]; points.push(parts.length ? parts[k][1](Math.min(1, Math.max(0, (want - done) / (parts[k][0] || 1)))) : [x, y]); }
    return { L, n, points };
  }
  // a line that gets thicker and thinner. Closed: heavier underneath. Open: thin at both ends
  function brush(d, w, closed, to, colour = INK, taper = .35) {
    const { L, n, points: q } = walk(d, (L) => Math.max(8, Math.round(L / 4))), l = [], r = [], ph = rnd() * 9;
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
  // shape: "round" (what you get if you say nothing), "almond", "droopy" (kind, tired), "dot" (only a black dot, for a very simple face)
  const EYES = { // [out, down]: out = 1 is the corner on the side of the ear
    round: null, almond: [[1, -.08, 1], [.56, -.7], [-.05, -.88], [-.62, -.52], [-1, .2, 1], [-.5, .66], [.1, .78], [.66, .5]], droopy: [[1, .42, 1], [.72, -.3], [.1, -.8], [-.6, -.72], [-1, .1], [-.62, .7], [0, .88], [.62, .8]], dot: null,
  };
  function eye(G, to, n, x, y, rx, ry, skin, o = {}) {
    const shape = o.shape || "round"; if (!Object.hasOwn(EYES, shape)) throw Error(`Ink: there is no eye shape "${shape}". There is: ${Object.keys(EYES).join(", ")}`);
    if (shape === "dot") { const e = G[n] = el("g", {}, to), p = G[n + "p"] = el("g", {}, e), X = x + rx * (o.look ?? .1), a = Math.min(rx, ry) * .42; el("ellipse", { cx: X, cy: y, rx: a, ry: a * 1.35, fill: INK }, p); el("circle", { cx: X + a * .3, cy: y - a * .5, r: a * .3, fill: "#fff" }, p); return e; }
    const ear = n === "eR" ? 1 : -1, e = G[n] = el("g", {}, to), d = P(EYES[shape]?.map(([a, b, k]) => [x + a * rx * ear, y + b * ry, k]) || [[x - rx, y + 4], [x - rx * .72, y - ry * .66], [x, y - ry], [x + rx * .76, y - ry * .62], [x + rx, y + 4], [x + rx * .6, y + ry * .8], [x, y + ry], [x - rx * .6, y + ry * .8]]), clip = id();
    el("path", { d }, el("clipPath", { id: clip }, e)); el("path", { d, fill: "#fffdf8" }, e); const c = el("g", { "clip-path": `url(#${clip})` }, e), p = G[n + "p"] = el("g", {}, c), k = o.pupil || Math.min(rx, ry) * .4, X = x + rx * (o.look ?? .25);
    el("circle", { cx: X, cy: y + 3, r: k, fill: INK }, p); el("circle", { cx: X + k * .38, cy: y + 3 - k * .42, r: k * .32, fill: "#fff" }, p);
    if (o.lid) { const Y = y - ry + 2 * ry * o.lid; part(c, [[x - rx * 1.5, y - ry * 1.6], [x + rx * 1.5, y - ry * 1.6], [x + rx * 1.5, Y + 4], [x, Y - 5], [x - rx * 1.5, Y + 6]], skin, { tone: LINE, w: 5, shade: [[[x - rx * 2, y - ry * 2], [x + rx * 2, y - ry * 2], [x + rx * 2, Y - 8], [x - rx * 2, Y - 6]]] }); }
    brush(d, 6.5, true, e); if (EYES[shape]) line(e, EYES[shape].slice(0, 5).map(([a, b]) => [x + a * rx * ear * 1.04, y + b * ry - 2]), 9); // the upper lid is the heavy line
    for (const s of o.lashes ? [0, 1, 2] : []) { const q = o.lashes; line(e, [[x + q * rx * (.55 + s * .2), y - ry * (.84 - s * .28)], [x + q * rx * (.8 + s * .22), y - ry * (1.08 - s * .3)], [x + q * rx * (1.02 + s * .22), y - ry * (1.32 - s * .36)]], 6); }
    return e;
  }
  // two brows. browTurn 0 = angry, 1 = as calm as they are drawn here. at = [[x, y] of browR (on our left), [x, y] of browL], w and h = half their size
  function brows(G, face, at, w, h, colour, turn = 17) {
    const all = G.brows = el("g", {}, face);
    ["browR", "browL"].forEach((n, i) => { const [x, y] = at[i], s = i ? -1 : 1, g = el("g", { transform: `rotate(${s * turn} ${x} ${y})` }, G[n] = el("g", {}, all)); part(g, [[x - w, y + h * .7], [x - w * .8, y - h * .5], [x - w * .1, y - h], [x + w * .8, y - h * .6], [x + w, y + h * .5], [x + w * .1, y + h * .2]], colour, { w: 5.5 }); });
  }
  // a nose with a shine. side: 1 = he looks to our right, -1 = to our left. r = half its width, long = how far the bridge goes up.
  // shape: "round" (what you get if you say nothing), "button" (small, no bridge: children, soft faces), "long" (the tip hangs), "hook" (a bump in the bridge), "wide" (low and broad), "snub" (the tip goes up)
  // skin = the piece that covers what is behind it, bridge = the line on the far side, wing = the line on the near side, holes = nostrils. All in units of r, x to the side where he looks, y down
  const NOSES = {
    round: (long) => ({ skin: [[-.3, -long], [.12, -long], [.6, -.7], [1.05, .1], [.7, .85], [0, 1], [-.75, .85], [-1.05, .1], [-.8, -.6]], bridge: [[.14, -long - .12], [.6, -.85], [1.04, -.1], [.95, .6], [.3, 1], [-.35, .92]], wing: [[-.72, -.2], [-1.06, .2], [-.95, .68], [-.55, .82]], holes: [[[-.25, .78], [.05, .6], [.4, .72]]] }),
    button: () => ({ skin: [[-.7, -.5], [0, -.7], [.7, -.5], [.95, .1], [.7, .72], [0, .92], [-.7, .72], [-.95, .1]], bridge: [[.72, -.42], [.98, .08], [.74, .68], [.1, .92], [-.5, .8]], wing: [[-.78, -.2], [-.98, .16], [-.86, .52]], holes: [] }),
    long: (long) => ({ skin: [[-.3, -long], [.1, -long], [.42, -.9], [.8, .2], [.86, .9], [.35, 1.42], [-.2, 1.3], [-.7, .9], [-.85, .3], [-.6, -.6]], bridge: [[.12, -long - .12], [.42, -1], [.78, .05], [.9, .8], [.5, 1.38], [-.02, 1.4], [-.3, 1.12]], wing: [[-.5, .02], [-.86, .35], [-.8, .82], [-.42, 1]], holes: [[[-.22, 1.02], [.04, .88], [.3, .98]]] }),
    hook: (long) => ({ skin: [[-.3, -long], [.1, -long], [.62, -1], [.86, -.5], [1.05, .2], [.72, .9], [.2, 1.02], [-.7, .82], [-1, .1], [-.7, -.6]], bridge: [[.08, -long - .1], [.36, -1.24], [.8, -.92], [.86, -.42], [1.12, .16], [1.02, .74], [.5, 1.06], [.1, .86]], wing: [[-.66, -.16], [-1, .2], [-.9, .66], [-.5, .8]], holes: [[[-.22, .76], [.04, .6], [.34, .7]]] }),
    wide: () => ({ skin: [[-.5, -.7], [.3, -.8], [.8, -.5], [1.4, .1], [1.3, .66], [.7, .84], [0, .94], [-.8, .84], [-1.35, .6], [-1.4, .1], [-.9, -.4]], bridge: [[.62, -.76], [.84, -.36], [1.38, .04], [1.44, .52], [1.02, .82], [.62, .7]], wing: [[-.86, -.3], [-1.36, .06], [-1.42, .5], [-1.02, .8], [-.64, .7]], holes: [[[-.62, .74], [-.4, .56], [-.1, .8]], [[.12, .8], [.4, .56], [.62, .74]]] }),
    snub: (long) => ({ skin: [[-.3, -long], [.06, -long], [.32, -.8], [.9, -.42], [1.08, 0], [.8, .5], [.2, .76], [-.6, .76], [-.95, .2], [-.6, -.5]], bridge: [[.06, -long - .1], [.24, -.82], [.72, -.5], [1.08, -.2], [1.04, .24], [.6, .62], [.1, .78]], wing: [[-.6, -.1], [-.94, .22], [-.84, .62], [-.42, .76]], holes: [[[-.2, .66], [.06, .42], [.34, .6]], [[.56, .5], [.72, .3], [.84, .34]]] }),
  };
  function nose(G, face, x, y, r, skin, B, side = 1, long = 1.6, shape = "round") {
    if (!Object.hasOwn(NOSES, shape)) throw Error(`Ink: there is no nose shape "${shape}". There is: ${Object.keys(NOSES).join(", ")}`);
    const n = NOSES[shape](long), g = G.nose = el("g", {}, face), q = (l) => l.map(([a, b]) => [x + a * r * side, y + b * r]), c = part(g, q(n.skin), skin, { w: 0, tone: LINE, shade: [q([[-1.3, .45], [0, .75], [1.2, .3], [1.3, 1.4], [-1.3, 1.4]])] });
    el("ellipse", { cx: x, cy: y + r * .1, rx: r * .95, ry: r * .8, fill: B }, c); el("ellipse", { cx: x + .42 * r * side, cy: y - r * .32, rx: r * .24, ry: r * .15, fill: "#fff", "fill-opacity": .65, transform: `rotate(${35 * side} ${x + .42 * r * side} ${y - r * .32})` }, c);
    brush(P(q(n.bridge), false), 8, false, g, INK, .16); line(g, q(n.wing), 7); for (const h of n.holes) line(g, q(h), 5);
  }
  const ear = (to, x, y, r, skin, side = -1) => part(to, [[x - side * r * .6, y - r], [x + side * r * .3, y - r * 1.05], [x + side * r, y - r * .4], [x + side * r * .8, y + r * .4], [x + side * r * .2, y + r], [x - side * r * .6, y + r * .8]], skin, { tone: LINE, w: 7.5, inside: (c) => { line(c, [[x - side * r * .2, y - r * .5], [x + side * r * .5, y - r * .55], [x + side * r * .4, y + r * .1]], 4.5); line(c, [[x + side * r * .4, y + r * .1], [x, y + r * .25], [x + side * r * .1, y + r * .6]], 4); } });
  // a shoe that points to one side, the heel at x, the floor at y. sole: colour of a rubber sole, toe: colour of a rubber toe, laces: their colour, high: how far it goes up (.44)
  function shoe(to, x, y, long, colour, side = 1, o = {}) {
    const q = (l) => l.map(([a, b, k]) => [x + a * long * side, y + b * long, k]), h = o.high || .44;
    part(to, q([[-.08, -.1], [-.06, -h], [.3, -h - .02], [.44, -.3], [.8, -.24], [1, -.12], [.98, 0], [.4, .01], [0, 0]]), colour, { w: 8.5, tone: "#1c0a14", dark: .3, shade: [q([[-.2, -.12], [.5, -.1], [1.1, -.16], [1.1, .1], [-.2, .1]])], inside: (c) => {
      if (o.toe) part(c, q([[.76, -.3], [1.1, -.3], [1.1, .1], [.74, .1]]), o.toe, { w: 5 }); if (o.sole) part(c, q([[-.2, -.075], [.5, -.07], [1.1, -.085], [1.1, .1], [-.2, .1]]), o.sole, { w: 5 }); for (const l of o.laces ? [[[.46, -.39], [.34, -.29]], [[.54, -.31], [.44, -.2]], [[.67, -.29], [.57, -.17]]] : []) for (const [w, k] of [[14, INK], [6.5, typeof o.laces === "string" ? o.laces : "#fff"]]) el("path", { d: P(q(l), false), fill: "none", stroke: k, "stroke-width": w, "stroke-linecap": "round" }, c); } });
  }
  // points round an oval that goes in and out: a cloud of curls, a fluffy slipper. n = how many curls, deep = how far in (.1 to .2)
  const cloud = (cx, cy, rx, ry, n, deep) => Array.from({ length: n * 4 }, (_, i) => { const a = i / n * Math.PI / 2, k = i % 4, r = k ? (k === 2 ? 1 : .97 - deep * .12) : 1 - deep, p = [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; return k ? p : [...p, 1]; });
  const pen = { INK, LINE, el, P, brush, line, part, walk, flower, leaf, blush, rnd, id, eye, brows, nose, ear, shoe, cloud, EYES: Object.keys(EYES), NOSES: Object.keys(NOSES) };
  // the usual controls. far = [how far a pupil goes to the side, up and down]; more = { brows: [["cap", { y: .25 }]] } lets a control move extra parts; range = { lean: [-6, 6] }
  function usual({ far = [14, 8], more = {}, range = {} } = {}) {
    const both = (v) => [["eL", v], ["eR", v]], c = {
      lean: { range: [-10, 10], moves: [["up", { turn: 1 }]] }, crouch: { range: [0, 14], moves: [["up", { y: 1 }], ["legs", { high: -.002 }]] }, head: { range: [-10, 10], moves: [["head", { turn: 1 }]] }, headDown: { range: [-6, 16], moves: [["head", { y: 1 }]] },
      brows: { range: [-20, 10], moves: [["brows", { y: 1 }]] }, browTurn: { range: [-.3, 2], moves: [["browR", { turn: -17 }], ["browL", { turn: 17 }]] }, eyes: { range: [-.4, .25], moves: both({ wide: .7, high: 1 }) }, blink: { range: [0, 1], moves: both({ high: -.92 }) },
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
  const SPREAD = [[-50, -92, -34, 14, 62], [-22, -108, -14, 16, 84], [10, -112, 3, 17, 92], [42, -102, 19, 16, 80]], LOOSE = [[-43, -92, -7, 14, 48], [-16, -103, -3, 15.5, 60], [13, -105, 1, 16, 64], [41, -97, 5, 15, 56]], THUMB = [44, -44, 57, 18, 76];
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
    // An arm that hangs turns the thumb to the front, so we look at the side of the hand: the back is a narrow strip on the outside, the first finger lies in front of
    // the others, they are a little bent to the body and each one a little more, and the thumb lies in front of them
    rest: { of: "L", say: "loose, for an arm that hangs: we see the side of the thumb, the back is on the outside", draw(to, skin) {
      for (const pts of [[[10, -80], [30, -98], [48, -100], [56, -88], [48, -68], [24, -52]], [[2, -100], [24, -124], [42, -130], [54, -118], [47, -94], [22, -66]], [[-10, -116], [12, -150], [30, -156], [42, -144], [36, -118], [14, -80]]]) part(to, pts, skin, { tone: TONE, rim: [5, -5], w: 7 });
      part(to, [[-31, 10], [-35, -12], [-45, -40], [-48, -72], [-46, -106], [-37, -138], [-20, -162], [-3, -170], [10, -162], [12, -146], [2, -126], [-3, -106], [4, -88], [30, -74], [42, -46], [38, -14], [31, 10]], skin, { ...RIM, w: 7.5 });
      part(to, [[-24, -152], [-13, -163], [-3, -166], [-8, -156], [-18, -146]], NAIL, { w: 3.5 });
      const th = [[40, -4], [51, -28], [54, -58], [49, -90], [37, -109], [22, -108], [16, -92], [18, -66], [11, -42]]; part(to, [...th, [14, -20], [26, 6]], skin, { ...RIM, w: 0 }); line(to, th, 7);
      part(to, [[27, -104], [37, -104], [43, -92], [41, -82], [32, -81], [26, -91]], NAIL, { w: 3.5 }); line(to, [[-39, -108], [-29, -104], [-21, -107]], 3.5);
    } },
    "rest back": { of: "L", say: "loose, we see the back: on a hip, or hanging from somebody who stands sideways", draw: (to, skin) => flat(to, skin, LOOSE, [52, -36, 34, 15, 56], false) },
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
  // body = how far the body leans and swing = how far a hanging thing swings: a thing that hangs cancels every turn above it, so a tray stays level
  // wrist = 0 straight, + bends to the head, - away from it. The same numbers give the mirror picture on the other arm.
  // short = how much of the lower arm we do not see because it comes towards us (0 to .9). Only a film uses it, in the middle of a change
  // v.lift = how high the shoulder is pulled up. v.near = how far the elbow comes towards us (0 to 1): the upper arm looks shorter then
  function bones(a, v) {
    const dir = (deg) => [a.out * Math.sin(deg * RAD), Math.cos(deg * RAD)], u = dir(v.arm), w = dir(v.arm + v.elbow), S = [a.shoulder[0], a.shoulder[1] - (v.lift || 0)], U = a.upper * (1 - .75 * (v.near || 0)), E = [S[0] + u[0] * U, S[1] + u[1] * U], F = a.fore * (1 - (v.short || 0));
    return { S, E, U, W: [E[0] + w[0] * F, E[1] + w[1] * F], u, w, F, turn: Math.atan2(w[0], -w[1]) / RAD - a.out * v.wrist };
  }
  // where a piece of the drawing is, counted by ourselves (so it also works without a browser): [left, top, right, bottom] in the numbers of the svg, or of the part it hangs in
  const MOVES = { translate: ([x, y = 0]) => [1, 0, 0, 1, x, y], scale: ([x, y = x]) => [x, 0, 0, y, 0, 0], rotate: ([d]) => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, s, -s, c, 0, 0]; } };
  const moved = (e, m) => { for (const [, how, v] of (e.getAttribute("transform") || "").matchAll(/(\w+)\(([^)]*)\)/g)) { const [a, b, c, d, x, y] = MOVES[how](v.trim().split(/[ ,]+/).map(Number)); m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; } return m; };
  function boxOf(e, top) {
    const box = [Infinity, Infinity, -Infinity, -Infinity], up = []; for (let p = e.parentNode; p; p = p.parentNode) { up.unshift(p); if (p === top) break; }
    (function go(q, m) {
      if (q.getAttribute("clip-path") || q.style.display === "none" || /^(clippath|defs)$/i.test(q.nodeName || q.name)) return; // what is cut off lies inside the outline
      m = moved(q, m); const d = q.getAttribute("d"); if (d) for (const [x, y] of walk(d, (L) => Math.max(12, Math.round(L / 6))).points) { const X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5]; box[0] = Math.min(box[0], X); box[1] = Math.min(box[1], Y); box[2] = Math.max(box[2], X); box[3] = Math.max(box[3], Y); }
      for (const c of q.children) go(c, m);
    })(e, up.reduce((m, p) => moved(p, m), [1, 0, 0, 1, 0, 0]));
    return box;
  }
  function drawArm(to, a, v, hand) {
    const { S, E, U, W, u, w, F, turn } = bones(a, v), [sw, ew, ww] = a.wide.map((k) => k / 2), n = (d) => [-d[1], d[0]], add = (p, d, k, e = [0, 0], m = 0) => [p[0] + d[0] * k + e[0] * m, p[1] + d[1] * k + e[1] * m];
    const bend = Math.sign(u[0] * w[1] - u[1] * w[0]) || 1, nu = n(u).map((k) => k * -bend), nw = n(w).map((k) => k * -bend); // nu, nw point to the outside of the elbow
    const b = Math.abs(v.elbow) * RAD, tip = [u[0] - w[0], u[1] - w[1]], tl = Math.hypot(...tip), T = tl > .05 ? tip.map((k) => k / tl) : nu, inside = Math.min(ew / Math.max(.35, Math.cos(b / 2)), ew * 2.6);
    const out = [add(S, nu, sw * .75, u, -sw * .7), add(S, nu, sw, u, U * .15), add(S, nu, (sw + ew) / 2, u, U * .62), add(E, nu, ew * .98, u, -ew * .2), add(E, T, ew * (1 + .12 * Math.sin(b / 2))), add(E, nw, ew * .98, w, ew * .2), add(E, nw, (ew + ww) / 2 * 1.04, w, F * .5), add(W, nw, ww)];
    const inn = [add(W, nw, -ww), add(E, nw, -(ew + ww) / 2, w, Math.min(F * .84, Math.max(F * .55, inside * Math.sin(b / 2) + 12))), tl > .3 ? add(E, T, -inside) : add(E, nu, -ew), add(S, nu, -(sw + ew) / 2, u, Math.max(U * .16, Math.min(U * .5, U - inside * Math.sin(b / 2) - 12))), add(S, nu, -sw, u, U * .12), add(S, nu, -sw * .75, u, -sw * .7), add(S, u, -sw)];
    // the shadow lies on the side that looks down and to the left
    const down = -nu[0] * .4 + nu[1] * .9 - nw[0] * .4 + nw[1] * .9 >= 0 ? 1 : -1, shade = down > 0 ? [[...out.slice(1).map((p, i) => add(p, i < 3 ? nu : nw, 20)), add(W, nw, ww * .15), add(E, nw, ew * .1, w, F * .5), add(E, T, ew * .15), add(S, nu, sw * .15, u, U * .4), add(S, nu, sw * .4)]]
      : [[add(S, nu, -sw * 1.4), add(S, nu, -ew * 1.4, u, U * .5), add(E, T, -inside * 1.3), add(E, nw, -ew * 1.4, w, F * .5), add(W, nw, -ww * 1.5), add(W, nw, -ww * .2), add(E, nw, -ew * .25, w, F * .5), add(E, T, -inside * .4), add(S, nu, -sw * .25, u, U * .4)]];
    // a stripe round the upper arm (a.bandAt = where, from shoulder 0 to elbow 1). A sleeve goes up a little when the elbow bends, so the fold never cuts the stripe
    const [b0, b1] = a.bandAt || [.5, .82], hi = Math.min(U * b1, U - ew * Math.tan(b / 2) - 6), lo = hi - U * (b1 - b0);
    to.replaceChildren(); seed = 1234 + a.shoulder[0];
    { const g = hand.querySelector(".size"), big = Math.max(.05, v.size ?? 1), [x, y] = hand.dataset.kind === "fist" ? [206, 270] : [0, 0]; if (g) if (big < 1) g.setAttribute("transform", `translate(${x} ${y}) scale(${big.toFixed(3)}) translate(${-x} ${-y})`); else g.removeAttribute("transform"); } // round the point that is held
    const h = el("g", { transform: `translate(${f(W[0])} ${f(W[1])}) rotate(${f(turn)})` }, to); h.appendChild(hand); { const q = hand.querySelector(".hang"); if (q) q.setAttribute("transform", `translate(${q.dataset.x} ${q.dataset.y}) rotate(${f((hand.dataset.mirror ? 1 : -1) * (turn + (v.body || 0) - (v.swing || 0)))})`); } // hand first, the sleeve covers the wrist
    part(to, [...out, ...inn], a.colour, { tone: a.tone, shade, w: a.line || 9, pattern: a.band && ((c) => el("path", { d: P([add(S, nu, sw * 1.6, u, lo), add(S, nu, sw * 1.6, u, hi), add(S, nu, -sw * 1.05, u, hi), add(S, nu, -sw * 1.05, u, lo)].map((p) => [...p, 1])), fill: a.band }, c)),
      inside: (c) => { if (b > .5) { const p = add(E, T, -inside); line(c, [p, add(E, T, -inside * .45, nw, ew * .1), add(E, T, 0, nw, ew * .45)], 5); line(c, [add(p, u, -16), add(E, T, -inside * .5, u, -ew * .55), add(E, T, 0, u, -ew * .5)], 4.5); } else line(c, [add(E, nu, ew), add(E, nu, ew * .4, u, 6), add(E, nu, -ew * .2, u, 2)], 4); line(c, [add(W, nw, ww * .7, w, -34), add(W, nw, ww * .2, w, -28), add(W, nw, -ww * .2, w, -32)], 4); } });
    if (v.short > .2) to.appendChild(h); // the hand comes towards us: it is in front of the sleeve
    const c0 = ww * 1.12, k = 17; part(to, [add(W, nw, c0, w, -k), add(W, nw, c0 * 1.04, w, 3), add(W, nw, c0 * .9, w, k), add(W, nw, -c0 * .9, w, k), add(W, nw, -c0 * 1.04, w, 3), add(W, nw, -c0, w, -k)], a.cuff, { w: 7, inside: (c) => { for (let i = -3; i <= 3; i++) line(c, [add(W, nw, i * ww * .3, w, -k + 3), add(W, nw, i * ww * .3, w, k - 3)], 3); } });
  }

  // ---------- life: what a film adds to the poses by itself, the same for every character. play({ life: 0 }) = only the poses, .7 = as everybody is (Ink.life), 1 = more.
  // Everything here is a plain function of the time, so the same second always gives the same picture and a film can be made in parts.
  const LIFE = {
    lead: { lookX: -.12, lookY: -.12, brows: -.07, browTurn: -.07, eyes: -.07, mouth: -.05, head: -.05, headDown: -.05 }, // who begins before the arm, in seconds: eyes, face, head
    drag: { elbow: .12, hand: .06, wrist: .2, other: .1 }, // who comes after the upper arm, as a part of the change; other = the arm that moves least
    ready: .09, over: .04, // how far a move first goes back, and how far it goes past the end, as a part of the whole move. A hand that ends far out never goes past the end
    dip: 6,                // the body goes down before a big move of an arm and comes up with it (units of the drawing)
    sway: { hz: .3, lean: .5, head: .8, arm: .7 }, // nobody stands like a photo: the weight goes from side to side (degrees)
    wave: { hz: 2, elbow: 17, wrist: 14 },         // the poses "wave R" and "wave L"
    swing: { hz: 1.5, damp: .2, most: 26, long: 230 }, // a bag, a tray, a tea glass: swings a second, how fast it stops, most degrees, how long it is
    trail: { hair: .6, knot: 1.6, cap: .2, tache: .5 }, // loose parts that come after the head. A character can have its own: trail: { hair: .3 }
    swap: .09,             // a new thing in the hand grows, the old one shrinks, in so many seconds
  };
  const hump = (k) => k <= 0 || k >= 1 ? 0 : Math.sin(Math.PI * k) ** 2, bump = (t, a, b) => hump((t - a) / (b - a)), turned = (d) => d > 180 ? d - 360 : d < -180 ? d + 360 : d;
  // how far a loose thing on a spring is behind now. signal(s) = the value s seconds ago; round = the value is an angle
  const late = (signal, hz, damp, round) => { const w = hz * 6.283, dt = 1 / 40, way = round ? turned : (d) => d; let x = signal(1.5), v = 0; for (let i = 59; i >= 0; i--) { v += (way(signal(i * dt) - x) * w * w - 2 * damp * w * v) * dt; x += v * dt; } return way(x - signal(0)); };

  // ---------- the rig
  // The same control names for every character, so a pose or a film for one also works for another. 0 = as drawn.
  // shoulder: + pulls it up to the ear (a shrug, fear, cold), - lets it hang (tired, sad).
  // near: the elbow comes towards us, 0 to 1. The upper arm looks shorter, and the whole arm is in front of the face (a hand on the mouth). 0 = beside the body, behind the chin
  const ARM = { arm: [-35, 178], elbow: [-140, 145], wrist: [-55, 55], shoulder: [-12, 40], near: [0, 1] };
  const CONTROLS = ["lean", "crouch", "head", "headDown", "brows", "browTurn", "eyes", "blink", "lookX", "lookY", "mouthOpen", "mouthWide", "nose", "shake", "tremble", "chew", "talk"];
  const WORDS = { loose: "rest", raised: "palm", thumbs: "thumb", angry: "punch", "thumbs down": "thumb back", "by the handle": "handle" }; // words for a hand; arms.R and arms.L can name another one
  const cast = {}, has = Object.hasOwn, ramp = (u, long) => long > 0 ? ease(u / long) : +(u > -1e-6), ease = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), known = (list, name, what) => { if (!has(list, name)) throw Error(`Ink: there is no ${what} "${name}". There is: ${Object.keys(list).join(", ")}`); return list[name]; };
  // poses for everybody. A character can have its own with the same name. They are written for somebody whose free arm is R; with front: "L" in the
  // character the two arms change places (not for the poses that name an arm). The words loose, raised, thumbs and angry pick the hand that looks right on that arm.
  // armR: "down" hangs beside this body, "carry" hangs too but keeps a bag off the floor. toR and toL bring a wrist to a spot of the body: "hip", "heart", "mouth" (arms.R.places)
  // or [x, y]. handR: "loose" and "raised" = the hand that fits this arm when it hangs and when it is up (arms.R.loose, arms.R.raised), so the right side of it shows.
  const DOWN = (s) => ({ ["arm" + s]: "down", ["elbow" + s]: -6, ["wrist" + s]: 0, ["hand" + s]: "loose", ["hold" + s]: "" }), CALM = { mouth: "closed", mouthOpen: 0, browTurn: .8, brows: -2 };
  const poses = {
    stand: { ...DOWN("R"), ...DOWN("L"), ...CALM },
    "wave L": { ...DOWN("R"), ...CALM, armL: 74, elbowL: 100, wristL: 0, handL: "raised", holdL: "", mouth: "smile", browTurn: 1 },
    "wave R": { ...DOWN("L"), ...CALM, armR: 74, elbowR: 100, wristR: 0, handR: "raised", holdR: "", mouth: "smile", browTurn: 1 },
    hips: { ...CALM, browTurn: 0, toR: "hip", wristR: 0, handR: "rest back", holdR: "", toL: "hip", wristL: 0, handL: "rest back", holdL: "" },
    heart: { ...DOWN("L"), ...CALM, toR: "heart", wristR: 0, handR: "open", holdR: "", mouth: "smile", browTurn: 1 },
    shrug: { ...CALM, armR: 30, elbowR: 78, wristR: -22, handR: "raised", holdR: "", armL: 30, elbowL: 78, wristL: -22, handL: "raised", holdL: "", shoulderR: 30, shoulderL: 30, mouth: "sad", head: 7, brows: -8, browTurn: 1 },
    laugh: { ...DOWN("L"), ...CALM, toR: "heart", wristR: 0, handR: "open", holdR: "", mouth: "laugh", browTurn: 1, brows: -5, eyes: -.3, head: -5, talk: .6 },
    "oh no": { ...DOWN("L"), toR: "mouth", wristR: 0, handR: "rest back", holdR: "", shoulderR: 14, shoulderL: 10, mouth: "o", mouthOpen: 0, browTurn: 1.8, brows: -9, eyes: .15, headDown: 6 },
    whisper: { ...DOWN("L"), ...CALM, toR: "cheek", wristR: 6, handR: "rest back", holdR: "", shoulderR: 8, lean: 5, lookX: 1, brows: -5, mouth: "o" },
    cry: { ...DOWN("L"), toR: "mouth", wristR: 0, handR: "rest back", holdR: "", shoulderR: 20, shoulderL: 16, mouth: "sad", mouthOpen: 0, browTurn: 2, brows: 0, blink: .8, headDown: 16, lean: 6 },
    "thumbs up": { ...DOWN("L"), ...CALM, armR: 26, elbowR: 64, wristR: 0, handR: "thumbs", holdR: "", mouth: "smile", browTurn: 1 },
    "thumbs down": { ...DOWN("L"), armR: 40, elbowR: 50, wristR: 0, handR: "thumbs down", holdR: "", mouth: "sad", mouthOpen: 0, browTurn: .2, brows: 2 },
    ok: { ...DOWN("L"), ...CALM, armR: 56, elbowR: 118, wristR: 0, handR: "ok", holdR: "", mouth: "smile", browTurn: 1 },
    phone: { ...DOWN("L"), ...CALM, armR: 38, elbowR: 118, wristR: 0, handR: "phone", holdR: "phone", headDown: 6, lookX: -.9, lookY: .2, brows: 0 },
    mug: { ...DOWN("L"), ...CALM, armR: 12, elbowR: 78, wristR: 0, handR: "by the handle", holdR: "mug", mouth: "smile", browTurn: 1 },
    bag: { ...DOWN("L"), ...CALM, armR: "carry", wristR: 0, handR: "hook", holdR: "bag" },
    sing: { ...DOWN("L"), ...CALM, armR: 30, elbowR: 132, wristR: 4, handR: "fist", holdR: "mic", mouth: "laugh", browTurn: 1, brows: -6, eyes: -.4, head: -6, talk: 1 },
    peace: { ...DOWN("L"), ...CALM, armR: 48, elbowR: 126, wristR: 0, handR: "peace", holdR: "", mouth: "laugh", browTurn: 1 },
    angry: { ...DOWN("L"), armR: 60, elbowR: 118, wristR: 0, handR: "angry", holdR: "", mouth: "sad", mouthOpen: 0, browTurn: -.2, brows: 3 },
    sad: { ...DOWN("R"), ...DOWN("L"), mouth: "sad", mouthOpen: 0, browTurn: 2, shoulderR: -10, shoulderL: -10, headDown: 12, lookY: 1, lean: 8 },
  };
  // ---- a new character is checked when it is added, so a mistake says what it is and where
  const HELP = ", see docs/ink-people.md", only = (given, list, what) => { for (const k in given) if (!list.includes(k)) throw Error(`Ink: there is no ${what} "${k}". There is: ${list.join(", ")}`); };
  const ARMS = ["R", "L"].flatMap((s) => Object.keys(ARM).map((k) => k + s)), OF_ARM = ["shoulder", "out", "upper", "fore", "wide", "hand", "colour", "cuff", "places"], IN_POSE = ["pose", "mouth", "toR", "toL", "handR", "handL", "holdR", "holdL", ...ARMS];
  // colours come from outside too (a settings file, a page), and they go into the drawing as they are: so only a colour, never url(...) or other words
  const paint = (list, whose) => { for (const k in list) if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(list[k])) throw Error(`Ink: the colour "${k}" of "${whose}" is ${JSON.stringify(list[k])}. Write it like "#d9882b" or "#d82"`); };
  const number = (v, what, low = -Infinity, high = Infinity) => { if (typeof v !== "number" || !Number.isFinite(v) || v < low || v > high) throw Error(`Ink: ${what} must be a number${low > -Infinity ? ` from ${low}` : ""}${high < Infinity ? ` to ${high}` : ""}, not ${JSON.stringify(v)}`); return v; }, MOST = 1000; // steps or blinks in one film
  function add(name, spec) {
    const need = (o, list, whose) => { const gone = list.filter((k) => o?.[k] === undefined); if (gone.length) throw Error(`Ink: ${whose} has no ${gone.join(", no ")}${HELP}`); };
    if (cast[name]) throw Error(`Ink: there is already a character "${name}". Give the new one its own name in Ink.add("...")`);
    need(spec, ["colours", "draw", "stands", "head", "spots", "arms", "controls", "rest", "poses"], `"${name}"`); need(spec.colours, ["skin"], `colours of "${name}"`); paint(spec.colours, name); need(spec.spots, ["up", "head", "mouth"], `spots of "${name}"`); need(spec.controls, CONTROLS, `controls of "${name}" (use controls: Ink.usual())`); need(spec.arms, ["R", "L"], `arms of "${name}"`);
    only(spec.arms, ["R", "L"], `arm (in "${name}")`);
    for (const s of ["R", "L"]) {
      const a = spec.arms[s], whose = `arm ${s} of "${name}"`; need(a, OF_ARM, whose); need(a.places, ["hip", "heart", "mouth"], `places of ${whose}`); if (Math.abs(a.out) !== 1) throw Error(`Ink: ${whose}: out must be -1 (this arm is on our left) or 1 (on our right)`);
      for (const k of ["colour", "cuff", "band"]) if (a[k]) known(spec.colours, a[k], `colour (${k} of ${whose}: write the NAME of one of its colours)`); for (const k in WORDS) if (a[k]) known(hands, a[k], `hand (${k} of ${whose})`);
      { const [x, y] = a.places.mouth; a.places = { cheek: [x + a.out * 45, y - 5], ...a.places }; } // beside the mouth (a whisper), worked out from the mouth
    }
    for (const k in spec.controls) for (const [n] of spec.controls[k].moves) known(spec.spots, n, `spot (the control "${k}" of "${name}" moves it)`);
    for (const n in spec.shut || {}) known(spec.spots, n, `spot (in shut of "${name}")`); for (const h in spec.things || {}) known(things, h, `thing (in things of "${name}")`);
    for (const [q, pose] of [["rest", spec.rest], ...Object.entries(spec.poses)]) only(pose, [...IN_POSE, ...Object.keys(spec.controls)], `control (in the pose "${q}" of "${name}")`);
    for (const [, q] of spec.film?.do || []) { const n = typeof q === "string" ? q : q.pose; if (n) known({ ...spec.poses, ...poses }, n, `pose (in the film of "${name}")`); }
    cast[name] = spec;
  }

  function person(name, to, o = {}) {
    const spec = known(cast, name, "character"), who = {}; seed = 7;
    if (!to?.appendChild) throw Error(`Ink: person("${name}", svg): there is no svg to draw in. Is the script below the <svg> in the page, and is the name in querySelector right?`);
    only(o, ["x", "y", "tall", "flip", "colours", "layers"], "option for a person");
    for (const k in o.colours || {}) known(spec.colours, k, "colour"); paint(o.colours, name); for (const k of ["x", "y"]) if (o[k] !== undefined) number(o[k], k); if (o.tall !== undefined) number(o.tall, "tall", 1);
    const colours = { ...spec.colours, ...o.colours }, all = el("g", { class: "ink-" + name }, to), parts = spec.draw(all, colours, pen), drawn = {};
    { const gone = [...new Set(["face", "mouth", "armR", "armL", ...Object.keys(spec.spots)])].filter((n) => !parts?.[n]?.setAttribute); if (gone.length) throw Error(`Ink: the drawing of "${name}" gives no part ${gone.map((n) => `"${n}"`).join(", ")}. Every spot needs a part with the same name (G.${gone[0]} = ...), and draw ends with: return G${HELP}`); }
    for (const n in mouths) { const [x, y] = spec.spots.mouth, k = spec.mouth || 1; mouths[n](el("g", { "data-mouth": n, transform: `translate(${x} ${y}) scale(${k})` }, parts.mouth)); }
    // closed eyes: the eye goes away and one thick line comes in its place
    for (const n in spec.shut || {}) { const [x, y] = spec.spots[n], w = spec.shut[n]; line(drawn["shut" + n] = el("g", {}, parts.face), [[x - w, y - 2], [x - w * .4, y + 8], [x + w * .4, y + 8], [x + w, y - 2]], 8); }
    const range = (k) => (/[RL]$/.test(k) && ARM[k.slice(0, -1)]) || known({ ...spec.controls, ...Object.fromEntries(ARMS.map((n) => [n])) }, k, "control").range, limits = { handR: hands, handL: hands };
    const FACE = ["mouth", "cheek"];
    const reach = (s, spot, inside, { lift = 0, near } = {}) => {
      const a = spec.arms[s], place = typeof spot === "string" ? known(a.places, spot, `place for arm ${s}`) : spot;
      if (!Array.isArray(place) || place.length !== 2 || !place.every(Number.isFinite)) throw Error(`Ink: to${s} must be "hip", "heart", "mouth", "cheek" or a spot like [560, 800], not ${JSON.stringify(spot)}`);
      const word = typeof spot === "string", face = FACE.includes(spot), X = (place[0] - a.shoulder[0]) * a.out, Y = place[1] - a.shoulder[1] + lift, side = inside ?? (word || X < 0) ? -1 : 1;
      const go = (side, near) => { const { U } = bones(a, { arm: 0, elbow: 0, near }), D = Math.min(U + a.fore - 1, Math.max(Math.abs(U - a.fore) + 1, Math.hypot(X, Y))), b = side * Math.acos((D * D - U ** 2 - a.fore ** 2) / (2 * U * a.fore));
        return clean({ ["arm" + s]: (Math.atan2(X, Y) - Math.atan2(a.fore * Math.sin(b), U + a.fore * Math.cos(b))) / RAD, ["elbow" + s]: b / RAD, ...(near ? { ["near" + s]: near } : {}) }); };
      const off = (v) => { const [x, y] = bones(a, { arm: v["arm" + s], elbow: v["elbow" + s], near: v["near" + s], lift }).W; return Math.hypot(x - place[0], y - place[1]); };
      // a hand at the mouth is in front of the face. A spot close to the shoulder: the arm stops at its limit first, so the elbow comes towards us, as far as it must. Last, the other way round
      let best = go(side, near ?? (face ? .1 : 0)); if (near === undefined && (face || off(best) > 15 && !word)) for (let k = .1; k <= 1 && off(best) > 4; k += .05) { const v = go(side, k); if (off(v) < off(best) - 1) best = v; }
      if (inside === undefined && (face || !word) && off(best) > 15) { const v = go(-side, near ?? (face ? .1 : 0)); if (off(v) < off(best)) best = v; }
      return best;
    };
    // "carry": the arm hangs, but lifts a bag that would go below the floor (325 = from the wrist to the bottom of the bag, for a hand of size 1)
    const carry = (s) => { const a = spec.arms[s]; let arm = 14; while (arm < 60 && bones(a, { arm, elbow: arm * .9 - 21, wrist: 0 }).W[1] + 325 * a.hand > spec.stands[1]) arm += 1; return arm; };
    const word = (k, v) => /^arm[RL]$/.test(k) && (v === "down" || v === "carry"); // these words bring their own elbow, unless you give one next to them
    const clean = (p) => { const v = {}; for (const k in p) if (k === "toR" || k === "toL") Object.assign(v, reach(k.at(-1), p[k], undefined, { lift: p["shoulder" + k.at(-1)], near: p["near" + k.at(-1)] })); else if (k === "mouth") { if (p[k] !== "own") known(mouths, p[k], "mouth"); v[k] = p[k]; } else if (has(limits, k) && has(WORDS, p[k])) v[k] = spec.arms[k.at(-1)][p[k]] || WORDS[p[k]]; else if (has(limits, k)) { known(limits[k], p[k], "hand"); v[k] = p[k]; } else if (k === "holdR" || k === "holdL") { if (p[k]) known(things, p[k], "thing"); v[k] = p[k]; } else if (word(k, p[k])) { const e = "elbow" + k.at(-1); v[k] = p[k] === "carry" ? carry(k.at(-1)) : spec.arms[k.at(-1)].down ?? 10; if (p[e] === undefined) v[e] = p[k] === "carry" ? v[k] * .9 - 21 : -6; } else { const [a, b] = range(k); if (!Number.isFinite(p[k])) throw Error(`Ink: ${k} must be a number, not ${JSON.stringify(p[k])}`); v[k] = Math.max(a, Math.min(b, p[k])); } return v; };
    const front = (pose) => { const p = known({ ...spec.poses, ...poses }, pose, `pose for "${name}"`); return spec.front !== "L" || / [LR]$/.test(pose) ? p : Object.fromEntries(Object.entries(p).map(([k, v]) => [k.replace(/[RL]$/, (s) => s === "R" ? "L" : "R"), v])); };
    // a pose is a name, a list of controls, or both: { pose: "shout", lookX: 1 }
    const read = (p) => { if (typeof p === "string") p = { pose: p }; const { pose, ...more } = p, from = pose ? spec.poses[pose] || front(pose) : {}, all = { ...spec.rest };
      for (const s of ["R", "L"]) if ("arm" + s in from || "to" + s in from) { delete all["to" + s]; delete all["arm" + s]; delete all["elbow" + s]; } // the arm of the pose, not half of the arm at rest
      Object.assign(all, from);
      for (const s of ["R", "L"]) if ("to" + s in more) { delete all["arm" + s]; delete all["elbow" + s]; } else if ("arm" + s in more || "elbow" + s in more) if ("to" + s in all) { Object.assign(all, reach(s, all["to" + s], undefined, { lift: more["shoulder" + s] ?? all["shoulder" + s] }), "elbow" + s in more ? {} : { ["elbow" + s]: 0 }); delete all["to" + s]; } // what you say yourself wins; an arm without an elbow is a straight arm
      for (const s of ["R", "L"]) if (word("arm" + s, more["arm" + s]) && more["elbow" + s] === undefined) delete all["elbow" + s]; // the elbow of the pose below is not for this arm
      const v = clean({ mouth: "own", ...all, ...more }); for (const s of ["R", "L"]) fits(v["hand" + s] || "rest", v["hold" + s]); return v; };
    const mix = (a, b, k) => { const v = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[n] ?? 0, q = b[n] ?? 0; v[n] = typeof p === "string" || typeof q === "string" ? (k < .5 ? a[n] ?? "" : b[n] ?? "") : p + (q - p) * k; } return v; };
    const fits = (kind, hold) => { const thing = hold && things[hold]; if (thing && thing.hand !== kind && thing.also !== kind) throw Error(`Ink: "${hold}" needs the hand "${thing.hand}", not "${kind}"`); return thing; };
    const hand = (side, kind, hold) => { const key = side + kind + hold, h = hands[kind], thing = fits(kind, hold); if (!drawn[key]) { const look = { ...(spec.things || {})[hold] }; if (has(colours, look.colour)) look.colour = colours[look.colour]; const g = el("g", { "data-kind": kind, ...(h.of === side ? {} : { "data-mirror": 1 }) }); const inner = el("g", { transform: `scale(${(h.of === side ? 1 : -1) * spec.arms[side].hand} ${spec.arms[side].hand})` }, g); h.draw(inner, colours.skin, thing ? (t) => thing.draw(el("g", { class: "size" }, t), look) : null); drawn[key] = g; } return drawn[key]; };
    // every arm has its own place in the drawing. An arm that comes towards us goes in front of everything of the upper body, and back again
    const homes = {}; for (const s of ["R", "L"]) { const arm = parts["arm" + s], home = homes[s] = el("g"); arm.parentNode.insertBefore(home, arm); home.appendChild(arm); }
    // LAYERS. layers: { armL: 1, cap: -1 } moves a part that many places forward (+) or back (-) among its neighbours in the drawing: the other parts, and the shapes without a name between them
    const units = (home) => { const L = []; for (const e of home.children) { if (e.tagName === "defs" || home === all0 && e.tagName === "ellipse" && !L.length) continue; const n = names.get(e) || names.get(e.firstElementChild); if (n) L.push({ name: n, list: [e] }); else if (L.length && !L.at(-1).name) L.at(-1).list.push(e); else L.push({ list: [e] }); } return L; };
    const names = new Map(Object.entries(parts).filter(([n]) => !/^(all|browL|browR|eLp|eRp)$/.test(n)).map(([n, e]) => [e, n])), all0 = parts.all, order = {}, moved = o.layers || {}, sentBack = {};
    for (const home of new Set([...names.keys()].map((e) => /^arm[RL]$/.test(names.get(e)) ? e.parentNode.parentNode : e.parentNode))) { const L = units(home), own = L.filter((q) => q.name); if (L.length < 2) continue; for (const q of own) order[q.name] = { place: L.indexOf(q), of: L.length };
      if (own.some((q) => moved[q.name])) L.map((q, i) => { const by = q.name && Math.round(+moved[q.name]) || 0; return { ...q, at: i + by + Math.sign(by) * .5 }; }).sort((a, b) => a.at - b.at).forEach((q) => q.list.forEach((e) => home.appendChild(e))); }
    for (const n in moved) { if (!order[n]) throw Error(`Ink: "${name}" has no part "${n}" that can go forward or back. Use one of: ${Object.keys(order).join(", ")}`); if (/^arm[RL]$/.test(n) && moved[n]) sentBack[n.at(-1)] = true; }
    let inBody = false; for (let e = parts.armR; e; e = e.parentNode) if (e === parts.up) inBody = true; // the arms lean with the body
    // put these values on the drawing. seconds only drives what goes on by itself: breath, shake, tremble, chew, talk
    let short = {}; const wrist = (s) => bones(spec.arms[s], { arm: who.now["arm" + s] || 0, elbow: who.now["elbow" + s] || 0, wrist: 0, short: short[s], lift: who.now["shoulder" + s], near: who.now["near" + s] }).W;
    function show(v, seconds = 0, more = {}) {
      who.now = v; short = more.short || {};
      const m = {}; for (const n in spec.spots) m[n] = { turn: 0, x: 0, y: 0, wide: 1, high: 1 };
      const beat = more.beat || ((hz) => 6.283 * hz);
      m.up.y += 1.5 * Math.sin(seconds * beat(.5) + (more.breath || 0)) + (more.y || 0); for (const n in more.trail) m[n].turn += more.trail[n];
      for (const k in spec.controls) { const c = spec.controls[k], value = (v[k] || 0) * (c.hz ? Math.sin(seconds * beat(c.hz)) : 1); if (value) for (const [n, does] of c.moves) for (const w in does) m[n][w] += does[w] * value; }
      // a mouth never opens over the chin line. chin: [y of the chin, lowest y of the own mouth]: half of what is too much goes up, the rest makes the mouth less high
      { const [chin, own] = spec.chin || [], kind = v.mouth || "own", y = spec.spots.mouth[1], low = kind === "own" ? own - y : LOW[kind] * (spec.mouth || 1), over = y + m.mouth.y + low * m.mouth.high + 15 - chin; if (over > 0) { const up = Math.min(12, over / 2); m.mouth.y -= up; m.mouth.high -= (over - up) / low; } }
      for (const n in m) { const [x, y] = spec.spots[n], q = m[n]; parts[n].setAttribute("transform", `translate(${f(x + q.x)} ${f(y + q.y)}) rotate(${q.turn.toFixed(2)}) scale(${Math.max(.06, q.wide).toFixed(3)} ${Math.max(.06, q.high).toFixed(3)}) translate(${-x} ${-y})`); }
      for (const s of ["R", "L"]) { const a = spec.arms[s], q = (k) => (v[k + s] || 0), arm = parts["arm" + s], home = homes[s], over = q("near") > .02 && !sentBack[s]; if (over !== (arm.parentNode !== home)) (over ? home.parentNode : home).appendChild(arm); const w = Math.sin(seconds * beat(4)) * (v.shake || 0), t = Math.sin(seconds * beat(11)) * (v.tremble || 0), on = s === (spec.shakes || "R") ? 1 : .15; drawArm(parts["arm" + s], { ...a, colour: colours[a.colour], cuff: colours[a.cuff], band: a.band && colours[a.band] }, { arm: q("arm") + w * 4 * on, elbow: q("elbow") + w * 6 * on + t * 1.5, wrist: q("wrist") + w * 7 * on + t * 3, short: more.short?.[s], lift: q("shoulder"), near: q("near"), swing: more.swing?.[s], size: more.size?.[s], body: inBody ? m.up.turn : 0 }, hand(s, v["hand" + s] || "rest", v["hold" + s] || "")); }
      for (const n in spec.shut || {}) { const shut = v.blink > .75; drawn["shut" + n].style.display = shut ? "" : "none"; parts[n].style.display = shut ? "none" : ""; }
      const m0 = v.mouth || "own"; for (const c of parts.mouth.children) c.style.display = (c.getAttribute("data-mouth") || "own") === m0 ? "" : "none";
      spec.marks?.(parts, v, seconds, wrist);
      return who;
    }
    // ---- life. Prepare a film once: for every step who begins when, how far it goes back first, and how heavy it is
    function prepare(steps, loop, life, blink) {
      const n = steps.length, turns = loop && n > 1 ? [-loop, 0, loop] : [0], list = [];
      steps = steps.map(([t, p, long, name]) => [t, { ...p, waveR: +(name === "wave R"), waveL: +(name === "wave L"), laughs: +(name === "laugh") }, long]);
      for (const by of turns) steps.forEach(([t, p, long], i) => {
        const [t0, a, l0] = i ? steps[i - 1] : loop && n > 1 ? [steps[n - 1][0] - loop, steps[n - 1][1], steps[n - 1][2]] : [t - long, p, 0], d = (k) => (p[k] || 0) - (a[k] || 0), far = (s) => Math.abs(d("arm" + s)) + .6 * Math.abs(d("elbow" + s));
        const gap = Math.max(0, t - t0 - l0), lead = Math.min(.17, gap), calm = Math.max(0, Math.min(1, (long - .12) / .13)), off = {}, fold = {}, over = {}, less = far("R") < far("L") ? "R" : "L"; // a fright (.12 or less) has no time to get ready
        if (long) for (const k in LIFE.lead) off[k] = Math.max(LIFE.lead[k], -gap) * life;
        for (const s of ["R", "L"]) {
          const wait = (s === less ? LIFE.drag.other : 0) * long * life, x = spec.arms[s], e = a["elbow" + s] || 0, g = p["elbow" + s] || 0, W = bones(x, { arm: p["arm" + s] || 0, elbow: g, wrist: 0 }).W;
          off["arm" + s] = wait; for (const k of ["elbow", "wrist", "hand"]) off[k + s] = wait + LIFE.drag[k] * long * life; off["hold" + s] = off["hand" + s];
          // an elbow that changes side: the arm folds and the hand passes in front of the chest, as a real arm does. Without this it would sweep out straight
          if (e * g < 0 && Math.min(Math.abs(e), Math.abs(g)) > 25 && Math.abs(e - g) > 125) fold[s] = Math.sign(e);
          if ((W[0] - x.shoulder[0]) * x.out > .5 * (x.upper + x.fore)) over["arm" + s] = over["elbow" + s] = over["wrist" + s] = 0;
        }
        list.push({ t: t + by, p, a, long, off, fold, lead, over, heavy: !long ? 0 : Math.min(1, Math.max(far("R"), far("L")) / 150), ready: lead > .04 ? LIFE.ready * calm * life : 0 });
      });
      const PLAIN = /^(shake|tremble|chew|talk|blink|wave.|laughs)$/, first = steps[loop ? n - 1 : 0][1], keys = [...new Set(steps.flatMap(([, p]) => Object.keys(p)))], fence = {};
      const done = (q, k, t) => { const eyes = k === "lookX" || k === "lookY", long = eyes ? Math.max(.09, q.long * .5) : q.long, u = t - q.t - (q.off[k] || 0), e = ramp(u, long); return !q.long || PLAIN.test(k) || eyes ? e : e - q.ready * bump(u, -q.lead, long * .6) + (q.over[k] ?? LIFE.over * life) * bump(u, long * .65, long + .28); };
      for (const k of keys) if (typeof first[k] === "number" && !/^(wave.|laughs)$/.test(k)) fence[k] = range(k);
      const value = (k, t) => {
        let v = first[k], folds = false; const s = k.startsWith("elbow") && k.at(-1);
        for (const q of list) { const e = done(q, k, t), to = q.p[k]; if (typeof v === "string" || typeof to === "string") v = e < .5 ? v ?? "" : to ?? ""; else if (s && q.fold[s]) { if (e > 0 && e < 1) folds = true; v = e >= 1 ? to + ((to + 360 * q.fold[s]) - q.a[k]) * (e - 1) : turned(v + (to + 360 * q.fold[s] - v) * e); } else v = (v ?? 0) + ((to ?? 0) - (v ?? 0)) * e; }
        return fence[k] && !folds ? Math.max(fence[k][0], Math.min(fence[k][1], v)) : v;
      };
      // where an arm is: while it folds, the upper arm comes down a little and the lower arm comes towards us
      const arm = (s, t) => { let k = 0; for (const q of list) if (q.fold[s]) k = Math.max(k, hump(done(q, "elbow" + s, t))); const v = value("arm" + s, t); return { arm: v - k * Math.max(0, Math.min(25, v - 15)), elbow: value("elbow" + s, t), wrist: 0, short: .5 * k, lift: value("shoulder" + s, t), near: value("near" + s, t) }; };
      // the size of the thing in a hand: a small step when one thing goes and another comes
      const size = (s, t) => Math.min(1, ...list.filter((q) => q.long && (q.p["hold" + s] || "") !== (q.a["hold" + s] || "")).map((q) => Math.abs(t - q.t - q.off["hold" + s] - q.long / 2) / LIFE.swap));
      const since = (t) => Math.min(...list.map((q) => q.long || t < q.t - 1e-6 ? Infinity : t - q.t)); // how long ago the last cut (a change of 0 seconds) was: nothing swings on from before it
      const calm = (t) => list.every((q) => t < q.t - .3 || t - 1.8 > q.t + q.long * 1.3 + .3); // nothing moved for a while, so nothing swings
      // people blink when their eyes go to another place
      const blinks = [...blink]; for (const q of list) { const b = q.t - .1; if (Math.abs((q.p.lookX || 0) - (q.a.lookX || 0)) > .7 && q.p.mouth !== "o" && q.long > .12 && !blinks.some((x) => Math.abs(x - b) < .7)) blinks.push(b); }
      return { keys, list, value, arm, size, calm, since, blinks: loop ? blinks.flatMap((b) => [b, b + loop, b - loop]) : blinks };
    }
    const soul = [...name].reduce((a, c) => a + c.charCodeAt(0), 0); // so two people never sway together
    function alive(t, { live, loop, life }) {
      const v = {}, beat = (hz) => 6.283185 * (loop ? Math.max(1, Math.round(hz * loop)) / loop : hz), { sway, swing: G, wave } = LIFE, turn = (at = 0) => Math.sin(t * beat(sway.hz) + soul + at), more = { trail: {}, swing: {}, short: {}, size: {}, beat, breath: soul, y: 0 }, calm = live.calm(t), cut = live.since(t), was = (b) => t - Math.min(b, cut); // everything that repeats fits whole rounds in the loop
      for (const k of live.keys) v[k] = live.value(k, t);
      for (const q of live.list) if (q.long && t - q.t < cut + 1e-6) more.y += life * LIFE.dip * q.heavy * ((q.ready > 0 ? 1 : 0) * bump(t - q.t, -q.lead, q.long * .6) - .5 * bump(t - q.t, q.long * .2, q.long + .1) + .35 * bump(t - q.t, q.long * .8, q.long + .3));
      more.y -= life * v.laughs * 5 * Math.abs(Math.sin(t * beat(4) / 2));
      v.lean = (v.lean || 0) + life * sway.lean * turn(); v.head = (v.head || 0) + life * sway.head * turn(-.9);
      for (const s of ["R", "L"]) {
        const now = live.arm(s, t), thing = things[v["hold" + s]], w = life * v["wave" + s] ** 2; more.short[s] = now.short; more.size[s] = live.size(s, t);
        const behind = calm ? 0 : late((b) => { const q = live.arm(s, was(b)); return q.arm + q.elbow; }, 4, .6, true); // the hand comes after the lower arm
        v["arm" + s] = now.arm + life * sway.arm * turn(-1.6); v["elbow" + s] = now.elbow + w * wave.elbow * Math.sin(t * beat(wave.hz));
        v["wrist" + s] = Math.max(-55, Math.min(55, (v["wrist" + s] || 0) + life * Math.max(-22, Math.min(22, .3 * behind)) + w * wave.wrist * Math.sin(t * beat(wave.hz) - 1)));
        more.swing[s] = !calm && thing && thing.hand !== "fist" ? G.most * life * Math.tanh(-late((b) => bones(spec.arms[s], live.arm(s, was(b))).W[0], G.hz, G.damp) / G.long / RAD / G.most) : 0;
      }
      const loose = { ...LIFE.trail, ...spec.trail }; if (!calm) for (const n in loose) if (has(spec.spots, n)) more.trail[n] = life * loose[n] * late((b) => live.value("head", was(b)) + live.value("lean", was(b)), 1.8, .28);
      delete v.waveR; delete v.waveL; delete v.laughs; return [v, more];
    }
    let plan = null; const where = { x: 0, y: 0, tall: 600, flip: false };
    return Object.assign(who, {
      name, all, parts, order, controls: { ...Object.fromEntries(Object.entries(spec.controls).map(([k, c]) => [k, c.range])), ...Object.fromEntries(["R", "L"].flatMap((s) => Object.entries(ARM).map(([k, r]) => [k + s, r]))) }, poses: [...new Set([...Object.keys(spec.poses), ...Object.keys(poses)])],
      // x, y = the floor between the feet; tall = from the floor to the top of the head; flip = looks the other way (then her right arm is on the other side too)
      // what you leave out stays as it was
      place(to = {}) { const { x, y, tall, flip } = Object.assign(where, to), k = tall / (spec.stands[1] - spec.head); all.setAttribute("transform", `translate(${x} ${y}) scale(${flip ? -k : k} ${k}) translate(${-spec.stands[0]} ${-spec.stands[1]})`); return who; },
      pose: (p, seconds = 0) => show(read(p), seconds),
      // do: [[second, pose, how long the change takes (.25; 0 = a cut, there at once)], ...], blink: [seconds], loop: the film starts again after so many seconds
      play({ do: steps = [[0, {}]], blink = [], loop = 0, life = Ink.life, ...more } = {}) { only(more, ["do", "blink", "loop", "life"], "word for play"); if (!Array.isArray(steps) || !steps.length || steps.some((q) => !Array.isArray(q))) throw Error("Ink: a film needs at least one step, like do: [[0, \"start\"]]");
        if (!Array.isArray(blink)) throw Error("Ink: blink is a list of seconds, like blink: [.6, 2.4]"); for (const [list, n] of [[steps, "steps"], [blink, "blinks"]]) if (list.length > MOST) throw Error(`Ink: a film can have ${MOST} ${n}, this one has ${list.length}. Cut it into shorter films`);
        blink.forEach((b) => number(b, "a blink")); number(loop, "loop", 0); number(life, "life", 0, 1.5); for (const [t, , d = .25] of steps) { number(t, "the second of a step"); number(d, "how long a change takes", 0); }
        plan = { steps: steps.map(([t, p, d = .25]) => [t, read(p), d, typeof p === "string" ? p : p.pose]).sort((a, b) => a[0] - b[0]), blink, loop, life }; if (life) plan.live = prepare(plan.steps, loop, life, blink); return who; },
      at(seconds) {
        if (!plan) who.play(spec.film || {});
        const { steps, blink, loop } = plan, t = loop ? ((seconds % loop) + loop) % loop : seconds; let more, v = loop ? steps.at(-1)[1] : steps[0][1];
        if (plan.life) [v, more] = alive(t, plan); else for (const [from, p, long] of steps) v = mix(v, p, ramp(t - from, long));
        const shut = Math.max(0, ...(plan.life ? plan.live.blinks : blink).map((b) => ease((t - b) / .08) * (1 - ease((t - b - .1) / .14)))); return show({ ...v, blink: Math.max(v.blink || 0, shut) }, t, more);
      },
      // the arm angles that bring the wrist to a spot of the body or to [x, y] in the character's own drawing. inside = the elbow points out and the hand comes back in
      reach,
      // where a wrist is now, in the character's own drawing
      wrist,
      // what this hand holds: { what, x, y, wide, high } = its middle and its size, in the numbers of your svg (to look at it from near, or to put a word beside it). An empty hand gives null
      thing(s) { if (s !== "R" && s !== "L") throw Error(`Ink: thing("R") or thing("L"), not ${JSON.stringify(s)}`); const what = who.now["hold" + s], g = what && parts["arm" + s].querySelector(".thing"); if (!g) return null; const [a, b, c, d] = boxOf(g, all), n = (v) => Math.round(v * 10) / 10; return { what, x: n((a + c) / 2), y: n((b + d) / 2), wide: n(c - a), high: n(d - b) }; },
    }).place(Object.fromEntries(["x", "y", "tall", "flip"].filter((k) => o[k] !== undefined).map((k) => [k, o[k]]))).pose(spec.poses.start ? "start" : {});
  }
  return { life: .7, LIFE, ...pen, usual, hands, things, mouths, poses, cast, CONTROLS, add, person };
})();

globalThis.Ink = Ink; // for src/ink/index.mjs, where every file is on its own
