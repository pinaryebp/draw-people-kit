# The drawing alarm

Warns when a drawing changed by accident. Made on 22 December 2026, so that hands and faces never change at random.
The tool is `tools/check.js`. Run it after every change in `src/`, before you commit.

```
node tools/check.js            check everything (one and a half to four minutes)
node tools/check.js --save     the new look is right: keep it as the good one
node tools/check.js --only wave    only what has this word in its name      --list shows all names
```

The app has its own check: `node tools/check-app.js` opens both pages of Toonbox on a phone, a small phone and a computer and tries them (see `app/README.md`). This page is about the drawings.

You need Node 22 or newer and Chrome or Chromium. For `--save`, ffmpeg packs the good pictures about a third smaller; without it they are saved as Chrome writes them.

## What it tells you

| It ends with | It means | Do this |
| --- | --- | --- |
| `ALL THE SAME` (exit 0) | no drawing changed | nothing |
| `ALARM` (exit 1) | a picture, a hand number or a number in the code changed, or a hand rule is broken | open the pictures in `checks/changed/` (left the good one, middle now, right the change in red). You did not mean it: undo your change. You meant it and it looks right: `node tools/check.js --save`, then commit `checks/good/` with your change and say why the look changed |
| `COULD NOT CHECK` or `NOT CHECKED COMPLETELY` (exit 2) | no Chrome, or a good picture or saved numbers are missing. **This is not a pass** | start Chrome, or bring the file back: `git checkout checks/good` |

`checks/changed/` is made new at every run and is never committed.

## What it checks

**1. 121 pictures**, each compared with its good one in `checks/good/`. Every picture is a sheet with named parts, so the report says which part changed.

| Pictures | What is in them | Why |
| --- | --- | --- |
| `people-turned-000` to `-180` (7) | everybody in `People.cast` at 0, 30, 60, 90, 120, 150 and 180 degrees: the head close by, and the whole person under it | every person from every side. A face is only 50 pixels high in a whole person, so the head is drawn again 3.8 times bigger |
| `new-people-quiff`, `-bun`, `-long`, `-broad`, `-headscarf` (5) | the people of the new look at 0, 30, 60, 90 and 180 degrees | the map of a 3D body, its lines and its colours |
| `new-people-arms` (1) | twelve times an arm of every day: book, phone, cup, writing, sitting ..., all five bodies | arms, hands, things, and what covers what |
| `new-people-baby` (1) | a baby in the arms of all five, some half turned | the baby lies between arm and chest |
| `people-turned-left` (1) | the same people turned to the left, each a little further | left is not the mirror of right for hair and clothes |
| `scarf-half` (1) | the woman with the headscarf, half turned to both sides, with a chest that is not turned away | an arm is just on its way from behind the body to the front: its sleeve may not cut the loose end of the scarf, or shine through it |
| `feelings-front`, `-half`, `-side` (3) | every feeling of `Face.FEELINGS`, the head close by | |
| `mouths-front`, `-half`, `-side` (3) | every talking mouth of `Face.MOUTHS`, the head close by | |
| `moves-...` (11) | all recorded movements of `Moves.list`, two in a picture, at a moment in the middle of the movement | a moment in the middle also moves when the timing changes. The people take turns and stand at other angles, also to the left |
| `seats-from-the-side` (1) | sitting down, picking up and the curtsey from the side, in light trousers, the hips and thighs close by | the soft shadow under the seat is so faint that nobody misses it in a whole person |
| `acting-1` to `-8` (8) | 24 gestures of `acting.js`, three in a picture: waving, a hand on the heart or hip, the things a hand holds, walking, and two hands together | |
| `wrists-right`, `-left` (2) | the wrist in five kinds of sleeve, bent back, straight, to the palm and from the back | a cuff is 10 pixels in a whole person |
| `reach-right`, `-left` (2) | the hand on every target of `Reach`, the right arm from the front, the left arm half turned | the shapes that only `hand-rig.js` knows, and where the elbow goes |
| `ink-teyze-1`, `ink-amca-2` ... (60) | every pose of every ink person (`src/ink/`) | a new ink person comes along by itself, once its file is in `SCRIPTS` of `tools/check.js` |
| `ink-hands-1` to `-3` (3) | every ink hand, and every hand with its thing | |
| `hands-1` to `-8` (8) | every hand of `Hand.POSES`, 190 pixels each, in the views of `sheets/hand-poses.html` | in a whole person a hand is 20 pixels: a finger must be big to be seen |

**2. The hands as numbers**, for 76 movements: standing and walking in the four styles, every gesture with each arm, every thing in each hand with what
people do with it (drink, eat, read, write, carry, show), typing, every pose with two hands, and every recorded movement. `Flat.person` tells what each hand does (`seen`), 24 times a second. Four rules:

- every finger joint stays inside `LIMITS` of `hand.js` (the tool reads them from that file);
- a wrist bends 60 degrees or less;
- nothing jumps more than 35 degrees between two pictures 1/24 s apart: no finger joint, not the bend of the wrist, and not the direction of the whole hand
  (where the fingers point, where the back of the hand faces);
- fingers at rest do not move while somebody stands or walks: less than 1 degree (standing still they move 0.45).

The report names the movement, the hand, the second and the number. The same numbers, four times a second, are also kept in `checks/good/hands.json`:
a hand that does something else than before sets the alarm off, even when no rule is broken.

**3. The numbers written in the code**: `Hand.POSES`, `Hand.THINGS`, `People.cast`, `Act.styles` and `Moves.list`, kept in `checks/good/settings.json`.
These must be the same to the last digit. This catches what is too small for a picture: a colour that is 3 steps off, a finger joint that is 2 degrees off.

## Hand rules that are broken today

Nobody may loosen a rule to make the alarm quiet, and `--save` does not accept a broken rule. What a person decides to leave for now goes into
`checks/known-hand-cases.json` (`node tools/check.js --known` writes it). The tool **prints every known case at every run**, and sets the alarm off again when
one gets more than half a degree worse or a new one appears. When a case is fixed, the tool says so: take it out of the file.

On 23 December 2026 there is 1 left (there were 24 the day before; calmer hands, new wrists, smoother movements and an elbow that goes out with a mug repaired the rest):

| Rule | Where | How much |
| --- | --- | --- |
| the whole hand jumps | move "jump", the left hand, at 1.5 s | 38.8 degrees, limit 35 |

No finger joint is outside its limits, and no finger joint or wrist bend jumps.

## How two pictures are compared, and what was measured

A pixel counts as changed when its colour is **not between** the colours of the other picture at that spot and its eight neighbours, give or take 6 steps
(of 255). On a smoothed edge a pixel is always a mix of its neighbours, so smoothing alone cannot count. **12 changed pixels** in a picture set the alarm off.
The numbers are at the top of `tools/check.js` (`LOOK`). `node tools/check.js --measure` measures them again.

The tool always draws without the graphics card, so every computer gives the same pixels. Measured on 22 December 2026:

| What | Changed pixels |
| --- | --- |
| the same Chrome, run again and again (more than ten times) | 0 in every picture |
| Chrome 153, 156 and 159 against each other | 0: the 24 pictures of that day the same to the last bit |
| the good pictures saved by Chrome 159, checked with Chrome 153 and with 156 | 0, and all hand numbers the same |
| the whole drawing moved 1 pixel | 0 to 74 |
| the whole drawing moved 2 pixels | 402 at least, 40 000 for the people |
| both eyes 1.5 units further apart (1 pixel each in the close head) | 182 |
| both eyes 3 units further apart | 1028 |
| one finger joint of the hanging hand 8 degrees more | 186 in the close hand, 13 to 19 in three pictures of whole people |
| the wrist of the wave 12 degrees more | 162 |
| one jumper 8 steps more red | 685 or more, in each of the 14 pictures with that person |
| one wave takes 0.64 s, not 0.58 | 321 |
| the bow 12% faster | 503 |

So between "nothing changed" (0) and the smallest change that a person would see (about 180) there is a wide gap, and 12 lies low in it on purpose.
Each of these accidents was made in a copy, one at a time. All were caught and named. A jumper 3 steps more red and a finger joint 2 degrees more
leave every picture the same; they were caught by the numbers (parts 2 and 3).

Two rough stand-ins for a Chrome that would draw in another way: without any smoothing of the edges, up to 6550 pixels; drawn twice as big and
then the mean of four pixels, up to 1633. The knitting and the hair are full of lines thinner than a pixel, and those do change. No setting was
found that stays quiet for these and still sees an eye that moved. **So: when a new Chrome makes every picture of people change at once and nothing
in `src/` was touched, it is Chrome.** Look at two of them, then `--save`. That did not happen between Chrome 153 and 159.

The good pictures are WebP without loss: about 9 MB for all 121. After packing, the browser reads each one back and compares every pixel with what it drew.

## Weak spots

- A picture shows one moment. A change between two moments shows only in the hand numbers, and those do not know the legs, the trunk or the face.
- Feelings and talking mouths are drawn one at a time. What lies between two of them is not checked.
- `src/close-up/` (behind a table), the sheets and the app are not checked. People made with `People.make` (other bodies, other clothes) are not in the pictures.
- The hand rules use what `Flat.person` says about a hand. For typing, the hand is placed by the phone, and the wrist number is the one from before that.
- The time: 87 to 110 seconds were measured, with three browsers, and 229 on a computer that was busy. Before, with 24 pictures, it was 55 to 79 seconds with four browsers, on a computer with 32 cores that was very busy with other work. The hands are the slow part:
  without a graphics card each one takes about a second. `--parts 8` uses more browsers.

## The lost graphics card

`node checks/lost-card.mjs` (10 seconds) takes the graphics card away on purpose and looks if the hands come back. Run it after every change in `src/drawing/engine.js`, or in how `hand.js` and `jumper.js` make their pictures.
It ends with 0 = good, 1 = empty hands, 2 = could not check. `node checks/lost-card.mjs ../other-copy` tests another copy.
