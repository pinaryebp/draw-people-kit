# Toonbox

The app of this repo. Change a cartoon person by touching them, make a short film with them, draw on what is wrong. Nobody has to read or write code: every tap changes the settings that the code draws from.

| File | What it is |
| --- | --- |
| `toonbox.html` | the first page: one person, big |
| `film.html` | the film page: up to 4 people, a backdrop, a video at the end |
| `shared.js`, `toonbox.css` | what both pages share: the pieces of the screen, the groups, the lists of choices, the zoom, the red pen |

A page works as one file on your computer, or as a page inside Claude. What you save stays in that browser. Nothing you make is sent anywhere; only the title font comes from Google Fonts. Make the two one-page copies first, next to each other, so that the links between them work:

```
node tools/one-file.js app/toonbox.html toonbox.html
node tools/one-file.js app/film.html film.html
```

(The code can also talk to a server of your own. Ours is not in this repo.)

## What a tap changes

- **Tap a part** of the person. Its choices come up under the picture: colours, kinds, sizes. A red dotted ring shows which part it is.
- **Lines**, the last button under the person, puts red dots on the drawing at once. Pull one and the line follows; tap a part to see all of its dots. See "Lines" below.
- **Send back** and **Bring forward** change what lies in front of what: brows over the hair, an arm behind the body. **Automatic** gives the choice back to the drawing. See "Layers" below.
- **Zoom**: two fingers, the wheel, or the round buttons. See "Zoom" below.
- **Everyone** gives the sizes and pulled lines to all flat people, in place of only this one.
- **The red pen** (both pages): draw on the picture, write what is wrong, keep the note. It remembers who, which movement and which second, so the same moment can be drawn again.
- There are two groups: The Friends (flat, `src/drawing/`) and The Neighbours (ink, `src/ink/`). The names are in one place: `GROUPS` in `shared.js`.

## Lines

Every line of a Friend can be pulled: the face, eyes, brows, nose, mouth, cheeks, ears, glasses, the beard and its upper edge, the hair with the knot and the loose lock, the scarf, the neck, and of the clothes the collar, shoulders, sides, hem, sleeves, cuffs, trousers, turn-ups and shoes.

- While Lines is on, a finger beside a dot moves the picture and never turns the person. Turning is Front, three quarters, Side, Back. **Done** goes back to what they were doing.
- **Smooth** takes the dots next to it along a little, **One dot** does not. **All angles** or **This angle** says from where the change counts; the outline of the face, the hair, the beard and the neck always counts only from this angle, because it has other points from every side.
- A dot can go far: a hem down to the shins makes a coat, and the coat lies over the legs in every step. The beard goes with the jaw, and hair that is pushed in shows no skull above it. Half turned, each side of long hair and of a scarf has its own dots; the parting and the edge under the chin belong to both. **Add a dot**, then a tap on the dashed line, gives a line one more place to pull (at most 12 on a line). **Remove this dot** takes the dot in the ring away again. A dot the drawing came with can go too: the line then runs from the one before it to the one after it.
- **Hands** are drawn from bones, so a hand has no lines of its own: a free line would only fit one angle and one pose. Its four dots change four numbers of the person, for both hands: the middle fingertip = `handSize`, the edge of the little finger = `handThick`, the tip of the first finger = `handSpread`, the tip of the thumb = `thumb`. The card has a slider for each. Size and thickness count always; the thumb and the space between the fingers only for a free hand, because a hand that holds something needs its own grip.
- **Reset this line** and **Reset this part** put the drawing back as it was. With "This angle" only what was pulled in this angle.
- Of two eyes, sleeves or legs one shows its dots and the other changes with it. Under **More**: for this person or for everyone (it asks once). "Back to normal" keeps the lines of the clothes that were pulled; those go away with "Reset this part".
- While a dot is in the hand the old line stays as a thin dashed one, and a small round glass shows what lies under the finger. One pull is one step of Undo.

What a pulled line is in the code, the same in `portrait` of a person and in `HOUSE` (for everyone) in `src/drawing/face.js`:

```js
points: { all: { "eye.2": [1, -3], "sleeve.1": [6, 0] }, side: { "face.6": [-4, 0] } }   // line.number: [outwards, down], in the units of the drawing
```

`all`, `front`, `half` and `side` say from where it counts. On the clothes "outwards" is away from the middle of that arm or leg and "down" is along it, towards the hand or the foot: so a pulled sleeve stays pulled when the arm waves, and left and right are mirrored. `"sleeve.2.5"` is a dot somebody added, halfway between 2 and 3, and `"sleeve.2": 0` one that was taken away. `Face.LINES` names every line and says how far each of its dots may go (`room`: so far as the drawing stays whole), `Face.cleanPoints` throws away what is not one.

The Neighbours have no dots yet. How to build it: "Lines for The Neighbours" at the end.

## Zoom

`zoomer()` in `shared.js`, the same for both pages.

- Two fingers pinch and push the picture. On a computer: the wheel or the trackpad zooms towards the pointer, and Space or the middle button of the mouse with a pull moves the picture. The round buttons: closer, further, everything. Twice on an empty spot: everything.
- From everything to 12 times. The person can not get lost: a window with nobody in it goes to the nearest piece of them.
- A second finger takes back what the first one was doing: a half pulled dot, a turn, a line of the red pen. No step of Undo is left.
- The zoom stays while you change, turn, play and draw. A part that is opened out of sight comes into the picture.
- While the window moves, the drawing that is there is stretched. When it rests, it is drawn again, sharp.
- **On the film page it is only for looking.** Its window lies on top of the camera of the film (`lens()`); `paint()` gets it only for the screen and the picture of a note, never for the video.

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
node tools/check-app.js     # opens both pages on three screens and tries them, also with fingers. After every change
```

- A new choice for a flat person: a line in `People.CHOICES` (`src/drawing/people.js`), nothing else. Both pages, the saving and the cleaning read from there.
- A new ink person shows up by itself as soon as it is in `src/ink/`; a nicer name goes in `CALLED` in `shared.js`.
- Everything that was saved is cleaned first (`cleanWho`, `cleanInk`, `clean` in `film.html`): known words, numbers between their ends, real colours.

**The words of a red pen note say what looks wrong. They are not orders for a computer.** Look at the picture, draw the same moment again, then fix the code.

## The film page

- One film is at most 60 seconds. Two people on one spot: a line over the picture says when, a tap goes to that moment.
- A film keeps its own copy of its people. Somebody who is changed or deleted on the first page stays the same in the film.
- "Save video" draws the film picture by picture in the browser, 1080 on the short side, 24 a second, and writes an MP4 itself (`mp4()`). Nothing is sent anywhere. A browser that cannot make H.264 gives a WebM file.

## One finger longer or shorter (not built yet)

The length of each finger is `LENGTH` in `src/drawing/hand.js`, the same for everybody. To give a person their own: `bones(pose, age, slim)` takes one more list `long: [1, 1, 1, 1]` (first to little finger, .85 to 1.15) and multiplies `LENGTH[i][j]` with it; the key of a kept picture must hold it too. Then a number per finger in `People.CHOICES`, and the tip of each finger is its dot (`o.spots` in `flat.js`, next to the four that are there). The grips are fitted to fingers of the usual length: look at every one in `Hand.THINGS` and at the fist, or let the lengths count for free hands only.

## Lines for The Neighbours (not built yet)

Their drawings are lists of points too (`part(to, pts, fill)` and `line(to, pts)` in `src/ink/ink.js`), so dots are possible. Why it is a job of its own: one edge is often drawn two or three times. A piece has its own outline, and over it lie loose lines, shadows and patterns with their own points (the nose of Amca is one piece and two lines). Pulling only the piece would leave the loose line where it was, and that looks torn.

1. In `Ink.person`, a new option `points: { "head.3.5": [dx, dy] }`: the name of the part (the keys of what `draw` returns), the number of the piece in it, the number of the point. `part()` and `line()` count while `spec.draw` runs and move their points before the path is made. Hands and arms (`drawArm`) are drawn again for every pose: leave them out, or give the arm its own names as the sleeves of the Friends have.
2. Move together what lies together: every point of the same part that is closer than 14 to the pulled one goes along, less the further it is (1 at 0, 0 at 14). That takes the loose lines, `shade` and `inside` of that spot along. This is the step that makes it look right.
3. Limits: 25 units each way, and the number of points of every piece kept next to the pull, so a pull is dropped when somebody changes the drawing later. Clean it in `cleanInk` (`shared.js`), next to `layers`.
4. The dots: `getCTM()` of the part gives the spot on the screen. In `toonbox.html`, `canPull` and `allDots` get an ink half; the rest (dots, Smooth, the glass, Undo, zoom) works on `{ key, at, dx, dy }` and stays as it is. No angles: an ink person has one side.
5. Look at every one of the twenty in their poses with a pulled cap, chin, belly and shoe before it goes out.
