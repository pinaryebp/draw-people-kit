# Hands and arms

Learned on 22 December 2026 with photos and videos of real hands beside the drawings. Each rule fixed something a very good art
director saw. The code: `src/drawing/hand.js` (every hand), `src/close-up/` (sleeves and finger movement behind a table).

## 1. Whose hand is it, and which side do we see?

- Name it as the character would: a person who faces us has their **right** hand on the **left** of the picture. `side` is theirs.
- Say where the fingers point (`f`) and where the back of the hand faces (`d`). x right, **y up**, z towards us. The thumb then
  lands on the correct side by itself.

| You want | f | d |
| --- | --- | --- |
| palm to us, fingers up (hello, fright) | `[0, 1, 0]` | `[0, 0, -1]` |
| back of the hand to us, fingers up | `[0, 1, 0]` | `[0, 0, 1]` |
| flat on a table in front of them | `[0.07, -0.7, 0.66]` | `[0, 0.66, 0.75]` |
| flat on a table, pointing to the right | `[0.82, -0.34, 0.5]` | `[0.12, 0.85, 0.55]` |
| pressing or pointing to the right | `[0.94, -0.1, 0.3]` | `[0.1, 0.9, 0.42]` |
| pointing to the right, with `pointSide` | `[0.95, 0.1, 0.22]` | `[-0.08, 0.88, 0.46]` |
| fist under the chin, fingers to us | `[0.26, 1, -0.08]` | `[-0.22, -0.1, -1]` |

For the other direction, turn the sign of x in both `f` and `d`.

## 2. A young hand and an old hand

A young hand quickly looks old, or like bones. The signs of age:

| Young (default, `age: 0.08`) | Old (`age: 1`) |
| --- | --- |
| soft round gaps between the fingers | dark lines running down the back of the hand |
| straight fingers that get narrower | bumpy joints |
| faint knuckle lines | wrinkles on every joint |
| flesh bends in a curve | sharp corners, like a skeleton |

**Knuckles stay quiet.** No line, no spot and no dark patch on a knuckle, at any age under old. A fist has one soft ridge, not four balls.
`knuckles` says how much they show: 0 = a child, .1 = the standard, .4 = an old hand, 1 = every bump and line. Leave it out and it follows `age`.

- A line belongs only where one shape lies over another: finger on finger, thumb on fingers. It is thin, a dark tone of the skin (never the ink), and ends in a point.
- The back of a fist has three short soft folds *between* the fingers. A child has none.
- The wrist: a small soft bump on the side of the little finger (`bone`, .6 is the standard, 0 for a child), and one or two faint creases on the palm side.
- See them side by side: `sheets/best-hands.html`, page 7. Closed and open hands from eight sides: pages 8, 9 and 10.

- `slim: 1` is a real slim hand, `0.55` suits a cartoon man, `0` is thick and simple.
- Cartoon hands are big: for a head 290 units tall, use `unit: 84` to `90` (one palm).

## 3. Poses

- `point` = straight finger, seen from the front. `pointSide` = pointing sideways at something. `press` = arched finger that touches a
  thing. In the last two the other fingers curl loosely, never a tight fist. In `point` they are folded, and the thumb lies on the middle finger.
- **Fist, seen from the fingers:** wide and short, four round loaves, no nails, thumb across. `fist` for `slim` 0.55, `fistSlim` for 1.
- **The thumb of a fist lies ON the fingers.** From the palm a thumb that floats in the air looks right, so look at `fist`, `point`, `peace`, `ok` and at counting from the side too (`sheets/hand-rig.html`).
  Two causes of a floating thumb: its middle joint hardly bends, or the fingers fold less than 80 degrees at the knuckle, so nothing is there to lie on. Thick fingers need another thumb
  than slim ones: `HandRig.pose("fist", slim)`, see part 9.
- `ok` = the tips of thumb and index finger meet round an open hole, the other three stand up. It reads best from the side of the thumb. In some countries it is rude: [body-and-feelings.md](body-and-feelings.md).
- **Resting:** the fingers fan out with real gaps. Flat on a table the tips land about 1.5 x `unit` below the wrist (120 units), so make
  the table top at least 200 units deep.
- To touch something exactly: `const tip = Hand.joint(pose, 3, view); wrist = [target[0] - tip[0], target[1] - tip[1]]`.
  Give `joint` the same `unit`, `slim`, `age` and `side` as the drawn hand, or the tip misses.
- **Limits.** The code never bends a joint further than a real hand can: knuckle 95, middle 112, tip 80 degrees. The tip joint cannot bend
  alone, it follows the middle one (about three quarters of it). Each finger and the thumb have their own limit sideways. In a fist the tips bend 80.
- **A pose you do not have:** ask for one phone photo of a real hand and put your drawing beside it. One round with a photo beat five
  rounds of guessing. Do not keep or publish the photo; there may be a home in the background.

## 4. Arms and sleeves behind a table (`src/close-up/`)

- Never tubes pinned on a chest. Shoulders slope down from the neck and the arm grows out of the body: `src/close-up/jumper.js` does it.
- Sizes at `scale` 1: upper arm 214, forearm 252, shoulders at x +-130 and 58 above `origin`. The picture reaches 330 units from `origin`
  and grows along with a longer reach. A plain jumper needs the colours base, dark, light, stitch, cuff, cuffDark, cuffLight, seam and crease.
- You only choose shoulder, elbow and wrist in the picture. The bones keep their length, so an arm that looks short leans towards us.
- **Keep elbow and wrist at least 50 units apart in the picture**, on every frame of a movement. Closer, and the arm becomes a pipe
  that points at us and the sleeve spins. When they must swap sides, let the wrist
  pass low and the elbow high: elbow on a `Motion.curve` over a point 70 units above its place, wrist over a point 120 units to the side.
  `examples/hands-on-a-table.html` has working numbers.
- **Reach to the side = the elbow goes out too.** An elbow in front of the belly with the forearm going outward looks like an arm that grows
  out of the stomach, even where the numbers in 3D are still possible. The elbow lies 20 units or more past the shoulder, 70 to 100 for a
  pointing arm, and you see a gap between the arm and the body. No room for that? Move the person or the thing, never the elbow.
  `Jumper.draw` stops on this, and on an arm longer than its bones, and says which arm (`Jumper.wrong(arms)` gives the same as a list).
  The rule is a bit too strict for a normal wave with the elbow at the side. Looked at it and it is right? `Jumper.draw(arms, { anyway: true })`.
- Elbows that lean on a table: put them about 20 units below the back edge of the table.
- Sleeve edge: over the wrist when the arm is seen from the side, behind the hand when the arm comes towards us. `dress` decides this
  and fades slowly from one to the other. A dark spot beside the wrist: turn `f` closer to the line of the forearm.
- A cuff has the colour of the jumper. A white one looked like a bandage.
- Order of the picture: room, body (`behind`), neck and head, table, arms and hands (`front`). A scarf or long hair goes right after the body. Cut the body at the table with `bottom`.

## 5. Shoulders, armpits and elbows of whole people (`src/drawing/flat.js`)

Everything here is worked out from the pose, so it is right in every movement. Test page: `sheets/joints.html`.

**The shoulder**

- One outline: from the collar over the top of the arm to the cuff, and from the armpit down the side of the body. No round cap that shows as a bump.
- The shoulder goes up with the arm and comes closer to the neck. The collarbone turns up to 27 degrees, most of it after the arm is level.
  What the pose has already lifted counts: a recorded movement is not lifted twice.
- The scarf and long hair lie on the shoulder, also when the arm is up. The loose end of the scarf covers the line of a hanging arm.
- The knitting of the sleeve runs up to the collar. If it stops at the shoulder, the arm looks pinned on.
- Somebody who leans forward: "next to the body" is measured across the body as it leans, not across the picture, or the shoulder gets a step at 45 degrees.

**The armpit**

- It sits about 2.2 sleeve widths under the collar. When the arm is level or higher: 1.7.
- An arm that hangs: a thin line between arm and body that starts at nothing and gets a little thicker. No hole, no dark wedge.
- An arm that goes up: the corner opens and gets rounder, and the side of the body runs into the sleeve in one long line. The sleeve is widest there.
- Two or three short folds that point at the armpit are enough. More looks old.
- Everything that touches the side of the body follows `trunk`, the soft line that we draw, not the points it is made from. With a narrow waist the two are millimetres apart, and that shows as a knob.

**Where the arm points**

- To the front: the upper line starts under the collar, inside the body, not at the edge.
- At us: a round sleeve end, the ring of the cuff, the hand. No ball at the shoulder.
- Away from us (seen from behind): a round sleeve end, and the hand looks out behind it. The round line of the shoulder lies over the sleeve.
  The arm is drawn level there: the camera looks down a little and would lift its far end above the shoulder like a ball.
- A sleeve that is short in the picture keeps its knitting: a small upright field of stitches, like the ones of the body. Without it the end is a bare patch and looks like a ball.
- Seen from the side, the arm on the far side comes out from behind the chest.
- Up beside the neck: the arm keeps its own line down to the collar. It only joins the collar where the collar is next to it.

**The elbow**

- Outside a real corner with a small round tip, inside a sharp crease. The tip is rounder when the arm bends less.
- When the forearm points at us there is no corner to see: the outer edge of the upper arm stays straight up to the round end.
- Less than a third of the forearm in the picture looks like a stub. For the acts the elbow then turns round the line from shoulder to hand (`Act.ELBOW`): the hand stays on its place, the elbow goes out.
- One or two short lines from the crease towards the corner, only when the arm bends more than about 50 degrees.
- An arm that is almost straight has no corner and no fold there.

**Checking**

- Look at all twelve sides, with the scarf and with long hair. The scarf finds most faults.
- Draw an arm from hanging to straight up in 24 steps, to the side and to the front, and compare neighbours. No line may come or go at once: every rule fades in over 20 to 30 degrees.

## 6. How hands move

| Moment | What real hands do | Code |
| --- | --- | --- |
| lifting | the wrist goes up first, the finger tips leave last | `arch` up, then move |
| landing | the finger tips touch first, then the hand settles and spreads | move, then `arch` to 0 |
| making a fist | knuckles fold first with straight fingers, then the curl; little finger leads, thumb last | `fold` |
| walking fingers | one tip stays planted, the other bends and steps; small stops | `walk` + `reach` |
| tapping | slow lift, quick drop, neighbours follow a little | `lift(pose, taps(T))` |
| arm comes towards us | the hand leans along with it | `lean` |
| stroking a cat | flat with the fingers together, then the finger tips close softly to the thumb, the hand lifts and opens again | `mix(POSES.stroke, POSES.gather, t)`, see `examples/stroke-a-cat.html` |
| holding a card | thumb below, two fingers on top, ring and little finger loose; it sticks out past the finger tips | `POSES.pinch`, `thing: "card"` |
| typing | fingers behind the phone, the thumbs over the screen | `POSES.type`, `POSES.tap`, `thing: "phone"`; the second hand gets `ghost: true` |
| holding anything else | see part 7 | `POSES[Hand.THINGS[name].grip]` |

- Wrists travel on curves, slow start and soft landing, never in a straight line. Fingers arrive a little later than the wrist.
- A planted finger that slides looks like a skate. Solve it again on every frame with `reach`.
- Every frame is a function of time only. Then any frame can be drawn alone, and the film can be made in parallel.
- For a loop, let every wave fit a whole number of times into the film.

## 7. Holding things

The thing is drawn together with the hand, so fingers and thumb go in front of it and behind it by themselves. See `images/holding.jpg`.

| Thing | Pose | How a real hand does it |
| --- | --- | --- |
| `cup`, `mug` | `wrap` | it lies slanted in the hand, four fingers round it, the tips just show, the thumb goes up along the other side. The handle of a mug stands free on the finger side, nobody holds it |
| `mugByHandle` | `mugHandle` | three fingers go through the handle and the index finger carries it, the little finger lies bent under it, the thumb presses on top. The mug does not touch the palm |
| `phone` in one hand | `onePhone` | the back lies on the fingers, the thumb along one edge, three finger tips round the other |
| `book` | `book` | the back of the book in the hand, four fingers flat behind it, the thumb on the cover |
| `openBook` | `openBook` | the hand under the fold, three fingers spread behind it, the thumb and the little finger in front keep the pages open |
| `pen` | `pen` | between the tips of thumb, index and middle finger; it rests on the index finger. The ring and little finger bend under it and carry the hand on the paper. The tip is below the hand, on the side of the paper |
| `bag` | `hook` | the arm hangs. Four fingers make a hook: the knuckles bend a little, the middle joints most. The handles hang straight down from it, like a letter A. The thumb hangs loose beside them |
| `apple` | `ball` | in the finger tips and the thumb, not in the palm |

- On a person: `hold: "mug"` in the plan, see part 8. Only a hand: `Hand.image(Hand.POSES.wrap, wrist, { thing: "mug", ... })`.
- **Everything stands upright.** A cup, a phone, a book and an apple lie turned in the hand: 40 degrees, a mug by its handle 28, a book 50, an open book 73. So the fingers point about 40 degrees up and
  the wrist stays relaxed. `Hand.hold(pose, thing).tall` is the side that looks at the sky; `flat.js` turns the hand until it does.
- A cup leans 12 degrees towards us, or we never see what is in it. A phone and a book stand up only when the forearm comes up; in a hanging arm they hang along with the hand.
  Who shows a phone turns the screen to us, who shows a book turns the cover.
- **The bag** always hangs straight down. The hand draws only the handles; the body of the bag is a soft shape in `flat.js`, right below it.
- The fingers touch the thing: not in it, not above it. Measure it with `touch()` in `sheets/hand-poses.html`. All grips are within about 2.5 mm,
  only the ring finger of a broad hand lies 4 mm in the handle of a mug, where nobody sees it.
  The ring and little finger do not touch the pen, they lie under it. A very slim hand (`slim: 1`) has a little more air.
- A new thing: its size in `THINGS`, its shape in `thing()` in the shader, where it sits in `GRIP`, the fingers in `POSES`. Then look at it from six sides with `things()`,
  and also from the angles in between (60 degrees and 300) and in several sizes. At one size in a hundred a side seen slantwise was full of false dark lines: the line shader
  compared two spots that were not equally far away. Now they lie on whole pixels.
- A gap between a finger and a thing that is thinner than the outline gets a thin line, not a black spot.

## 8. People who hold something

Say what somebody holds, and the arm, the wrist and the grip come by themselves. Example: `examples/holding-things.html`.

```js
Act.play({ size: who.tall, hold: "mug", act: [[1, "drink"], [5, "look"]] }, 8)      // a name alone is the right hand
Act.play({ size: who.tall, hold: { L: "bag" }, walk: { from: [-3, 0], to: [2, 0] } }, 8)
Flat.person(who, { ...where, pose: Rig.stand(0), hold: "open book" })                 // without acting: a still person
```

| `hold` | With no `act` | What you can add |
| --- | --- | --- |
| `"mug"`, `"cup"`, `"mug by handle"` | carried in front of the body. `"mug"` = the hand round it. For drinking take `"mug"`: by the handle the elbow comes up as high as the shoulder | `"drink"`, `"look"`, `"show"` |
| `"apple"` | carried | `"eat"`, `"look"`, `"show"` |
| `"open book"` | in both hands, the person reads. `{ L: "open book" }` = in one hand | a `look` lifts the eyes from the page |
| `"book"`, `{ L: "phone" }` | hangs down with the arm | `"read"`, `"show"`, `"carry"` |
| `"phone"` | in both hands, the thumbs type | a `look` lifts the head |
| `"pen"` | writes on a table. The other hand rests beside the paper | `[0, "write", { on: .95 }]` = how high the paper lies, in metres. Give the drawing of the table to `Flat.person` as `table` |
| `{ L: "pad", R: "pen" }` | writes on the pad | |
| `"bag"` | hangs straight down and swings a little with the steps | |

How it works, and what went wrong first:

- **The thing leads.** First we ask where the thing must be: a mug at the lips, a book before the eyes, the tip of a pen on the paper. Then where the hand is that holds it so. Then the elbow,
  which hangs down as low as it can. Turning the arm first and hoping that the mug meets the mouth does not work: every person is a little different.
- **A mug tips only when it is near the mouth.** It tips together with the head, and the wrist stays under 55 degrees. The limit for a wrist that holds something is 60.
  By the handle the wrist comes close to its limit on the way up (60, `tools/check.js` warns above it), and the elbow comes up to the height of the shoulder.
  To look into it, the mug stays lower than one with the hand round it, or the wrist bends too far.
- **The hand turns the short way**, around one line. With a separate turn for the fingers and for the back of the hand, a phone made a somersault while the arm came up.
- **The fingers never change on the way.** One grip for the whole film. Only the thumbs of somebody who types move.
- **An open book looks at the reader.** So from the front we see the cover and the backs of the hands, and from behind the shoulder we see the pages. That is right, also when it hides the drawing on the page.
- **A bag is a small pendulum.** It feels how the hand speeds up, swings about 9 degrees both ways and is quiet again a second after the last step.
- **From behind**, the body hides what is in front of it. For a hanging arm the shoulder decides, for a raised arm the hand. A thing is never half see-through.
- **On its way to the mouth** a mug passes in front of a headscarf, not behind it.
- **Drink with the hand that is further from us.** The near hand covers the mouth and the mug. A person who looks to the right of the picture takes the left hand.
- Who holds something with the right hand waves with the left. `{ arm: "R" }` waves with the thing in the hand.
- A new thing people can use: a line in `USE` (`acting.js`): which thing, how many seconds, how far the eyes go down. Where it has to be: the block `USE` in `flat.js`.

## 9. The hand rig: a hand you can move (`src/drawing/hand-rig.js`)

`hand.js` draws a hand from numbers. The rig finds the numbers. Without code: open `examples/hand-rig.html` and pull the dots. In code:

```js
const slim = 0.55, pose = HandRig.pose("fist", slim);                                   // a name, and how thick the hand is
Hand.draw(pose, HandRig.view({ turn: 180, side: "L", slim }));                          // a left hand, the palm to us
Hand.image(pose, [400, 300], { ...HandRig.view({ turn: 180, slim }), unit: 84 });       // the same as SVG, the wrist on this spot
HandRig.between(HandRig.pose("open", slim), pose, 0.5);                                 // half closed: the fingers first, the thumb last
```

- **From which side:** `turn` 0 = the back, 90 = the side of the thumb, 180 = the palm, -90 = the side of the little finger. A left hand uses the same numbers, its picture is the mirror.
- **The wrist:** `bend` -65 to 75 (+ = to the palm), `sideways` -32 to 20 (+ = to the thumb). The arm stays where it is, the hand moves on it.
- **Pull a joint:** `HandRig.pull(pose, 3, [x, y], { turn: 180 })` brings the tip of the index finger as near to that point as a real hand can. The numbers of the joints are those of `Hand.joint`; x and y are in palms from the wrist, y up. The last part is the same list of settings you give to `HandRig.view`, not its answer.
- **Something in the hand:** `const h = HandRig.HOLD.mug`, then `Hand.draw(HandRig.pose(h.pose), HandRig.view({ thing: "mug", turn: h.turn, tilt: 10 }))`. The thing stands upright. There is no bag: `hand.js` draws only its handles, the person draws the bag.
- **"Copy this pose"** on the page gives a line `HandRig {...}`. Everything in it is ready to use: `Hand.draw(o.pose, HandRig.view(o))`.
- **Eight more shapes**, only in the rig: `call` (thumb and little finger out), `love` (thumb, index and little finger), `promise` (little finger), `beckon` (come here), `together` (two fingers side by side),
  `offer` (a soft open hand that shows or gives), `softPoint` (points without a hard fist), `looseFist`. From eight sides: `sheets/best-hands.html`, pages 0 and 1.
  There is no sign with only the index and the little finger: it is an insult in several countries.
- **Turn a hand over** with `HandRig.turn(viewA, viewB, u)`, never by mixing the numbers of the two views: halfway between palm down and palm up the mixed numbers are nothing at all, and the hand shrinks or flips.
- **Black dots between two fingers** are tiny holes that the outline fills. Bring the fingers together, or open the hole.
- **A thumb-up** in the rig has the thumb square on the fist. `Hand.POSES.thumbUp` is the older one, its thumb leans to the fingers.

**Children.** `HandRig.child(age)` gives `size` (next to a grown hand) and `slim`:

| Years | size | slim | What you see |
| --- | --- | --- | --- |
| 1 | .49 | -.8 | round short fingers, a wide palm, the finger tips almost in one bow |
| 4 | .60 | -.6 | the same, a little longer |
| 8 | .78 | -.3 | thick fingers that are as long as the palm |
| 12 | .90 | .1 | almost a grown hand, still soft |
| grown | 1 | .55 | |

![The same poses for a child of 1, 4, 8 and 12 years and a grown hand](../images/hand-rig-children.jpg)

- The sizes follow how tall children are. `slim` was chosen by eye. A child's hand has no knuckles to see: keep `age: 0`.
- Always give the same `slim` to `pose` and to `view`, or the thumb of a small child goes into the fingers.
- `HandRig.child` is only for a hand by itself. The people of `flat.js` choose their own hands.

**Changed a finger in one of these poses?** Then its thumb must be fitted again, for four thicknesses (`THUMBS` in the file): touching, not inside. `HandRig.settle` pushes a thumb out of the fingers, it does not lay it on them.
Look at all four pages of `sheets/hand-rig.html`.

## 10. The hand goes where you want it (`src/skeleton/reach.js`)

You say where the wrist goes, where the fingers point and where the palm looks. The shoulder, the elbow and the forearm follow.

```js
const r = Reach.arm(s.pose, "R", "point", u);           // u = 0: not yet, 1 = there. r.pose goes to Flat.person
Reach.arm(s.pose, "L", { at: [0.3, 0.2, 0.14], point: [0, 0, 1], palm: [0, 1, 0], hand: "wave" });   // your own target
Reach.arm(s.pose, "R", Reach.between(s.pose, "R", "call", "stop", u));                              // from one target to the next
```

- **A target** is `[to its own side, to the front, up]` in metres, counted from the middle between the shoulders. So the same numbers are right for both arms and at every turn of the body.
  `on: "head"` counts from the lips, `on: "floor"` from the spot between the feet.
- **Ready ones** (`Reach.TARGETS`): hello, stop, point, pointUp, thisWay, offer, shrug, thumbUp, ok, peace, love, beckon, call, listen, think, high, reachOut, shake, guard. Shrug and guard need both arms.
  Look at them: `sheets/best-hands.html`, pages 2 to 5.
- **It answers.** `miss` = how many centimetres the hand is short, `held` = how many degrees the wrist was turned back, `wrong` = what a joint says, `say` = all of it in one sentence. Empty is good.
  Do not draw a target that says something: move it nearer, or turn the hand.
- **It stops.** An arm that no person can make is an error that says which joint and by how many degrees ([arms.md](arms.md)). Only `funnyArms: true` lets it through, for a funny character.
- **Leave `elbow` out.** Then the elbow looks for the place where all joints are at ease. For a film take `r.target` of the first picture for all others: the elbow never changes its mind, and it is about ten times faster.
- **On the way** the hand goes round the shoulder, not in a straight line. A straight line between two good arms can go through an arm that no body can make.
- **An arm that points is long.** With an elbow bent 80 degrees somebody looks unsure; 30 is good. The same for a hand that reaches up.
- **From the side** a finger that points to its own side points at us, and reads as a fist. Turn the person, or point to the front.

## 11. Wrists and sleeves of whole people (`src/drawing/flat.js`)

Test page: `sheets/wrists.html` (16 pages: bends, turns, every kind of sleeve, a wave). They are also in `tools/check.js`: `wrists-right`, `wrists-left`.

**What a real wrist in a sleeve does.** Measured on photos and films of real hands, and on drawings that were chosen as an example:

| | Real, or the example | Here |
| --- | --- | --- |
| wrist, next to the cuff | .76 of its width | .76 |
| length of the cuff, next to its width | .47 to .60 | .57 |
| the sleeve behind the cuff | 1.28 to 1.42 as wide as the cuff | 1.43 |
| its widest place | .28 to .36 of a cuff width behind the cuff | .33 |
| palm, next to the wrist | 1.8 | 1.8 |
| fist, next to the wrist | about 2 | 1.8 |
| bare wrist that shows, next to its width | .3 to .5 | .5 |

- **The cuff belongs to the forearm.** Its edge stays square to it. A cuff that bends with the hand is a pipe, and the hand looks laid on top.
- **The hand bends in the bare wrist**, the short narrow piece between cuff and hand. Without that piece there is nothing that can bend.
- **The sleeve is fuller than its cuff** and falls over it with a round shoulder (`PUFF`). One fold line next to the cuff, no more.
- **The cuff casts a soft shadow** on the skin, and is a bit wider than the wrist on the side of the thumb, so we look into it.
- **An arm that goes up:** the sleeve slides a little to the elbow. An arm that hangs: a little over the hand. It comes a moment later than the arm.
- **A sleeve that covers the wrist** (always with a headscarf) does bend along when the hand bends far, with one short fold on the inner side.

| You want | Write in WHO |
| --- | --- |
| another kind of cuff | `cuff: "knit"`, `"hoodie"`, `"hem"` (loose, no ribs) |
| more or less bare wrist | `sleeve: "normal"`, `"long"`, `"pushed"`, or a number: a share of the forearm, plus = over the hand |
| your own numbers | `cuff: { turn: .2 }`. All of them are explained above `CUFF` in `flat.js` |
| the same sleeve pulled by hand | the clothes lines: the cuff follows a line that was pulled |

- **Crossed arms:** where one sleeve lies on the other, the line between them is one soft line that ends in a point. No second dark line beside it.
- Look at a left and a right arm, bent back, straight and to the palm, and at a whole wave: eight pictures in a row show a jump that one picture hides.
