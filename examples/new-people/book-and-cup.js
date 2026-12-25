// Two people beside each other: she reads and turns a page, he holds out a cup to her. Both with their own colours and their own face
//   node tools/new-film.js examples/new-people/book-and-cup.js --out book-and-cup.mp4
const wall = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#cfe0dc"/><rect y="770" width="1600" height="130" fill="#b88f6a"/><rect y="762" width="1600" height="12" fill="#f3efe6"/></svg>`;
module.exports = {
  seconds: 8, size: "16:9", background: wall,
  people: [
    { who: "headscarf", x: -.55, face: 18, plan: { style: "calm" }, arms: [[0, "book", { turn: [2.6] }]],
      person: { top: "#6b7fa8", colours: { scarf: "#b6485a", trousers: "#3b4252" }, features: { face: "round", brows: "thick" } } },
    { who: "quiff", x: .55, face: -28, plan: { style: "calm", look: [[1.6, -20]] }, arms: [[0, "cup", { colour: "#f7c844" }], [3.4, "give"], [6, "cup"]],
      person: { top: "#4f7a5c", skin: "#a06a45", colours: { hair: "#2b2022", trousers: "#6b5b4a", turnup: "#8a7a67" }, features: { nose: "wide", lips: "full", face: "square" } } },
  ],
};
