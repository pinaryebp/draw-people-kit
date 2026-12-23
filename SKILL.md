---
name: draw-people
description: Draw and animate cartoon people fully in code - whole people who walk, wave, talk, blink, smile and look around, faces from the front to the side, hands, arms, clothes, hijab - without AI pictures or stock. Use when a drawing or film needs a person, when somebody must wave, point, walk, talk or react, when a rig sheet or an editable SVG of a person is wanted, or when hand-drawn SVG people look like mittens, puppet tubes, old, fat or stiff. Gives ready code (flat drawings on a hidden skeleton), measured movement, a film tool, a people maker with buttons and the recipe. Not for photos of real people or deepfakes.
---

# Draw people

Flat, hand-drawn shapes on a hidden skeleton. A 3D person with bones does the moving and is never shown; the drawing follows the bones.
So a picture looks like a drawn film and moves like a person.

## Do this

1. **Copy the closest example** and keep the order of its `<script>` lines. Outside this repo use full paths.
   - `examples/start-here.html`: one person walks in and waves. The smallest page, start here.
   - `examples/friends-meet.html`: four people, a street, one camera, looks and gestures that answer each other.
   - `examples/people-standing.html`: people in a row.
   - `examples/on-the-phone.html`: somebody types on a phone, looks up, smiles and types on.
   - `examples/holding-things.html`: four people hold a mug, an open book, a bag, a pen and a pad. Tap somebody for the next thing. Start here when somebody must hold something.
   - `examples/stroke-a-cat.html`: one hand close by strokes a sleeping cat.
   - `examples/hands-on-a-table.html`: somebody close by behind a table who points at a thing.
   - `examples/real-moves.html`: 22 recorded movements (walk, run, wave, shrug, bow, jump, dance, sit down, kick a ball, clap ...) in one grid, each person with their own.
   - `examples/somebody-talks.html`: somebody says a line and the lips move with the voice.
   - `examples/ink-people.html`: the other style: funny characters with a thick ink line. Twenty of them are ready (an angry auntie, a tea man, a tiny boss, a kid with ice cream ...), all in `examples/ink-everybody.html`. For a joke, family, food, everyday life. Read `docs/ink-people.md` first.
2. **Choose or make the person.** `People.cast` has bun, quiff, long, scarf, silver (an older woman), broad and strong. Make somebody new with `People.make(settings)`: hair (`portrait.hair`: "bun", "short", "long", "curly" or "hijab"), glasses (`portrait.glasses`: "round" or "square", frame `portrait.colours.glasses`), top (`knit`: "cable", "aran", "none" or "hoodie", colour `top`), other colours, clothes,
   `tall`, `broad`, `headSize`, the shape of the body (`shoulders`, `waist`, `hips`, `legLength`, 1 = as drawn, how far they may go is in `people.js`), `portrait.age` and `portrait.grey` (0..1),
   `detail` (0 = flat and simple, 1 = every line), and `portrait.size` for the 17 measures of a face (`Face.MEASURES`: forehead, cheeks, chin, jaw, jawShape, nose, noseOut, eyes, apart, mouth ...; stay between .8 and 1.2).
   `portrait.views.side.nose = .9` changes one view only (front, little, half, side, down). When somebody gives you numbers from "Copy for the code": `everyone` goes into `HOUSE` in `face.js`, a person goes into `people.js`.
3. **Read `docs/recipe.md`** before you change a face, a pose or a movement, `docs/hands-and-arms.md` before you touch a hand, and `docs/talking.md` before somebody speaks. Every rule cost a failed version.
   **Before you change how a part looks** (neck, hood, headscarf, mouth, eyes, elbow, knee, shoe, a hand with a thing), read its page in `docs/close-ups/`: measured widths, lengths and bends, and what not to copy.
   **Before you write or change a movement, read `docs/joints.md`**: how far every joint goes and what it never does. **After it, run `node tools/check-joints.js`** (under a minute, no browser). It ends with an error when a joint does what no person can.
   **When a card or a story says what somebody feels or does**, read `docs/movement-for-a-story.md`: which movement fits (tired, says no, waits, gives a thing ...), how to mix, add or make one, and what the kit can not do yet.
4. **Look at it.** You only see stills, so make them often, and zoom in on every hand and face:
   `node tools/render.js page.html --stills 0,10,20,30 --out look.jpg --crop w:h:x:y --width 480`
5. **Film:** `node tools/render.js page.html --frames 144 --out film.mp4`. A person must judge the movement: say that you only saw stills.
6. **Before you commit a change in `src/`:** `node tools/check.js`. It compares 84 pictures and the hands with the saved good ones and says what changed
   and where ([checks/README.md](checks/README.md)). Changed on purpose and it looks right: `--save`. Never loosen a hand rule to make it quiet.

**Everything new comes as a rig.** A new character, hand, thing or movement is not a drawing for one film: it gets its code in `src/`, its controls, a place on a sheet, a line in the guide and an example, so the next scene can use it.
Code that works goes into this repo in the same job.

**Never make up a face, hand, arm or leg as new SVG paths. Use `src/`.** Props and rooms are normal flat drawings. Need new hair or clothes? Build that one
piece from the front, half turned and from the side, next to a reference, before you go on.

## The parts

Load them in this order: rig-data, rig, acting, (moves-data, moves,) (talk, the words,) face, engine, hand, flat, people. The two in the first brackets only for recorded movements; for somebody who talks `talk.js` and then the words made by `tools/talk.js`.

| Folder | File | What it gives |
| --- | --- | --- |
| `src/skeleton/` moves | `rig-data.js`, `rig.js` | the bones: `Rig.ready`, `Rig.blend`, `Rig.steps`. `Rig.draw(ctx, { x, y, size, turn, pose, face, look })` shows the hidden 3D body, handy to check a pose |
| | `acting.js` | `Act.play(plan, seconds)` = `{ at(t) }` with pose, face, turn, spot and feet. Plan: `size, style, rest, walk, look, act, mood, tune, hold, talk`. `rest` = how this person stands (a name from `Act.rests` or a whole number of their own, 0 = straight). `hold: "mug"`, `"mug by handle"`, `"open book"`, `"bag"`, `"apple"`, `"pen"`; `{ L: "mug" }` for the left hand (or `{ L: { what: "bag", colour: "#6f9a8d" } }`), `{ L: "phone" }` (one hand; "show" turns the screen to the front) or `"phone"` (both hands, types and looks down). `act` also knows two hands together: "clap", "pray", "cross" (crossed arms), "fold" (hands low), "hearts", "peek" (over the eyes), "cheeks". `mood: [[0, "happy"], [2, "surprised"]]` takes feelings by name (neutral, calm, soft smile, happy, laugh, surprised, sad, doubt, sleepy). `Act.styles`: bouncy, calm, relaxed, quick. `Act.side(view)` = the arm to wave with, seen best from there, `Act.points(view)` = the arm that shows the way, `Act.open(pose, view, seconds)` turns the shoulders so that a wave from the side does not hide the face |
| | `joints.js` | only for checking, a page does not need it: `Joints.measure(pose)` = the real angle of every joint, `Joints.wrong(pose)` = what no person can do and what is not comfortable |
| | `moves-data.js`, `moves.js` | `Moves.play({ move: "wave hello", size: who.tall, face: 0, start: .6 }, seconds)` = `{ at(t) }`, the same as `Act.play`. `Moves.list` = every name with title, seconds and loop (`open`: arms go up, use `Act.open`). `Moves.stool(name, { x, y, size, tall, turn, eye })` = the seat for "sit down"; give it to the drawing as `Flat.person(who, { ..., seat })`, so it stands behind the person, or in front of the legs when we look from behind. See Recorded movements below |
| | `talk.js` | lips that move with a voice: `talk: [[seconds, Talk.said.name]]` in the plan, or `Talk.line(said).at(t)` = the mouth for `Face.draw`. `Talk.SHAPES`: nine mouths, with closed lips (M, B, P), teeth on the lip (F, V) and the tongue up (L) |
| `src/drawing/` draws | `flat.js` | `Flat.person(who, { x, y, size, turn, pose, face, id, eye })` = SVG of a whole person. `eye` is the camera: always give it (recipe, Perspective). `layers: true` names the layers. `Flat.parts(who)` = every loose piece with the spot it turns around |
| | `face.js` | `Face.draw({ turn -180..180, nod, tilt, gaze, eyes, smile, brows, part, jaw, frown, wide, round, press, bite, tongue }, look, { x, y, unit, id, only, layers })` = `{ back, front }`. `Face.FEELINGS` = the feelings, `face: Face.feeling("sad")` puts one on a person who stands still. Brows, lids, cheeks and smile take `[left, right]` too. `Face.MOUTHS` for talking (A, E, O, OO, F, L, M), `Face.tones(skin)` for shadow colours |
| | `hand.js` | `Hand.image(pose, wrist, view)`, `Hand.joint` (where a finger tip lands), `Hand.mix`, `Hand.POSES` (see `images/hand-poses.jpg`), `Hand.THINGS` (card, phone, cup, mug, mugByHandle, book, openBook, pen, bag, apple: `thing` in the view, see `images/holding.jpg`) |
| | `people.js` | `People.cast`, `People.make(settings)` |
| | `engine.js` | the paint and ink for the hands |
| `src/close-up/` behind a table | `jumper.js` | `Jumper.dress(arms, hands, options)` = body, sleeves and hands in the right order |
| | `motion.js` | hands that lift, land, point, tap, make a fist or walk on their fingers; soft curves and timing |
| `src/ink/` ink people | `ink.js` | the pen (a line that gets thicker and thinner), arms, 18 hands, 21 things to hold, ready face pieces, curls and shoes, 6 mouths, 17 poses for everybody, and `Ink.person(name, svg, { x, y, tall, flip, colours })` with `.pose()` and `.play()`. Needs nothing else from this repo |
| | `teyze.js`, `nephew.js`, `amca.js` ... `dona.js` | the twenty characters, a file each. How to use them and how to make one more: `docs/ink-people.md` |

The settings of each function are explained at the top of its file.

## Recorded movements

Real people did these once, and the numbers are turned over to our skeleton: `walk`, `run` (both go on and on), `wave hello`, `shrug`, `bow`, `stretch and yawn`,
`jump`, `high five`, `laugh`, `pick up`, `salsa`, `twist`, `curtsey`, `sit down`, `kick a ball`, `jumping jacks`, `peek-a-boo`, `clap`, `show the way`, `talk`,
`happy dance`, `hooray`. That is 22. `show the way` is an open hand to the side (no pointing finger), and `talk` moves the hands and the mouth a little, without words.

```js
const go = Moves.play({ moves: [[.6, "wave hello"], [3.4, "shrug"]], size: who.tall, face: -15 }, 8), s = go.at(seconds);
Flat.person(who, { ...s, x: X + s.x * METRE, y: FLOOR, size: METRE * who.tall, eye, id: "me" });   // spread s, so that its "tuck" comes along
```

- One move: `move` and `start`. More: `moves: [[when, name, { arm: "L" }], ...]`. Also `speed`, `at: [x, z]`, `arm: "L"` (the other way round), `stay: true` (walk or run on the spot, `go.pace` = metres a second for the floor),
  and `look`, `mood`, `style`, `act` as in `Act.play`. Leave look and mood out: a move brings its own.
- A move starts and ends as somebody who just stands, so moves and the gestures of `Act.play` can follow each other.
- **Twelve sides, one every 30 degrees** (0, 30, 60 ... 180): use these when somebody stands still. The sides in between are only for turning. The head is a full side view from 60 on, at 120 a bit of the eye and mouth is left, from 150 on it is the back.
- Use `Act.play` when somebody must go to a spot, talk or hold a thing (`act`: "drink", "eat", "read", "look", "write", "show"). `Moves` takes `hold` too. Use `Moves` for the big movements it does not have.
- One more movement: a recording from the CMU database, a line in `tools/moves-list.js`, then `node tools/make-moves.js folder --only name --add` (all other moves stay as they are). The steps: `docs/movement-for-a-story.md`, step 3.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. What you may do with it: [THIRD-PARTY.md](THIRD-PARTY.md).

## Sheets, the app and the tools

- `sheets/rig-sheets.html`: `frame(0..3)` = a rig sheet per person, `frame(4..8)` = the formulas, `drawing(who)` = a layered SVG for Figma or Inkscape.
  Change a formula in `src/`, then change its line in `sheets/rig-sheets.js` too. Also `heads.html`, `hand-poses.html`, `hands-at-rest.html`, `feelings.html` (every feeling, front, half and side), `mouths.html` (every talking mouth, the same way).
- `sheets/joints.html`: our people in the arm and leg poses. `frame(0..3)` = shoulders, a person each, from four sides, `frame(4)` = one arm goes up in 24 steps, `frame(5)` = elbows,
  `frame(6)` = sitting, `frame(7)` = jumping, `frame(8)` = one knee bends in 24 steps. Look at it after every change of a shoulder, an elbow, a sleeve, the hips, a knee, trousers or a shoe.
- `sheets/ink-people.html`: for every ink person three sheets (poses, every control at its two ends, the turning points), `frame(0)`, `frame(1)` ..., and the last one with all ink hands and things.
- `sheets/every-side.html`: `side(i)` = one movement from twelve sides, `list()` = their names, `big([[3, 90], [40, -90]])` = these from close by. Look here after every change in the order of arms, sleeves, scarf or collar:
  most mistakes only show from the side or from behind. Zoom in on the hands. A list of mistakes from another AI is a list to check, about one in three is not there.
- A picture with hands or a close-up jumper: always `await Engine.picture(svg)`, never your own `new Image()` (only `app/film.html` has its own, `drawing()`, with the same wait for Safari). A picture from the graphics card: always through `Engine.sure()`. A card now and then gives back an empty one, then a hand or a whole jumper is missing without an error.
- `app/`: the **People maker** (`people-maker.html`) and the **film page** (`film.html`: people, what they do, a backdrop, a video), buttons and sliders for somebody who does not write code. How it runs: [app/README.md](app/README.md).
  Saved people come from outside: check colours and numbers (`clean()` in `app/people-maker.html` and in `app/film.html`) before you put them in a drawing. A new setting goes in both.
- `tools/render.js`: stills, sheets and films (Node 22+, ffmpeg, Chrome; `--software` without a graphics card). `--audio voice.wav` gives a film its sound. It stops with an error when ffmpeg or Chrome fails.
- `tools/check-joints.js`: every joint of every movement, 24 pictures a second. `node tools/check-joints.js wave` = only names with that word, `--prove` = first the poses whose answer we know, `--all` = every single place, `--in ../other-copy` = the movements of another copy.
- `tools/make-moves.js`: recordings (JSON clips) into `src/skeleton/moves-data.js`. `--look name` prints what is in one, `--only name --add` puts in one move and leaves the others alone.
- `tools/talk.js`: a voice file in, the mouths of that line out (`name-words.js`). Needs Rhubarb Lip Sync, which is not in the repo: [docs/talking.md](docs/talking.md).
- `tools/check.js`: the drawing alarm. Ends with 0 when no drawing changed, 1 when something changed, 2 when it could not check.
- `tools/one-file.js`: an example and all its code in one page. `tools/import-blend.py`: a Blender character with bones into `src/skeleton/rig-data.js`.
