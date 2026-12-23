// THE STORY. To make another film, change only this file, save it, and open story-film.html again.
// Seconds everywhere, metres everywhere: x: 0 is the middle, minus is to the left. A mistake is written on the page, with the words you can choose from.
// What every line can do: docs/film.md
const STORY = {
  seconds: 8,
  shape: "tall", // tall, wide or square
  back: { wall: "#f3d9a6", floor: "#c98a5b" },

  // WHO. do = [second, pose, how long the change takes]. A pose is a name, or a name with small changes
  people: [
    { name: "chef", x: -.75, tall: 1.65, blink: [1.9, 5], do: [
      [0, "stand"],
      [.9, { pose: "stand", armL: 62, elbowL: 48, handL: "pinch", holdL: "cupcake", mouth: "smile", brows: -8, lookX: .9 }],
      [6, { pose: "it fell", lookX: 1, lookY: 0 }],
      [7.2, { pose: "it fell", lookX: 1, lookY: 0, mouth: "sad" }],
    ] },
    { name: "bigman", x: .75, tall: 1.75, flip: true, blink: [.8, 7.2], do: [
      [0, { pose: "stand", lookX: .9 }],
      [1.3, { pose: "stand", lookX: 1, eyes: .15, brows: -8, mouth: "o" }, .15],
      [4.4, { pose: "stand", lookX: .7, lookY: .5, mouth: "closed" }],
      [4.8, { pose: "stand", lookX: .7, lookY: .5, eyes: .22, brows: -14, mouth: "laugh", mouthOpen: .1 }, .2],
      [6, { pose: "so good", armR: "down", elbowR: -6, handR: "loose", holdR: "" }],
      [7.3, { pose: "I am full", mouth: "smile" }, .3],
    ] },
  ],

  // THE CAMERA. size: wide, face or hand. push: 1.1 = moves in slowly. only = who is in the picture
  shots: [
    { at: 0, size: "wide", push: 1.08 },
    { at: 2.8, size: "hand", who: "chef", hand: "L", only: ["chef"], push: 1.12 },
    { at: 4.4, size: "face", who: "bigman", only: ["bigman"], push: 1.1 },
    { at: 6, size: "wide", push: 1.05 },
  ],

  words: [
    { from: .5, to: 2.6, text: "The last cupcake." },
    { from: 3, to: 4.3, text: "So small. So pretty." },
    { from: 6.5, to: 7.9, text: "Gone." },
  ],
};
