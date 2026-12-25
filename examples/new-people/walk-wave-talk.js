// One person walks in, stops, waves and says something. The face does not move yet, also not when she talks: that shows in the head and the hands only
//   node tools/new-film.js examples/new-people/walk-wave-talk.js --out walk-wave-talk.mp4
const said = { seconds: 2.3, text: "Hello, my friend.", cues: [[0, "X"], [.15, "C"], [.3, "H"], [.45, "E"], [.7, "X"], [.85, "A"], [.95, "D"], [1.15, "B"], [1.3, "G"], [1.4, "H"], [1.5, "C"], [1.7, "B"], [2.1, "X"]] }; // from tools/talk.js
module.exports = {
  seconds: 9, size: "16:9", background: "#f3e3c8",
  people: [{ who: "long", plan: {
    style: "calm", walk: { from: [-2.25, 0], to: [0, 0], start: 0, face: 0 },
    look: [[3.2, 0], [7.2, 35], [8.4, 0]], act: [[3.9, "wave", { arm: "R" }]], talk: [[4.6, said]],
  } }],
};
