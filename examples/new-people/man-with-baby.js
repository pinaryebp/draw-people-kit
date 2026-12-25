// A man with a baby in his arms, high picture. The baby is there from the first second to the last
//   node tools/new-film.js examples/new-people/man-with-baby.js --out man-with-baby.mp4
module.exports = {
  seconds: 6, size: "9:16", background: "#f0d9cf",
  camera: [[0, { turn: 0 }], [1.5, { turn: 0 }], [4.5, { turn: 30 }]],
  people: [{ who: "broad", plan: { style: "calm" }, arms: [[0, "carry", { baby: { top: "#e9a13b" } }]] }],
};
