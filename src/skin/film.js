// One picture of a film with the people of the new look: everybody, what they hold and sit on, and the background, on one canvas. Load skin.js, body.js, live.js, things.js, the heads and bodies, and drawing/baby.js for a baby.
//
//   const S = SkinFilm.open(film, { cast, back, sharp });      film = a movement file (friends-3d/MOVEMENT-FILE.md, made with look: "new")
//   const canvas = await S.frame(12);                           the picture as large as film.camera.picture says. The same canvas every time
//     cast    one person (colours, face: People.cast.quiff and more) for each of film.people, in the same order
//     back    { colour: "#e9efe9" } or { picture: an Image, drawn so that it fills the whole picture }, or nothing: see-through
//     sharp   1.5: drawn so many times as large and made smaller at the end, for smooth lines
//
// WHO IS IN FRONT. Every person is painted together with his own things (things.js). Then they are laid on each other, the farther one first. Where two of them share a place in the picture, each pixel asks who is nearer there:
// so a hand that reaches over to somebody lies in front of him, although its owner stands behind. (Two sweaters that go into each other in the room do it in the picture too: stand people at least half a metre apart)
const SkinFilm = (() => {
  const { sheetOf, picture } = SkinThings, NOTHING = -1e8, SAME = .01; // metres: so much nearer counts as nearer
  function open(film, { cast, back, sharp = 1.5 }) {
    const [w, h] = film.camera.picture, W = Math.round(w * sharp), H = Math.round(h * sharp), C = film.camera, old = film.people.map(() => null), out = sheetOf(w, h), big = sheetOf(W, H), g = big.getContext("2d", { willReadFrequently: true }), o = out.getContext("2d");
    // person n with his things: { c, left, top, near(u, v) in pixels of the big picture, far }
    async function one(n, i) {
      const p = film.people[n], who = cast[n], B = SkinLive.bodies[p.who]; if (!B) throw Error(`SkinFilm: no body "${p.who}"`);
      const M = old[n] = SkinLive.maps(p.who, { whole: true, move: p, camera: C, frame: i, person: who, tall: B.high * C.size[0] * sharp, old: old[n] }), box = [M.left, M.top, M.left + M.width, M.top + M.height];
      const list = (p.things || []).filter((t) => !t.grow || t.grow[i] >= .02), [x, y, a] = p.at[i], r = a * Math.PI / 180, dx = C.at[i][0] - x, dy = C.at[i][1] - y, cam = SkinThings.camera({ turn: C.turn[i] + a, above: C.above[i], far: C.far[i], c: [dx * Math.cos(r) + dy * Math.sin(r), dy * Math.cos(r) - dx * Math.sin(r), C.at[i][2]], k: C.size[i] * sharp });
      if (list.length) { const b = SkinThings.box(list, i, cam), more = 4 * sharp; box[0] = Math.min(box[0], W / 2 + b[0] - more); box[1] = Math.min(box[1], H / 2 + b[1] - more); box[2] = Math.max(box[2], W / 2 + b[2] + more); box[3] = Math.max(box[3], H / 2 + b[3] + more); }
      const left = Math.max(-8, Math.floor(box[0])), top = Math.max(-8, Math.floor(box[1])), wide = Math.min(W + 8, Math.ceil(box[2])) - left, high = Math.min(H + 8, Math.ceil(box[3])) - top; if (wide <= 0 || high <= 0) return null; // he is not in the picture
      const c = sheetOf(M.width, M.height); c.getContext("2d").drawImage(await picture(`<svg xmlns="http://www.w3.org/2000/svg" width="${M.width}" height="${M.height}">${Skin.draw(M, who, { scale: 1, id: "p" + n })}</svg>`), 0, 0);
      const x0 = M.left - left, y0 = M.top - top, all = sheetOf(wide, high), on = all.getContext("2d", { willReadFrequently: true }); let T;
      if (list.length) T = await SkinThings.draw(on, { list, frame: i, cam, x: W / 2 - left, y: H / 2 - top, person: { c, M, x0, y0, skin: who.colours?.skin || who.skin }, tall: B.high * C.size[i], sharp }); else on.drawImage(c, x0, y0);
      const near = (u, v) => { u -= left; v -= top; if (u < 0 || v < 0 || u >= wide || v >= high) return -1e9; const t = T ? T.near[v * wide + u] : -1e9, X = u - x0, Y = v - y0; if (X < 0 || Y < 0 || X >= M.width || Y >= M.height) return t; const q = Y * M.width + X; return M.part[q] ? Math.max(t, M.depth[q] / M.scale) : t; };
      return { c: all, left, top, wide, high, near, far: cam.spot([0, 0, B.high / 2])[2] };
    }
    async function frame(i) {
      g.clearRect(0, 0, W, H); const all = []; for (let n = 0; n < film.people.length; n++) { const q = await one(n, i); if (q) all.push(q); } all.sort((a, b) => a.far - b.far);
      const tall = Math.max(...Object.values(SkinLive.bodies).map((B) => B.high)) * C.size[i], r = Math.max(1, Math.round(tall * sharp / 800)), ring = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]], wide = (q) => (u, v) => { let m = -1e9; for (const [a, b] of ring) m = Math.max(m, q.near(u + a, v + b)); return m; };
      all.forEach((q, n) => {
        for (const p of all.slice(0, n)) { // p is behind q. Where he comes in front of it, that piece of q goes
          const l = Math.max(p.left, q.left, 0), t = Math.max(p.top, q.top, 0), R = Math.min(p.left + p.wide, q.left + q.wide, W), b = Math.min(p.top + p.high, q.top + q.high, H); if (l >= R || t >= b) continue;
          const k = q.c.getContext("2d"), d = k.getImageData(l - q.left, t - q.top, R - l, b - t), P = wide(p), Q = wide(q); let any = false;
          for (let v = t, j = 3; v < b; v++) for (let u = l; u < R; u++, j += 4) if (d.data[j]) { const m = P(u, v); if (m > NOTHING && m > Q(u, v) + SAME) { d.data[j] = 0; any = true; } } if (any) k.putImageData(d, l - q.left, t - q.top);
        }
        g.drawImage(q.c, q.left, q.top);
      });
      o.clearRect(0, 0, w, h); if (back?.colour) { o.fillStyle = back.colour; o.fillRect(0, 0, w, h); }
      if (back?.picture) { const P = back.picture, a = P.naturalWidth || P.width, b = P.naturalHeight || P.height, k = Math.max(w / a, h / b); o.imageSmoothingQuality = "high"; o.drawImage(P, (w - a * k) / 2, (h - b * k) / 2, a * k, b * k); }
      o.imageSmoothingQuality = "high"; o.drawImage(big, 0, 0, w, h); return out;
    }
    return { frame, width: w, height: h };
  }
  return { open };
})();
if (typeof module !== "undefined") module.exports = { SkinFilm };
