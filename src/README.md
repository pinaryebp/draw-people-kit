# What is in `src/`

Two engines that know nothing of each other, and one small file on top that makes films with both. Plain files, no build step: each one makes one global word. (Who works with `import` can take The Neighbours from `src/ink/index.mjs`.) Every file explains its settings in its first lines.

| Folder | Global words | What it does |
| --- | --- | --- |
| `skeleton/` | `Rig`, `Act`, `Moves`, `Keys`, `Talk`, `Joints` | The Friends, how they move. A hidden 3D body with bones, never shown. Out comes a pose for one moment |
| `drawing/` | `Face`, `Engine`, `Hand`, `HandRig`, `Flat`, `People` | The Friends, how they look. In goes a pose, out comes an SVG drawing |
| `close-up/` | `Jumper`, `Motion` | somebody close by behind a table: a knitted jumper and two hands |
| `ink/` | `Ink` | The Neighbours: the pen, arms, hands, things and mouths in `ink.js`, then one file for each character |
| `film/` | `Shots` | a film from a story that is only data: shots, cuts, slow moves in, words. For both groups. [docs/film.md](../docs/film.md) |

## Load order

**The Friends**, `skeleton/` then `drawing/`:
`rig-data.js`, `rig.js`, `acting.js`, `face.js`, `engine.js`, `hand.js`, `flat.js`, `people.js`

- Recorded movements: `moves-data.js` and `moves.js` right after `acting.js`.
- Movements put together or made yourself: `keys.js` after those (after `acting.js` when you do not use `Keys.walkThen`).
- Somebody talks: `talk.js`, then the words `tools/talk.js` made, before `face.js`.
- `joints.js` is only for checks.

**Close by behind a table**, no skeleton: `engine.js`, `hand.js`, `face.js`, then `jumper.js`, `motion.js`.

**Only a hand**, big or in a page where somebody moves it: `engine.js`, `hand.js`, `hand-rig.js`. The people do not need `hand-rig.js`.

**The Neighbours:** `ink.js`, then the characters you need. Load `drawing/engine.js` too when the drawing must become a picture (`Engine.picture`). They also work without a browser, in Node: `load()` in `tools/look.js`.

**A film from a story file:** the people as above, then `film/shots.js`, then the story. Copy `examples/story-film.html` or `examples/story-film-flat.html`.

## The shortest use

```js
await Rig.ready;                                                                                                                         // The Friends
const who = People.cast.bun, s = Act.play({ size: who.tall, walk: { face: 0 }, look: [[0, 0]], act: [[1, "wave", { arm: "R" }]] }, 4).at(2);   // second 2 of 4
const svg = Flat.person(who, { x: 400, y: 900, size: 400 * who.tall, turn: s.turn, pose: s.pose, face: s.face, id: "me", eye: { x: 400, y: 330, far: 7 } });

Ink.person("teyze", svgElement, { x: 400, y: 900, tall: 600 }).pose("shout");                                          // The Neighbours

const canvas = Hand.draw(HandRig.pose("fist"), HandRig.view({ turn: 180 }));                                                 // only a hand: a fist, the palm side to us
```

`await Engine.picture(svg)` turns a drawing with hands into a picture. Never use your own `new Image()`: a hand can be missing without an error.
