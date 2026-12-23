// How real hands move, studied frame by frame in a video of a real hand.
// Every function is a pure function of time: same time, same picture. T is in seconds.
const Motion = (() => {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : a + (b - a) * u);
  // slow start, soft landing. u runs 0..1 and may go outside
  const ease = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
  const ramp = (T, from, to) => ease((T - from) / (to - from));
  // 0 -> 1 -> 0: up between a and b, down between c and d
  const during = (T, a, b, c, d) => ramp(T, a, b) * (1 - ramp(T, c, d));
  const hump = (u) => Math.sin(Math.PI * clamp(u));
  // a curved path from a to b, pulled towards `via`. Hands never travel in straight lines
  const curve = (a, via, b, u) => a.map((v, i) => (1 - u) ** 2 * v + 2 * u * (1 - u) * via[i] + u * u * b[i]);

  // Finger tips on the table, wrist up (amount 0..1). Use it just before a hand lifts and just before it lies flat:
  //   lifting: arch goes up first, then the hand leaves      landing: tips touch first, then arch goes to 0
  const arch = (pose, amount) => ({
    ...pose,
    c: pose.c.map((v) => [v[0] + 17 * amount, v[1] + 15 * amount, v[2] + 6 * amount]),
    s: pose.s.map((v) => v * (1 - 0.4 * amount)),
  });
  // Closing a hand (also fine for opening). Knuckles fold first with straight fingers, then the curl.
  // The little finger leads, the thumb comes last. t runs 0..1 (about 0.7 s feels right)
  function fold(from, to, t) {
    const whole = Hand.mix(from, to, ease(t));
    return {
      ...whole,
      t: Hand.mix(from, to, ease(t * 1.5 - 0.5)).t,
      c: from.c.map((v, i) => v.map((angle, j) => lerp(angle, to.c[i][j], ease(t * 1.5 - (j ? 0.3 : 0) - (3 - i) * 0.05)))),
    };
  }
  // Bored tapping: slow lift, quick drop, little finger first, neighbours are pulled along a bit.
  // -> how far each finger is lifted (0..1). Feed it to `lift`
  function taps(T, speed = 1.9) {
    const one = [0, 1, 2, 3].map((k) => { const q = (T * speed + (3 - k) * 0.12) % 1; return q < 0.3 ? ease(q / 0.3) : q < 0.4 ? 1 - ease((q - 0.3) / 0.1) : 0; });
    return one.map((v, k) => Math.min(1, v + 0.22 * Math.max(one[k - 1] || 0, one[k + 1] || 0)));
  }
  const lift = (pose, amounts) => ({ ...pose, c: pose.c.map((v, k) => [v[0] + 8 - amounts[k] * 30, v[1] + 4 - amounts[k] * 2, v[2]]) });

  // Bends finger k (0 = index .. 3 = little) so that its tip lands exactly on a spot, given in drawing units from the
  // wrist (y down). A planted finger tip must not slide: solve it again on every frame while the hand moves.
  function reach(pose, k, spot, view) {
    let knuckle = 52, middle = 24;
    const bent = (a, b) => ({ ...pose, c: pose.c.map((v, i) => (i === k ? [a, b, b * 0.45] : v)) });
    const miss = (a, b) => { const p = Hand.joint(bent(a, b), k * 4 + 3, view); return [p[0] - spot[0], p[1] - spot[1]]; };
    for (let i = 0; i < 14; i++) {
      const now = miss(knuckle, middle), da = miss(knuckle + 1, middle), db = miss(knuckle, middle + 1);
      const j = [da[0] - now[0], db[0] - now[0], da[1] - now[1], db[1] - now[1]], det = j[0] * j[3] - j[1] * j[2];
      if (Math.abs(det) < 0.02) break;
      knuckle = clamp(knuckle - clamp((now[0] * j[3] - now[1] * j[1]) / det, -14, 14), 0, 100);
      middle = clamp(middle - clamp((now[1] * j[0] - now[0] * j[2]) / det, -14, 14), 2, 95);
    }
    return bent(knuckle, middle);
  }
  // Two fingers that walk. steps = [[finger 0|1, start time, duration, new x], ...]; feet = where the tips start [x0, x1].
  // One tip stays planted while the other steps. Leave gaps between steps: little stops make it alive.
  // -> { feet: [[x, height], [x, height]], x: middle between the feet, rise: how much the hand bobs up }
  function walk(T, steps, start, height = 21) {
    const feet = [[start[0], 0], [start[1], 0]];
    for (const [k, t0, duration, x] of steps) {
      const u = clamp((T - t0) / duration);
      if (u > 0) feet[k] = [lerp(feet[k][0], x, ease(u)), u < 1 ? Math.sin(Math.PI * u ** 0.8) * height : 0];
    }
    return { feet, x: (feet[0][0] + feet[1][0]) / 2, rise: (feet[0][1] + feet[1][1]) * 0.16 };
  }
  // When the forearm points at us, the hand should lean along with it, or the wrist looks like a ball.
  function lean(view, forearm, strength = 0.8) {
    const n = Math.hypot(...view.f), k = strength * clamp((-forearm[2] - 0.86) / 0.1);
    return { ...view, f: view.f.map((v, i) => v / n - forearm[i] * k) };
  }
  // halfway between two views
  const turn = (a, b, u) => ({ ...a, f: lerp(a.f, b.f, u), d: lerp(a.d, b.d, u) });

  return { clamp, lerp, ease, ramp, during, hump, curve, arch, fold, taps, lift, reach, walk, lean, turn };
})();
