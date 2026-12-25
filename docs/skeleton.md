# The skeleton: how it moves along

Read this before you change `src/skeleton/rig.js`, `rig-data.js`, `tools/import-blend.py` or `tools/tailor.js`. How far a joint may go is in [joints.md](joints.md). Every joint in one picture and a table: `sheets/skeleton.html`.

There is one skeleton of 51 joints. Two things stand on it:

- **The cartoon** (`src/drawing/flat.js`): it asks for the places of the joints and draws lines around them. This is what people see.
- **The 3D body** (`Rig.draw`): cloth and skin that hang on the joints. Only painted when somebody asks for it. It has 15 more joints of its own, the hidden helpers.

Names, places and axes of the 51 joints never change: old films, movements and poses are written in them.

## 1. The shoulder goes along with the arm

An arm that goes up takes the collarbone and the shoulder blade with it. Without that the arm hangs from a ball beside the neck.

**The rule: this happens in one place, `shoulders()` in `rig.js`, to the finished pose, right before it is drawn.**

1. The pose itself is never changed. `Rig.where` gives the joints as the pose has them, `Rig.drawn` as they are drawn. The cartoon uses `Rig.drawn`.
2. What the pose already gives the collarbone counts (acting, recorded movements, `Reach`). Only what is missing is added. So it is never added twice, whoever made the pose and in whatever order. A shrug stays a shrug.
3. A hand that touches something stays where it is. With a bent elbow the hand keeps its place and the elbow gives way; with a straight arm the whole arm goes along.
4. Do not write a collarbone into a new pose to "help" an arm that goes up. Write one only when the shoulder itself says something (a shrug, a sigh).

`high` = how far the upper arm is lifted from hanging, in degrees. `soft(a, b, v)` goes from 0 at a to 1 at b, slowly at both ends.

| What | Formula | Hanging | Level (90) | Straight up |
|---|---|---|---|---|
| Up, degrees | `27 * soft(32, 155, high) ** 1.9` | 0 | 6 | 27 |
| Back, degrees | `6 * soft(35, 150, high) * (.45 + .55 * side)` | 0 | 3 | 6 |
| Forward, a straight arm that reaches ahead | `13 * ahead² * soft(150, 95, high)` | 0 | 13 | 0 |

Why these numbers:

- A real collarbone goes up 11 to 17 degrees and rolls back 31 more, and that roll lifts its outer end too, because the bone is curved `GIRDLE`. Our collarbone is one straight stick, so its 27 degrees stand for both together. That is our own estimate from those numbers.
- **6 at level, not 13.** A curve that goes up evenly was tried first. It is nearer to the study, but in the drawing an arm to the side looked like a shrug. The late curve does not.
- **6 back, not 16.** A real one goes back 16 `GIRDLE`. With 20 and with 10 the sleeve of the far arm stuck out behind the back as a little tab, seen from the side (hooray, jumping jacks).
- Forward counts only for a straight arm. Otherwise peek-a-boo bends a wrist over 60 degrees.

## 2. The neck bends in two places

`Rig.lowNeck(nod)` says which part of a head movement the low neck takes. The rest is the top, between the ears.

| | Low neck | Top |
|---|---|---|
| Nod up to 10 degrees | 20 of 100 | 80 |
| Nod of 50 | 66 | 34 |
| Tilt | 75 | 25 |
| Turn | 36 | 64 |

So a small yes happens at the top and looking at your shoes happens at the collar. `acting.js` and `moves.js` both use it.

## 3. The back

Bend is mostly lower back, turn is mostly ribs, a lean to the side is shared. In the pose the back has two joints (`Spine`, `Chest`). The 3D body spreads the same movement over four pieces, both ends stay exactly where the pose has them:

| Piece | Height at rest | Bend done | Lean done | Turn done |
|---|---|---|---|---|
| Low | 0.96 m | 36 of 100 | 28 | 9 |
| Waist | 1.05 | 72 | 55 | 20 |
| Ribs | 1.13 | 88 | 79 | 62 |
| Chest | 1.23 | 100 | 100 | 100 |

The cartoon still uses the two joints. Four were tried in it: at the size people see, one could not tell the pictures apart.

## 4. The walk

The hips are highest when one leg stands under the body and lowest when both feet are on the floor. In `acting.js` the hips go down by up to 3 cm times the bounce of the walking style. The knees are kept from jumping by a filter over 7 to 9 pictures; with a narrower one 12 knees were too fast in `check-joints.js`.

How much the hips go up and down, in cm:

| Style | Before | Now |
|---|---|---|
| calm | 1.2 | 1.4 |
| relaxed | 2.5 | 2.5 |
| bouncy | 2.4 | 2.9 |
| quick | 1.0 | 1.7 |

A grown-up's hips go 4 to 5 cm `GAIT`. Ours cannot with this length of leg and step: they would walk with bent knees all the time. Feet still stand: on average they move less than 0.1 mm while they carry weight, 3.4 mm at the most, as before.

## 5. The hidden helpers of the 3D body

`helpers(M)` in `rig.js` works them out from the finished joints. No pose can name them and `Rig.bones` does not list them. In `rig-data.js` they have `h: 1`.

- **Arm0, Arm1, Arm2**: the upper arm in thirds. A turn round the length of the arm is nothing at the shoulder, half in the middle, all at the elbow. How far the arm is turned is read from the way the elbow folds; with a nearly straight elbow (under 14 to 30 degrees) the pose decides.
- **Fore0, Fore1, Fore2**: the forearm in thirds. The elbow is only a hinge; the palm turns more and more towards the wrist, because the two bones of the forearm cross `CROSS`. No study with exact shares along the forearm was found: even thirds are our choice.
- **Low, Waist, Ribs**: see 3.

After that `cloth()` calms the sweater: each point moves a little towards its neighbours, five times. Not near the collar: there the edge is open, and calming pulls it away from the neck.

`lap()` lets the hem ride up on a lifted thigh. It works out how high the hem has to be in 48 directions round the body, evens that out, and lifts the cloth straight up. Only the body of the sweater, never the sleeves.

`seat()` lets the trousers span over the middle at the back when somebody sits or squats. Without it the two legs show as two halves, far too much for a dressed cartoon person.

Under the scarf the sweater goes in by up to 22 mm (`underScarf`), or its shoulder looks through the scarf when somebody moves.

Two shapes help the shoulder cloth: `Lift` (arm level) and `Overhead` (arm up). They come from the second character with the numbers of its maker: `lift = clamp((up + .955) / .88)`, `over = clamp((up + .075) / 1.022)`, where `up` is how much the upper arm looks up, −1 to 1; both less when the arm goes forward.

## 6. How rig-data.js is made

```
python3 -I tools/import-blend.py first.raw  first.js
python3 -I tools/import-blend.py second.raw second.js --only 'Sweater \| Raglan|Ribbed cuff'
node tools/tailor.js first.js second.js src/skeleton/rig-data.js
```

The same two files always give the same result, byte for byte. From the first character: joints, head, hands, trousers, shoes, movements. From the second one: only the sweater and its cuffs. `tailor.js` then

1. adds the helpers;
2. cuts the sweater to our own waist and shoulders, adds soft folds above the cuff, and spreads the weights over the length of back and arm;
3. sews seat and legs into one piece, so there is no flap at the seat, with a crease from the inside of the leg up to the hip bone;
4. brings the neck edge of the new sweater up or down until it meets our own collar, and hangs it on the chest alone;
5. pulls the leather of the shoe inside the edge of the sole.

**Which files hold shapes or numbers of the maker's kit:** `src/skeleton/rig-data.js` (both characters). Only numbers: the two formulas for `Lift` and `Overhead` in `src/skeleton/rig.js`. Only names of its parts and joints: `tools/tailor.js`, `tools/import-blend.py`.

## 7. What did not work

- **Taking the whole second character.** Its joints have other parents and axes, so every pose would have to be written again. Standing, its sweater looked like a cape: arm and body one wide shape.
- **Our old sleeve with better weights.** Sleeve and body were two parts pushed into each other. Whatever the weights, a ball stayed at the shoulder.
- **Putting the collarbone into the poses, one by one.** Two branches change arm poses. One place that looks at the finished pose is safer.
- **Pushing the hem away from the thigh.** It went to both sides of the leg and left a tail between them and a notch in the rib. The hem now goes straight up.
- **Working out the hem point by point from the edge of the thigh.** The rib frayed into spikes at the side. Hence the 48 directions, evened out.
- **Calming the cloth right up to the collar.** A light gap opened between collar and sweater when the person bent down.
- **Taking the two legs of the file as mirror pictures.** Both run round the same way, so column 10 is outside on the left leg and inside on the right one. The right hip was torn until the right leg was read backwards.

## 8. The numbers, before and now

Twist = the most the sleeve turns per centimetre of arm, in degrees. Sleeve = its thinnest place, 100 is the size at rest.

| Pose | Twist before | Twist now | Sleeve before | Sleeve now |
|---|---|---|---|---|
| standing | 3.1 | 1.2 | 98 | 99 |
| arms crossed | 3.4 | 2.8 | 73 | 86 |
| hand on hip | 7.6 | 2.4 | 70 | 87 |
| sitting | 3.0 | 1.0 | 81 | 92 |
| squat | 2.5 | 2.7 | 92 | 96 |
| palm turned | 3.4 | 1.3 | 70 | 85 |
| **bending down** | 1.0 | **5.0** | 96 | 96 |

Still open:

- Bending down with the arm reaching: the turn sits in a short piece at the elbow.
- The leg at the knee gets thinner on the inside of a deep bend: 77 of 100 sitting, 66 in a deep squat, 61 bending down (before: 92, 88, 86). The front stays round.
- An arm straight forward, seen from behind, still has a rather round shoulder.

## Sources

Read by us:

- `GIRDLE` Ludewig and others 2009, collarbone, blade and arm in twelve people: https://pmc.ncbi.nlm.nih.gov/articles/PMC2657311. Collarbone back 23 to 39, up 11 to 17, rolled back 0 to 31; blade turned up 11 to 50; about 2 parts ball joint to 1 part blade.
- McClure and others 2001: https://pages.uoregon.edu/biomech/obl/articles/2001_mcclure_jses2001.pdf
- `GAIT` https://ouhsc.edu/bserdac/dthompso/web/gait/knmatics/gait.htm: 5 cm up and down, 6 cm to the side, the pelvis sinks on the side of the swinging leg.
- Pelvis while walking, 20 healthy adults: tipped forward 10 on average (men 10.1, women 9.9): https://pmc.ncbi.nlm.nih.gov/articles/PMC2843703

Seen only as a summary in a search, the page itself did not open. Do not build on these without reading them:

- `CROSS` the radius crosses over the ulna: https://ncbi.nlm.nih.gov/books/NBK545260
- Skin of the upper arm lags behind the bone at the shoulder: https://eprints.soton.ac.uk/505073/2/1-s2.0-S0021929025004051-main.pdf
- Ribs turn about 25 to each side: DOI 10.1097/BRS.0b013e318267254b
- Ribs, each joint 2 to 5 degrees: https://www.pubmed.gov/27487429/
- Hips about 5 cm up and down in a walk: https://www.doi.org/10.1016/j.jbiomech.2014.02.002
- https://pmc.ncbi.nlm.nih.gov/articles/PMC5433776
