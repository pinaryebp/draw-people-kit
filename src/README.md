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
- A hand that must go to a place: `joints.js` and `reach.js` after `rig.js`, and `hand-rig.js` after `hand.js`.
- `joints.js` is otherwise only for checks.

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

## A line in another shape, without touching the drawing code

`portrait.points` of a Friend (or `Face.house.points`, for everybody) moves single points of the drawing: `{ all: { "sleeve.1": [6, 0], "mouth.3": [0, 2] }, side: { "face.6": [-4, 0] } }`. The names, how many points each line has and how far they go (`Face.roomOf`): `Face.LINES` in `drawing/face.js`. `all` counts from every angle, `front`, `half`, `side` and (clothes only) `back` count from that side alone. An outline (`view: 1`) has other points from every side, so it never goes in `all`. `"sleeve.2.5": [4, 0]` = an added point between 2 and 3, `"sleeve.2": 0` = point 2 is no dot any more, the line runs past it. The outlines of the head (`view: 1`: face, hair, beard, neck) are other points from every side, so theirs stand under `front`, `half` or `side`. The lines with `body: 1` are clothes, drawn by `drawing/flat.js`: their two numbers are [away from the middle, along the limb], so they go along in every movement. A drawing may get other numbers for its points at any time; only when it gets more or fewer points, its line in `LINES` must get the same number (`face.js` says so when it is loaded). `Face.pointsOf` reads them, `Face.cleanPoints` cleans them, `Flat.person(who, { ..., points: [] })` fills that list with where every point is now. The app writes them with the finger: [app/README.md](../app/README.md).
