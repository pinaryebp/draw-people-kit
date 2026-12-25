# How a human arm moves

An arm does not go in every direction. Every joint has an end, and the end changes with the joint next to it. This page says where the ends are, what people often draw wrong, and how the code keeps an arm right.

All numbers live in one place: `LIMITS` and `LIFT` in `src/skeleton/joints.js`. The films, the pictures with the arc and the refusals all read them there, so they cannot tell different stories. More about all joints: [joints.md](joints.md).

## The movements

Degrees. "Every day" = where people go without thinking. "Stop" = where a normal adult stops.

| Film | Movement | 0 is | Every day | Stop | What goes along |
| --- | --- | --- | --- | --- | --- |
| 1 | Lift forward and up | the arm hangs | 120 | 170, beside the ear | the shoulder goes up |
| 2 | Lift sideways and up | the arm hangs | 90 | 160 | the upper arm turns out, so the palm turns up on the way past the shoulder; the shoulder goes up |
| 3 | Straight back | the arm hangs | 30 | 50 | a small lean forward |
| 4 | Across the chest | the elbow is in front of its own shoulder | 25 | 45, the upper arm meets the chest | the elbow stays in front of the body |
| 5 | Elbow | straight | 135 | 147, the hand is near the shoulder | nothing. A door: it opens and closes, never backwards, never sideways |
| 6 | Turn the upper arm, elbow bent 90 | the forearm points to the front | 60 out, 70 in | 70 out, 75 in | inward, the elbow comes a little to the front, or the belly stops the forearm at about 40 |
| 7 | Turn the forearm, elbow bent 90 | the thumb is up | 60 each way | 80 palm down, 88 palm up | the elbow stays still |
| 8 | Wrist | the hand is in line with the forearm | 45 back, 35 to the palm, 12 to the thumb, 25 to the little finger | 66, 74, 20, 35 | the fingers |

Films 9 to 15 are things people do with several joints at once: take a jar from a shelf, scratch the back of the head, hand behind the back at the waist, hand on the other shoulder, drink from a glass, throw a ball underarm, walk. Films 16 to 24 are the quiet things of every day, with both arms: see "Everyday arms" below.

In a walk the arm goes with the leg of the other side. The elbow is bent about 35 in front and about 20 behind.

## When one joint changes the end of another

- **Arm up at the side:** past 95 the upper arm must be turned outward (palm up). With the palm down the bone meets the top of the shoulder.
- **Arm up:** the shoulder goes up too, about 1 degree for 2 degrees of arm once the arm is past 30.
- **Arm back:** 50 when it hangs, 35 when it is out to the side, 12 when it is up. Behind the head only the hand goes, with a bent elbow.
- **Turning the upper arm:** 70 out and 75 in with the elbow at the waist. With the arm level at the side up to 100 out. With the arm in front up to 100 in, so the forearm can lie on the chest.
- **Straight elbow:** upper arm and forearm turn together and the palm goes further round than with a bent elbow.
- **Fist:** a wrist with a fist bends only 54 to the palm.
- **Wrist:** bent back and tilted to the side, both all the way, does not go.
- **Hand and body:** a hand or an elbow lies on the body, never in it. One arm lies on the other.

## Everyday arms

What people do with their arms when nothing special happens. Every pose has a name in one table, `Reach.EVERYDAY` in `src/skeleton/reach.js`, one line each:

```js
const s = Act.play({ size: who.tall }, 5).at(t);
const pose = Reach.both(s.pose, "book", u);   // both arms on their way to the book: u = 0 not yet, 1 = there
```

| Name | Film | What the arms do | Elbow | Wrist |
| --- | --- | --- | --- | --- |
| `hang` | 16 | hang beside the body, never two the same | 14 and 22 | loose, the hand hangs a little to the palm |
| `book` | 17 | hold an open book in front of the chest | 113 and 116, beside the ribs | 10 to the palm |
| `heart` | 18 | one flat hand on the chest | 126, down and in front | 10 to the palm |
| `lap` | 19 | sitting, one hand on the other | 75, beside the waist | 12 to 19 back |
| `knees` | 19, on the way | sitting, a hand on each thigh | 63 and 73 | 8 to 16 back |
| `write` | 20 | sitting, forearms on a table, a pen, the other hand holds the paper | 84 and 79 | 17 and 3 to the palm |
| `phone` | 21 | both hands at a phone, the thumbs type | 98 and 95 | straight |
| `wave` | 22 | upper arm out, forearm up, palm to us | 95 to 122, the forearm swings | straight |
| `give` | 23 | a cup to somebody beside you | 79, it never gets straight | 13 back |
| `cup` | 23, on the way | a cup that waits before the belly | 94 | straight |
| `carry` | 24 | something as large as a baby on the left forearm, the right hand under it | 94 and 104 | 11 and 8 to the palm |

**In a film** you need no code for this: `arms: [[0, "book"], [4, "hang"]]` beside a person in a plan, see [make-a-film.md](make-a-film.md#the-arms-of-every-day).

`sits: true` in a line: the legs must sit already. `holds` in a line: what is in the hands, `Hand.hold` says where it lies; the films show how. An arm that is not named in a line keeps what it did.

What went wrong in older drawings, and what must be seen instead:

1. **The hand is on the chest or on a book, and the forearm is a stub.** One must see an upper arm, an elbow, a whole forearm and a wrist. A forearm may only look short when it points at us, as with a book from the front.
2. **An arm that reaches to the side bends like rubber.** The elbow is a corner. Upper arm and forearm stay straight and as long as they were.
3. **Somebody sits and has no arms, only the edge of a sleeve.** Sitting arms are bent about 60 to 75, and the elbow is beside the waist.
4. **Hanging arms are stiff and the same in everybody.** Nobody's arm hangs straight: 10 to 25 in the elbow, one more than the other, and one hand is turned in a bit more.

### Beside poses that were measured on 3D people

Another set of arm poses was set by eye on 3D people and then measured (not in this repo). Degrees, theirs / ours:

| Joint | Hand on the heart | Book, right arm | Hands on the thighs, right arm | Wave | Baby, the arm that carries |
| --- | --- | --- | --- | --- | --- |
| Lift | 44 / 46 | 11 / 12 | 16 / 11 | 80 / 62 | 18 / 20 |
| Towards the front | 73 / 47 | 29 / 4 | 38 / 49 | 14 / 20 | 10 / 75 |
| Upper arm turned (+ out) | -70 / -63 | -12 / -18 | -40 / -31 | 70 / 55 | -36 / -44 |
| Elbow | 117 / 126 | 105 / 113 | 59 / 63 | 95 / 108 | 92 / 94 |
| Palm up (+) or down | 34 / 34 | 74 / 61 | -53 / -64 | -8 / -20 | 79 / 61 |
| Wrist back (+) or to the palm | -7 / -10 | -17 / -10 | 12 / 16 | 6 / 5 | -42 / -11 |
| Wrist to the thumb (+) | -1 / 7 | 9 / 7 | -4 / -4 | 0 / -5 | -6 / -16 |

- The elbows agree within 13 degrees in all of this table. "Towards" says little while the arm hangs (lift under 20): there a few centimetres of elbow are many degrees.
- The heart was changed after this look: our elbow stood out to the side and the hand folded 16 at the wrist. Now it comes down and forward.
- The wave: our upper arm is lower, 62 and not 80, and the elbow is folded more. Both are a wave; theirs is the larger one.
- The baby: their fingers go round the baby's back, so the wrist folds 42. Our hand lies under the baby and is nearly straight. The other arm is another pose (theirs lies on the baby's back, ours is under the seat and the legs).
- In the lap theirs has a hand on each thigh, that is our `knees`. Our `lap` has one hand on the other and bends the elbow 16 more.

## Six mistakes people make most

1. **The elbow bends the wrong way.** It is a hinge. If the forearm must point somewhere else, turn the upper arm.
2. **The arm goes far behind the body.** A straight arm stops at 50. For more, lean the body forward or turn the chest.
3. **The palm turns in the wrist.** It turns in the forearm, over its whole length. The wrist only nods and tips.
4. **The arm goes up and the shoulder stays low.** Then the arm looks stuck on and too short.
5. **The arm goes up at the side with the palm down.** It must turn out on the way, or go up more in front.
6. **The thumb is on the wrong side.** Left hand seen from its back, fingers up: the thumb is on our right. Right hand: on our left. Palms: the other way.

## How to call it

You say how far each joint goes, and get the pose:

```js
const s = Act.play({ size: who.tall }, 5).at(t);
const pose = Reach.angles(s.pose, "R", { lift: 90, towards: 90, twist: 0, bend: 30, palmUp: 0, back: 0, thumb: 0 });   // the right arm level to the front, elbow a little bent
```

`lift` 0 = it hangs, 90 = level. `towards` 0 = to the side, 90 = to the front, -90 = back. `twist` + = the upper arm turned outward. `bend` = the elbow. `palmUp` 0 = thumb up, + = palm up. `back` and `thumb` = the wrist. What you leave out is as in an arm that hangs.

You know where the hand must be, not the angles: `Reach.arm`, see the first lines of `src/skeleton/reach.js`.

**A wrong arm is refused.** `Reach.angles` and `Reach.arm` stop with a sentence that also says what to do instead:

> right elbow bends backwards by 40 degrees; an elbow only bends 0 to 147. Turn the upper arm instead.

The tool that writes movement files for the 3D people (`friends-3d/move.js`) looks at every picture of a film and stops in the same way.

For a funny character, on purpose: `Reach.angles(pose, "R", { bend: -40 }, { funnyArms: true })`, `Reach.arm(pose, "R", target, 1, { funnyArms: true })`, or `funnyArms: true` beside the person in a plan for `move.js`. There is no other way past it.

How much is let through: an angle you type may not pass the stop. A pose that is only looked at may be 5 degrees over (3 for an elbow that goes backwards), because people differ. Two crossed arms may sink up to 6 cm into each other, that is sleeve and flesh.

- `Joints.refuse(pose)` gives the same sentences as a list. `[]` = the arms are possible.
- `node tools/wrong-arms.js` tries 13 wrong arms: all must be refused.
- `node tools/arms.js film arm-1.json --out arm-1.mp4` draws a film, `look` the same film as rows of 12 pictures, `stops` the ends from close by, `hands` every hand large with left or right, back or palm and the side of the thumb, `limits` the picture with the arc, `all` everything small. The movement files come from `node friends-3d/arm-moves.js`.

Colours of the arc: mint = every day, yellow = as far as it goes, the red line = here it stops.

## Sources

Opened and read, with the numbers that were compared:

- [CDC, normal joint range](https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html), adults 20 to 44, women / men: arm forward and up 172 / 169, elbow 150 / 145, elbow past straight 5 / 1, palm down 82 / 77, palm up 91 / 85.
- [Shoulder, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7549223/), by their own strength, age 20 to 24, men / women: forward and up 171 / 165, sideways and up 158 / 156, turned outward 62 / 74. The 180 of many school books is usually not reached.
- [Shoulder, 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3785041/): back 28 to 31 by their own strength, turned inward 96 to 98.
- [Shoulder, Healthline](https://www.healthline.com/health/shoulder-range-of-motion): back 45 to 60, sideways and up about 150, across the chest 30 to 50, turned inward 70 to 90, outward 90.
- [Wrist](https://synapse.koreamed.org/articles/1122791): to the palm 74, back 66, to the little finger 28, to the thumb 19.

No number in `joints.js` had to change. Less sure: "every day" is mostly a working value, and "back" is 28 to 31 by the arm alone, 45 to 60 in other tables; 50 is a careful end between them.
