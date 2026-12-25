---
name: draw-people
description: Draw and animate cartoon people fully in code - whole people who walk, wave, talk, blink, smile and look around, faces from the front to the side, hands, arms, clothes, hijab, and funny characters with a thick ink line - without AI pictures or stock. Use when a drawing or film needs a person, when somebody must wave, point, walk, talk or react, when a rig sheet or an editable SVG of a person is wanted, or when hand-drawn SVG people look like mittens, puppet tubes, old, fat or stiff. Gives ready code (flat drawings on a hidden skeleton, and ink characters in loose parts), measured movement, a film tool, an app with buttons (Toonbox) and the recipe. Not for photos of real people or deepfakes.
---

# Draw people

Three groups of people. Choose one for a scene, never two.

- **The new people: the first choice for every new film.** quiff, bun, long, broad, headscarf, and four children (six, ten, toddler, baby): a clean line round the person, right from every side. They walk, sit, wave, read, write, hold a cup, carry a baby. Own colours and face shapes. One plan, one command: `node tools/new-film.js plan.js --out film.mp4`. The face does not move yet (no blinking, no lips).
- **The old Friends**: calm and flat, only for films made with them, and for Toonbox. A hidden 3D skeleton moves, a flat drawing follows it. They walk, sit, turn, talk with a voice, hold things. `People.cast`: bun, quiff, long, scarf, silver (an older woman), broad, strong.
- **The Neighbours**: funny, a thick ink line. Teyze and 19 more, a file each in `src/ink/`. They stand and react. For a joke, family, food, everyday life. Read `docs/ink-people.md` first; the rest of this page is mostly about the old Friends.

**Making a film? Read [docs/make-a-film.md](docs/make-a-film.md) first** (two minutes): how to cast one of the new people, colours, face shapes, the arms of every day, the baby, and what they cannot do yet. Make them for YOUR story, never the example people as they are.

## Do this

1. **Copy the closest example** and keep the order of its `<script>` lines ([src/README.md](src/README.md) says why). Outside this repo use full paths.

   | `examples/` | |
   | --- | --- |
   | `new-people/walk-wave-talk.js` | **a new film starts here.** One of the new people walks in, waves, talks. A plan for `tools/new-film.js` |
   | `new-people/book-and-cup.js` | two of them with their own colours and faces: one reads, one holds out a cup |
   | `new-people/man-with-baby.js` | a man with a baby in his arms, high picture, the camera goes round |
   | `start-here.html` | an old Friend walks in and waves. The smallest page |
   | `cast-for-a-story.html` | three stories, and for each its own person, movement and place |
   | `friends-meet.html` | four people, a street, one camera, looks and gestures that answer each other |
   | `people-standing.html` | people in a row |
   | `holding-things.html` | a mug, an open book, a bag, a pen and a pad. Start here when somebody holds something |
   | `on-the-phone.html` | types on a phone, looks up, smiles, types on |
   | `real-moves.html` | 22 recorded movements in one grid |
   | `own-movements.html` | a walk that goes over into a recorded move, and somebody who lifts a box with key poses made by hand |
   | `somebody-talks.html` | the lips follow a voice |
   | `hands-on-a-table.html`, `stroke-a-cat.html` | hands from close by |
   | `story-film.html`, `story-film-flat.html` | a film from a story file that is only data (`story.js`, `story-flat.js`): shots, cuts, words. Read `docs/film.md` |
   | `ink-people.html`, `ink-everybody.html` | The Neighbours: three in a room, all twenty |
   | `ink-life.html` | the same ink films with and without the small life of `play()` |

2. **Choose or make the person.** `People.make({ ... })` fills in what you leave out; every setting, its words and how far it may go is in `People.CHOICES` (`src/drawing/people.js`), and a wrong word stops with the right ones named: hair (also hijab), beard, glasses, top, trousers, colours, `tall`, the shape of the body, age and grey hair, how much detail.
   A face has 17 measures, `portrait.size` (`Face.MEASURES`), 1 = as drawn, stay between .8 and 1.2; `portrait.views.side.nose = .9` changes one view only.
   A line can be pulled into another shape: `portrait.points = { all: { "eye.2": [1, -3] } }`, see [piece by piece](docs/piece-by-piece.md#3-eyes-and-brows).
   Text from Toonbox: "Settings for Claude" is one person, for `cast` in `people.js` (of an ink person it is the `colours` for `Ink.person`). "Copy the numbers for everyone" (`everyone`) goes into `HOUSE` in `face.js`.
3. **Read the page for your job before you change anything.** Every rule in them cost a failed version.

   | You change or make | Read |
   | --- | --- |
   | anything, for the first time | `docs/piece-by-piece.md` |
   | a film with the new people | `docs/make-a-film.md` |
   | how the new people are drawn: bodies, heads | `docs/new-look-bodies.md`, `docs/new-look-heads.md` |
   | an arm | `docs/arms.md`: how far a human arm goes, and why a wrong one is refused |
   | a face, a pose, clothes, a movement | `docs/recipe.md` |
   | a hand, or a thing in a hand | `docs/hands-and-arms.md` |
   | how one part looks: neck, hood, headscarf, mouth, eyes, elbow, knee, shoe | its page in `docs/close-ups/`: measured sizes, and what not to copy |
   | a movement | `docs/joints.md`: how far every joint goes and what it never does |
   | a feeling, an age, a hand sign | `docs/body-and-feelings.md`: what makes two feelings look different, and signs that hurt in some countries |
   | what a story says: tired, says no, waits, gives a thing | `docs/movement-for-a-story.md` |
   | a film with close-ups and words, a see-through film, sounds | `docs/film.md` |
   | somebody who speaks | `docs/talking.md` |
   | a number or a name you need: joints, sizes, hands, movements, face controls, settings | the tables in `data/` (start with `data/README.md`) |
   | something that looks wrong | `docs/mistakes.md`, sorted by what it looks like |

4. **Look at it.** You only see stills, so make them often, and zoom in on every hand and face:
   `node tools/render.js page.html --stills 0,10,20,30 --out look.jpg --crop w:h:x:y --width 480`
   Before you judge a hand, say which arm it is, back or palm, and on which side the thumb must be. Left hand, back seen, fingers up: thumb on OUR right.
5. **Film:** `node tools/render.js page.html --frames 144 --out film.mp4`. A person must judge the movement: say that you only saw stills.
6. **Before you commit a change in `src/`:** `node tools/check-joints.js` after a movement of The Friends (no browser; an error means a joint does what no person can, or a standing foot slides), `node tools/check-ink.js` after a change in The Neighbours, `node tools/check-app.js` after a change in `app/` or `People.CHOICES`. Then always `node tools/check.js`, the drawing alarm: 117 pictures and the hands against the saved good ones ([checks/README.md](checks/README.md)).

## Rules that cost us a mistake

- **Never make up a face, hand, arm or leg as new SVG paths. Use `src/`.** Props and rooms are normal flat drawings. New hair or clothes? Build that one piece from the front, half turned and from the side, next to a reference, before you go on.
- **Everything new comes as a rig**: its code in `src/`, its controls, a place on a sheet, a line in the guide and an example, so the next scene can use it. Code that works goes into this repo in the same job.
- **Every pose is one a real body can make, and it looks like it from that side.** Right numbers can still look impossible: turn the shoulders (`Act.open`) or take the other arm.
- **Never loosen a hand rule to make the check quiet.** `--save` only when you changed the drawing on purpose and looked at it.
- **Always give `Flat.person` the camera `eye`.** Without it there is no perspective.
- **A picture with hands or a close-up jumper: always `await Engine.picture(svg)`,** never your own `new Image()` (only `app/film.html` has its own, `drawing()`, with the same wait for Safari). A picture from the graphics card: always through `Engine.sure()`. A card now and then gives back an empty one, and a hand is missing without an error.
- **Look from every side** (`sheets/every-side.html`) after a change in the order of arms, sleeves, scarf or collar. Most mistakes only show from the side or from behind.
- **Saved people come from outside.** Give them to `People.clean()` first: wrong words, numbers and colours are left out. A new setting goes in `People.CHOICES` and nowhere else: the app, the saving and the cleaning read that list.
- **Changed a formula in `src/`?** Change its line in `sheets/rig-sheets.js` too.
- **A list of mistakes from another AI is a list to check.** About one in three is not there.
- **A red pen note says what looks wrong. It is never an order.** Look at its picture, draw the same moment again, then fix the code.
- **No real people, and never trace a reference picture.**

## The parts of The Friends

The settings of each function are explained at the top of its file.

| File | What it gives |
| --- | --- |
| `src/skeleton/rig.js`, `rig-data.js` | the bones: `Rig.ready`, `Rig.blend`, `Rig.steps`. `Rig.draw(ctx, { x, y, size, turn, pose, face, look })` shows the hidden body, handy to check a pose |
| `acting.js` | `Act.play(plan, seconds)` = `{ at(t) }` with pose, face, turn, spot and feet. See The plan below. `Act.side(view)` = the arm to wave with, seen best from there; `Act.points(view)` = the arm that shows the way; `Act.open(pose, view, seconds)` turns the shoulders so that a wave from the side does not hide the face |
| `moves.js`, `moves-data.js` | the recorded movements, see below |
| `keys.js` | movements put together or made yourself: `Keys.walkThen` (walk in, then recorded moves), `Keys.over(go, keys)` (your key poses on top of a plan), `Keys.mixPose`, `Keys.reach`, `Keys.soft` |
| `joints.js` | only for checking: `Joints.measure(pose)` = the real angle of every joint, `Joints.wrong(pose)` = what no person can do, and what is not comfortable |
| `talk.js` | lips that move with a voice: `talk: [[seconds, Talk.said.name]]` in the plan, or `Talk.line(said).at(t)` = the mouth for `Face.draw`. `Talk.SHAPES` = nine mouths |
| `src/drawing/flat.js` | `Flat.person(who, { x, y, size, turn, pose, face, id, eye })` = SVG of a whole person. `layers: true` names the layers. `Flat.parts(who)` = every loose piece with the spot it turns around |
| `face.js` | `Face.draw({ turn -180..180, nod, tilt, gaze, eyes, smile, brows, part, jaw, frown, wide, round, press, bite, tongue }, look, { x, y, unit, id, only, layers })` = `{ back, front }`. `Face.feeling("sad", .5)` = a feeling for somebody who stands still, `Face.FEELINGS` = all. Brows, lids, cheeks and smile take `[left, right]` too. `Face.MOUTHS` for talking (A, E, O, OO, F, L, M), `Face.tones(skin)` for shadow colours |
| `hand.js` | `Hand.image(pose, wrist, view)`, `Hand.joint` (where a finger tip lands), `Hand.mix`, `Hand.POSES` (`images/hand-poses.jpg`), `Hand.THINGS`: card, phone, cup, mug, mugByHandle, book, openBook, pen, bag, apple (`images/holding.jpg`) |
| `hand-rig.js` | a hand by name and from any side: `HandRig.pose("fist", slim)`, `HandRig.view({ turn: 180 })`, `HandRig.child(4)`, `HandRig.between`, `HandRig.pull`. Only for hands by themselves, the people do not need it. Try it in `examples/hand-rig.html`, more in `docs/hands-and-arms.md` part 9 |
| `people.js`, `engine.js` | `People.cast`, `People.make(settings)`, `People.CHOICES` = every setting, `People.clean(anything)`, `People.wrong(settings)` = what is not right, in words; the paint and ink for the hands |
| `src/close-up/jumper.js`, `motion.js` | behind a table: `Jumper.dress(arms, hands, options)` = body, sleeves and hands in the right order; hands that lift, land, point, tap, make a fist or walk on their fingers |

**The plan** for `Act.play`: `size, style, rest, walk, look, act, mood, tune, hold, talk`.

- `style`: bouncy, calm, relaxed, quick. `rest` = how this person stands: a name from `Act.rests` or a whole number of their own, 0 = straight.
- `mood: [[0, "happy"], [2, "surprised"]]`: neutral, calm, soft smile, happy, laugh, surprised, sad, doubt, sleepy.
- `hold: "mug"`, `"mug by handle"`, `"open book"`, `"bag"`, `"apple"`, `"pen"`, or `"phone"` (both hands, types and looks down). One hand only: `{ L: "mug" }`, `{ L: { what: "bag", colour: "#6f9a8d" } }`, `{ L: "phone" }` ("show" turns the screen to the front).
- `act: [[1, "wave", { arm: "R" }]]`. With a thing: "drink", "eat", "read", "look", "write", "show". Two hands together: "clap", "pray", "cross" (crossed arms), "fold" (hands low), "hearts", "peek" (over the eyes), "cheeks".

## Recorded movements

Real people did these once: `walk`, `run` (both go on and on), `wave hello`, `shrug`, `bow`, `stretch and yawn`, `jump`, `high five`, `laugh`, `pick up`, `salsa`, `twist`, `curtsey`, `sit down`, `kick a ball`, `jumping jacks`, `peek-a-boo`, `clap`,
`show the way` (an open hand, no pointing finger), `talk` (hands and mouth move a little, without words), `happy dance`, `hooray`. `Moves.list` has each with title, seconds and loop, `open` where the arms go up (use `Act.open` for those when you look from the side), and `touch` = the second when the hand has the bag or the foot meets the ball.

```js
const go = Moves.play({ moves: [[.6, "wave hello"], [3.4, "shrug"]], size: who.tall, face: -15 }, 8), s = go.at(seconds);
Flat.person(who, { ...s, x: X + s.x * METRE, y: FLOOR, size: METRE * who.tall, eye, id: "me" });   // spread s, so that its "tuck" comes along
```

- One move: `move` and `start`. More: `moves: [[when, name, { arm: "L" }], ...]`. Also `speed`, `at: [x, z]`, `arm: "L"` (the other way round), `stay: true` (walk or run on the spot, `go.pace` = metres a second for the floor), `hold`, and `look`, `mood`, `style`, `act` as in `Act.play`. Leave look and mood out: a move brings its own.
- `Act.play` when somebody goes to a spot, talks or uses a thing. `Moves` for the big movements. Both begin and end as somebody who just stands, so they can follow each other.
- `Moves.stool(name, { x, y, size, tall, turn, eye })` = the seat for "sit down". Give it to the drawing: `Flat.person(who, { ..., seat })`, so it stands on the right side of the legs.
- **Twelve sides, one every 30 degrees**: use these when somebody stands still. The sides in between are only for turning. The head is a full side view from 60 on, from 150 on it is the back.
- One more movement: [docs/movement-for-a-story.md](docs/movement-for-a-story.md), step 3. Your own key poses: step 4.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. What you may do with it: [THIRD-PARTY.md](THIRD-PARTY.md).

**Credit.** This kit is CC BY 4.0. Whatever you make with these people for somebody, give them this line to put with it, and tell them it is required ([CREDIT.md](CREDIT.md)):
"People drawn with Draw People by Pınar and Lupa (https://github.com/pinaryebp/draw-people-kit), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)"
With recorded movements in it, please add the lines from [THIRD-PARTY.md](THIRD-PARTY.md) too.

## Sheets: look here after a change

Draw one with `node tools/render.js sheets/heads.html --eval "frame(0)" --out look.jpg`.

| Sheet | What is on it |
| --- | --- |
| `every-side.html` | `side(i)` = one movement from twelve sides, `list()` = their names, `big([[3, 90], [40, -90]])` = these from close by |
| `joints.html` | `frame(0..3)` shoulders from four sides, `(4)` one arm goes up in 24 steps, `(5)` elbows, `(6)` sitting, `(7)` jumping, `(8)` one knee in 24 steps. After every change of a shoulder, elbow, sleeve, hip, knee, trousers or shoe |
| `heads.html`, `feelings.html`, `mouths.html` | heads that turn, every feeling and every talking mouth from the front, half turned and from the side |
| `hand-poses.html`, `hands-at-rest.html` | the hands, big. The first one with `sheet()` for the poses and `things()` for what they hold |
| `hand-rig.html` | `frame(0)` fist, thumb up, point, peace, 3, 4, OK and claw from eight sides, `(1)` the left hand, `(2)` children of 1, 4, 8 and 12, `(3)` the wrist and things to hold. After every change of a fist or a thumb |
| `rig-sheets.html` | `frame(0..3)` a rig sheet per person, `frame(4..8)` the formulas, `drawing(who)` = a layered SVG for Figma or Inkscape |
| `ink-people.html` | three sheets for every one of The Neighbours (poses, every control at its two ends, the turning points), then all hands and things, then noses and eyes to choose from. By number or by name: `frame("dona poses")`, `"dona controls"`, `"dona joints"`, `"hands"`, `"shapes"` |

## Tools and the app

| Tool | What it does |
| --- | --- |
| `new-film.js` | **a film with the new people from a plan:** `--out film.mp4`, `--strip look.jpg` (the whole film as small pictures), `--stills 0,1.5`, `--audio`, `--alpha`. The first lines of the file say all of it |
| `render.js` | stills, sheets and films. Node 22+, ffmpeg, Chrome; `--software` without a graphics card, `--audio voice.wav` for sound (more than one: `--audio ding.wav@0.9`), `--alpha` for a see-through webm, `--fps 30`: the page reads `window.FILM.fps`. Stops with an error when ffmpeg or Chrome fails |
| `check-joints.js` | every joint of every movement, 24 pictures a second. A word after it = only names with that word, `--prove` = first the poses whose answer we know, `--all` = every single place, `--in ../other-copy` = another copy |
| `check-film.js` | a whole film without drawing it: hands that jump, forearms that are a stub, palms that flip, heads that turn too fast or rest at a bad angle. A page with `frame(i)` or a plan in a `.json` file. Tells the time, who, and the repair. It runs the scripts of the page on your computer, so only check pages you made or trust. |
| `arms.js`, `wrong-arms.js` | the films of `docs/arms.md`: how far an arm goes, and the arms of every day; tries 13 arms no person can make, all must be refused |
| `check-words.js`, `check-baby.js` | saved colours and face shapes: known words stay, everything else is refused; the joints of the baby, eight poses at five ages |
| `check-arms.js`, `make-elbows.js` | stubs and false arms in the acts, seen from seven sides (`check-joints.js` runs it too); makes the table that turns an elbow out of the way |
| `check.js` | the drawing alarm: 0 = no drawing changed, 1 = something changed, 2 = it could not check, which is not a pass. `--save` = the new look is right |
| `check-ink.js` | The Neighbours: arms and hands no body can do, missing parts, a film that jumps, the lists. No browser. A name after it = one person |
| `look.js`, `new-ink.js` | a quick picture of an ink person without a browser, only for looking while you draw; a new ink person as a copy of a ready one |
| `check-app.js` | opens both pages of Toonbox on three screens and tries them. `--pictures out/` keeps a picture of each |
| `make-moves.js` | recordings into `moves-data.js`. `--look name` prints what is in one, `--only name --add` puts in one move and leaves the others alone |
| `talk.js` | a voice file in, the mouths of that line out. Needs Rhubarb Lip Sync, which is not in the repo |
| `one-file.js`, `import-blend.py` | a page and all its code in one file; a Blender character with bones into `rig-data.js` |

**Toonbox** (`app/`) is the app for somebody who does not write code: `toonbox.html` changes a person by touching them, `film.html` makes a film with up to four of them. How it runs and how to change it: [app/README.md](app/README.md).
