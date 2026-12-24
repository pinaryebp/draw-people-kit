# The recipe

Every rule below fixed something that looked wrong in a picture. The short list of mistakes is in [mistakes.md](mistakes.md).
Hands and arms have their own page: [hands-and-arms.md](hands-and-arms.md).

## 1. Moving like a real person (`src/skeleton/acting.js`, with the 3D person in `src/skeleton/rig.js`)

`Act.play(plan, seconds)` takes a plan (from, to, when to start, where to look, which gestures, which mood) and gives the pose, the face and
the spot for any moment. Copy `examples/start-here.html` or `examples/friends-meet.html`. What makes it look alive, in order of importance:

- **The feet come first.** Plan every footprint on the floor, then let the legs reach for it (`pose.Legs`). A planted foot does not move at all.
  Never move the body and hope the feet follow.
- The hips come from the feet: over the leg that carries, lowest just after landing, highest when the legs pass. A leg that would be too short pulls the hips down.
- Heel lands first, the foot rolls, the heel lifts before the toes leave. The last step is shorter, and the body leans back a little to stop.
- **Nothing arrives at once.** Trunk, head, arms, hands and long hair are on soft springs: each one is later than the part that carries it.
- **Eyes first**, the head 0.07 s later, the chest takes a third of the turn. A blink hides in every big look.
- People who meet look at each other before they look at us. A look or a nod that answers somebody tells more than a big gesture.
- **Standing at ease**: the weight is on one leg, so that hip is higher, the shoulders tilt a little the other way and the head stays upright. The other knee is soft
  and that foot is turned out more. Everybody has a stand of their own (`rest` in the plan: a name from `Act.rests`, or a whole number that belongs to the person;
  without it the `seed` picks one). It is never still: slow breathing, and every few seconds the weight goes over softly and comes back.
  Keep the head within about 5 degrees of the chest: with more, a headscarf shows a gap under the chin.
- **Walking**: the body leans forward 2 to 4 degrees, more when quick. The arms swing back as well as forward: the elbow bends in front and is almost straight behind.
  The shoulders turn a little against the hips. The hand keeps one quiet shape all the time.
- **A short way** (less than about two steps) is one or two small steps, straight, back or to the side, and people keep facing the same way. **A big turn** at the end is made in two
  halves, the second one with two small steps on the spot. Turned in one go, the legs went through each other.
- Straight and stiff as before: `rest: 0` for the stand only, `tune: { ease: 0 }` for the stand and the walk. The rig sheets, the heads sheet and the app's close view of a head stand
  straight, so that a face is always in the middle.
- **Everybody walks in their own way** (`style`: bouncy, calm, relaxed, quick; `tune` changes one number). Four people with one walk look like a machine.
- Gestures: the shoulder goes up with the arm, the elbow leads, the hand comes last. Hand on the heart and hand on the hip were solved against the
  surface of the body, so the hand touches and does not sink in.
- **A waving hand**, measured in a film: palm to us, the thumb on the side of the head, the fingers together and a little bent, only the little finger
  apart. One wave takes 0.6 seconds. The elbow stays low and almost still. The forearm swings, and so the hand tips from upright to about 40 degrees towards the head. The wrist itself does little of it: a wrist only goes about 20 to the thumb side
  (`pose.Open`, 0 to 1, set by "wave" and "smallwave"). With the thumb flat on the palm it looks like the wrong hand.
- **Something in the hand** (`hold` in the plan): the thing is part of the hand drawing, so the thumb and the fingers go in front of it and behind it
  by themselves. A card between thumb and two fingers (act "show" lifts it up), a cup, a mug (the hand round it, or by its handle), a book, an open book, a pen, an apple, or a bag that hangs from four fingers.
  "carry" holds it in front of the body. It stands upright by itself. All grips and what people do with a thing: `docs/hands-and-arms.md`, parts 7 and 8.
- **The thing leads, the arm follows.** First the spot where the thing must be (the mouth, before the eyes, on the paper), then the hand that fits it, then the elbow.
  An arm that is turned first and gets a mug afterwards never meets the mouth. The head comes a little towards the mug too.
- **Typing on a phone** (`hold: "phone"`), from a film and from reference sheets: the phone is a little above the belly, about 30 cm in front of it, its back tilted towards us.
  The upper arms hang almost straight, the forearms are level and only the hands rise. The neck leans about 25 degrees forward and the upper back rounds a little:
  a neck that stays straight under a bent head shows a corner behind it. A line from the eyes to the phone goes down at about 55 degrees.
  The fingers of both hands lie over each other behind it, only the thumbs are on the screen side, about two taps a second in turns.
  The head goes down and **the eyelids come down with the eyes**. With open eyes the person looks at us, whatever the pupils do.
- **A phone in one hand** (`hold: { L: "phone" }`): with the act "show" the screen turns to the front, the thumb lies on one edge and the finger tips come round the other.
- People who are taller or shorter: give `size` in the plan and draw with `size: k * s.size`, or their feet slip.
- Let people come towards us too, not only from the side. Soft shadows under each foot hold them on the floor.
- The world has its own time: the wind crosses the picture and reaches every branch a little later. Leaves pass behind people, never over a face.

**Joints have limits.** Read [joints.md](joints.md) before you write a movement and run `node tools/check-joints.js` after it. Five mistakes come back again and again:

- A foot in the air that stays level while the shin is slanted: the ankle folds up twice as far as it can. Right after the toes leave, the foot points down. The leg solver no longer lets the ankle fold that far, but a good plan does not need it.
- A body that turns over a foot that stands: the leg becomes a corkscrew. Step first, 30 to 60 degrees at a time.
- A wave or a hand on the hip that comes only from the wrist. To the thumb side it goes 20 degrees, no more. The forearm swings, the hand follows.
- A step that is too long for the leg: the knee snaps straight in one picture. Lower the hips or step shorter.
- A forearm that points straight at us: only a stub is left, and the hand grows out of the elbow. At least a third of the forearm must show, from the side you film it, also on the way up and down. The elbow goes out, or the body turns 15 to 30 degrees. The acts turn the elbow by themselves, as far as a real arm can (`Act.ELBOW`, made by `tools/make-elbows.js`; `tools/check-arms.js` guards them). Some stay short from some sides, as showing a phone at 30 degrees: `node tools/check-arms.js "show phone" --table` tells which side is best.

**One rule for speed**, at 24 pictures a second:

| What | How long |
| --- | --- |
| a half turn of the body | at least .6 s, with small steps |
| a head that turns | at most 8 degrees a picture: 50 degrees in .4 s, 90 degrees in .7 s |
| a big gesture: an arm up, both hands together or to the face | .6 to 1 s |

`look` keeps to this by itself: a long look takes longer. A look *and* a body that turn the same way at the same moment add up: let the look start .3 s earlier or later. A head rests in front (0 to 40 degrees) or from the side (58 and more), not between. A whole film: `node tools/check-film.js my-page.html` says when somebody breaks these rules, who it is, and how to repair it.

Measured on the four styles: a planted foot moves less than 0.2 mm from one picture to the next, the hips never jump.

### Recorded movements (`src/skeleton/moves.js`, `examples/real-moves.html`)

Twenty-two movements come from real people with markers on their body (names in `SKILL.md`; which one fits a story: [movement-for-a-story.md](movement-for-a-story.md)). A recording gives the timing and the weight that nobody invents. The rest is our work:

- **Copy where a limb points, not where it is.** Everybody has other bones. The direction of each upper arm, forearm, hand and thigh goes over, our own lengths stay.
- **Feet first, here too.** From the recording we only take when a foot stands and roughly where. Then it gets one fixed spot and rolls on it from heel to toe, and the hips follow the feet.
  Copied straight, feet float and slide.
- A recording has no fingers, no eyes and no face. Fingers are half closed and open for a wave, a high five and a shrug; looks and moods stand in `tools/moves-list.js`; blinking and breathing come from `Act.play`.
- **Real is often too much for a flat drawing.** Deep bends show the top of the head, so a bow stops at 36 degrees. Arms that cross in front of the body come out like noodles: turn the forearm out a little, or use the act `cross`, which weaves them.
  A curtsey recorded with the chin up looks sad: let the head nod.
- **Choose a clip** where the person stands still first and last, does one thing, and stays with the front to us. Look at the whole clip as a row of pictures before you tune one number.
- Loops: a walk is exactly one left and one right step, and the small difference between the ends is spread over the whole step.
- What the drawing needed for it (`tuck`, always on with `Moves`): an arm above the shoulder goes under the head and the scarf and only the forearm comes back in front, a scarf keeps cloth between chin and
  collar when somebody bends, a bare neck comes out from under the back of a head
  that leans, the trousers get a round seat, and knees that point at us get a round front.
- Also part of `tuck`: the loose end of a scarf hangs over the shoulder (only a forearm or a hand in front of it covers it), hangs straight down from the neck when she bends forward, and is behind the body when we see her back, and the back of a scarf is soft rolls, never points. Who squats, seen from the front
  or from behind: short round thighs, knees over the shoes, no hole between the legs. Who bends: the collar is one slim band round the neck. A forearm or a lower leg that points straight at us or away
  from us has no direction in the picture: the sleeve then ends round, the hand lies in front of the cuff or behind the sleeve, and the hem goes straight on from the thigh.
  On the way there we look into the cuff (`mouth` in `flat.js`: far edge, inside, hand, near edge). A cuff never fades over a hand: skin would show through it.
- A seat goes to the drawing as `seat` (`Moves.stool`), not under it: from behind it stands between us and the legs.
- A thing that is picked up belongs to the page: draw it on the floor until the hand has it, then at the hand (`carry` in the example), and let it swing a little later.
  The same for a ball: it lies still until the foot is there, 28 pictures after the start of the kick (`ball` in the example), and only then it flies.
- **Two hands that meet** (clap, pray, crossed arms, hands low, on the heart, over the eyes, on the cheeks) take their places from one table, `TWO` in `acting.js`. The pose names the arm in front, never the depth.
  A recorded movement uses the same table with `play.meet` (`["clap", from, there, away, gone]`, in seconds).
- **A hand that meets something** misses it when only the directions go over, because our arms and head have other sizes. Then say where the upper arm and the forearm
  point at that moment (`armTo` in `tools/moves-list.js`) and leave the timing to the recording. On the way there the forearm passes in front of the body;
  `front` says how far (peek-a-boo needs .8, or the hands go through each other on their way up).
- A piece that comes back to where it began can be laid after itself (`again`): two good claps become eight.
- Look at the way BACK too: a foot or a hand that has to be home at a fixed picture gets fast without anybody asking for it. Slower than about 4.5 m/s looks natural.
- An arm that points straight at us or lies across the face says nothing. For `show the way` the hand stays just below the shoulder and a little to the front, so it reads from nearly every side. Half from behind the body can hide it: `arm: Act.points(view)` takes the right arm, and the left one only where the right one would point at us or be hidden. The left arm shows to the other side.
- **Arms up, seen from the side, hide the face.** The shoulders turn a little and the head stays: `Act.open(pose, view, seconds since the start, open)`. `open` stands in `Moves.list` for the movements that need it; for a wave leave it out.
- The run is a loop at full speed. `app/film.html` (`dash`, `gait`, `planted`) makes the start and the stop: the steps get longer and shorter in the same rhythm, and the run ends as a walk that is already going.

Measured: the spot a foot stands on moves less than 0.6 mm from one picture to the next in all of them (curtsey and twist: measured at the ball of the foot, because the heel lifts or turns there), soles stay within 0.1 mm of the floor, and the ends of walk and run meet within 0.6 mm.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## 2. Flat people on a hidden skeleton (`src/drawing/flat.js`, `src/drawing/face.js`)

Flat looked better than shaded 3D. The 3D person stays, but only as bones: it decides where every joint is, and the drawing follows.

- **One piece at a time.** Head, then jumper, then trousers, then shoes, each compared next to the reference before the next one starts.
  Whole people at once meant seven half-right parts.
- **A head is a turnaround, not a formula.** Draw the outline by hand from the front, at 28, 40, 48 and 60 degrees and from the side,
  always with the same number of points in the same order. In between, the points travel. Only eyes, brows, nose and mouth are placed on a round face.
- **Three heads are enough:** front, half turned, side. The numbers in between only correct the outline; do not add more. The back is its own drawing.
- **Twelve sides, one every 30 degrees,** are what people see. The head keeps its three-quarter look up to 55 degrees and is drawn from the side
  from 58 on. A face between those two looks odd, so a head never rests between 40 and 58: it stops at 40 or at 58.
- **A hand only changes through a named pose** (`Hand.POSES`). How far an arm swings never changes the fingers, and no joint goes past `LIMITS` in `hand.js`.
- **Slim, not chubby:** the face gets narrow under the mouth. Half widths from the front, in drawing units: 60 at the cheekbone (22), 53 at the
  mouth corner (45), 41 at 64, 33 at 73, 17 at 84, chin at 88. A full, round jaw and big pink cheeks that sit low make everybody look chubby;
  under 38 at 64 the chin turns pointy. Keep the blush small and high.
- **Jaws short:** the reference sheets have the chin at 96, and people read that as a long jaw. `lift` in `src/drawing/face.js` moves everything under the
  nose up by 14% (chin 88, mouth 54, the scarf's edge with it), at every turn. Change that one number for a longer or shorter jaw.
- **Small nose at the half turn:** drawn at its true size, the nose looks big around 60 degrees. `neat` in `src/drawing/face.js` makes it about a fifth
  smaller there (and the line of the bridge starts at the eyes, not above them); the front and the side keep their own nose.
- To copy the proportions of a reference sheet: lay a grid in drawing units over it (eyes on 0, chin at 96) and read the points. Guessing never matched.
- **The 3/4 head (30 to 60 degrees) is drawn less turned than it is.** Artists keep both eyes open there. So `shown()` in `face.js` draws a real
  40 as 34 and a real 55 as 36. Then it hurries to the side view: a real 58 is drawn as 85. Drawn as a true 50, the far eye was squeezed against the edge.
  Between 55 and 58 the drawing changes quickly, so let a head pass there and stop it before or after.
  `Act` does both by itself: a head never rests between 40 and 58, and `s.face.turning` (how the head moves just before and after now) lets `Face.calm` spread
  the quick part over about a third of a second. So give the drawing the whole `s.face`. A film that builds its own face from single channels must copy `turning` too, or the head jumps.
  Right means: far eye round and about 2/3 as wide as the near one, a strip of cheek beside it, tip of the nose inside the face, round jaw.
- **The head keeps its size while it turns.** Measure the width from the back of the hair to the tip of the nose at 0, 30, 60 and 90: they stay
  within a few percent on a drawn turnaround. Ours grew 14% at the back in the side view. Eyes, nose and mouth slide on an arc (x = R sin turn),
  quickly near the front and slowly near the side. A loose strand on the far side slides behind the cheek; it does not vanish.
- Put the reference and the drawing next to each other **big** (a head 500 pixels high). In a row of small heads the wrong 60 looked fine.
  After that, look at 0 to 90 in steps of 4 to 8 degrees: far eye, far hair and hair strands must not blink out and in again.
- From the side, hair behind the neck must end behind the neck. If it reaches under the chin, it looks like a beard.
- From behind, a collar or a scarf hangs a little lower in the middle than at its ends. If it goes up in the middle, the neck disappears. The shoulders are one soft line from the collar to the sleeve.
- **Deep skin:** a shadow must be darker than the skin. One fixed red-brown shadow made the neck of dark people glow orange. `Face.tones(skin)`
  takes the shadow, line and cheek colours down with the skin, and adds a little light on the forehead and cheek. Light and tan skins keep their colours.
- **Every proportion is one number.** The sliders and the white dots in Toonbox write `portrait.size` (this person), `portrait.views` (this person, one view) or `HOUSE` in `face.js` (everybody).
  A dot is a place of the drawing (`spots` of `Face.draw`). The app grows a measure a little, sees which way the dot moves, and that is the way it can be dragged.
  The red dots ("Pull the lines") are something else: they sit on a line and change its shape, `portrait.points`. How: [piece by piece](piece-by-piece.md#3-eyes-and-brows).
- **Looking down is a shape of its own.** Seen from above: more hair, the hairline comes down, all under the eyes gets shorter, the lids go down, hair hangs straight. Only sliding the features down gives a long, angry face.
- **Hands are the slow part.** Each one is a real 3D hand. `Hand.image` keeps the last 40, `hands: false` leaves them out when only the head is in view, and `sharp` sets their pixels: in a close-up set it to how far you zoom in, at most about 4 ([film.md](film.md#sharp-hands-in-a-close-up-flat-people)). Never draw them at full size for a phone screen.
- **Own faces come from small numbers.** `portrait.size` works between about .8 and 1.2. Beyond that eyes and jaws stop looking human.
- **Simple is not empty.** `detail` takes away in this order: the knit, the small folds, the soft shade. At 0 the seams of the sleeves become main lines and the far arm and leg lose their darker tone, or they look like stains.
  Measured without hands, the average of 96 drawings: 109 KB at 0, 247 KB at .5, 345 KB at 1. The hands take most of the drawing time, and `detail` does not touch them.
- **Another body is a few factors, not another body.** Shoulders, waist and hips widen the measured slices, and the arms move along. Whether an arm is in front of the body is asked for the body as measured. Longer legs lift all above the hips, the feet stay.
  Strong hips need a round seat behind a leg that steps forward, or a notch shows at 60 degrees.
- **Older is four small things:** a line from the nose to beside the mouth (never touching it), a short one under each eye, two at the outer corner, silver in the hair. The lashes stay dark. More than that is a caricature.
- **A mouth that talks** needs shapes that differ at a glance (`Face.MOUTHS`, all on `sheets/mouths.html`): A tall and open, E a little wider with teeth, O an oval, OO a small hole with full lips, F teeth on a soft, full lower lip, L with the tongue up, M pressed.
  Four things make them different: how far the lips are apart (`part`), how low the chin is (`jaw`), how wide the mouth is, and how thick the lips are (thin when they stretch, full when they push forward).
  With a voice there are nine (`Talk.SHAPES`). See [talking.md](talking.md).
- After a change that should not touch anybody, draw 48 heads and people before and after and compare the text of the SVG. Equal letter for letter means safe.
- Hands come from `hand.js`: read the finger bends from the skeleton and choose the nearest of its poses. No joint of a hand at rest is
  straight: each one bends 15 to 30 degrees, more towards the little finger, and the thumb lies forward next to the index finger.
- Knit patterns, folds and seams follow the slices of the body, so they bend with it. Never lay a flat pattern over it.
- **A shoulder is not a ball with a tube on it.** The collar, the top of the arm and the side of the body are one line. A raised arm takes the shoulder with it, up and towards the neck.
  All the rules for shoulders, armpits and elbows: [hands-and-arms.md](hands-and-arms.md), part 5. The page to look at: `sheets/joints.html`.
- **What is in front is decided for each arm, in every picture.** An arm on the far side that reaches forward comes out from behind the chest. A scarf lies over the shoulder, also when the arm is up.
  When something changes from behind to in front, draw both for a few degrees and let one fade in, or it blinks.
- Somebody who walks looks where they go. Without `look` that happens by itself: they look along their way and turn the head just before they stop.
  Give `look` when they should see somebody on the way, but not the whole walk: the chest turns along and the arms swing crooked.

### Feelings (`Face.FEELINGS` in `src/drawing/face.js`, all of them on `sheets/feelings.html`)

`mood: [[0, "happy"], [2, "surprised"]]`. The names: neutral, calm, soft smile, happy, laugh, surprised, sad, doubt, sleepy. `[2, "sad", { size: .5, in: .8 }]` = half as sad, in 0.8 seconds.
Everything glides into everything, also from and to your own numbers (`[4, { smile: .3 }]`).

- **Brows and lids carry a feeling, the mouth only says how much.** Cover the mouth: the feeling must still be there.
- **A laugh** closes the eyes from below: the cheek pushes the lower lid up and the eye becomes a small hill. A blink comes from above and hangs down. Mix them up and a laugh looks asleep.
- The mouth of a laugh is wide with corners that go up, flat on top and round below: one band of upper teeth without lines between them, dark corners, a tongue.
- **Surprise** is white all round the iris, high round brows and an oval mouth, higher than wide. The lips stay on: without them it is a hole.
- **Sad** lives in the inner ends of the brows: up, and the outer ends down. The outer corner of the lid hangs, the mouth gets smaller and its corners point down.
- **Doubt** is two different sides: one brow up, the other low and flat, a small mouth that is higher at one end, eyes that look away. From the side people see one half only, so both halves must work alone.
- Left and right are the person's own (`.L`, `.R`), so the raised brow stays the same brow when the head turns.
- Doubt that starts while the head is turned to the right of the picture (more than 20 degrees) lifts the other brow by itself, so that we see it. `[2, "doubt", { mirror: true }]` or `false` picks the side, for a still picture `Face.feeling("doubt", 1, true)`.
- **Almost no lines.** The small tick at the corner of the mouth is enough. A line from nose to mouth, under the eyes or between the brows makes everybody old at once.
- The chin goes down with an open mouth, and the edge of a scarf goes with it. From the side the lips part in the outline, and the upper teeth stand in front of it.
- Half turned, the far end of an open mouth is a round end that goes away behind the cheek, never a straight cut. The band of teeth gets narrow towards the corner: one height all along looks like one big tooth from the side.
- Speech has its own mouths. While somebody talks, the open mouth of a feeling makes room for the words; brows, eyes and cheeks stay.

### Legs: hips, knees, trousers and shoes

**The knee**

- A bent leg is two straight pieces of cloth with a corner, not a tube that bends. In front a short round corner, behind a sharp crease where the two pieces meet.
- The corner is rounder when the leg bends less: its radius is about 1.6 times half the knee at 15 degrees and 1.1 times from 65 degrees on (`kneed()` in `flat.js`). A straight leg has no corner.
- With the heel up at the seat the corner goes back to the plain round knee: a sharp corner would make the thigh too long.
- One or two short folds go from the crease towards the corner, only when the knee bends more than about 50 degrees.
- A thigh that points at us (sitting, seen from the front) has almost no length. The lower leg then starts with a round knee, and thigh and knee are one piece of cloth: no line across, only a soft shade.

**Hips and seat**

- The hips, the seat and the top of both thighs are one outline. The hips never stick out of the legs: a point of the hips that lies outside the thighs moves back to their edge.
- A thigh that goes up takes its seat along: behind and under it the cloth is one round line from the band of the jumper to the back of the knee.
- On a chair the seat is flat below and the back of it round. The thigh is level, the lower leg goes straight down.
- Between two legs that stand apart the cloth makes a round arch, not a point. It fades out when one thigh lies over the other, so there is no loose line from the side.
- Pockets, the middle seam and the folds of the hips stay on the cloth. They are cut off at its edge, or they hang in the air between the thighs.

**Trouser hem, ankle and shoe**

- The hem stops above the shoe, also when the foot points down: the ankle goes from the leg into the shoe, and the shoe is never covered by the trousers.
- The heel comes up first, then the shoe bends at the toes (`bend` in `pose.Legs`, or the toe bone of the skeleton). The toes stay flat on the floor.

**Checking**

- `sheets/joints.html`: `frame(6)` = sitting, `frame(7)` = jumping, `frame(8)` = one knee in 24 steps. Then walk and run from twelve sides.
- Everything comes slowly, over 20 to 50 degrees. A shape that is there or not there blinks in a film.

### Perspective

- **One camera for everything.** Choose its height, its distance and the horizon first: `horizon = floor - height * pixels per metre`. People,
  paving, houses, trees, shadows and leaves all go through the same little function `see(x, z, y)` of `examples/friends-meet.html`.
- Give each person the same camera: `Flat.person(who, { ..., eye: { x: middle of the picture, y: horizon, far: metres to the camera } })`. What is
  nearer gets bigger: a hand that comes forward, the front foot, and lines thicken along. Leave `x` out for people in a row, each seen from straight ahead.
- Everybody of the same height on flat ground is cut by the horizon at the same place of the body, near or far. If not, something is wrong.
- The side somebody shows changes with where they stand, but never move their points for it: that made the standing foot slide 5 pixels.
  Points go through the camera; the extra turn is only for what we see of head, hands and clothes.
- Far things are paler, with thinner lines. Shadows on the ground are flat ovals: camera height divided by distance.

## 3. Standing, faces and clothes: what gave each drawing away

| It looked | Because | Do |
| --- | --- | --- |
| like a monkey | small flat nose, short chin, big ears; or arms too long | keep a real nose; the wrist hangs as low as the hip joint, finger tips at the middle of the thigh |
| fat | jaw too wide, cheeks low | narrow under the mouth, blush small and high |
| old | lines, hard shadows, small eyes | no lines under the eyes, soft shadows |
| like an egg | hair or scarf flat on the skull | cloth and hair stand a little off at the sides |
| stiff | weight on both feet | hips over one foot, the other knee soft, shoulders lean the other way, head level |
| false | a smile with only the mouth | the lower lids come up with it, the cheeks a moment later |
| like tights | trousers as wide as the leg | loose tubes, the same width at knee and hem, soft rolls on the shoe |

- Heads are easily too big: a real one is 1/7 of the person, a friendly drawing about 1/6. Shoulders about 2.3 heads wide, a hand as long as the face.
- A blink shuts in about 0.08 s, stays shut for a moment and is all over after 0.24 s. A calm head turns about 55 degrees a second and never more than 8 degrees a picture ("One rule for speed" in part 1); the eyes go 0.15 s earlier. About 1 degree of tilt for every 6 of turn.
- Talking: mouths run into each other, the lips make the shape before the jaw drops, and between words they close. M, B, P, F and V are seen for at least one whole frame, however short ([talking.md](talking.md)).
- **A hijab** covers hair, ears and neck completely, from every side. Check it from the side and with the chin up. One slanted edge: low over
  the forehead, past the temples, to the corner of the jaw, then under the chin. The ends turn with the body, not with the head.
- **Curly hair** is long hair with ribbons on it: the same two panels and the same parting, only fuller, with nine curls along each one. Every curl swings left and right
  along its line, is thin at the parting and ends in a point. Near the parting only thin lines, or the crown looks like sausages; tips at different heights, or it looks like a cut wig.
- **Glasses** sit a little lower than the eyes, so the brows stay free. The lenses are flat rings in front of the eyes that look a little outwards: the far one gets
  narrow first and sticks out past the cheek. The arm goes over the temple to the top of the ear, under long hair or a scarf, and from the side it runs above the eye, not through it.
- **A hoodie** is the jumper without knitting, plus four things: a thick roll round the neck that is low in front and high behind, the hood as a soft bag on the back that only
  shows from about 25 degrees on, two cords from the roll down the chest, and one wide pocket with slanted sides. The cords lie on top of the far sleeve, but under the hands.
  From behind the roll is a bowl: low in the middle, so the neck stays free, and the hood lies over the tops of the arms.
- Everybody has their own sizes and keeps them in every view. Never draw a real person: learn the rule from real people, then invent one.

## 4. Checking

- Look at the **whole movement**, every second frame, not only the poses at the ends. Most faults hide in between.
- Run `node tools/check-joints.js`. It finds the joints a person does not have, also between the pictures you looked at. It also finds a hand in the body and arms or legs that go through each other. A standing foot that slides more than 2 cm is an error too. It does not see tables, chairs or balance: that you must look at.
- Run `node tools/check-film.js my-page.html` on every film, before you look and after every repair. It reads the whole film without drawing it: hands that jump, stubs, palms that flip, heads that turn too fast or rest at a bad angle. It runs the scripts of the page on your computer, so only check pages you made or trust.
- Zoom in on every hand, elbow and shoulder. At full size a wrong thumb is easy to miss.
- When a change does not show, first check that the change was really saved. A patch that failed half way fooled us four times.
- **Run the drawing alarm** after every change: `node tools/check.js` ([checks/README.md](../checks/README.md)). Hands and faces must never change at random.
- Ask someone fresh what they see before you explain it. And let a person watch the film: stills cannot tell you if it feels alive.

## Weak spots, so nobody is surprised

- The recorded "sit down" keeps the knees close together, so from the front the lap is narrow. For open knees use a pose of your own (`SIT` in `sheets/joints.html`).
- The toes of a shoe that bends are short, because the toe joint of the skeleton lies far to the front.
- Heads turn all the way round, drawn for twelve sides (every 30 degrees); between two sides they move smoothly, but the twelve look best. Clothes: a knitted jumper or a hoodie (the hood always lies down), three kinds of trousers, trainers. Long sleeves only.
- Hair: short, bun, long (a bob above the shoulders), curly (to the shoulders) or hijab. Long and curly hair turns with the head in one piece, also when somebody looks down. Beards: short or full. Not there yet: a bald head, tight small curls, hair over the shoulders.
- Stairs and two people who touch have no tested movement. Behind a table works (`src/close-up/`).
- Recorded movements: the salsa is the weakest (small steps, arms as if a partner were there, and it comes 70 cm forward). From behind (240 degrees) the face of somebody who bends is a plain strip, with only a lash or nothing at all. Long hair does not hang down when somebody bends. "sit down" also stands up again; to stay seated, stop the time about 1.4 seconds after its start.
- Shoulders are right in the twelve sides. In the two or three degrees where an arm changes from behind the body to in front of it (around 62 and 288) a turn shows a soft double edge or one short loose line.
  Knitting on a bent sleeve that points almost at us gets crowded.
- A tight fist seen from the back of the hand still has a small ridge at the knuckles. An "OK" sign (`Hand.POSES.ok`) reads well only from the side of the thumb; flat people have no movement for it yet.
