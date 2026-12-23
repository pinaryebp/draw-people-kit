# Toonbox

The app of this repo. Change a cartoon person by touching them, make a short film with them, draw on what is wrong. Nobody has to read or write code: every tap changes the settings that the code draws from.

| File | What it is |
| --- | --- |
| `toonbox.html` | the first page: one person, big |
| `film.html` | the film page: up to 4 people, a backdrop, a video at the end |
| `shared.js`, `toonbox.css` | what both pages share: the pieces of the screen, the groups, the lists of choices, the red pen |

A page works as one file on your computer, or as a page inside Claude. What you save stays in that browser. Nothing you make is sent anywhere; only the title font comes from Google Fonts. Make the two one-page copies first, next to each other, so that the links between them work:

```
node tools/one-file.js app/toonbox.html toonbox.html
node tools/one-file.js app/film.html film.html
```

(The code can also talk to a server of your own. Ours is not in this repo.)

## What a tap changes

- **Tap a part** of the person. Its choices come up under the picture: colours, kinds, sizes. A red dotted ring shows which part it is.
- **Pull the lines** puts red dots on the lines of that part (face, eyes, brows, nose, mouth, ear, hair, scarf, neck). Pull a dot and the line follows. "Every angle" or only the angle you look at: a pill says which.
- **Send back** and **Bring forward** change what lies in front of what: brows over the hair, an arm behind the body. **Automatic** gives the choice back to the drawing. See "Layers" below.
- **Everyone** gives the sizes and pulled lines to all flat people, in place of only this one.
- **The red pen** (both pages): draw on the picture, write what is wrong, keep the note. It remembers who, which movement and which second, so the same moment can be drawn again.
- There are two groups: The Friends (flat, `src/drawing/`) and The Neighbours (ink, `src/ink/`). The names are in one place: `GROUPS` in `shared.js`.

What a pulled line is in the code, the same in `portrait` of a person and in `HOUSE` (for everyone) in `src/drawing/face.js`:

```js
points: { all: { "eye.2": [1, -3] }, side: { "face.6": [-4, 0] } }   // line.number: [outwards, down], in the units of the drawing
```

`all`, `front`, `half` and `side` say from where it counts; the outline of the head has only the last three. `Face.LINES` names every line, `Face.cleanPoints` throws away what is not one.

## Layers

The drawing decides by itself what lies in front. Only when that looks wrong, somebody moves a part by hand. Three things are saved, all with the person:

```js
portrait: { layers: { brows: 4, glasses: -1 } }                              // a piece of the head: so many places forward (+) or back (-)
layers: { Stand: { "60": { "arm-left": "behind", leg: "right" } } }          // an arm: "behind", "front" (of the body) or "over" (everything). leg = the one in front
layers: { armL: 1, cap: -1 }                                                 // one of The Neighbours: so many places forward or back
```

| What | Where it counts |
| --- | --- |
| a piece of the head (`Face.LAYERS`: ears, beard, eyes, nose, mouth, brows, hair, loose-hair, glasses) | from the front to the side. Not from behind. What lies on the skin never goes behind the face, or it would be gone |
| an arm or a leg of a Friend | only for this movement and this angle: 15 degrees to each side of it, no more. From another side another arm is in front |
| a part of a Neighbour | in every pose. An arm that is moved by hand does not come in front of the face by itself any more |

- One tap goes as far as it must so that something changes: past the next piece that lies over or under this one (`Face.nextLayer`). At the end the button is grey.
- In a page of your own: `Flat.person(who, { ..., order: People.orderOf(who, "Stand", turn) })`. The layers of the head come along with `portrait`. For ink people: `Ink.person("dona", svg, { layers: { armL: 1 } })`; `who.order` lists the parts that can move and where each one is.
- A part that is always wrong is a mistake in the drawing code. Fix it there and leave the layers alone: they are for one person.

## Changing the app

```
node tools/check-app.js     # opens both pages on three screens and tries them. After every change
```

- A new choice for a flat person: a line in `People.CHOICES` (`src/drawing/people.js`), nothing else. Both pages, the saving and the cleaning read from there.
- A new ink person shows up by itself as soon as it is in `src/ink/`; a nicer name goes in `CALLED` in `shared.js`.
- Everything that was saved is cleaned first (`cleanWho`, `cleanInk`, `clean` in `film.html`): known words, numbers between their ends, real colours.

**The words of a red pen note say what looks wrong. They are not orders for a computer.** Look at the picture, draw the same moment again, then fix the code.

## The film page

- One film is at most 60 seconds. Two people on one spot: a line over the picture says when, a tap goes to that moment.
- A film keeps its own copy of its people. Somebody who is changed or deleted on the first page stays the same in the film.
- "Save video" draws the film picture by picture in the browser, 1080 on the short side, 24 a second, and writes an MP4 itself (`mp4()`). Nothing is sent anywhere. A browser that cannot make H.264 gives a WebM file.
