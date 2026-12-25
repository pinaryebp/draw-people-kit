# The movement file (format 1)

One JSON for one film: how every bone of every person is turned in every frame, where the person stands, the face, the feet, the camera.
A 3D program only copies it. Nothing has to be guessed or solved.

**A file is made for one body.** Another body needs its own file: `body` and `joints` in the file say whose it is.

Four finished ones, 2 seconds each: [bun-wave.json](examples/bun-wave.json) and [bun-walk.json](examples/bun-walk.json) for our own body, [quiff-wave.json](examples/quiff-wave.json) and [quiff-walk.json](examples/quiff-walk.json) for the 3D body of Quiff (big head, 1.75 m).
## Make one

```
node friends-3d/move.js friends-3d/plans/wave.js --out wave.json                  # for our own body
node friends-3d/move.js friends-3d/plans/wave.js --out wave.json --joints a.json  # for another body: always do this when the lengths differ
node friends-3d/move.js friends-3d/plans/wave.js --out wave.json --who quiff      # the same plan, done by somebody else
node friends-3d/move.js friends-3d/plans/walk.js --out walk.json --who quiff --look new   # for the drawn people of the new look: their joints are found by themselves
node friends-3d/check-move.js                                                     # is all of it right? With --joints a.json: every plan by everybody in that table
```

`a.json` is the table of joints of the other body: "A body with other lengths", below. The script that builds the 3D bodies writes it (not in this repo).

## The whole file

```
{ format: 1, fps: 24, frames: 48,
  people: [{
    name, who,                    who = bun, quiff, long, broad
    body:   which body: ours, or the one from the table
    joints: { "Hips": { start: [x, y, z], end: [x, y, z], parent: "Root" }, ... },   the rest pose this file was made for
    bones:  [names],              the names in q. Their order means nothing: go by name
    q:      { "Hips": [[w, x, y, z], one for each frame], ... },
    at:     [[x, y, turn], ...],  where the person stands in the room
    hips:   [[x, y, z], ...],     how far the hips are from their rest place
    touches: { L: { heel: [0 or 1, ...], ball: [...], toe: [...] }, R: ... },
    face:   { "blink.L": [...], ... },
    sway:   [[left, up], ...],    how far the hem of loose clothes swings behind, metres
    head, hands, tall, checks     sizes and test numbers, not needed to move the bones
  }],
  camera: { picture: [1920, 1080], turn: [...], above: [...], size: [...], at: [[x, y, z], ...], far: [...] } }
```

Every list has one entry for each frame. Entry 0 is the first frame, at 0 seconds; entry `i` is at `i / fps`.

## Units and axes
- **Metres. Degrees** in `at` and in the camera. Turns of bones are **quaternions, w first: `[w, x, y, z]`**, length 1.
- Blender's axes, right-handed: the person **looks to -Y**, **up is +Z**, **+X is the person's own left**. `.L` and `.R` are the person's own left and right.
- 0, 0, 0 = the floor between the feet.
- `q` never flips its sign between two frames, so it can be blended as it is.

## The turns: `q`
**`q[bone][i]` is how the bone is turned since its rest pose, seen in the axes of the person.** Three things it is not: it is not in the bone's own axes, it is not next to the parent, and it does not hold the turn of the person in the room (that is `at`).
All bones in the rest pose: every `q` is `[1, 0, 0, 0]`. The rest pose is in [JOINTS.md](JOINTS.md).

**On an armature.** `B` = the rest matrix of that bone in *your* armature (`bone.matrix_local`, only its turn). So the roll of your bones does not matter, and neither do their lengths:

```
turn of the pose bone = inverse(B) * inverse(q[parent]) * q[bone] * B        (rotation_quaternion)
Hips also moves:        inverse(B) * hips                                    (location)
the whole armature:     place = at x, y, 0      turn round Z = at turn, degrees
```

`parent` is the parent in *your* armature. A bone without a parent, or whose parent is not in `q`: use `[1, 0, 0, 0]` for the parent. This needs bones that inherit the turn of their parent (Blender's normal setting).

**Without an armature**, the place of every joint in the space of the person:

```
place(Hips) = start(Hips) + hips
place(n)    = place(parent) + q[parent] turns (start(n) - start(parent))
in the room = turn that round Z by at turn, then add at x, y
```

**The bones.** 53 joints: those of JOINTS.md, `Root` and `FACE`. And 12 helpers, `Arm0` `Arm1` `Arm2` and `Fore0` `Fore1` `Fore2`, left and right.
- `Fore0` to `Fore2` hang on `Forearm`, `Arm0` to `Arm2` on `UpperArm`, with the same start and end. They share out the twist, so that a wrist does not wring like a cloth: bind the first, middle and last third of an arm to 0, 1 and 2.
- `Forearm` itself only bends; the twist to the hand is in the helpers. **Without the helpers** the joints still stand right, but all of the twist sits in the wrist.
- `Root` never turns. `FACE` turns with the head.

## The place: `at` and `hips`
- `at` = `[x, y, turn]`. Turn 0 = the person looks to -Y (at a camera that stands in front). **Plus = the person turns to their own left**, which is to the right of the picture: 90 = walks to the right.
- `hips` = metres from the rest place of the hips, in the axes of the person, before the turn of `at`. All bobbing and leaning of a walk is in it. Do not add it to `at`.

## The feet: `touches`
1 = that part of the sole is less than 4 mm from the floor. A flat foot that touches stays on its place to within 5 mm a frame.
Nothing has to be done with it: the feet stand already. It is there for shadows, for sound, and to test a body: **when heel and ball both say 1 and your foot slides, the lengths in your file are not those of your body.**

## The face
0 = at rest, 1 = all the way. `.L` and `.R` are the person's own.
**Do not cut off at 0 and 1:** the brows go from about -0.7 to 1.7, a corner of the mouth, a cheek and `mouth_wide` also go below 0, a wide open eye is a `blink` of about -0.25.

| channel | what it does |
| --- | --- |
| `blink.L/R` | 1 = closed. A minus opens the eye wider than normal |
| `squint.L/R` | the cheek pushes the lower lid up; 1 = closed like a hill, a happy eye |
| `lid_droop.L/R` | the outer corner of the upper lid hangs |
| `brow.L/R` | the whole brow, + = up |
| `inner_brow.L/R` | its inner end, + = up (worried) |
| `brow_tail.L/R` | its outer end, + = up |
| `frown` | both brows down and to each other |
| `smile.L/R` | -1 to 1: corner of the mouth down or up |
| `cheek.L/R` | the cheek lifts. Usually 0.8 of the smile on that side |
| `jaw_open` | the jaw goes down |
| `mouth_open` | an open laugh |
| `lip_open` | the lips part, in speech |
| `mouth_wide` | wide, as in "ee"; a minus makes it narrow |
| `lip_round` | round, as in "oo" |
| `lip_press` | closed, as in "m" |
| `lip_bite` | upper teeth on the lower lip, as in "f" |
| `tongue_up` | the tongue behind the teeth, as in "l" |
| `look_x` | -1 to 1 = 22 degrees. + = to the person's own left |
| `look_z` | -1 to 1 = 14 degrees. + = up |

Several can be on at once: add them.

## The camera
It looks at the point `at`. These are the same words as in the flat drawing.
- `turn`: degrees. **Plus = the people look to the right of the picture.** 0 = from the front, 90 = from the side.
- `above`: degrees the camera looks down from above. 0 = level.
- `size`: how many pixels one metre takes at the point `at`.
- `far`: metres from the camera to `at`. 7 is the eye of the flat drawing.

```
the camera stands at  at + far * ( -sin(turn) * cos(above), -cos(turn) * cos(above), sin(above) )
Blender: lens = 36 * far * size / picture width, with a sensor 36 wide that fits horizontally
```

## A body with other lengths
The turns fit any body. But feet and hands would miss their places, so `move.js --joints` puts three things right, and the file is then for **that** body.

**What the table must hold**, in metres, in the size the body really has:

```
{ people: { quiff: {
    joints: { "Neck": { start: [x, y, z], end: [x, y, z], parent: "Chest" }, ... },     all bones of JOINTS.md but Root and FACE
    head:   { metresPerBlenderMetre,                                                  how large the head is
              eyes: [x, y, z]    or    eyeHeight + joints.Head.sheetStart,             the point between the eyes
              chin, topOfHair },                                                      heights. May be left out
    trunk:  { side, front, back } } } }                                               may be left out: from the middle of the chest to the skin of the clothes
```

If something is missing or does not fit together, `move.js` stops and says what. It takes nothing from our own body. Without `trunk` the chest is as thick as Quiff's sweater, next to the width of the shoulders.

What is put right:
- **Feet:** the height of the hips and the length of a step go with the length of the legs. A walk ends on the same spot and begins a little nearer or further.
- **Hands** on the face, the body, a thigh or each other land there again; shoulder and elbow follow. A hand in the air keeps its turns.
- **Not in the skin:** a hand that would sink into the bigger head or the thicker chest is moved out, on to it. An elbow beside the body swings out, 25 degrees at most, but only when the sleeve would press more than 2 cm into the sweater (`SOFT` in `move.js`): a hanging arm simply rests against the body. Head and chest count as round boxes; ears, nose and hair do not count, and one arm does not know where the other one is.
- **Things in the room:** `meet: [{ hand: "R", from: 2, to: 4 }]` in the plan keeps a hand on its place in the room.

The rest pose of arms, legs and fingers may differ a few degrees from ours; that is taken out. **Keep the names, the axes and the pose of JOINTS.md.**

**An arm that no person can make is refused.** `move.js` stops, writes nothing, and says which arm, when, and what to do instead. It looks at the arm of the plan and at the same arm on the other body. For a funny character, on purpose: `funnyArms: true` beside the person in the plan.

## The plan
A small script that says what happens: [plans/](plans/), and with arms and own colours [examples/new-people/](../examples/new-people). The words for a person are those of the flat people. Drawn at once as a film: `node tools/new-film.js plan.js --out film.mp4`.

| word | what it is |
| --- | --- |
| `who`, `x`, `z`, `face` | who, where, looking which way (metres: x to the right, z to us; degrees: 90 = to the right) |
| `plan` | gestures, walking, talking, moods: `Act.play` in `src/skeleton/acting.js` |
| `move`, `moves` | recorded movements: `Moves.play` |
| `keys` | own key poses on top: `Keys.over` |
| `play` | a function `(K, seconds) => ({ at(t) })`, for example with `Keys.walkThen` |
| `meet` | a hand that keeps its place in the room |
| `arms` | the arms of every day by name, with the thing in the hand: below |
| `sits: true` | sits on a chair the whole film, also with arms that hang or hold a cup. `lap`, `knees` and `write` do it by themselves. Not with a walk |
| `funnyArms: true` | lets arms through that no person can make |
| `camera` | `{ turn, above, size, at, far, picture }`, or keys: `[[0, { turn: 0 }], [3, { turn: 35 }]]`. What is left out fits the people in the picture |
| `size` | the picture: `"16:9"`, `"9:16"`, `"1:1"`, `"4:5"` or `[wide, high]`. `camera.picture` wins |
| `look: "new"` | for the whole film: the joints of the drawn people quiff, bun, long, broad, headscarf (`bodies.js` reads them from `src/skin/bodies/`). The same as `--look new`; `new-film.js` always does it. Without it: our own body, or `--joints` |

### Arms by name
`arms: [[second, name, { ...more }], ...]`: from that second on the arms go to a pose of `Reach.EVERYDAY`, over whatever `plan` does. The thing in the hand comes along, as `things` in the film.

- Names: `hang`, `book`, `phone`, `write`, `cup`, `give`, `carry` (a baby), `heart`, `wave`, `lap`, `knees`. Each arm its own: `{ R: "cup", L: "heart" }`. `hang` gives the arms back to the plan: they swing and gesture again.
- `more`: `in` = seconds until the arms are there (0.9), `nod` = degrees the head goes down, `empty: true` = nothing in the hands, `turn: [2, 5]` = turns a page of the book at these seconds, `colour` = of cup, phone or book, `baby: { ... }` = the words of [`src/drawing/baby.js`](../src/drawing/baby.js).
- The baby is there from the first second to the last. A cup that goes from `cup` to `give` stays the same cup.
- A thing in `things`: `{ form: "box" | "round" | "ball" | "baby", size: [wide, deep, high], colour, at: [middle, its left, its back, its up] }`, metres, `at` once or for every frame. `src/skin/things.js` draws it.
- All of it: the first lines of [everyday.js](everyday.js). How a human arm moves: [docs/arms.md](../docs/arms.md).

**Recorded movements** (`move`, `moves`, and `Keys.walkThen`): a film may use them, also a paid one. The file with the movement itself may not be sold. See [THIRD-PARTY.md](../THIRD-PARTY.md). The four examples have none.
