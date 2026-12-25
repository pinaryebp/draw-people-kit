// The maps for skin.js, made in the page itself from a small 3D head: any turn, from above, tilted, without Blender and without a graphics card.
//
//   <script src="src/skin/skin.js"></script> <script src="src/skin/live.js"></script> <script src="src/skin/heads/bun.js"></script>
//   const maps = SkinLive.maps("bun", { turn: 40, above: 10, width: 1000 });      the same thing Skin.read() gives
//   svg = Skin.draw(maps, person);                                                colours only: draw again with the same maps
//
//   SkinLive.maps(head, { turn, above, tilt, width, person, old })
//     head    a name (bun, quiff, long, broad, headscarf) or what SkinLive.add() gave back
//     turn    degrees, plus = the head looks to the picture's right, 180 = the back.   above: how many degrees higher the camera is (minus = from below).   tilt: the whole picture leans, plus = to the right
//     width   of the picture in pixels, 1000 when left out. The height follows
//     person  the same person Skin.draw() gets. Needed only for another nose or another face (person.features.nose and .face, the words are in skin.js): they move the points of the 3D head itself. Left out = the usual ones
//     old     maps of the same size that are not needed any more: their memory is used again (a slider, a film)
//   The maps hold one thing more than those of Skin.read(): box { left, right, top, low }, nothing lies outside it. Who walks over all pixels can stay inside
//   SkinLive.names()  -> the heads that are loaded
//
// THE FILE OF A HEAD (heads/bun.js, made by tools/skin-mesh.py) is one call: SkinLive.add({ ... }). Sizes are units of the head, about 150 from chin to crown; a place is (x, f, z): x to the picture's right
// when the head looks at us, f forward, z up; 0 0 0 = the axis the head turns round, at the height of the eyes.
//   format    1
//   who, brow, lashes     as in skin.js.   nape: how round the lower corner of the nape gets in a high collar, seen from behind (left out = as it is)
//   frame     { low, high, wide }: what the picture shows.   far: how far away the camera stands
//   places    all points, 3 whole numbers of 16 bits each (as base64). The place is from + step * number. First the `mesh` points of the surface, then the named ones
//   corners   the triangles, 3 numbers of points each, 16 bits (as base64)
//   parts     [name, how many triangles], ...: the triangles lie in the file part by part, in the order in which skin.js paints
//   points    { name: number of its point }      lines  { name: [number of its first point, how many] }
//
// WHOLE PEOPLE. One more file for each person: his body (bodies/bun.js, made by tools/skin-body-mesh.py). The head is still that of heads/bun.js
//   <script src="src/skin/skin.js"></script> <script src="src/skin/body.js"></script> <script src="src/skin/live.js"></script> <script src="src/skin/heads/bun.js"></script> <script src="src/skin/bodies/bun.js"></script>
//   const maps = SkinLive.maps("bun", { whole: true, turn: 40, tall: 1400 }), svg = Skin.draw(maps, person);      standing, from any side
//   SkinLive.maps("bun", { whole: true, turn, above, tilt, tall or width, person, move, frame, camera, old, headSize })
//     tall    how many pixels the 3D person is high when he stands straight, 1400 when left out (the drawing is a little less, its head is smaller). Or width: of the picture
//     headSize   how large the head is beside the body: 1 = as in the 3D person, HEAD_SIZE (.85) when left out. In a film leave it out: the hands count on it
//     move    one person of a movement file (friends-3d/MOVEMENT-FILE.md, format 1): file.people[0]. Left out = he stands. frame: which picture of the film, the first is 0
//     camera  file.camera: the picture as the camera of the film sees it, and he walks through the room (turn and above are then those of the camera). Left out = we look at him from `turn`, he stays in the middle and turns only when the film turns him
//   The picture has the same size for every turn, and for every frame of one film. With `camera` it is a window that goes along with him: left and top say where it lies in the whole picture, picture [w, h], of the film. Rounded to whole pixels, nothing trembles
//   The maps have the points, the lines and the numbers of tools/skin-body-maps.py (scale, body, chest, nod, tilt, joint.<bone> ...)
//   SkinLive.names("bodies")  -> the bodies that are loaded
//
// THE FILE OF A BODY has the same form, only its places are metres in the axes of the skeleton: x to the person's own left, y to his back, z up, in the rest pose; parts, corners, points, lines, places as above. And:
//   high, unit, far   metres: how high he is, one unit of the head, how far away the camera stands          names   the order of the parts          colours   what his clothes are painted with
//   bones     [name, the bone above it, where it starts, where it ends, 1 = a helper that follows the others by itself], the upper ones first          follow   the names of the bones that move points, in the order of the numbers in `shares`
//   shares    for each point in `places` 4 bones and 4 shares (255 together, the strongest first) of 8 bits each, and turns: 255 = the turns of the bones are mixed, so a bend keeps its thickness, 0 = the places (cloth pulled straight, under the arm)
//   pose      how he stands: q { bone: [w, x, y, z] } the turn since the rest pose in the axes of the person, hips: how far the hips are moved
//   head      points: how many the file of the head has (another number: made for another head file). zero: where the 0 0 0 of the head is. low: its neck is left out under this height, the body has its own there. who, bones, shares, turns: its points that do not simply follow the bone Head (the neck, hair that lies on the clothes)
const SkinLive = (() => {
  const heads = {}, bodies = {}, FORMAT = 1, NOTHING = -1e6, SKIN = ["face", "nose", "neck", "ear.L", "ear.R"];
  const bytes = text => { const s = atob(text), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); return b; };
  const numbers = text => { const b = bytes(text), v = new DataView(b.buffer), o = new Uint16Array(b.length >> 1); for (let i = 0; i < o.length; i++) o[i] = v.getUint16(i * 2, true); return o; };

  function add(d) {
    if (!(d.format <= FORMAT)) throw Error("SkinLive: this file has format " + d.format + ", live.js knows up to " + FORMAT);
    const q = numbers(d.places), at = new Float64Array(q.length); for (let i = 0; i < q.length; i++) at[i] = d.from[i % 3] + d.step * q[i];
    const all = { ...d, at, corners: numbers(d.corners), places: null }; if (!d.bones) return heads[d.who] = all;
    const shares = q => ({ bones: bytes(q.bones), shares: bytes(q.shares), turns: bytes(q.turns) }); return bodies[d.who] = { ...all, shares: shares(d.shares), head: { ...d.head, ...shares(d.head), who: numbers(d.head.who) } };
  }

  // ---- another nose, another face: the points of the head are pushed a little, and the named points and lines with them, so the drawing follows by itself from every side.
  // Every push is measured from the named points of that head and has a soft edge. It is gone at the hairline, at the ears and down the neck: there the skin stays joined to what lies beside it
  const lim = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, hill = (a, b, c, d, v) => ss(a, b, v) * (1 - ss(c, d, v));      // hill: 0 up to a, 1 from b to c, 0 from d on

  // a push bends the skin, so the long triangles of the skin are cut in halves first; the surface stays where it is. Worked out once for each head
  const SCARF = /^(scarf|undercap)$/;                          // the cloth that goes along with another face
  function finer(H, most = 4) {
    const P = Array.from(H.at), cut = new Map(), corners = [], parts = [], mid = []; let t = 0;      // mid: of every new point the two it lies between
    const middle = (a, b) => { const d = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]); if (d <= most) return 0; const key = a < b ? a * 1e6 + b : b * 1e6 + a; let m = cut.get(key); if (!m) { cut.set(key, m = P.length / 3); mid.push(a, b); for (let k = 0; k < 3; k++) P.push((P[a * 3 + k] + P[b * 3 + k]) / 2); } return m; };
    const put = (a, b, c) => {
      const x = middle(a, b), y = middle(b, c), z = middle(c, a), many = !!x + !!y + !!z; if (!many) return corners.push(a, b, c); if (many === 3) { put(a, x, z); put(x, b, y); put(z, y, c); return put(x, y, z); }
      if (many === 1) return x ? (put(a, x, c), put(x, b, c)) : put(b, c, a);      // turned round until the cut edge is the first one
      return x && y ? (put(x, b, y), put(a, x, y), put(a, y, c)) : put(b, c, a);
    };
    for (const [name, many] of H.parts) { const from = corners.length, e = t + many * 3; if (SKIN.slice(0, 3).includes(name) || SCARF.test(name)) for (; t < e; t += 3) put(H.corners[t], H.corners[t + 1], H.corners[t + 2]); else for (; t < e; t++) corners.push(H.corners[t]); parts.push([name, (corners.length - from) / 3]); }
    return { ...H, at: Float64Array.from(P), corners: P.length / 3 < 65536 ? Uint16Array.from(corners) : Uint32Array.from(corners), parts, mid };
  }

  // how free every point of a head is to move: 0 = it stays (hair, ears, clothes, and the skin where it meets them), 1 = free. It also fills H.room (see below). Worked out once for each head
  function freedom(H) {
    if (H.lines["scarf.edge"]) return covered(H); const P = H.at, N = P.length / 3, free = new Float64Array(N), at = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], line = n => { const [a, m] = H.lines[n]; return Array.from({ length: m }, (_, i) => at(a + i)); }, away = (i, Q) => { let d = 1e9; for (const q of Q) d = Math.min(d, (P[i * 3] - q[0]) ** 2 + (P[i * 3 + 1] - q[1]) ** 2 + (P[i * 3 + 2] - q[2]) ** 2); return Math.sqrt(d); };
    const tied = ["L", "R"].flatMap(s => [...(H.lines["hairline." + s] ? line("hairline." + s) : []), ...line("ear." + s)]), J = line("jaw.L"), K = line("jaw.R"), jaw = []; for (let i = 0; i < J.length - 1; i++) for (let t = 0; t < 1; t += .25) for (let u = 0; u <= 1; u += .125) jaw.push(J[i].map((v, k) => mix(mix(v, J[i + 1][k], t), mix(K[i][k], K[i + 1][k], t), u)));      // the whole underside, from one jaw line over to the other
    let t = 0; const kind = new Uint8Array(N), hairs = new Map(), cell = (x, f, z) => (Math.floor(x / 9) + 50) * 1e4 + (Math.floor(f / 9) + 50) * 100 + Math.floor(z / 9) + 50; for (const [name, many] of H.parts) { const k = name === "face" || name === "nose" ? 2 : name === "neck" ? 1 : 0, hair = /^hair/.test(name); for (const e = t + many * 3; t < e; t += 3) {
      const [a, b, c] = [0, 1, 2].map(q => H.corners[t + q]); for (const i of [a, b, c]) if (k > kind[i]) kind[i] = k; if (!hair) continue;
      const A = at(a), B = at(b), C = at(c), n = Math.ceil(Math.max(Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2])) / 4); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const p = A.map((w, q) => w + (B[q] - w) * u / n + (C[q] - w) * v / n), g = cell(...p); hairs.has(g) ? hairs.get(g).push(p) : hairs.set(g, [p]); } } }
    let gap = 1e9; t = 0; for (const [name, many] of H.parts) for (const e = t + many * 3; t < e; t += 3) if (/^(top|collar|shirt|hood)/.test(name)) gap = Math.min(gap, away(H.corners[t], jaw));      // from the jaw to the clothes: down the neck the push is gone before them
    const loose = i => ss(1.5, 20, away(i, tied)); for (let i = 0; i < N; i++) if (kind[i]) free[i] = loose(i) * (kind[i] === 2 ? 1 : 1 - ss(0, lim(gap * .9, 9, 22), away(i, jaw)));
    // how much room there is to the hair that hangs beside the cheek (9 = a lot): the skin may not come out through it, nor leave a gap
    const room = H.room = new Float64Array(N).fill(9); for (let i = 0; i < N; i++) if (free[i] > 0) { const p = at(i); let d = 81; for (let a = -9; a < 10; a += 9) for (let b = -9; b < 10; b += 9) for (let c = -9; c < 10; c += 9) for (const q of hairs.get(cell(p[0] + a, p[1] + b, p[2] + c)) || []) d = Math.min(d, (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2); room[i] = Math.sqrt(d); }
    const named = (n, a, m) => { if (/^(nose|mouth|brow|cheek|chin|jaw|skin)/.test(n) && !n.includes("/")) for (let i = a; i < a + m; i++) free[i] = loose(i); }; for (const n in H.points) named(n, H.points[n], 1); for (const n in H.lines) named(n, ...H.lines[n]);
    return free;
  }

  // the same for a head in a headscarf: the skin, the cap and the scarf get the same push at the same place, so the scarf goes along with a wider or a longer face, without a gap and without the face coming through it. Whole inside the
  // opening of the scarf and at its edge; from there back over the head it gets less and is gone after 45 units, and down in the part round the neck too: that one stays where it is
  function covered(H) {
    const P = H.at, N = P.length / 3, free = new Float64Array(N), [a0, m0] = H.lines["scarf.edge"], E = Array.from({ length: m0 }, (_, i) => [0, 1, 2].map(k => P[(a0 + i) * 3 + k])), low = Math.min(...E.map(q => q[2])); H.room = new Float64Array(N).fill(9);
    const set = i => { if (free[i]) return; const x = P[i * 3], f = P[i * 3 + 1], z = P[i * 3 + 2]; let d = 1e9, dz = 4, g = 1e9; for (const [X, F, Z] of E) { d = Math.min(d, (X - x) ** 2 + (F - f) ** 2 + (Z - z) ** 2); const h = Math.abs(Z - z); if (h < dz && X * x >= 0) { dz = h; g = F; } } free[i] = (f > g ? 1 : 1 - ss(3, 45, Math.sqrt(d))) * (1 - ss(2, 28, low - z)); };
    let t = 0; for (const [name, many] of H.parts) { const on = name === "face" || name === "nose" || SCARF.test(name); for (const e = t + many * 3; t < e; t++) if (on) set(H.corners[t]); }
    const on = n => !/^(eye|ear|wrap|end)/.test(n); for (const n in H.points) if (on(n)) set(H.points[n]); for (const n in H.lines) if (on(n)) for (let i = 0; i < H.lines[n][1]; i++) set(H.lines[n][0] + i); return free;
  }

  // the head with this nose and this face (numbers as in Skin.features). The usual ones: the head itself
  function shaped(head, N, F) {
    const key = JSON.stringify([N, F]), usual = Skin.features(); if (key === JSON.stringify([usual.nose, usual.face])) return head; const kept = head.shapes ??= new Map(); if (kept.has(key)) return kept.get(key);
    const H = head.finer ??= finer(head), P = H.at, free = head.free ??= freedom(H), at = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], pt = n => at(H.points[n]), ln = (n, i) => at(H.lines[n][0] + i);
    // the places everything is measured from: the root, tip and base of the nose, its half width, where the face lies under it, the inner corner and the middle of the eye, the lips, the corner of the mouth, the chin
    const root = ln("nose.bridge", 0), tip = pt("nose.tip"), base = pt("nose.base"), wing = ln("nose.wing.L", 2), foot = ln("nose.wing.L", 4), eye = ln("eye.L.top", 0), ball = pt("eye.L.ball"), lip = ln("mouth.top", 4), corner = ln("mouth", 8), chin = pt("chin"), brow = ln("brow.L", 5), hair = H.lines["hairline.L"] ? ln("hairline.L", 0) : H.lines["undercap.edge"] ? ln("undercap.edge", H.lines["undercap.edge"][1] >> 1) : [0, 0, brow[2] + 38];
    const half = wing[0], high = root[2] - base[2], r = tip[2] - base[2] + 1, C = [0, tip[1] - r, tip[2] + .5], under = z => mix(root[1], foot[1], lim((root[2] - z) / (root[2] - foot[2]), 0, 1.4)), most = tip[1] - under(tip[2]), hollow = Math.max(0, ...[1, 2, 3, 4, 5, 6].map(i => ln("nose.bridge", i)).map(p => mix(root[1], tip[1], (root[2] - p[2]) / (root[2] - tip[2])) - p[1])), low = chin[2], lips = (base[2] - lip[2]) / high;
    // how wide the face is: at a few heights from the hair down to the chin, softly from one to the next. [height, how much wider, from which x on it begins, from which x on it is whole]: the eyes, the nose and the mouth stay as they are
    const wide = [[hair[2], 0, 12, 45], [mix(brow[2], hair[2], .4), F.forehead - 1, 12, 45], [ball[2] + 24, 0, 20, 46], [mix(eye[2], base[2], .5), F.cheekbones - 1, eye[0] + 8, ball[0] * 1.6], [mix(base[2], corner[2], .2), F.cheeks - 1, corner[0] * .85, corner[0] * 1.7], [mix(corner[2], low, .4), F.jaw - 1, corner[0] * .8, corner[0] * 1.5], [low + 2, F.chin - 1, -20, 0]];
    const width = (a, z) => { let i = 0; while (i < wide.length - 1 && z < wide[i + 1][0]) i++; const A = wide[i], B = wide[Math.min(i + 1, wide.length - 1)], t = z > A[0] || A === B ? 0 : ss(A[0], B[0], z); return mix(A[1], B[1], t) * ss(mix(A[2], B[2], t), mix(A[3], B[3], t), a); };
    const push = (x, f, z) => {
      const a = Math.abs(x), t = (root[2] - z) / high; let X = x * width(a, z), Y = 0, Z = 0;
      // the nose. t = 0 at the root, 1 at the base. In a row across: whole up to the edge of the nose, gone before the corner of the eye and on the cheek
      const edge = mix(.5, 1.05, ss(.1, .8, t)) * half, across = 1 - ss(edge, mix(eye[0] - .5, half * 2.1, ss(.25, .8, t)), a), front = ss(-16, -7, f - under(z)), nose = across * hill(-.35, .15, 1, 1 + lips * .95, t) * front, out = Math.max(0, f - under(z)), stands = out * out / (out + 2.5);
      if (N.bridge > 0) Y += across * front * N.bridge * (.06 * most + .2 * hollow) * ss(-.9, .3, t) ** 1.7 * (1 - ss(.3, .75, t));      // a high bridge: it begins softly between the eyebrows, is highest at a third of the way down and is gone before the tip. A nose with a hollow bridge gets more of it
      if (nose > 0) {
        X += x * nose * ((N.wide - 1) + (N.nostrils - 1) * ss(.5, .85, t) * ss(.3, .8, a / half));
        Y += nose * (N.out - 1) * stands + (N.bridge > 0 ? 0 : nose * N.bridge * hill(-.15, .35, .4, .92, t));
        Z += nose * N.tipUp * lim(out / most, 0, 1.15) * ss(.25, .75, t);
        const d = Math.hypot(x, f - C[1], z - C[2]), b = (N.tip - 1) * (1 - ss(r * 1.05, r * 2.3, d)) * nose; X += x * b; Y += (f - C[1]) * b; Z += (z - C[2]) * b;
      }
      // a longer nose: everything under the root goes down. The mouth goes along for a part of the way, the chin stays
      const mouth = ss(1, 1 + lips, t), side = 1 - ss(mix(edge, corner[0] * 1.1, mouth), mix(half * 2.3, corner[0] * 2, mouth), a); Z -= (N.long - 1) * high * lim((t - .08) / .92, 0, 1) * side * front * mix(1, .4 * (1 - ss(corner[2] - 6, low + 4, z)), mouth);
      // the chin: forward or back. A longer face: everything under the eyes goes down, more and more to the chin
      Y += F.chinOut * (1 - ss(low + 6, corner[2] - 4, z)) * ss(chin[1] - 34, chin[1] - 10, f) * (1 - ss(10, 30, a)); Z -= (F.long - 1) * Math.max(0, eye[2] - 4 - z) * ss(corner[1] - 62, corner[1] - 22, f);
      return [X, Y, Z];
    };
    const o = P.slice(), put = (i, d, k) => { o[i * 3] += d[0] * k; o[i * 3 + 1] += d[1] * k; o[i * 3 + 2] += d[2] * k; }; for (let i = 0; i < free.length; i++) if (free[i] > 0) { const d = push(...at(i)); d[0] *= d[0] * P[i * 3] > 0 ? ss(1, 9, H.room[i]) : ss(0, 5, H.room[i]); put(i, d, free[i]); }
    // an eye moves as a whole, with the skin in front of it, and never changes its shape
    let t = 0; const own = { L: new Set(), R: new Set() }; for (const [name, many] of H.parts) for (const e = t + many * 3; t < e; t++) if (/^eye/.test(name)) own[name[4]].add(H.corners[t]); for (const n in H.points) if (/^eye/.test(n)) own[n[4]].add(H.points[n]); for (const n in H.lines) if (/^eye/.test(n)) for (let i = 0; i < H.lines[n][1]; i++) own[n[4]].add(H.lines[n][0] + i);
    for (const s of ["L", "R"]) { const d = push(...pt(`eye.${s}.front`)); for (const i of own[s]) put(i, d, 1); }
    const made = { ...H, at: o }; if (kept.size > 15) kept.delete(kept.keys().next().value); kept.set(key, made); return made;
  }

  // every point as it lies in the picture: pixels right, pixels down, and how near it is (pixels, 0 = the point we look at). A camera far away, as in the 3D pictures: what is nearer is a little bigger
  // k: pixels for one unit of the places.   mid, eye: where in the picture the point c lies that we look at.   back: -1 when the second number of a place counts to the back, not to the front
  function look(P, k, turn, above, tilt, far, mid, eye, back = 1, c = [0, 0, 0]) {
    const R = Math.PI / 180, r = Math.cos(turn * R), s = Math.sin(turn * R), C = Math.cos(above * R), S = Math.sin(above * R), a = Math.cos(tilt * R), b = Math.sin(tilt * R), N = P.length / 3, o = new Float64Array(P.length), [cx, cf, cz] = c;
    for (let i = 0, j = 0; i < N; i++, j += 3) {
      const x = P[j] - cx, f = (P[j + 1] - cf) * back, z = P[j + 2] - cz, side = x * r + f * s, front = f * r - x * s, near = front * C + z * S, up = z * C - front * S, m = far / (far - near) * k;
      o[j] = mid + (side * a + up * b) * m; o[j + 1] = eye - (up * a - side * b) * m; o[j + 2] = near * k;
    }
    return o;
  }

  // the triangles into the two maps, one after the other: a pixel belongs to the triangle that is nearest to us in its middle. Two triangles that share an edge work it out from the same end,
  // so there is never a gap between them. Only plain sums: every computer and every browser gives the same picture. Gives back a box for each part, all its pixels lie inside.
  // number(name) = the number of this part in the map
  function fill(H, Q, part, depth, w, h, number) {
    const T = H.corners; let t = 0;
    return H.parts.map(([name, many]) => {
      const id = number(name); let left = w, right = 0, top = h, low = 0;
      for (const end = t + many * 3; t < end; t += 3) {
        let a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, q; if (Q[a + 1] > Q[b + 1]) { q = a; a = b; b = q; } if (Q[b + 1] > Q[c + 1]) { q = b; b = c; c = q; if (Q[a + 1] > Q[b + 1]) { q = a; a = b; b = q; } }      // a is the top one, c the lowest
        const ax = Q[a], ay = Q[a + 1], bx = Q[b], by = Q[b + 1], cx = Q[c], cy = Q[c + 1]; let y0 = Math.ceil(ay - .5), y1 = Math.ceil(cy - .5); if (y0 < 0) y0 = 0; if (y1 > h) y1 = h; if (y0 >= y1) continue;
        const ux = bx - ax, uy = by - ay, vx = cx - ax, vy = cy - ay, big = ux * vy - uy * vx; if (big === 0) continue;
        const az = Q[a + 2], uz = Q[b + 2] - az, vz = Q[c + 2] - az, zx = (uz * vy - vz * uy) / big, zy = (vz * ux - uz * vx) / big, ac = vx / vy, ab = ux / uy, bc = (cx - bx) / (cy - by), longLeft = big > 0;
        for (let y = y0; y < y1; y++) {
          const m = y + .5, l = ax + (m - ay) * ac, r = m < by ? ax + (m - ay) * ab : bx + (m - by) * bc; let x0 = Math.ceil((longLeft ? l : r) - .5), x1 = Math.ceil((longLeft ? r : l) - .5); if (x0 < 0) x0 = 0; if (x1 > w) x1 = w; if (x0 >= x1) continue;
          if (x0 < left) left = x0; if (x1 > right) right = x1; if (y < top) top = y; if (y >= low) low = y + 1;
          let z = az + (x0 + .5 - ax) * zx + (m - ay) * zy; for (let i = y * w + x0, e = y * w + x1; i < e; i++, z += zx) if (z > depth[i]) { depth[i] = z; part[i] = id; }
        }
      }
      return { left, right, top, low };
    });
  }
  const union = B => ({ left: Math.min(...B.map(b => b.left)), right: Math.max(...B.map(b => b.right)), top: Math.min(...B.map(b => b.top)), low: Math.max(...B.map(b => b.low)) });      // the box round boxes

  // for every pixel of the box B: how many of the pixels round it are of a part, near ones counted more (a square of 2r + 1 pixels, gone over twice). worth[part] = what a pixel of this part counts, so one
  // round can count several parts: 1 for the first, `full` + 1 for the second and so on. Whole numbers only. Pixels less than 2r from the rim of B come out too low: ask for a bigger box
  function around(part, w, B, worth, r) {
    const W = B.right - B.left, H = B.low - B.top; let a = new Float64Array(W * H), b = new Float64Array(W * H), q; for (let y = 0, i = 0; y < H; y++) for (let x = 0, j = (y + B.top) * w + B.left; x < W; x++, i++, j++) a[i] = worth[part[j]];
    for (let n = 0; n < 2; n++) { for (let o = 0; o < W * H; o += W) { let v = 0; for (let x = -r; x < W; x++) { if (x + r < W) v += a[o + x + r]; if (x > r) v -= a[o + x - r - 1]; if (x >= 0) b[o + x] = v; } } q = a; a = b; b = q; }
    const v = new Float64Array(W); for (let n = 0; n < 2; n++) { v.fill(0); for (let y = -r; y < H; y++) { if (y + r < H) for (let x = 0, i = (y + r) * W; x < W; x++, i++) v[x] += a[i]; if (y > r) for (let x = 0, i = (y - r - 1) * W; x < W; x++, i++) v[x] -= a[i]; if (y >= 0) b.set(v, y * W); } q = a; a = b; b = q; }
    return a;
  }

  // the seams between the parts of the skin, as calm() of tools/skin-maps.py does it: no thin strip of face or neck between an ear and the hair, and no teeth: every pixel takes the part most of its neighbours have
  function calm(names, part, w, h, box, r) {
    const full = (2 * r + 1) ** 4, next = full + 1, id = SKIN.map(n => names.indexOf(n)), skin = names.map((n, i) => +id.includes(i)), none = () => ({ left: w, right: 0, top: h, low: 0 }), grow = (B, m) => ({ left: Math.max(0, B.left - m), right: Math.min(w, B.right + m), top: Math.max(0, B.top - m), low: Math.min(h, B.low + m) });
    const put = (B, x, y) => { if (x < B.left) B.left = x; if (x >= B.right) B.right = x + 1; if (y < B.top) B.top = y; if (y >= B.low) B.low = y + 1; }, ears = [none(), none()], S = none();
    for (let y = box.top; y < box.low; y++) for (let x = box.left, i = y * w + x, a = part[i], b; x < box.right; x++, i++, a = b) { b = x + 1 < w ? part[i + 1] : a; if (!skin[a]) continue; if (a === id[3]) put(ears[0], x, y); else if (a === id[4]) put(ears[1], x, y); const c = y + 1 < h ? part[i + w] : a; if (a !== b && skin[b] || a !== c && skin[c]) put(S, x, y); }
    ears.forEach((E, n) => {
      if (!E.right) return; const B = grow(E, 4 * r), W = B.right - B.left, c = around(part, w, B, names.map((q, i) => i === id[3 + n] ? 1 : q.startsWith("hair") ? next : 0), r); let most = 0; for (const v of c) if (v % next > most) most = v % next;
      for (let y = B.top, j = 0; y < B.low; y++) for (let x = B.left, i = y * w + x; x < B.right; x++, i++, j++) if (part[i] && (part[i] === id[0] || part[i] === id[2]) && c[j] > full * .02 * next && c[j] % next > most * .02) { part[i] = id[3 + n]; put(S, x, y); }
    });
    if (!S.right) return; const B = grow(S, 4 * r + 1), here = id.filter(i => i > 0), at = []; for (let k = 0; k < here.length; k += 3) at.push(around(part, w, B, names.map((n, i) => { const q = here.indexOf(i, k); return q < 0 || q > k + 2 ? 0 : next ** (q - k); }), r));
    const I = grow(S, 2 * r + 1), to = part.slice(B.top * w, B.low * w);
    for (let y = I.top; y < I.low; y++) for (let x = I.left, i = y * w + x, j = (y - B.top) * (B.right - B.left) + x - B.left; x < I.right; x++, i++, j++) if (skin[part[i]]) {
      let most = 0; for (let q = 0; q < here.length; q += 3) for (let v = at[q / 3][j], k = q; v > 0; v = Math.floor(v / next), k++) if (v % next > most) { most = v % next; to[i - B.top * w] = here[k]; }
    }
    part.set(to, B.top * w);
  }

  // from behind, the skin of the nape ends in a sharp point down in a high collar: the point gets round, the collar takes its place. As round_neck() of tools/skin-maps.py does it, r = how round, in pixels
  function roundNape(names, part, w, h, neck, r, side) {
    const N = names.indexOf("neck"), O = names.indexOf("collar"); if (r < 2 || N < 0 || O < 0 || neck.right <= neck.left) return;
    let l = w, e = 0, u = h, d = 0; for (let y = neck.top; y < neck.low; y++) for (let x = neck.left, i = y * w + x; x < neck.right; x++, i++) if (part[i] === N && (part[i + w] === O || part[i + 1] === O || part[i - 1] === O || part[i - w] === O)) { if (x < l) l = x; if (x > e) e = x; if (y < u) u = y; if (y > d) d = y; }      // where the neck touches the collar
    if (side > 0) e = Math.min(e, Math.ceil(w * .42)); else l = Math.max(l, Math.floor(w * .58)); if (e < l) return;
    const m = 3 * r + 4, X = Math.max(0, l - m), Y = Math.max(0, u - m), W = Math.min(w, e + m) - X, H = Math.min(h, d + m) - Y, skin = names.map(n => SKIN.includes(n)), mask = f => { const a = new Uint8Array(W * H); for (let y = 0, i = 0; y < H; y++) for (let x = 0, j = (y + Y) * w + X; x < W; x++, i++, j++) a[i] = f(part[j]) ? 1 : 0; return a; };
    const near = (a, r) => {                                   // everything not farther than r from a: first how far it is up or down the column, then along the row, how far the discs reach
      const up = new Uint8Array(W * H), o = new Uint8Array(W * H), wide = Array.from({ length: r + 2 }, (_, d) => d > r ? -1 : Math.floor(Math.sqrt(r * r - d * d)));
      for (let i = 0; i < W * H; i++) up[i] = a[i] ? 0 : i < W ? r + 1 : Math.min(r + 1, up[i - W] + 1); for (let i = W * H - W - 1; i >= 0; i--) if (up[i] > up[i + W] + 1) up[i] = up[i + W] + 1;
      for (let q = 0; q < W * H; q += W) { for (let x = 0, to = -1; x < W; x++) { const e = wide[up[q + x]]; if (e >= 0 && x + e > to) to = x + e; if (to >= x) o[q + x] = 1; } for (let x = W - 1, to = W; x >= 0; x--) { const e = wide[up[q + x]]; if (e >= 0 && x - e < to) to = x - e; if (to <= x) o[q + x] = 1; } }
      return o;
    }, not = a => a.map(v => 1 - v), fits = near(not(near(mask(v => !skin[v]), r)), r), by = near(mask(v => v === O), r), rim = near(mask(v => v === 0), 3);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0, j = (y + Y) * w + X; x < W; x++, i++, j++) if (part[j] === N && !fits[i] && by[i] && !rim[i] && (x + X - w / 2) * side < -w * .08) part[j] = O;
  }

  // Between an arm that lies close and the sweater a slit can stay open, a finger wide. What is behind the person shines through it and looks like a thing that is stuck on him (a chair looked like a pencil).
  // An illustrator does not draw it: a hole all round closed, between a sleeve and the body, that is narrower than SLIT, gets the cloth of the body. k = pixels of a metre
  const SLIT = .016;
  function armGaps(names, part, depth, w, { left, right, top, low }, k) {
    const sleeve = names.map(n => /^(top\.arm|cuff)/.test(n)), trunk = names.map(n => /^(top\.(body|hem)|trousers)/.test(n)), runs = [], up = [], root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, join = (a, b) => { a = root(a); b = root(b); if (a !== b) up[Math.max(a, b)] = Math.min(a, b); };
    up.push(0); runs.push(null); let last = []; // 0 = the air round him
    for (let y = top; y < low; y++) {
      const now = []; let from = 0; for (let x = left; x < right;) {
        if (part[y * w + x]) { x++; continue; } const a = x; while (x < right && !part[y * w + x]) x++; const i = runs.length; runs.push([y, a, x]); up.push(i); now.push(i); if (y === top || y === low - 1 || a === left || x === right) join(i, 0);
        while (from < last.length && runs[last[from]][2] <= a) from++; for (let j = from; j < last.length && runs[last[j]][1] < x; j++) join(i, last[j]);
      }
      last = now;
    }
    const holes = new Map(); for (let i = 1; i < runs.length; i++) { const r = root(i); if (r) { if (!holes.has(r)) holes.set(r, []); holes.get(r).push(runs[i]); } }
    for (const hole of holes.values()) {
      let many = 0, l = w, e = 0, arm = false, body = false; for (const [y, a, b] of hole) { many += b - a; l = Math.min(l, a); e = Math.max(e, b); for (const j of [y * w + a - 1, y * w + b]) { arm ||= sleeve[part[j]]; body ||= trunk[part[j]]; } } const high = hole.at(-1)[0] - hole[0][0] + 1;
      if (!arm || !body || many / Math.max(high, e - l) > SLIT * k) continue;
      // the cloth of the body for the whole hole, never of the sleeve: chosen row by row the cuff got teeth, and cuff cloth ran down beside the hand
      let from = -1; for (const [y, a, b] of hole) for (const i of [y * w + b, y * w + a - 1]) if (from < 0 && trunk[part[i]]) from = i;
      for (const [y, a, b] of hole) { const p = y * w + a - 1, q = y * w + b; from = trunk[part[p]] ? p : trunk[part[q]] ? q : from; const n = part[from], d = depth[from]; for (let i = p + 1; i < q; i++) { part[i] = n; depth[i] = d; } }
    }
  }

  // the parts nobody sees in this picture go out of the list, as in the files of skin-maps.py: skin.js asks "is there an ear.L?"
  function seen(names, part, w, box) {
    const on = new Uint8Array(names.length), to = new Uint8Array(names.length); for (let y = box.top; y < box.low; y++) for (let i = y * w + box.left, e = y * w + box.right; i < e; i++) on[part[i]] = 1;
    const out = [""]; names.forEach((n, i) => { if (i && on[i]) { to[i] = out.length; out.push(n); } }); if (out.length < names.length) for (let y = box.top; y < box.low; y++) for (let i = y * w + box.left, e = y * w + box.right; i < e; i++) part[i] = to[part[i]]; return out;
  }

  const paper = (w, h, old) => { const again = old && old.width === w && old.height === h, depth = again ? old.depth : new Float32Array(w * h); return [again ? old.part.fill(0) : new Uint8Array(w * h), depth.fill(NOTHING)]; };
  const named = (H, Q, points, lines, use = () => true) => { const place = i => [Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]]; for (const n in H.points) if (use(n)) points[n] = place(H.points[n]); for (const n in H.lines) if (use(n)) { const [a, m] = H.lines[n], L = []; for (let i = 0; i < m; i++) L.push(place(a + i)); lines[n] = L; } };

  function maps(head, want = {}) {
    if (want.whole) return whole(head, want); const { turn = 0, above = 0, tilt = 0, width = 1000, person, old } = want;
    let H = typeof head === "string" ? heads[head] : head; if (!H) throw Error("SkinLive: no head " + head + ", loaded are " + Object.keys(heads).join(", "));
    const F = H.frame, w = width, k = w / F.wide, h = Math.round(w * (F.high - F.low) / F.wide), [part, depth] = paper(w, h, old); if (person && person.features) { const f = Skin.features(person); H = shaped(H, f.nose, f.face); }
    const all = ["", ...H.parts.map(p => p[0])], Q = look(H.at, k, turn, above, tilt, H.far, F.wide / 2 * k, F.high * k), boxes = fill(H, Q, part, depth, w, h, n => all.indexOf(n)), box = union(boxes); calm(all, part, w, h, union(boxes.filter((_, i) => SKIN.includes(all[i + 1]))), Math.round(1.2 * k));
    const t = ((turn + 180) % 360 + 360) % 360 - 180, b = Math.abs(t); if (H.nape) roundNape(all, part, w, h, boxes[all.indexOf("neck") - 1], Math.round(H.nape * k * Math.max(0, Math.min((b - 95) / 20, (158 - b) / 16, 1))), t > 0 ? 1 : -1);
    const names = seen(all, part, w, box), points = {}, lines = {}; named(H, Q, points, lines);
    return { who: H.who, turn, above, tilt, width: w, height: h, unit: Math.round(k * 1e4) / 1e4, axis: [w / 2, Math.round(F.high * k * 100) / 100], brow: H.brow, lashes: H.lashes, points, lines, names, part, depth, box };
  }

  // ------------------------------------------------ whole people ------------------------------------------------
  // turns are [w, x, y, z]
  const times = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const one = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); }, less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const turned = ([w, x, y, z], [a, b, c]) => { const p = 2 * (y * c - z * b), q = 2 * (z * a - x * c), r = 2 * (x * b - y * a); return [a + w * p + y * r - z * q, b + w * q + z * p - x * r, c + w * r + x * q - y * p]; };
  const back = ([w, x, y, z]) => [w, -x, -y, -z], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const swing = (a, b) => { const l = Math.hypot(...a) * Math.hypot(...b) || 1, d = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / l; return d < -.999999 ? [1, 0, 0, 0] : one([1 + d, (a[1] * b[2] - a[2] * b[1]) / l, (a[2] * b[0] - a[0] * b[2]) / l, (a[0] * b[1] - a[1] * b[0]) / l]); };      // the shortest turn that brings the direction a to b
  const between = (a, b, t) => { let d = a.reduce((n, v, i) => n + v * b[i], 0), s = 1; if (d < 0) { d = -d; s = -1; } const v = Math.acos(Math.min(1, d)), n = Math.sin(v), p = n < 1e-6 ? 1 - t : Math.sin((1 - t) * v) / n, q = s * (n < 1e-6 ? t : Math.sin(t * v) / n); return one(a.map((w, i) => w * p + b[i] * q)); };

  // where every bone starts now and how it is turned since the rest pose: { name: { at, q, move } }. turns(name) = the turn from the film, in the axes of the person; a bone the film does not know stays as the one above it
  function skeleton(B, turns, hips) {
    const O = {}, rest = {}; for (const [n, , a, b] of B.bones) rest[n] = [a, b];
    const put = (n, up, q) => { const U = O[up]; return O[n] = { at: U ? plus(U.at, turned(U.q, less(rest[n][0], rest[up][0]))) : rest[n][0], q: q ? one(q) : U ? U.q : [1, 0, 0, 0] }; };
    for (const [n, up, , , helper] of B.bones) if (!helper) { put(n, up, turns(n)); if (n === "Hips") O[n].at = plus(O[n].at, hips); }
    // the helpers of shoulder, elbow, wrist and hip, as in rig.py of the 3D side: they look at the next joint, or half way there, and share out the twist of the arm
    const face = (n, up, goal, end = 1) => { const o = put(n, up), way = less(rest[n][1], rest[n][0]).map(v => v * end); o.q = times(swing(turned(o.q, way), less(goal, o.at)), o.q); return o; }, half = (a, b) => a.map((v, i) => (v + b[i]) / 2);
    for (const s of [".L", ".R"]) if (rest["bend_arm" + s]) {
      const elbow = O["Forearm" + s].at, wrist = O["Hand" + s].at, arm = O["UpperArm" + s];
      face("bend_arm" + s, "Clavicle" + s, half(put("aim_arm" + s, "Clavicle" + s).at, elbow)); const A = face("base_arm" + s, "bend_arm" + s, elbow); face("bend_fore" + s, "UpperArm" + s, half(put("aim_fore" + s, "UpperArm" + s).at, wrist)); const F = face("base_fore" + s, "bend_fore" + s, wrist), T = face("turn_fore" + s, "Hand" + s, elbow, -1);
      [1 / 6, 1 / 2, 5 / 6].forEach((t, i) => { put("Arm" + i + s, "UpperArm" + s, between(arm.q, A.q, 1 - t)); put("Fore" + i + s, "Forearm" + s, between(F.q, T.q, t)); }); face("base_leg" + s, "Hips", O["Shin" + s].at);
    }
    // the flaps of a long top open at the sides, also as in rig.py: the front one looks to the knee when the thigh is lifted, the back one when it goes back, and each stays where it is the other way round
    for (const s of [".L", ".R"]) for (const [n, low, high] of [["flap_front" + s, 0, 135], ["flap_back" + s, -75, 0]]) if (rest[n]) {
      const o = put(n, "Hips"), Y = one(less(rest[n][1], rest[n][0])), X = one(cross(Y, [0, -1, 0])), Z = cross(X, Y), [w, ...v] = swing(Y, turned(back(o.q), less(O["Shin" + s].at, o.at))), [x, y, z] = [X, Y, Z].map(A => dot(v, A));      // Y along the bone, Z to the front: a turn round X lifts the thigh
      const up = Math.atan2(2 * (y * z + w * x), 1 - 2 * (x * x + y * y)), out = Math.asin(Math.max(-1, Math.min(1, 2 * (w * y - x * z)))), round = Math.atan2(2 * (x * y + w * z), 1 - 2 * (y * y + z * z)), about = (A, r) => [Math.cos(r / 2), ...A.map(c => c * Math.sin(r / 2))];
      o.q = times(o.q, times(about(Z, round), times(about(Y, out), about(X, Math.max(low * Math.PI / 180, Math.min(high * Math.PI / 180, up))))));
    }
    for (const [n, up] of B.bones) { if (!O[n]) put(n, up); O[n].move = less(O[n].at, turned(O[n].q, rest[n][0])); } return O;      // (a helper that is not known here stays as the bone above it)
  }

  // points in this pose. P: their places at rest, times `size` and moved by `zero` to metres. S: which bones each one follows. One bone: it goes stiffly with it. More: their turns are mixed (each turn and its way as one thing, "dual quaternions", so a bend keeps its thickness), or the places
  // every bone would bring the point to, or something between the two. step: only every so many points
  function bend(B, O, P, S, size = [1, 1, 1], zero = [0, 0, 0], step = 1) {
    const M = [], D = [], N = Math.ceil(P.length / 3 / step), o = new Float64Array(N * 3), { bones, shares, turns } = S, [ux, uy, uz] = size, [zx, zy, zz] = zero;
    for (const name of B.follow) { const { q, move: t } = O[name], [w, x, y, z] = q; M.push(1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), t[0], 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), t[1], 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y), t[2]); D.push(...q, ...times([0, t[0] / 2, t[1] / 2, t[2] / 2], q)); }
    for (let i = 0, l = 0; l < N * 3; i += step, l += 3) {
      const j = i * 3, b = i * 4, t = turns[i] / 255, x = P[j] * ux + zx, y = P[j + 1] * uy + zy, z = P[j + 2] * uz + zz; let k, X = 0, Y = 0, Z = 0;
      if (t < 1 || shares[b] === 255) { const e = shares[b] === 255 ? 1 : (1 - t) / 255; for (let g = b; g < b + 4 && shares[g]; g++) { const s = e === 1 ? 1 : shares[g] * e; k = bones[g] * 12; X += s * (M[k] * x + M[k + 1] * y + M[k + 2] * z + M[k + 3]); Y += s * (M[k + 4] * x + M[k + 5] * y + M[k + 6] * z + M[k + 7]); Z += s * (M[k + 8] * x + M[k + 9] * y + M[k + 10] * z + M[k + 11]); } }
      if (t > 0 && shares[b] < 255) {
        let w = 0, p = 0, q = 0, r = 0, dw = 0, dp = 0, dq = 0, dr = 0; for (let g = b; g < b + 4 && shares[g]; g++) { let s = shares[g]; k = bones[g] * 8; if (w * D[k] + p * D[k + 1] + q * D[k + 2] + r * D[k + 3] < 0) s = -s; w += s * D[k]; p += s * D[k + 1]; q += s * D[k + 2]; r += s * D[k + 3]; dw += s * D[k + 4]; dp += s * D[k + 5]; dq += s * D[k + 6]; dr += s * D[k + 7]; }
        const m = 2 * t / (w * w + p * p + q * q + r * r), a = q * z - r * y + w * x, c = r * x - p * z + w * y, d = p * y - q * x + w * z;
        X += t * x + m * (q * d - r * c - dw * p + dp * w - dq * r + dr * q); Y += t * y + m * (r * a - p * d - dw * q + dp * r + dq * w - dr * p); Z += t * z + m * (p * c - q * a - dw * r - dp * q + dq * p + dr * w);
      }
      o[l] = X; o[l + 1] = Y; o[l + 2] = Z;
    }
    return o;
  }

  // which bones the points of the head follow: all of them the bone Head, but for those that the file of the body names. The points that finer() put between two others get half of each
  const BUST = /^(top|collar|shirt|hood|string|wrap|end\.)/;
  function joined(B, H) {
    const kept = B.joined ??= new WeakMap(), key = H.corners; if (kept.has(key)) return kept.get(key); const E = B.head, mid = H.mid || [], n = H.at.length / 3 - mid.length / 2; if (n !== E.points) throw Error("SkinLive: the body of " + B.who + " was made for another file of the head, run tools/skin-body-mesh.py again");
    const N = H.at.length / 3, bones = new Uint8Array(N * 4), shares = new Uint8Array(N * 4), turns = new Uint8Array(N).fill(255), h = B.follow.indexOf("Head"); for (let i = 0; i < N; i++) { bones[i * 4] = h; shares[i * 4] = 255; }
    E.who.forEach((i, j) => { turns[i] = E.turns[j]; for (let g = 0; g < 4; g++) { bones[i * 4 + g] = E.bones[j * 4 + g]; shares[i * 4 + g] = E.shares[j * 4 + g]; } });
    for (let i = n, m = 0; i < N; i++, m += 2) {
      const sum = new Map(); for (const a of [mid[m], mid[m + 1]]) for (let g = a * 4; g < a * 4 + 4; g++) if (shares[g]) sum.set(bones[g], (sum.get(bones[g]) || 0) + shares[g]);
      const four = [...sum].sort((a, b) => b[1] - a[1]).slice(0, 4), all = four.reduce((a, q) => a + q[1], 0); let left = 255; four.forEach((q, g) => { left -= q[1] = Math.floor(q[1] / all * 255); }); four[0][1] += left; shares[i * 4] = 0; four.forEach(([b, s], g) => { bones[i * 4 + g] = b; shares[i * 4 + g] = s; }); turns[i] = (turns[mid[m]] + turns[mid[m + 1]]) / 2;
    }
    // of the head file only the head: not the bust, and not the lower neck, the body has its own
    const parts = [], corners = []; let t = 0; for (const [name, many] of H.parts) { const e = t + many * 3, from = corners.length; if (!BUST.test(name)) for (let i = t; i < e; i += 3) if (name !== "neck" || Math.min(H.at[key[i] * 3 + 2], H.at[key[i + 1] * 3 + 2], H.at[key[i + 2] * 3 + 2]) >= E.low) corners.push(key[i], key[i + 1], key[i + 2]); if (corners.length > from) parts.push([name, (corners.length - from) / 3]); t = e; }
    const S = { bones, shares, turns, parts, corners: Uint32Array.from(corners) }; kept.set(key, S); return S;
  }

  // how much room he needs in the picture, in metres round the point we look at, so that every turn, or every frame of one film, has a picture of the same size. Measured on every 9th point, a centimetre added
  function reach(B, H, S, move, views) {
    const kept = B.reach ??= new WeakMap(), key = move || B.pose; let K = kept.get(key); if (!K) kept.set(key, K = {}); const { camera, turn, above, far, c } = views(0), id = JSON.stringify(camera ? [turn, above, far, c] : above); if (K[id]) return K[id];
    const many = move ? move.hips.length : 1, all = []; let wide = 0, high = 0; for (let i = 0; i < many; i++) {
      const V = views(i), O = skeleton(B, n => move ? move.q[n] && move.q[n][i] : B.pose.q[n], move ? move.hips[i] : B.pose.hips), b = [1e9, 1e9, -1e9, -1e9];
      for (const P of [bend(B, O, B.at, B.shares, undefined, undefined, 9), bend(B, O, H.at, S, [B.unit, -B.unit, B.unit], B.head.zero, 9)]) {
        if (V.camera) { const Q = look(P, 1, V.turn, V.above, V.tilt, V.far, 0, 0, -1, V.c); for (let j = 0; j < Q.length; j += 3) { b[0] = Math.min(b[0], Q[j]); b[1] = Math.min(b[1], Q[j + 1]); b[2] = Math.max(b[2], Q[j]); b[3] = Math.max(b[3], Q[j + 1]); } }
        else { const C = Math.cos(V.above * Math.PI / 180), Z = Math.abs(Math.sin(V.above * Math.PI / 180)); for (let j = 0; j < P.length; j += 3) { const r = Math.hypot(P[j] - V.c[0], P[j + 1] - V.c[1]), z = Math.abs(P[j + 2] - V.c[2]), m = V.far / (V.far - r); wide = Math.max(wide, r * m); high = Math.max(high, (z * C + r * Z) * m); } }
      }
      all.push([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]); if (V.camera) { wide = Math.max(wide, (b[2] - b[0]) / 2 * V.zoom); high = Math.max(high, (b[3] - b[1]) / 2 * V.zoom); }
    }
    return K[id] = { wide: wide + .01, high: high + .01, middle: all };
  }

  // A smaller or a bigger head: every point goes to or from the joint between neck and head, by as much as it follows the bone Head. So the neck gets narrower softly, hair that lies on the shoulders stays there, and nothing opens
  function sized(B, P, S, by, size = [1, 1, 1], zero = [0, 0, 0]) {
    if (by === 1) return P; const kept = (B.sized ??= new WeakMap()).get(P) || B.sized.set(P, {}).get(P); if (kept[by]) return kept[by];
    const h = B.follow.indexOf("Head"), c = B.bones.find(b => b[0] === "Head")[2], o = Float64Array.from(P);
    for (let i = 0, n = P.length / 3; i < n; i++) { let s = 0; for (let g = i * 4; g < i * 4 + 4; g++) if (S.bones[g] === h) s += S.shares[g]; if (s) for (let j = 0; j < 3; j++) o[i * 3 + j] += (by - 1) * s / 255 * (P[i * 3 + j] - (c[j] - zero[j]) / size[j]); }
    return kept[by] = o;
  }

  // how large everybody's head is beside the body: 1 = as in the 3D person, .85 = 15% smaller. The one place for this number; the hands of a film (friends-3d/bodies.js) read it here too
  const HEAD_SIZE = .85;
  const EDGE = 24;                                             // pixels of free room round a person
  function whole(who, { turn = 0, above = 0, tilt = 0, tall, width, person, move, frame = 0, camera, old, headSize = HEAD_SIZE }) {
    if (!(typeof headSize === "number" && headSize >= .5 && headSize <= 1)) throw Error(`headSize is a number from .5 to 1 (1 = as large as in the 3D person), not ${JSON.stringify(headSize)}.`);
    const B = typeof who === "string" ? bodies[who] : who; if (!B) throw Error("SkinLive: no body " + who + ", loaded are " + Object.keys(bodies).join(", ")); let H = heads[B.who]; if (!H) throw Error("SkinLive: the head of " + B.who + " is not loaded"); if (camera && !move) throw Error("SkinLive: a camera needs the movement it belongs to");
    if (person && person.features) { const f = Skin.features(person); H = shaped(H, f.nose, f.face); } const S = joined(B, H), many = move ? move.hips.length : 1, by = headSize, up3 = [B.unit, -B.unit, B.unit], AT = sized(B, B.at, B.shares, by), HEAD = sized(B, H.at, S, by, up3, B.head.zero), zero = B.head.zero.map((v, j) => { const c = B.bones.find(b => b[0] === "Head")[2][j]; return c + (v - c) * by; }); if (move) frame = Math.max(0, Math.min(many - 1, Math.round(frame)));
    // the camera in the axes of the person: he may stand somewhere else in the room and be turned there
    const view = i => {
      const [x, y, a] = move ? move.at[i] : [0, 0, 0]; if (!camera) return { turn: turn + a, above, tilt, far: B.far, c: [0, 0, B.high / 2] }; const now = k => Array.isArray(camera[k]) && camera[k].length === many ? camera[k][i] : camera[k], p = now("at"), r = a * Math.PI / 180, dx = p[0] - x, dy = p[1] - y;
      return { camera: true, turn: now("turn") + a, above: now("above"), tilt, far: now("far"), size: now("size"), zoom: now("size") / (Array.isArray(camera.size) ? camera.size[0] : camera.size), c: [dx * Math.cos(r) + dy * Math.sin(r), dy * Math.cos(r) - dx * Math.sin(r), p[2]] };
    }, V = view(frame);
    const R = reach(B, H, S, move, view), two = v => Math.ceil(v / 2) * 2, k0 = width ? (width - 2 * EDGE) / 2 / R.wide : (tall || 1400) / B.high, k = k0 * (V.zoom || 1), w = width || two(2 * R.wide * k0 + 2 * EDGE), h = two(2 * R.high * k0 + 2 * EDGE), [part, depth] = paper(w, h, old);
    const picture = camera ? camera.picture.map(v => Math.round(v * k / V.size)) : [w, h], left = camera ? Math.round(R.middle[frame][0] * k + picture[0] / 2 - w / 2) : 0, top = camera ? Math.round(R.middle[frame][1] * k + picture[1] / 2 - h / 2) : 0, mid = picture[0] / 2 - left, eye = picture[1] / 2 - top;
    const O = skeleton(B, n => move ? move.q[n] && move.q[n][frame] : B.pose.q[n], move ? move.hips[frame] : B.pose.hips), see = P => look(P, k, V.turn, V.above, V.tilt, V.far, mid, eye, -1, V.c), Q = see(bend(B, O, AT, B.shares)), G = see(bend(B, O, HEAD, S, up3, B.head.zero));
    const all = ["", ...B.names]; for (const [n] of S.parts) if (!all.includes(n)) all.push(n); const id = n => all.indexOf(n), boxes = fill(B, Q, part, depth, w, h, id), heads_ = fill(S, G, part, depth, w, h, id), box = union([...boxes, ...heads_]);
    calm(all, part, w, h, union([...boxes.filter((_, i) => B.parts[i][0] === "neck"), ...heads_.filter((_, i) => SKIN.includes(S.parts[i][0]))]), Math.max(1, Math.round(1.2 * k * B.unit)));
    armGaps(all, part, depth, w, box, k); const names = seen(all, part, w, box), points = {}, lines = {}; named(B, Q, points, lines); named(H, G, points, lines, n => !BUST.test(n));
    const over = new Set(B.bones.map(b => b[4] ? "" : b[1])), J = [], spot = p => J.push(...p); for (const [n, , a, b, helper] of B.bones) if (!helper) { spot(O[n].at); if (!over.has(n)) spot(plus(O[n].at, turned(O[n].q, less(b, a)))); } const I = see(J); let i = 0; const next = () => [I[i++], I[i++], I[i++]]; for (const [n, , , , helper] of B.bones) if (!helper) { points["joint." + n] = next(); if (!over.has(n)) points["joint." + n + ".end"] = next(); }
    // how the head, the chest and the hips are turned to the camera
    const D = Math.PI / 180, a = V.turn * D, b = V.above * D, right = [Math.cos(a), -Math.sin(a), 0], flat = [-Math.sin(a), -Math.cos(a), 0], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], round = v => Math.round(v * 100) / 100 + 0, side = n => { const f = turned(O[n].q, [0, -1, 0]), v = round(Math.atan2(dot(f, right), dot(f, flat)) / D); return v === -180 ? 180 : v; }, up = turned(O.Head.q, [0, 0, 1]), axis = see(plus(O.Head.move, turned(O.Head.q, zero)));
    return { who: B.who, of: "body", turn: side("Head"), nod: round(Math.asin(Math.max(-1, Math.min(1, -turned(O.Head.q, [0, -1, 0])[2]))) / D), tilt: round(Math.atan2(dot(up, right), up[2]) / D) + V.tilt, body: side("Hips"), chest: side("Chest"), above: V.above, frame: move ? frame : null, face: {}, scale: Math.round(k * 1e3) / 1e3, width: w, height: h, left, top, picture,
      unit: Math.round(k * B.unit * by * 1e4) / 1e4, axis: [round(axis[0]), round(axis[1])], brow: H.brow, lashes: H.lashes, colours: B.colours, suit: !B.parts.some(p => p[0] === "top.hem") && B.parts.some(p => /^trousers/.test(p[0])), points, lines, names, part, depth, box };      // suit: top and trousers are one piece, like the sleepsuit of the baby
  }

  return { add, maps, names: (what = "heads") => Object.keys(what === "bodies" ? bodies : heads), heads, bodies, HEAD_SIZE };
})();
if (typeof module !== "undefined") module.exports = SkinLive;
