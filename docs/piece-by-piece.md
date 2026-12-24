# A character, piece by piece

How one person is built in each of the two styles, and why the hard parts are hard: eyes, nose, mouth, neck, hands, elbows, shoulders and knees.
Then how a body moves, and how a feeling shows. You do not have to know the code. Each piece ends with the page that has all the numbers.

If this page and the code disagree, the code is right: then change this page. Names in `code letters` are there to search for.

- [Choose a style](#choose-a-style) · [The order to build in](#the-order-to-build-in)
- [Body](#1-body) · [Head](#2-head) · [Eyes and brows](#3-eyes-and-brows) · [Nose](#4-nose) · [Mouth](#5-mouth) · [Neck](#6-neck) · [Hair and headscarf](#7-hair-and-headscarf)
- [Hands](#8-hands) · [Arms, elbows, shoulders](#9-arms-elbows-and-shoulders) · [Legs, knees, shoes](#10-legs-knees-and-shoes) · [Clothes](#11-clothes)
- [How a body moves](#how-a-body-moves) · [How a feeling shows](#how-a-feeling-shows) · [Talking](#talking)
- [Before you say "done"](#before-you-say-done) · [I want to change ...](#i-want-to-change-)

## Choose a style

| | The Friends (flat) | The Neighbours (ink) |
| --- | --- | --- |
| What it is | a hidden 3D skeleton moves, a flat drawing lies over it | a drawing in loose parts, like a paper puppet with soft sleeves |
| Seen from | all sides | one side, half turned, and its mirror |
| Can | walk, sit, run, turn, talk with a voice, hold things | wave, shout, chew, point, hold things, one strong feeling |
| Can not | thick lines, crazy body shapes | walk, sit, turn round, cross the arms, follow a voice with the lips |
| Head against the whole person | about a sixth | about a third, nearly half with hair or hat |
| Good for | a calm story with movement, explaining | a joke, family, food, one strong character |
| Ready people | seven, `People.cast` | twenty, a file each in `src/ink/` |

Never both in one scene: the ink line is about three times thicker and the heads are twice as big.

**Small words on this page.** Their left is the person's own left. When they face us, it is on OUR right. Half turned = about 30 degrees. Nod, turn and tilt are the three ways a head moves: yes, no, and ear to shoulder.

## The order to build in

Look at a still picture after every step. A mistake in step 1 can not be repaired in step 5.

![A flat person in six steps: the hidden bones, then hips, legs and shoes, then the body with its collar, then arms and hands, then a bare head, then face and hair](pictures/flat-steps.jpg)

**Flat.** You do not draw a new person, you set one: `People.make({ ... })`. The code draws from back to front: shoes, legs, hips, jumper, collar, neck, head, arms with cuffs and hands. Which arm is in front is decided again in every picture.

![An ink person in six steps: legs and shoes, the body, arms and hands, a bare head, eyes with nose and mouth, hair and brows](pictures/ink-steps.jpg)

**Ink.** Here you do draw, once, in one file.

1. **One line first:** who, one feeling, one thing, one joke. Take the body shape from the joke. A tired man hangs like a drop.
2. **The black shadow.** Only body, head, hair or hat and thing, all in black, next to the others. Nobody knows who it is? Then do not begin with the face.
3. Shadow on the floor, shoes, legs.
4. Neck, body, clothes. One clear shape: ball, pear, box, bean pole. 8 to 12 points are enough.
5. Ears, head, hair. The far cheek is flatter, the chin lies a little to the side where they look.
6. Eyes, brows, mouth, moustache, nose. The nose comes last and lies over the far eye.
7. Arms and hands. The hands are ready, do not draw new ones.
8. Look at it in grey, and at 120 and 48 pixels high. Below about 120 pixels a small joke is gone.

Sizes that fit the twenty we have: `ink-people.md`, [Make a new character](ink-people.md#make-a-new-character).

---

## 1. Body

**What it is.** Flat: slices from hip to neck, each with a half width, a front and a back, so it can be seen from all sides. Ink: one closed outline.

**What goes wrong.** Flat: a tube with no waist and no slope at the shoulders, or numbers so far out that the drawing breaks. The advice is in the first lines of `people.js`: shoulders .88 to 1.12, waist 0 to 2, hips .87 to 1.17, legs .95 to 1.06. Ink: many details and no shape.

**Check.** `sheets/every-side.html` for flat. For ink: fill it black.

## 2. Head

![A flat head in six steps: the bare shape, cheeks and eyes, the nose, mouth and brows, the hair behind, the hair in front](pictures/head-steps.jpg)

**What it is.** A few drawn outlines, and the code glides from one to the next.

![Two heads that turn from the front to the back, at 0, 30, 60, 90, 135 and 180 degrees](pictures/head-turns.jpg)

**Why it is hard.** Everybody knows faces. A head that is half turned is not a front head squeezed: the far side loses much more than the near side, the nose moves towards the edge, the ear comes in, and the back of the head appears.

**What works.**
- Only three heads and a back are drawn: front, half turned, side. More of them gave odd faces in between.
- The drawing cheats, as film drawings do. It keeps its three-quarter look up to 55 degrees (a head at 40 is drawn as 34, at 55 as 36) and then hurries to the side: at 58 it is drawn as 85. A head never rests between 40 and 58.
- The head keeps its size. Measure from the back of the hair to the tip of the nose in every view.
- Slim, not chubby: narrow under the mouth, but a chin that is too narrow becomes a point.
- Nothing may blink out. What goes away slides behind the edge of the face.

**Check.** `sheets/heads.html`, small steps, big. More: [recipe.md](recipe.md), part 2.

## 3. Eyes and brows

![The same eyes calm, in a blink half way and shut, in a laugh half way and shut, and in surprise, from the front and half turned](pictures/eyes.jpg)

**Why it is hard.** We look here first, and one unit too much changes the person. The eye is also three things that move apart from each other: the ball that looks, the upper lid, the lower lid.

**What works.**
- **A blink comes from above, a laugh from below.** In a blink the upper lid falls and the closed eye hangs down like a bowl. In a laugh the cheek pushes the lower lid up and the eye becomes a small hill. Mixed up, somebody who laughs looks asleep.
- The upper lid lies on the coloured ring and covers its top. White all round the ring is fright.
- Who looks down lowers the lids with the eyes. Only pupils that go down look at us from below.
- Both pupils look at one thing. Give them a real spot to look at.
- The far eye of a turned head is narrower, not lower and not smaller all over. Ink: about .85 of the near one.
- Brows are two, not one. Left and right move apart.
- No lines under the eyes and beside the mouth. They make everybody old at once.

**Pull a line (flat people).** When a size is not enough, a line itself can get another shape. In Toonbox: tap the part, "Pull the lines", and drag a red dot. In the code it is one entry in the settings of that person:

```js
portrait: { points: { all: { "eye.2": [1, -3] }, side: { "face.6": [-4, 0] } } }   // line.number of the point: [outwards, down]
```

`all` counts from every angle, `front`, `half` and `side` for that view only. The outlines (face, hair, scarf, neck) have no `all`. The whole head is about 208 units high, so 3 is a lot for an eye. `HOUSE.points` in `face.js` does the same for everybody. `Face.LINES` has the names, `Face.cleanPoints` throws away what is wrong.

**In front or behind.** Brows under a fringe, glasses under the hair? In Toonbox: tap the part, then "Bring forward" or "Send back". In the code: `portrait: { layers: { brows: 4 } }`, so many places forward (minus = back). It counts from the front to the side. `Face.LAYERS` has the names; more in [app/README.md](../app/README.md#layers).

**Check.** Cover the mouth. Do you still know the feeling? More: [close-ups/feelings.md](close-ups/feelings.md).

## 4. Nose

**Why it is hard.** From the front it is almost nothing, from the side it is the outline of the face. In between it goes over the edge.

**What works.**
- From the front draw only the tip and a soft shadow. Two holes and two side lines make a person old, or a pig.
- Half turned the tip is what crosses the edge. The bridge stays inside, beside the near eye.
- At the half turn a nose of the true size looks too big. Ours is about a fifth smaller there and only there.
- A small flat nose with a short chin and big ears is a monkey.
- Ink: big, and the person's own. Hook, button, potato, long: it should show in the black shadow. **Draw it after the eyes, then look at the far eye at once:** the patch of skin of a big nose cuts its outline open.

**Check.** 30, 45, 60 and 90 degrees. Ink: zoom in on the far eye.

## 5. Mouth

![The mouths for A, E, O, OO, F, L and M, from the front, half turned and from the side](pictures/mouths.jpg)

**Why it is hard.** Two things move: the lips and the chin. And from the side the mouth is not in the face, it is a gap in the outline.

**What works.**
- Lips and chin are two numbers. When only the chin moved, A, E and L were one mouth in three sizes.
- From the side the outline itself opens: lower lip and chin swing down and back like a hinge.
- Teeth are one white band, without lines between them, and narrower towards the corner.
- Half turned the far corner goes away round behind the cheek. Never a straight cut.
- Lips stay on, also in a wide O. Without lips it is a hole.
- Ink: tell the code where the chin ends (`chin`), or an open mouth runs over it. Leave room under a moustache.

**Check.** `sheets/mouths.html`. More: [talking.md](talking.md), and measured in [close-ups/talking.md](close-ups/talking.md).

## 6. Neck

**Why it is hard.** Nobody looks at a good neck. A bad one makes a doll: a pipe, a head without a neck, or a corner at the back when somebody bends the head.

**What works.**
- It is not a pipe. It gets wider towards the shoulders, and it leans a little forward: the head stands in front of the shoulders, seen from the side.
- The collar lies lower in front than behind. **Seen from behind** the collar hangs lowest in its middle and the neck looks wider, because no jaw covers it.
- The head turns on a point between the ears, the neck bends just inside the collar. A nod of 15 is nearly all at the top, a deep one comes from the low neck and the upper back.
- Neck and head share every turn. A head that turns past 45 takes the chest along.
- Headscarf: cloth always closes the gap under the chin, chin up and chin down. Hair, ears and neck never show.
- Ink: the neck goes up behind the head, so that a tilted head shows no gap.

**Check.** 180 degrees, and chin down 30 from the side. More: [close-ups/necks.md](close-ups/necks.md).

## 7. Hair and headscarf

- One mass of colour a little bigger than the skull, then a few strands. Not every hair.
- The hairline has steps. A straight one is a cap.
- The hair passes in front of the ear from the side, and hair behind the neck ends behind the neck. Under the chin it is a beard.
- Curls: thin at the parting, different heights, soft ends. All alike they are sausages.
- Long hair and scarf ends come later than the head.
- Ink: `K.cloud` makes curls. Hair behind the head is its own part and is drawn first. The fringe has no ink line of its own, or it looks like a shower cap.

More: [recipe.md](recipe.md) part 2 and 3.

## 8. Hands

The hardest piece. A hand has five fingers that all move, we know it by heart, and it has a left and a right.

**Say it in words before you draw or judge one:**

1. **Which arm is it?** "Their left hand."
2. **Which side do we see?** The back (nails, knuckles) or the palm (soft pads, no nails).
3. **On which side must the thumb be?** Look it up:

![Four hands with the fingers up: their left hand from the back and from the palm, their right hand from the palm and from the back](pictures/which-hand.jpg)

| Fingers up | We see the back | We see the palm |
| --- | --- | --- |
| their left hand | thumb on OUR right | thumb on our left |
| their right hand | thumb on our left | thumb on OUR right |

   Fingers down: turn that picture upside down, so the thumb changes sides.
   Somebody who faces us and waves shows the palm, and the thumb is on the side of the head.

4. **Then the fingers.** 5. **Then make the pose with your own hand.** What yours can not do, theirs can not do.

**What works.**
- An arm that hangs loose does not show the whole back of the hand. We see the side with the thumb, fingers a little bent, more at the little finger.
- The thumb grows from low in the hand, near the wrist, and lies in another plane than the fingers. It is not a fifth finger.
- A fist is wide and short: four long fingers folded, the thumb ACROSS them, no nails to see from the back. Knuckles fold first, the little finger leads, the thumb comes last.
- Young hands are smooth: soft gaps, faint knuckles, no lines on the back, no bumps.
- The other ARM gets the mirror. The other SIDE of a hand does not: it needs its own drawing.
- A thing in a hand belongs to the hand. Drawn apart, a finger goes through it.
- When a hand moves, the wrist leads and the finger tips come last. Before it takes a thing it opens a little more than the thing is wide.

**In the code.** Flat: one small 3D hand with joints that stop at real limits (`LIMITS` in `hand.js`), and named poses. Use a pose, never loose numbers. Ink: 18 ready hands in `ink.js`.

**Check.** `sheets/hand-poses.html`, then zoom in on every hand at three moments of the film. More: [hands-and-arms.md](hands-and-arms.md); ink: [ink-people.md](ink-people.md#before-you-draw-or-place-a-hand). Holding: [a mug and a book](close-ups/mug-book.md), [a bag and a pen](close-ups/bag-pen.md), [two hands](close-ups/two-hands.md).

## 9. Arms, elbows and shoulders

![Above: one arm goes up at the side in five steps. Below: the elbow of a lifted arm bends in five steps](pictures/arm-and-elbow.jpg)

**Why it is hard.** An arm is not pinned to the chest. The shoulder moves with it, and the elbow decides where the hand can go.

**What works.**
- **One sleeve that grows out of the body**, through shoulder, elbow and wrist. A tube that is pinned on is a puppet.
- **The elbow is a hinge.** It folds one way. If the hand must point somewhere else, the shoulder turns the whole arm.
- The elbow is a round corner outside and a fold inside. A tube that bends evenly is a banana.
- **The elbow goes out with the hand.** An elbow in front of the belly and a hand at the side: the arm grows out of the stomach. No room? Move the thing, not the elbow.
- An arm above the shoulder takes the shoulder up and in with it, and the armpit opens. An arm straight up is 120 degrees of arm and 60 of shoulder.
- The wrist of a hanging arm ends at the hip joint. Lower is a monkey.
- A pose can be right in numbers and look impossible from this side. Cover the hand and follow the arm with your eyes. Turn the shoulders a little (`Act.open`), or take the other arm.
- **A shrug is the shoulders**, not the hands: both go up, the head goes a little to the side. Somebody who stands sideways shrugs with both hands to the front. The far arm behind the back would have to bend the wrong way.
- Ink: a spot too close to the shoulder folds the arm in a way no arm can. And when an arm goes from "bent out" to "bent in" it passes straight, so give it a step in between.

**The wrong arm is in front?** The code decides it again in every picture, and is nearly always right. When it is not, for one movement seen from one side: `layers: { Stand: { "60": { "arm-left": "behind" } } }` (`"front"` = before the body, `"over"` = before the head too, `leg: "right"` = that leg in front). In Toonbox it is the same two buttons. Wrong from many sides? Then it is the drawing code, not the person.

**Check.** `sheets/joints.html`, frames 0 to 5. More: [hands-and-arms.md](hands-and-arms.md) parts 4 and 5, [joints.md](joints.md), [close-ups/bends.md](close-ups/bends.md).

## 10. Legs, knees and shoes

![One knee comes up in seven steps, from the side and from the front](pictures/knee.jpg)

**Why it is hard.** A knee looks like a tube that bends, and is not one. And feet carry the person: one that slides kills the whole film.

**What works.**
- A bent leg is two straight pieces. In front a short round corner, the kneecap, that stays in front of the bone. Behind a sharp crease, and one or two folds that start in it.
- A thigh that points at us is almost gone: short, wide, and the lower leg begins under a round knee.
- The seat goes along with a thigh that comes up. Hips and thighs are one outline.
- A flat foot under a shin that leans far lifts its heel first. A shoe bends at the ball, never in the middle.
- One hip carries, the other knee is soft. Weight on both legs is a soldier.
- Never two feet exactly alike from the front: one turns out a little more.
- Ink: legs hold still. Both shoes stand on the floor line, with a shadow under them.

**Check.** `sheets/joints.html`, frames 6 to 8. More: [recipe.md](recipe.md), "Legs"; [close-ups/shoes.md](close-ups/shoes.md); [close-ups/arm-leg.md](close-ups/arm-leg.md).

## 11. Clothes

- Folds live where cloth is pushed (inside of the elbow, behind the knee) or pulled (armpit). Nowhere else. Two or three are enough.
- Trousers are loose tubes. As wide as the leg they are tights.
- A shadow is a darker colour of the same cloth or skin, soft, on one side only.
- A cuff has the colour of its sleeve, a white one looks like a bandage.
- One big pattern on a person, not three. Dark next to light: dark shoes under dark trousers melt into one.

---

## How a body moves

![A walk in eight moments: the drawing above, the hidden bones below](pictures/one-step.jpg)

A drawing that is right in every still can move like a machine. These are the rules, from recordings and from what went wrong.

- **Nothing starts at the same moment.** Eyes, then the head a tenth of a second later, then the chest. In an arm: shoulder, elbow, hand, then the thing in the hand.
- **Nothing moves alone.** The arm takes the shoulder along, the thigh takes the hips along, the head takes the chest along.
- **Slow, quick, slow, and on curves.** Never a straight line, never a stop at full speed.
- **A small step back first.** Before an arm goes up it dips, before a jump the knees bend. Only a fright has no time for it.
- **Weight.** Something heavy pulls after it is caught: the knees and the back give in about two tenths of a second later. A thing that is lifted without that is made of paper.
- **Holding still is not freezing.** A breath, a small shift of weight, a blink.
- **What hangs comes later and swings on:** hair, scarf, bag. A bag hangs straight down whatever the arm does.
- **Footprints first.** A foot on the floor stays on its spot and keeps its direction. Who wants to turn, steps.
- **Two people never move in the same picture.** One starts, the other answers a little later.
- **In a film that repeats, everything that goes to and fro fits a whole number of times.** Or it jumps where the film begins again.

Flat people do most of this by themselves (`Act.play`). With ink people you put the steps one after the other in the plan.

`node tools/check-joints.js` finds a joint that does what no person can, a jump, and a standing foot that slides. `node tools/check-ink.js` does it for ink people. It can not see whether a movement is nice. A person has to watch the film.

More: [body-and-feelings.md](body-and-feelings.md) for the short rules; [joints.md](joints.md) for how far and how fast; [movement-for-a-story.md](movement-for-a-story.md) to go from "she is tired" to a movement; [recipe.md](recipe.md) part 1.

## How a feeling shows

![Nine feelings on two flat people, from the front and half turned: neutral, calm, soft smile, happy, laugh, surprised, sad, doubt, sleepy](pictures/feelings.jpg)
![An ink person who stands, laughs, is sad, is angry and shrugs: arms and shoulders tell as much as the face](pictures/ink-feelings.jpg)

**The brows and the lids say which feeling. The mouth only says how much.** Cover the mouth and ask again.

| Feeling | What carries it | What turns it into something else |
| --- | --- | --- |
| happy | cheeks up, the lower lid comes up a little, corners of the mouth up | only the mouth: a polite smile |
| laugh | eyes closed from below, a wide mouth, flat on top and round below | eyes closed from above: asleep |
| sad | the INNER ends of the brows go up, the lids hang, the mouth gets small | inner ends down: angry |
| angry | inner ends of the brows down, lids tight, mouth closed or shouting | ink only so far. `browTurn` 0 = angry, 1 = calm |
| surprised | brows high and round, a little white over the iris, an oval mouth | a lot of white and slanted brows: fear |
| doubt | two different halves: one brow up, one low and flat, the eyes look away | the low brow dives at the nose: cross |
| sleepy | the upper lids hang, the brows do nothing | brows down as well: annoyed |

**What comes first.** The eyes go to the thing. Then the face changes, together with the body or just before it. The gesture comes last. A feeling stays longer than the movement: the arm is down, the smile is still there.
A look at somebody, then the feeling, then a look away tells more than a bigger face.

**What gives away a false one.**

![A smile with only the mouth, a smile where the lower lids come up too, a sad mouth alone, and a sad face with the inner brows up](pictures/true-and-false-smile.jpg)

- Only the mouth moves. In a smile we believe, the cheeks push the lower lids up.
- It comes and goes like a light. A real one grows and fades slowly.
- The body says something else: a happy face over hanging shoulders. Useful, when you mean it.
- Everything at its strongest. Half the size is nearly always more real: `Face.feeling("sad", .5)`.

**The body helps.** Tired: weight on one hip, the head a little forward, slow, everything late. Shy: small gestures, elbows close, a look down and up again. Proud: chin and chest up, slow turns. Angry: quick, with hard stops, the head goes forward. Afraid: back and small, no get-ready.

These are ways to make a drawing readable. They are not a way to read real people: a real face often shows something else than what somebody feels, and people differ.

More: [body-and-feelings.md](body-and-feelings.md) has eleven feelings, the pairs that get mixed up (afraid and surprised, sad and angry), ages, and hand signs that hurt in some countries. Then [recipe.md](recipe.md), "Feelings"; [close-ups/feelings.md](close-ups/feelings.md).

## Talking

- Rhubarb listens to a voice file, `tools/talk.js` makes the mouths of it, and the person speaks them. Flat people only. Ink people have `talk: 1`, a mouth that goes up and down: fine for one second.
- **M, B, P, F and V are the ones people see.** Closed lips, or teeth on the lip, for at least one whole picture.
- Mouths run into each other. Lips a little before the chin.
- Not every sound gets its own mouth, or it chatters.

More: [talking.md](talking.md).

---

## Before you say "done"

1. Look at it big, then small.
2. Every hand: whose is it, which side do we see, where is the thumb?
3. Every elbow and knee: does it fold the right way?
4. Is the person as young as you meant?
5. Head turned: is the far side still a face?
6. `node tools/check-joints.js` (ink: `node tools/check-ink.js`) and `node tools/check.js`.
7. Changed a drawing on purpose? Save the new good pictures in the same commit ([checks/README.md](../checks/README.md)).
8. It looks wrong and you do not know why: [mistakes.md](mistakes.md) is sorted by what it looks like.

## I want to change ...

| I want | Go to |
| --- | --- |
| another flat person | `People.make`, `People.CHOICES` in `src/drawing/people.js` has every setting. Without code: the app, [app/README.md](../app/README.md) |
| another face | `portrait.size`: 17 measures, 1 = as drawn, stay between .8 and 1.2. One line in another shape: `portrait.points`, [see eyes](#3-eyes-and-brows) |
| a new feeling | `FEELINGS` in `src/drawing/face.js`: copy the closest one |
| a new hand pose | `POSES` in `src/drawing/hand.js`, then `sheets/hand-poses.html` |
| a new thing to hold | flat: `THINGS` and `GRIP` in `hand.js`, `HOLDS` in `flat.js` ([hands-and-arms.md](hands-and-arms.md), part 7). Ink: `things` in `ink.js` |
| a new movement | [movement-for-a-story.md](movement-for-a-story.md) |
| a new ink character | `node tools/new-ink.js noor --from dona` copies the one with the closest body, then [ink-people.md](ink-people.md#make-a-new-character) |
| something nobody can do yet | the last part of [recipe.md](recipe.md), [ink-people.md](ink-people.md) and [movement-for-a-story.md](movement-for-a-story.md) says what is missing |
