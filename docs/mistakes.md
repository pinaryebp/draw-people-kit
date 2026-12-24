# Mistakes we made, and what fixed them

For everybody who draws or moves people here, a person or an AI. Look up what your picture looks like, before you invent a fix.
Every line really happened. The numbers behind a rule stand in the guide that is named, not here.
How a person is built from zero: [piece-by-piece.md](piece-by-piece.md).

**How to read it.** "Where" is the name to search for in the code, or the guide: [recipe](recipe.md), [hands-and-arms](hands-and-arms.md) (with the part), [joints](joints.md), [talking](talking.md), [ink-people](ink-people.md), [close-ups](close-ups/README.md). **Open** = not solved. **Half** = better, not gone.
`flat.js`, `face.js`, `hand.js`, `engine.js` are in `src/drawing/`; `acting.js`, `rig.js`, `joints.js`, `keys.js`, `moves.js`, `talk.js` in `src/skeleton/`; `jumper.js` in `src/close-up/`; `ink.js` in `src/ink/`.

**Five checks that find most of it**

1. Did your change get saved, and is this the new picture? (see 60)
2. Zoom in on every hand, elbow and shoulder.
3. Look from twelve sides: `sheets/every-side.html`. Try the headscarf and long hair too, they show the most mistakes.
4. Every second picture of the movement, not only the first and the last pose.
5. `node tools/check-joints.js` (ink: `node tools/check-ink.js`), then `node tools/check.js`. They find what is impossible, a foot that slides, and what changed. They do not see what is ugly.

## Face, eyes, jaw and age

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 1 | old. It came back many times | lines from nose to mouth and under the eyes, hard shadows, small eyes, thick brows | no lines, soft shadows, eyes with their own size. Older on purpose = four small things only | `portrait.age`, recipe "Older is four small things" | the head at 500 pixels |
| 2 | fat | jaw too wide, big pink cheeks that sit low | narrow under the mouth, blush small and high. Too narrow makes the chin a point | recipe "Slim, not chubby" | front view on a grid |
| 3 | a long jaw | the reference sheet had one | move everything under the nose up together. Never the chin alone | `lift` in `face.js` | front, half, side |
| 4 | a monkey | small flat nose, short chin, big ears. Or arms too long | keep a real nose. The wrist hangs at the hip joint | recipe, part 3 | side view |
| 5 | asleep when they laughed | the eye closed from above | a laugh closes from below: the cheek pushes the lower lid up | `squint`, `Face.FEELINGS` | cover the mouth: is it still a laugh? |
| 6 | doubt was impossible, then it looked cross | both brows moved as one | left and right apart. One brow up, the other low and flat | `brow.L`, `brow.R` | `sheets/feelings.html`, also from the side |
| 7 | surprise was a heart, or a hole | wrong mouth shape, lips gone | an oval, higher than wide, with lips | `Face.FEELINGS` | same sheet |
| 8 | looking at the phone, but the eyes looked at us | only the pupils went down | the lids come down with the eyes | recipe "Typing on a phone" | the head close by |
| 9 | an angry long face when looking down | the features only slid down | looking down is its own drawing: more hair, shorter lower face, lids down | `portrait.views.down` | `sheets/heads.html` |
| 10 | dark skin with an orange neck | one fixed red-brown shadow for all skins | a shadow is darker than its own skin | `Face.tones` | all skins next to each other |
| 11 | a closed eye that still showed a circle, or no eye at all | eye and lid are two parts, only one was changed | closing the eye switches both | `blink`; `shut` in `ink.js` | one picture with `blink: 1`, every person |
| 12 | (ink) a sad face in every pose | brows drawn the wrong way round | `browTurn` 0 is angry, 1 is calm | ink-people, step 7 | the pose sheet |
| 13 | (ink) an open mouth over the chin | nothing held the mouth | give `chin` | `chin` in `ink.js` | the loudest pose |

## Head turning

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 14 | the far eye squeezed, or hanging off the face | the half turned head was drawn at its true angle | draw it less turned than it is, then hurry to the side | `shown()` in `face.js` | 30 and 60 degrees, big |
| 15 | an odd face between half and side | too many drawings in between | three heads and a back. A head never rests between 40 and 58 degrees: three quarters goes on to 55, the side begins at 58 | recipe "Three heads are enough" | 0 to 90 in steps of 4 |
| 16 | the head grew while it turned | every view had its own size | measure back of the hair to tip of the nose in all views | recipe "keeps its size" | the same number at 0, 30, 60, 90 |
| 17 | a strand, a brow or an eye that blinked out and in | parts were switched off, or faded | slide it behind the edge of the face | `face.js` | steps of 4 degrees |
| 18 | too big a nose at the half turn | true size reads as too big there | about a fifth smaller, only there | `neat` in `face.js` | 60 degrees |
| 89 | in a film the head flipped: bun, ear and hair jumped from one picture to the next | the quick part of the turn (55 to 58) was over in one or two pictures | spread it over about a third of a second, only while the head really turns: hand `s.face` on to the drawing | `Face.calm` in `face.js`, `TURNING` in `acting.js` | every picture of a turn beside each other |
| 90 | a head that stood still flickered between two drawings | it came to rest at 40 to 58 degrees, where they meet | a head stops at 40 or at 58, and stays with the one it took | `settle` in `acting.js` | a person who looks at somebody beside them, 3 seconds |
| 91 | an ear, or the far hand at the face, that was half there | it was faded by the angle, so a head at rest kept it half seen through | a head at rest: all or nothing. Fade only while the head moves | `moving` in `face.js`, `farAway` in `flat.js` | 0 to 20 degrees at rest; `peek` and `cheeks` from ten sides |
| 105 | a head that turned away in a hurry between 90 and 140 degrees and then nearly stood still, and a small jump right behind the ears | the turn from 90 to 140 was drawn stretched, to keep the eye and the mouth longer. And where the side view hands over to the view from behind, some pieces were left out or left in: thin hair at the forehead, the place of the eye, the far hair, the cloth under the chin, the far curls | from 90 to 180 a degree asked is a degree drawn. At the hand-over the first picture from behind holds the same pieces as the side view, and each one goes away over the next degrees, never at once | `passed` and the branch for the back in `face.js` | 90 to 180 and back at 24 pictures a second, every hair style, both sides: no step bigger than its neighbours; 90.5 against 90.7 |
| 19 | **Open:** the mouth changes fast at 47 to 51 degrees | two drawings meet there | nobody speaks while standing at that angle | talking, weak spots | |

## Neck, hair and headscarf

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 20 | a pipe, or no neck from behind | straight sides; the collar went up in the middle | a slope that starts under the hair. From behind the collar hangs lowest in the middle | `RING` in `flat.js`, close-ups/necks | 180 degrees |
| 21 | a corner behind a bent neck | the head bent, the neck did not | neck and upper back share the bend | recipe "Typing on a phone" | side view |
| 22 | a strip of skin between scarf and chin | the scarf did not follow the chin | scarf edge moves with chin, jaw and tilt. There is always cloth under it | `flat.js` "cloth between the chin and the rolls" | chin up, chin down, half turned |
| 23 | a scarf end over or under the wrong arm | one fixed order | order is decided per arm and picture | recipe "What is in front" | twelve sides |
| 24 | a beard | hair behind the neck reached under the chin | hair behind the neck ends behind the neck | recipe | side view |
| 25 | sausages, a wig, or a sun | curls all alike, same height, sharp points | thin at the parting, different heights, soft ends | recipe "Curly hair" | front and back |
| 26 | **Open:** long hair moves in one piece and does not hang when somebody bends | no movement of its own | avoid deep bows with long hair | recipe, weak spots | |
| 88 | a bun that changed its shape and jumped between 40 and 50 degrees | it was drawn twice, one for the front and one for the side | hair is a thing with a place on the head, drawn once and turned. Never two drawings for front and side | `knotAt` in `face.js` | draw a full turn, a picture every 10 degrees |
| 103 | a wig, a cap or a tent: the hairline ran in one slant from the top of the forehead to the ear, with the same heavy line as the outline | the hairline had no corner at the temple and no hair in front of the ear, the fringe locks hung far below it, and between 28 and 90 degrees it was only a mix with the side view | the forehead is a box: fringe, a corner at each temple, then down to a strip of hair in front of the ear. The far hair runs down the far edge to the brow. The three-quarter view (36) has its own points. A thin line where hair meets skin, the strong line only against the air. Long hair: a straight slant from the parting to the temple, then down the cheek | `HAIR36`, `BUN36`, `hairRim` in `face.js` | 0, 20, 30, 45, 55, 60, 90 side by side: the same hairline in every picture |
| 104 | short hair that hung behind the ear in a pointed slab, and long hair with a loose thin strip and a light gap beside the chin | the back of the hair was drawn as a shape of its own, not as hair on a skull and a neck | short hair follows the skull, turns in at the nape and ends in a short, nearly flat edge on the neck at the height of the ear lobe. The far side of long hair is one body with the hair behind the neck: only a narrow slice past the cheek | `SHORTS`, `SHORTQ`, `FAR48` in `face.js` | whole people with neck and collar, 45, 55, 58, 90 and 105 |

## Hands

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 27 | mittens, or fingers stuck on | flat shapes guessed again for every angle | one hand with bones, seen from any side. Never draw a new one | `hand.js` | `sheets/hand-poses.html` |
| 28 | the other person's hand | mirrored without thinking. The hand mistake we made most | say it in words first: whose arm, palm or back, where is the thumb. A hand up with the palm to us: thumb on the side of the head | hands-and-arms 1; ink-people "Before you draw" | make the pose yourself |
| 29 | an old, bony hand | lines on the back, bumps at the joints, sharp bends | young = smooth, soft gaps, faint knuckles | `age: .08` in `hand.js` | hand at 400 pixels |
| 30 | a thumb like a plug | the thumb began at the edge of the palm | it grows from low in the hand, near the wrist, in one line | `hand.js` | palm and back |
| 31 | fingers that change at random while walking | finger bends followed the arm swing | a hand changes only through a named pose | `Hand.POSES`, `LIMITS` | `check.js`, hand numbers |
| 32 | a phone that made a somersault | fingers and back of the hand turned apart | one short turn round one line | hands-and-arms 8 | every second picture |
| 33 | a hand half black, or full of false lines | half a pixel in the line shader. The first guess (a depth step) was wrong and was taken out | whole pixels | `hand.js` "whole pixels" | several sizes |

## Fists and grips

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 34 | a stump, or a fist with no thumb | fingers too short | wide and short, four long fingers folded, thumb ACROSS them, no nails | hands-and-arms 3, ink-people "good fist" | front and palm side |
| 35 | **Open:** a dark band under the knuckles when we see a fist from the back | not found yet | show a fist from the fingers or the palm side | recipe, weak spots | |
| 36 | a finger through the phone, fingers above the bread, a mug over the wrist | thing and hand were drawn apart | the thing is part of the hand drawing | `Hand.THINGS`, `GRIP` | six sides, `touch()` |
| 37 | a mug that never meets the mouth | the arm was turned first | the thing leads, then the hand, then the elbow | hands-and-arms 8 | at the moment of the sip |
| 38 | drinking like a salute | held by the handle, the elbow goes as high as the shoulder | for drinking: the hand round the mug | `hold: "mug"` | front view |
| 39 | a face hidden behind the mug | the near hand drank | drink with the hand further from us | `toonbox.html`, `film.html` | half turned |
| 40 | a hand that sinks into the chest, or crossed arms for "hand on the heart" | the arm was turned by eye | the hand gets a place on the body, the elbow follows | `TWO` in `acting.js` | twelve sides |
| 41 | (ink) a mug handle with the wrong thumb | a mirror is not the other side of a hand | draw the other side | `handle back` | both arms |
| 42 | a cup you could not see | same colour as the jumper | a thing is clearly lighter or darker than what is behind it | | small picture |
| 43 | thumb and finger do not meet in an OK sign, or the thumb of a fist floats in the air | the thumb was judged from the palm side only | tip to tip in `ok`; in a fist ON the fingers; another thumb for thick fingers | `hand.js`, `hand-rig.js`, hands-and-arms 3 and 9 | `sheets/hand-rig.html`, from the side |
| 102 | bony, old hands with hard dots on the knuckles | every knuckle had its own line, spot and shadow | nothing on a knuckle. Lines only where one shape lies over another, thin and ending in a point | `knuckles` in `hand.js`, hands-and-arms 2 | `sheets/best-hands.html`, pages 7 to 10 |
| 93 | a hand that shrinks or flips while it turns from palm down to palm up | the numbers of two views were mixed: halfway they are nothing | turn it round one line | `HandRig.turn` | page 6 of the same sheet |
| 94 | a small black dot between thumb and finger | a tiny hole, filled by the outline | close the gap or open it | `hand-rig.js` | from the side of the thumb |
| 95 | one hand missing on a sheet, now and then | the graphics card gave an empty picture and the page drew it straight | `Engine.sure` round every `Hand.draw` on a page too | see 61 | draw the sheet twice |

## Arms, elbows and shoulders

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 44 | puppet arms | tubes pinned on a chest, a ball for an elbow, a length that changed | one sleeve that grows out of the body. Bones keep their length | hands-and-arms 4 and 5 | arm up in 24 steps |
| 45 | an arm that grows out of the belly | the elbow was in front of the belly while the hand went out | the elbow goes out with the hand. No room? Move the thing, never the elbow | `Jumper.wrong`, `Jumper.draw` stops | cover the hand: does the arm still start at the shoulder? |
| 46 | hands at the knees | upper and lower arm too long | wrist at the hip joint, finger tips mid-thigh | recipe, part 3 | arms down |
| 47 | a banana | the elbow bent like a tube | outside a corner with a round tip, inside a crease | hands-and-arms 5 | 30, 60, 90, 120 |
| 48 | a robot that waves | upper arm level, forearm straight up | elbow low, the forearm swings, the hand follows a moment later | `wave` | |
| 49 | a raised arm without a shoulder | the shoulder stayed down | the shoulder goes up and in, the armpit opens | hands-and-arms 5 | front and back |
| 50 | the far arm over the chest, seen from the side | one fixed order of arms | order from where the arm really is, per picture | `flat.js` | 60, 90, 270, 300 |
| 51 | an arm over the face when waving to the side | seen exactly from the side | the shoulders turn a little, the head stays | `Act.open` | 90 degrees |
| 52 | **Half:** a soft double edge near 62 and 288 degrees | behind and in front fade into each other | do not stop there | recipe, weak spots | |
| 92 | a stub: the hand grows out of the elbow | the forearm points straight at us, often only for four pictures on the way up | the elbow turns out of the way, the hand stays. Own pose: elbow 8 cm further out, or turn the body 15 to 30 degrees | `Act.ELBOW`, `tools/make-elbows.js` | `check-arms.js`, `check-film.js` |
| 96 | a sleeve like a pipe, with the hand laid on its end | the cuff bent along with the hand, and no wrist showed | the cuff stays square to the forearm; a short narrow wrist is bare, and bends | `CUFF` in `flat.js`, hands-and-arms 11 | `sheets/wrists.html`, bent both ways |
| 97 | a loose tick or thin grey line beside a cuff | the line of the sleeve ran on after the cuff began | the line stops where it meets the cuff | `stub` in `flat.js` | the cuff close by, both arms |
| 98 | a hard dark jagged crease in crossed arms | two outlines lay almost on each other | one line, soft, ending in a point | `flat.js` | crossed arms, both wrists close by |
| 99 | good at both ends, impossible in the middle | the hand went in a straight line from one place to the other | round the shoulder, every joint the short way | `Reach.between` | ten pictures of the way there |
| 100 | somebody who points and looks unsure | the elbow was bent 80 degrees | a long arm: 30 degrees or less | `Reach.TARGETS` | a small picture |
| 101 | a dark ring over the hand, only on small people | a limit was written in pixels (`l > 2`), so a small person fell under it | every limit is a share of the size of the person: `.0024*k` | `flat.js` | the same picture at size 100, 200 and 400 |
| 106 | nothing: every picture was right, but a page of somebody else with its own `pose` stopped with "Assignment to constant variable" | a list of names was cut in two and the second half lost its `const`, so the drawing code wrote to a name of the whole page. The same in the ink people (`w`, `t`, `on`) and in a long coat (`under0`) | every name in `src/` has its own `const` or `let` | `flat.js`, `ink.js` | `tools/check.js` says LOOSE NAMES when the drawing code leaves a name behind in the page |

## Legs, feet and clothes

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 53 | skating | the body moved and the feet had to follow | footprints first, the legs reach for them | `pose.Legs` | one foot in ten pictures |
| 54 | a knee that snaps | the step was longer than the leg | shorter step or lower hips | recipe "Joints have limits" | `check-joints.js` |
| 55 | an ankle folded in the air | the foot stayed level under a slanted shin | the heel lifts, the toes point down | `leg` in `rig.js` | `check-joints.js` |
| 56 | a corkscrew leg | the body turned over a standing foot | step first, 30 to 60 degrees at a time | recipe | `check-joints.js` |
| 57 | hooves | a shoe without a bend | two parts that bend at the ball of the foot | `flat.js` "fold" | side, heel up |
| 58 | tights | trousers as wide as the leg | loose tubes, same width at knee and hem | recipe, part 3 | |
| 59 | gaps and notches (hem, seat, armpit, hips) | two shapes ended at the same line | shapes overlap, and share one outline | recipe "Hips and seat" | bend, sit, jump |

A white cuff looked like a bandage: a cuff has the colour of its sleeve.
**Open:** the recorded "sit down" keeps the knees together (narrow lap from the front). The toes of a bent shoe are short.

## Working order, pictures and films

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 60 | "my fix does nothing" | the change was not saved, half saved, or the old picture was opened. At least five times | look for your new line in the file, delete the old picture, then draw | recipe, part 4 | time of the file |
| 61 | a hand or the whole jumper was missing, no error | the graphics card gave back an empty picture. First only the hands were cured, the jumper had the same fault | every picture from the card goes through one door. After a fix, search for every other place with the same code | `Engine.sure` | draw a film three times |
| 62 | hands gone after the computer slept | the card dropped out, the old engine stayed empty | make a new engine | `Engine.ready` | `node checks/lost-card.mjs` |
| 63 | a hand missing only in some browsers | the picture said "ready" too early | never your own `new Image()` | `Engine.picture` | |
| 64 | flicker: street first, people later | each part was painted when it was ready | paint everything in one go | `examples/friends-meet.html` | |
| 65 | a face with the cut-outs of its neighbour | two drawings on one page shared an SVG id | every person gets an own `id` | `Flat.person({ id })` | two people |
| 66 | a film that was "finished" but broken | ffmpeg failed and nobody was told | the tool stops with an error | `tools/render.js` | |
| 67 | a computer without memory | one browser drew thousands of pictures and grew to 14 GB; others were left open | few pictures per browser, a memory limit, close what you open | `tools/render.js` | |
| 68 | a stool beside the person | the test page left out a setting or a half step that the app has. The drawing was right | test with the settings of the app | | compare with the app |
| 69 | a slider that took 4 seconds | hands were drawn again for each step | keep the last hands | `Hand.image` | |

## Movement

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 70 | a machine | everybody had one walk; everything arrived together | own `style` and `rest`; trunk, head, arm, hand each a moment later | `acting.js` | |
| 71 | hands on a lift | straight paths, both hands together, one frozen shape | curves, slow start, soft landing, one hand later. Lift: wrist first. Land: finger tips first | hands-and-arms 6 | every second picture |
| 72 | stiff | weight on both legs | one hip carries, the other knee is soft | `Act.rests` | |
| 73 | feet that float in a recording | recorded people have other legs | standing feet get fixed spots | `Moves` | `check-joints.js`: more than 2 cm is an error |
| 74 | a jump of a few centimetres between two movements | cut at a random moment | stand a moment in between, or join where the feet match | `moves.js` | the four pictures round the join |
| 75 | a jump of 10 to 13 centimetres when a walk goes over into a recorded move | the place was taken from one, the pose from the other | place, turn and pose glide over together | `Keys.walkThen` | the pictures round the join |
| 76 | a hand that flips over in one picture | two ways to turn are equally short | choose once and keep it | hands-and-arms 8 | **Open:** one case, the left hand in "jump" |
| 77 | possible in numbers, impossible to the eye | only the 3D bones were measured | a pose must be possible AND look possible from this side | joints "Impossible together" | cover the hand, follow the arm |
| 78 | a walk that left the picture, or went the wrong way | direction was read once, when the button was pressed | ask the direction in every picture. Try both orders: turn then press, press then turn | app | |
| 86 | (ink) a shrug that says "come here" | only the hands moved | the shoulders make a shrug: both up, the head a little to the side | `shoulderR`, `shoulderL` | cover the hands |
| 87 | (ink) an arm that bends backwards in a shrug | somebody who stands sideways got the shrug of the others: one arm behind the back | both hands to the front, thumbs up | `shrug` in `nephew.js` | `check-ink.js`, and your own arm |

**Open:** salsa is the weakest recording.

## Talking

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 79 | A, E and L were one mouth in three sizes | only the jaw opened | lips and jaw are two numbers | `part`, `jaw` | `sheets/mouths.html` |
| 80 | a shut mouth from the side | the mouth was painted inside a closed outline | the outline itself opens | `face.js` | 90 degrees |
| 81 | no M, B or P | the sound is shorter than one picture | hold it for at least one picture | `HOLD` in `talk.js` | pictures next to the words file |
| 82 | other mouths the next day | Rhubarb gives slightly different times | make the words file once, keep it | talking | |
| 83 | "A" gave closed lips, or "F" a round mouth | two lists use the same letters for other mouths | `Face.MOUTHS` = the sound, for a still. `Talk.SHAPES` = the letters of Rhubarb, for a film | talking, "Two lists" | |

**Open:** no mouth for TH, no nods with the words by itself. Listening with sound is a job for a person.

## Perspective

| | It looked like | True cause | Do this | Where | Check |
| --- | --- | --- | --- | --- | --- |
| 84 | people pasted on a street | people and street had two horizons | one camera for all, always give `eye` | recipe, Perspective | same height = cut at the same place by the horizon |
| 85 | a standing foot that slid 5 pixels | the points moved to show another side | points go through the camera only | same | |

## Checks that lied

- **Small pictures hide it.** In a row of small heads a wrong head looked fine. Compare at 500 pixels.
- **Only the poses at the ends.** Most mistakes hide in between.
- **Marks for our own work were too high**: they were given to stills, and people judge the movement. Say that you only saw stills.
- **The check got stale.** When you change what a rule allows, run `check-joints.js --prove` too. It happened: the ankle learned to lift the heel, the drawing got better, and three saved answers were suddenly wrong.
- **A test page that is not the real page.** A film worked in our test and stopped in Chrome: the browser has a global word `Ink` of its own, so "is there an `Ink`?" says yes without our file. Ask for `Ink.cast`, and test the page that people open.
- **`getBBox` counts what you can not see.** Parts that are cut off by a mask still count, so a close-up of a hand showed the whole room. Measure from the wrist instead.
- **Never loosen a rule to make the alarm quiet.** A known case is written down and printed every time.
- **Changed for speed or tidiness only?** Compare the text of the SVG before and after. The same letters means safe.

## AI pictures and other AIs

- An AI picture is good for looks (colour, line, clothes) and bad for facts (angles, left and right, palms, which arm). Pictures from one maker are one opinion.
- Copy a thing only when several sheets agree AND your own body can do it.
- A better sheet: one part, one hand, a numbered list of views, a cuff on every wrist. See "Before you draw or place a hand" in ink-people.
- **A list of mistakes from another AI is a list to check.** One time about one in three was not there; another time 1 of 25 points was right. Zoom in on each one, then fix.
- They still pay off: another AI found the far sleeve over the chest. Ask with big pictures, one person at a time, and check that the answer is not empty.
- Say which pictures were really looked at, and by whom.
- Let somebody fresh say what they see before you explain it.

## Working with somebody's feedback

- **Look in the repo first.** Simple new hands were made while the good ones were already there.
- **Fix the one weak part**, not "make it better". Then look for the same mistake everywhere else.
- When somebody says "impossible", they are nearly always right, also when the numbers are fine.
- One photo or short film of a real hand beat five rounds of guessing. It never goes into this repo.
- Ask which picture and which moment they mean. Measure on a grid, do not guess.
- A strong style beats a tidy one: big shapes, one feeling, one small joke. Ask for example pictures before you draw ten.
- Show what is still weak yourself.
- Dots and sliders let a person set a proportion in seconds that takes an AI five rounds.

## Tried and thrown away

| Way | Why it went | Still useful |
| --- | --- | --- |
| Heads from balls and tubes | an egg, old, or a monkey. Repairs never ended | no |
| A real 3D head model, painted like a cartoon | good from the side, stiff and shaded from the front. Flat was wanted | no |
| One painted portrait, copied closely | front and side only, nothing to move | no |
| A whole 3D person as the picture | looks like a doll | yes: it is the hidden skeleton |
| An AI picture cut up and moved | pretty, but wrong hands and rounds of repairs | for looks only |
| A true 45 degree head and more heads in between | squeezed far eye, odd faces | no |
| Flat fingers per angle | wrong at every new angle | for ink people, with a drawing per side |
| A mirror for the other side of a hand | thumb and nails end up wrong | a mirror is right for the other ARM |
| Six styles and ten tidy funny people | too polite | `ideas/`; they led to the ink people |

## Still open, in one list

19 mouth at 47 to 51 degrees. 26 long hair. 35 ridge on a fist from behind. 43 OK sign. 52 arm at 62 and 288 degrees. 76 hand in "jump".
TH. Salsa. Narrow lap in "sit down". Ink people: one angle only. Two people who touch, stairs, kneeling, lying down.

**A new mistake?** Add one line in the right table: looked like, cause, what to do, where, check. No names, no private pictures.
