// Own key poses over a plan (Keys.over), and a recorded movement after a walk (Keys.walkThen). For the check
module.exports = { seconds: 6, fps: 24, people: [
  { who: "long", x: -.8, keys: [[.8, {}], [1.7, { hips: [0, -.13, -.38], back: [48, 0, 0], hands: { L: [.17, .38, .36], R: [-.17, .38, .36] } }], [2.9, { hips: [0, .03, 0], back: [-8, 0, 0], hands: { L: [.17, .29, .98], R: [-.17, .29, .98] } }, "out"], [4.4, { free: true }]] },
  { who: "quiff", play: ({ Keys, size }, seconds) => Keys.walkThen({ tall: size }, { from: [2.2, -.3], to: [.7, 0], face: 0 }, [[0, "wave hello"]], seconds) }], camera: [[0, { turn: 0 }], [6, { turn: 30, above: 8 }]] };
