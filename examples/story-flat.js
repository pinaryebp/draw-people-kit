// THE STORY, with the flat people. To make another film, change only this file, save it, and open story-film-flat.html again.
// They are moved by the skeleton: walk, look, act, hold and mood are the words of src/skeleton/acting.js. The rest is the same as in story.js. All of it: docs/film.md
const STORY = {
  seconds: 8,
  shape: "tall",
  back: { wall: "#e3ebe2", floor: "#ccdbcd" },
  people: [
    { name: "bun", walk: { from: [-2.6, 0], to: [-.5, 0], start: -.8, face: 38 }, style: "calm", hold: { L: "mug by handle" }, look: [[1.6, [.5, .3]]], act: [[5.8, "drink"]], mood: [[0, "soft smile"], [4.8, "happy"]] },
    { name: "quiff", x: .5, face: -38, style: "calm", look: [[0, [-.5, .3]]], act: [[1.2, "smallwave", { arm: "L" }], [6.2, "laugh"]], mood: [[0, "calm"], [1, "happy"], [4.5, "surprised"], [6, "laugh"]] },
  ],
  shots: [
    { at: 0, size: "wide", push: 1.06 },
    { at: 2.6, size: "hand", who: "bun", hand: "L", only: ["bun"], push: 1.1 },
    { at: 4.4, size: "face", who: "quiff", only: ["quiff"], push: 1.08 },
    { at: 6, size: "wide", push: 1.05 },
  ],
  words: [
    { from: .4, to: 2.4, text: "Is that my mug?" },
    { from: 4.6, to: 5.8, text: "It is my mug." },
  ],
};
