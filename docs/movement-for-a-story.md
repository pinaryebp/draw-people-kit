# A movement that fits the card

You are not tied to the movements that are ready. They are the start. Go down these four steps and stop at the first one that says what the card says:

1. **Pick** the closest ready movement. 2. **Mix and re-time** it. 3. **Add** a real recorded one. 4. **Make your own pose**, inside the limits of the joints.

Most cards are finished after step 2.

## 1. What does the card say?

Write one line first: *who feels what, and what changes*. "She reads a message and is happy" has a before, a moment and an after. A movement without a change says nothing.
Then pick:

| The card says | What fits | From |
| --- | --- | --- |
| tired | `stretch and yawn`, then mood `sleepy` | `Moves` |
| surprised | mood `surprised` in .2 s, `tiptoe`, then `cheeks` | `Act` |
| says no | a small head shake (`look` as a function), then `cross` | `Act` |
| reads a message | `hold: "phone"`, then `look` up and mood `happy` | `Act` |
| waits | `fold`, looks to one side and to the other, a bit of `doubt` | `Act` |
| shows a thing | `hold` and `show`, a small `nod` | `Act` |
| gives a thing | an own pose, see step 4 | own |
| laughs with a friend | `laugh` two times, mood `laugh`, the look goes to the friend | `Act` |
| says hello | `wave hello` | `Moves` |
| says thank you | `hearts` and `nod` | `Act` |
| does not know | `shrug` with mood `doubt` | `Moves` |
| good news | `hooray`, then `clap` | `Moves` |
| is proud | `cross`, `chin`, mood `soft smile` | `Act` |
| is sad | mood `sad`, the look goes down, `fold` | `Act` |
| shows the way | `show the way` | `Moves` |

`Moves` = recorded, for the whole body. `Act` = made by code: it can walk, hold, talk and look at the same time. All names: `Moves.list`, and the top of `src/skeleton/acting.js`.

The same table as plans. Copy a line and give it to `Act.play`, or to `Moves.play` when it has `moves`:

```js
const MOMENTS = {
  "tired":           { moves: [[.4, "stretch and yawn", { speed: .8 }]], look: [[0, 0], [3.4, 0, -14]], mood: [[0, "sleepy", { size: .5 }], [.8, { jaw_open: .95, lip_part: .6, blink: .97 }], [2.2, { jaw_open: 0, lip_part: 0, blink: 0 }], [3.2, "sleepy"]] },
  "surprised":       { look: [[0, -25], [1.2, 0]], act: [[1.35, "tiptoe", { size: .6 }], [1.5, "cheeks", { for: 2.4 }]], mood: [[0, "calm"], [1.25, "surprised", { in: .2 }], [4.4, "happy"]] },
  "says no":         { look: [[0, t => t > 1 && t < 2.5 ? 24 * Math.sin((t - 1) / .75 * 2 * Math.PI) : 0]], act: [[2.6, "cross", { for: 2.4 }]], mood: [[0, "calm"], [.8, "sad", { size: .4 }], [2.8, "calm"]] },
  "reads a message": { hold: "phone", look: [[0, 0], [3, 0, 2]], mood: [[0, "calm"], [3, "happy"]] },
  "waits":           { rest: "loose", look: [[0, 0], [1, 38], [2.6, 0], [3.4, -36, 6], [5, 0]], act: [[.6, "fold", { for: 5 }]], mood: [[0, "neutral"], [3.4, "doubt", { size: .6 }]] },
  "shows a thing":   { hold: { R: "apple" }, look: [[0, 0]], act: [[1, "show", { arm: "R", for: 2.6 }], [2.4, "nod", { size: .6 }]], mood: [[0, "calm"], [1, "happy"]] },
  "laughs with a friend": { look: [[0, 40], [2.4, 0], [3.4, 40]], act: [[1, "laugh"], [2, "laugh", { size: .7 }], [3.5, "nod", { size: .6 }]], mood: [[0, "soft smile"], [.8, "laugh"], [3.4, "happy"]] },
  "says hello":      { moves: [[.6, "wave hello"]], act: [[3, "nod", { size: .6 }]] },
  "says thank you":  { look: [[0, 0]], act: [[.8, "hearts", { for: 2.4 }], [1.5, "nod"]], mood: [[0, "calm"], [.8, "happy"]] },
  "does not know":   { moves: [[.8, "shrug", { speed: .8 }]], mood: [[0, "calm"], [.9, "doubt"], [3.6, "soft smile"]] },
  "good news":       { moves: [[.6, "hooray"], [3, "clap"]] },
  "is proud":        { look: [[0, 0, 4]], act: [[.8, "cross", { for: 4 }], [1.6, "chin", { size: .6 }]], mood: [[0, "calm"], [.8, "soft smile"]] },
  "is sad":          { look: [[0, 0], [1, -12, -20], [4, 0]], act: [[.8, "fold", { for: 4.4 }]], mood: [[0, "calm"], [.8, "sad"]] },
  "shows the way":   { moves: [[.6, "show the way", { speed: .8 }]] },
};
```

- The friend who laughs along gets the same plan with the look to the other side (`-40`) and everything .3 s later. Two people who move in the same picture look like a machine.
- Every new `look` brings a blink. For a head shake that keeps the eyes shut, so there the look is **one** function of the time.
- A `look` past about 40 degrees shows a side face. For "waits" stay under it.

## 2. Mix and re-time

| You want | You write |
| --- | --- |
| slower, heavier, older | `speed: .8` on a move, `style: "calm"`, `walk: { pace: 1.2 }` |
| smaller, shyer | `size: .5` on `nod`, `tilt`, `laugh`, `tiptoe`, `chin`; `smallwave` in place of `wave`; `size` on a mood |
| shorter or longer | `for: 1.5` (seconds) on a pose that is held, `times: 2` on `wave`, `smallwave` and `clap` |
| the other arm | `arm: "L"`, for two hands together `mirror: true` |
| another person | another `rest`, `style` and `tune: { seed: 7 }` |
| another meaning | the same movement with another `mood` and `look`. This changes most |

Order in time: the eyes go first, the body .1 to .3 s later, the feeling arrives with the body and stays longer than the movement. Leave half a second of nothing before and after.

Three traps, all of them measured:

- **Two moves may not overlap.** The second one cuts the first one off in one picture. `Moves.play(...).runs` gives the `end` of each: start the next one after it.
- **An `act` during a recorded move does nothing to the arms.** Put it before or after. Mood and look do work during a move.
- **A recorded move can not be cut shorter in a plan**, only made faster. A shorter piece is a new line in `tools/moves-list.js` (step 3).

`Moves` does not walk to a place first. `Keys.walkThen` (`src/skeleton/keys.js`) lets somebody walk in, stand, and then do recorded moves:

```js
const go = Keys.walkThen(who, { from: [-1.6, -.4], to: [0, 0], start: 0, face: 0 }, [[0, "wave hello"]], 8);   // [seconds after they stand, name]
const s = go.at(seconds);     // like every other one. go.stands = the second when they stand
```

A fifth word, `{ mood, look, hold ... }`, counts for the whole time. What it does for you: place, turn and pose glide over together, and only after the last foot has landed. A hard cut there made the hands jump 11 cm and the feet 3 cm.
Mixing only the pose made the whole person jump 10 to 13 cm in one picture. So the feet take one very small step each, or they slide.

## 3. Add a real recorded movement

When the body must do something none of the 22 do (lift a box, slip, dance another dance): people have done it with markers on, in the CMU Motion Capture Database, `mocap.cs.cmu.edu`.

**The licence, short** ([THIRD-PARTY.md](../THIRD-PARTY.md)): films, apps and games are fine, also paid ones. Never sell the movement data or a pack of moves. The lines of credit go into the description of the film. The recording itself never goes into the repo, only our turned-over numbers.

1. Find a clip on their site where the person stands still first and last, does **one** thing, and stays with the front to us.
2. Put it in a folder **outside the repo** as `clipname.json`: `{ fps: 24, frames, joints: [...], pos: { hip: [x,y,z, x,y,z, ...], ... } }`. y is up, z comes to us, the leg of that person = 1.
   The tool reads `hip hipL hipR neck head`, and `sh el wr ankle toe` with `L` and `R`. **The program that turns a CMU file into this is not in the repo.** You have to write it, or ask for the folder with clips.
3. Write a line in `tools/moves-list.js`. The smallest one that works: `"lift": { title: "Lift a box", clip: "clipname", at: [12, 84], stand: [0, 10], feet: "stand" }`.
   `at` = first and last picture you use, `stand` = pictures where they only stand, `feet: "stand"` = both feet stay. The other words (`rate` for the speed, `maxBow`, `palm`, `play` for mood and look ...) are explained at the top of `tools/make-moves.js`.
4. `node tools/make-moves.js folder --only lift --add --look lift`. `--add` leaves all other moves as they are, letter for letter. `--look` prints when the feet stand.
5. `node tools/check-joints.js lift`, then look at it as below, and tune one number at a time.

What a recording needs from us (fingers, face, feet, too deep bends): [recipe.md](recipe.md), "Recorded movements".

## 4. Your own pose

Read [joints.md](joints.md) first: "Five rules" and "Writing it in our skeleton". Then copy `examples/own-movements.html`: somebody lifts a box with a few key poses.

**The whole body: `Keys.over`.** A plan moves the person, and your keys go on top. A key says a second, what changes, and how it gets there. The arms, the knees and everything in between come by themselves:

```js
const go = Keys.over(Act.play({ size: who.tall, walk: { face: 40 } }, 6), [
  [1.0, {}],                                                                                               // from here on
  [1.8, { hips: [0, -.13, -.38], back: [48, 0, 0], hands: { L: [.17, .38, .36], R: [-.17, .38, .36] } }], // down to the box
  [3.0, { hips: [0, .03, 0], back: [-8, 0, 0], hands: { L: [.17, .29, .98], R: [-.17, .29, .98] } }, "out"], // up with it
  [4.5, { free: true }],                                                                                   // and the plan has them again
], 6);
```

- Places are metres, always [to their own left, to their front, up]. Say where the **hand** must be, never guess the angle of an arm.
- What a key leaves out stays as in the key before. `null` for `hands` gives the arms back to the plan.
- `go.missed` must be empty: it names the hands that could not get there. Then ask the joints (see "Check it").
- A few keys that matter are better than many: before, the lowest point, a moment to get hold of it, up, the weight that comes after.
- The words of a key (`head`, `elbow`, `open`, `foot`, the ways to go) are at the top of `keys.js`.

**One arm only.** Start from a pose the code already gives, change as few bones as you can, and glide in and out with `Keys.mixPose`. Here somebody holds out an apple:

```js
const HOLD_OUT = { "UpperArm.R": [61, -34, -10], "Forearm.R": [30, -9, -5.5] };   // [forward, out, twist], degrees
const giver = { hold: { R: "apple" }, look: [[0, 38], [2.6, 38, 4]], act: [[1.7, "nod", { size: .6 }]], mood: [[0, "calm"], [1, "happy"]], walk: { face: 50 } };
function holdOut(s, t, from = 1, to = 3.4) {          // s = go.at(t)
  const w = Keys.soft(from, from + .7, t) * (1 - Keys.soft(to, to + .7, t)), goal = { ...s.pose };
  for (const n in HOLD_OUT) goal[n] = { ...goal[n], go: HOLD_OUT[n] };
  const pose = Keys.mixPose(s.pose, goal, w); pose.Free = { ...pose.Free, R: 1 - w };   // 0 = my arm, not the ready one for this thing
  return { ...s, pose };
}
```

- **With a thing in the hand the drawing moves that arm by itself.** `pose.Free` switches that off (0). Without that line the numbers are right, `Rig.where` says so too, and the picture does not change at all.
- **Turn the person half to the side** (`face: 50`). An arm that points straight at us has no length in the picture.
- Do not guess the angles. `Keys.reach(pose, "R", [left, front, up])` gives them for a place of the hand: `{ upper, fore, miss }`. `Joints.wrong(pose)` says what hurts.
  `Rig.where(pose, "Hand.R")[0].at` tells where a hand is now (x = their left, y = **behind** them, z = up). The two lines above put it about 45 cm in front and 1.16 m high.
- The upper arm goes, the forearm follows, the hand comes last. For a big gesture give each bone a start .07 s later than the one before.

## Check it

**The joints, without a picture.** Ready moves and gestures: `node tools/check-joints.js`. It does not know your plan, so ask for your own. Save this outside the repo and run it with `node`. Nothing printed but "checked" is good:

```node
const { Rig, Act, Moves, Keys, Joints } = require("/path/to/draw-people-kit/tools/check-joints.js");
Rig.ready.then(() => {
  const go = Act.play({ style: "calm", look: [[0, 0]], act: [[.8, "hearts", { for: 2.4 }], [1.5, "nod"]] }, 6);   // your plan, without moods by name: they need the page
  let before;
  for (let i = 0; i < 6 * 24; i++) {
    const pose = go.at(i / 24).pose, now = Joints.measure(pose), bad = [...Joints.wrong(pose), ...(before ? Joints.quick(before, now, 1 / 24) : [])].filter(r => r.impossible && !r.body);
    for (const r of bad) console.log((i / 24).toFixed(2), r.side || "", r.joint, r.movement, r.angle ?? r.speed);
    before = now;
  }
  console.log("checked");
});
```

Two names come up now and then for one single picture and are harmless in the drawing: `arms` with 2 cm when crossed arms open again. With `Joints.jumps` (the big check uses it), `twist` at the turning point of `wave hello`. Everything else: change the plan.

**The whole film, without a picture.** `node tools/check-film.js my-card.html` reads every picture of your page in a minute: hands that jump, forearms that are only a stub, palms that flip, heads that turn too fast. It says when, who, and how to repair it. It runs the scripts of the page on your computer, so only check pages you made or trust. Also for a plan without a page: `{ "seconds": 6, "people": [{ "who": "bun", "act": [[1, "clap"]] }] }` in a `.json` file.

**The pictures.** Copy `examples/start-here.html`, add `moves-data.js` and `moves.js` after `acting.js` when you use `Moves`, put your plan in, and draw it with the `s` spread: `Flat.person(who, { ...s, x: ..., y: ... })`. Then:

```
node tools/render.js my-card.html --stills 0,12,24,36,48,60,72,84 --columns 4 --out look.jpg
node tools/render.js my-card.html --stills 24,26,28,30,32,34 --columns 6 --out close.jpg --crop 700:700:550:150
```

The first strip is the story, two pictures a second. The second one is the quickest half second, every second picture. **Open both and look at every picture**, one question at a time:

1. Cover the text of the card. Do you still know what it says? If not, change the look and the mood before the arms.
2. Every hand: five fingers, thumb on the right side, not inside the body, not over the face, not cut off by the edge. Arms go wide in `stretch and yawn`, `hooray`, `shrug` and `show the way`: leave 1 m on each side.
3. Feet: flat, on the same spot in all pictures where they stand.
4. Does anything appear in one picture and is gone in the next?
5. Eyes: are they shut in the picture that matters? Then move that `look` by a quarter of a second.

You saw stills. Say so, and let a person watch the film.

## What it can not do yet

- **Give a thing from one hand to another.** A thing belongs to one hand of one person. Hold it out, cut to a close view, and start the next picture with it in the other hand.
- **Touch somebody else**: hug, shake hands, an arm round a shoulder. Nothing knows where the other body is. `high five` meets the air.
- Sit on a sofa, lie down, kneel, climb stairs, or walk backwards a long way. `sit down` sits on one stool and stands up again.
- Shake the head by name: use the `look` function from the table. No crying, no tears.
- Point with one finger, as a whole person: `show the way` is an open hand. One pointing finger is only in the close view (`examples/hands-on-a-table.html`).
- Walk with a recorded gesture. `Act` gestures do go with a walk.
- Pick up a thing by itself: the page draws it on the floor until the hand has it (`examples/real-moves.html`).
