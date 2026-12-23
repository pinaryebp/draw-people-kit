# Ink people: The Neighbours

Funny characters with a thick ink line, drawn fully in code. In the app Toonbox they are called **The Neighbours** (the flat people of `src/drawing/` are The Friends). They are rigs: any scene can use them, and one more character follows the same steps.

**In a hurry?** Use one: "Use one in a scene". Make one: `node tools/new-ink.js noor --from dona`, then "Make a new character". You do not have to read `src/ink/ink.js`: this page and one ready person (`src/ink/dona.js`) are enough.
Made on 23 December 2026, after looking at eleven pictures in this style. Nothing in them was traced or copied.

![The twenty ink people](../images/ink-people.jpg)

## When to use them

- The story suits it: a joke, family, food, everyday life. Not for illness, death, war or other serious things.
- One style in one film. Never next to the flat people of `src/drawing/`.
- Warm, never mocking. They are moods (angry, hungry, sleepy), not a nation.
- Our own characters only. Never trace or copy a reference picture, and nobody looks like a real person.

## Use one in a scene

Copy `examples/ink-people.html` (three people, a room, eight seconds) and change the room, the people and the plans. `examples/ink-everybody.html` shows all twenty, each with their own short film.

```html
<script src="src/ink/ink.js"></script><script src="src/ink/teyze.js"></script>
```
```js
const who = Ink.person("teyze", svg, { x: 400, y: 900, tall: 600 });   // x and y = the floor between the feet, tall = floor to head
who.pose("shout");                                                      // a name
who.pose({ pose: "tea", lookX: .6, brows: -6 });                        // a name with your own changes
const film = who.play({ loop: 4, blink: [.6], do: [[0, "stand"], [1, "wave R"], [3, "shout", .15]] });   // [second, pose, how long the change takes]
film.at(2.5);                                                           // the same second always gives the same picture
who.thing("R");                                                         // { what, x, y, wide, high }: the middle and the size of what that hand holds now, in the numbers of the svg. null = an empty hand
```

In a program with `import` (a site made with a build tool, or `<script type="module">`): `import { Ink } from "./src/ink/index.mjs"`, or `from "draw-people-kit/ink"` when the repo is a package there. The rest is the same.

- `flip: true` turns somebody to the other side. `colours: { scarf: "#345" }` changes a colour; the names are in `colours` in the file of the character. A colour is `#rgb` or `#rrggbb`. A wrong name, colour, pose or option stops with an error that says what is right.
- `layers: { armL: 1, cap: -1 }` moves a part so many places forward (plus) or back (minus) among its neighbours in the drawing, in every pose. `who.order` lists the parts of this person that can move, each with its `place` and `of` how many. A wrong name stops with the right ones. An arm you moved by hand stays there: it does not come in front of the face any more for `"mouth"` or `"cheek"`.
- Who is made first stands at the back.
- Sheets with every pose, every control at its two ends and the turning points: `node tools/render.js sheets/ink-people.html --eval 'frame("dona poses")' --out sheet.jpg`. Also `"dona controls"`, `"dona joints"`, `"hands"` (all hands and things) and `"shapes"` (noses and eyes to choose from).
- A quick look without a browser (a second a picture, needs ffmpeg): `node tools/look.js dona --out dona.jpg`. The first lines of that file say what else it can do and what differs from Chrome. It is for looking while you draw, not for a picture you show.

All look to our right, only `nephew` looks to our left. `flip: true` turns them round.

| Who | Own poses |
| --- | --- |
| `teyze`, the auntie with a slipper | start, shout, gasp, shake, stare, tea |
| `nephew`, who ate her bread ring | start, startled, scared, look at us, chew |
| `amca`, the uncle who sleeps standing up | start, doze, wakes, advice, belly, tea |
| `simitci`, bread rings on his head | start, shout, offer, wobble, tired |
| `abuelo`, straw hat and too much coffee | start, sniff, hello, story, too much coffee |
| `genckiz`, big curls and a phone | start, oh no you didn't, what?!, selfie, hm |
| `granny`, small, round and grumpy | start, young man!, what is that?, swing the bag, soft |
| `kid`, glasses, cap and ice cream | start, hurray, can I have it?, it wasn't me, oops |
| `dede`, the grandfather with a cane | start, in my day, get off my wall, my back, good boy |
| `cayci`, the tea man | start, hurry, tea?, one more?, oh, my tray |
| `dondurmaci`, the ice cream man who teases | start, here you are, or not!, ding ding, what ice cream? |
| `delikanli`, the boy on the corner | start, me?, cool, in love, say that again |
| `tintero`, coffee from flasks | start, tinto, tinto!, for you, do you know what I heard?, no coffee left |
| `redhead`, everything is a drama | start, how much?!, darling, gossip, faint |
| `chef`, proud of one small cake | start, perfect, who put salt in it?!, one tiny bite, it fell |
| `boss`, tiny and loud | start, WHERE IS IT?!, you!, my big boss is calling, good work |
| `bigman`, hat, beard and burger | start, so good, one more, please, is that a queue?, I am full |
| `jogger`, who started today | start, how far is it?, I can do this, just resting, hello, neighbour |
| `bluehair`, headphones on | start, did you say something?, this song!, whatever, no way |
| `dona`, who feeds everybody | start, have you eaten?, you are so thin, chancla, come here, my love |

Names with a comma in them are one name (`"oh, my tray"`); `who.poses` gives the exact list.

**Poses for everybody:** stand, wave L, wave R, hips, heart, shrug, laugh, thumbs up, thumbs down, ok, phone, mug, bag, sing, peace, angry, sad, oh no, whisper, cry.

In `oh no` (hand on the mouth), `whisper` and `cry` the hand comes IN FRONT of the face. `granny` and `teyze` have short arms and a low head: there the hand lies on the chin.

## Life: what a film does by itself

`who.pose()` is a photo. `who.play()` adds life, for every character in the same way. You write only the poses; you do not have to write any of this.

| What | How |
| --- | --- |
| who goes first | the eyes, then the face and the head, then the arm, the elbow, the hand. The arm that moves least comes a little later |
| a cut | how long the change takes = 0: the new pose is there at its own second, with nothing in between |
| get ready | a big move first goes back a little, and the body dips. A change of .12 s or less has none: that is a fright |
| the end | goes a little past the end and comes back (4%). Not when the hand ends far out |
| a hold | is never a photo: the weight goes slowly from side to side |
| things that hang | a bag, a tray and tea glasses swing after the hand and come to rest; hair, a knot and a cap come after the head |
| wave L, wave R | the hand goes from side to side |
| an elbow that changes side | the arm folds and the hand passes in front of the chest. Before, it swept out straight |
| another thing in the hand | the old one shrinks and the new one grows, .09 s each. It looks best in a change of .15 s, or with the hand behind the body |
| the loop | everything that repeats fits a whole number of times, so the end meets the start |

- `play({ life: 0, ... })` = only the poses, exactly as before there was life. `.7` = what you get, 1 = more, 1.5 = the most. For a whole page: `Ink.life = 0`. All numbers are in `Ink.LIFE`. A film can have 1000 steps and 1000 blinks.
- Both next to each other: open `examples/ink-life.html`. Somebody has to **watch** it. Stills can not tell if a movement feels good.
- `trail: { hair: .3 }` in a character says how much a loose part comes after the head; 0 = not at all.
- A tray or a bag stays level when the body leans, in `pose()` too.
- Still not good: an arm that goes from high up to hanging, with a straight elbow, swings out wide. Give it a pose in between with a bent elbow.

## The controls

| Control | What it does |
| --- | --- |
| `armR`, `armL` | 0 hangs, 90 to the side, 180 up |
| `armR: "down"` | hangs beside this body: a wide body needs more room. Use it in a pose for everybody |
| `armR: "carry"` | hangs too, but lifts a bag that would go below the floor. `"down"` and `"carry"` bring their own elbow: the elbow of the pose below is dropped |
| `elbowR`, `elbowL` | plus bends out and up, minus bends in to the body. The lower arm lies flat when arm + elbow = 90. Stay under 130 with thick sleeves |
| `wristR`, `wristL` | plus bends to the head. Keep it small |
| `toR`, `toL` | brings the wrist to `"hip"`, `"heart"`, `"mouth"`, `"cheek"` or a spot `[x, y]` in the drawing (0 to 1200); arm and elbow follow, and the elbow bends the way an elbow can. Is the spot too far, then the wrist stops before it, and `check-ink.js` says so from 15 units on. If you give only the arm after that, the arm is straight |
| `shoulderR`, `shoulderL` | the shoulder up (40) or down (-12). A shrug is both shoulders at 30, the head a little to the side and the mouth down: hands alone are not a shrug |
| `nearR`, `nearL` | 0 to 1: the arm comes to us. The upper arm looks shorter and the arm is drawn in front of the face. `toR: "mouth"` and `"cheek"` find it themselves |
| `handR`, `holdR` (and L) | the hand and the thing in it, see below |
| `lean`, `crouch`, `head`, `headDown` | body and head |
| `brows`, `browTurn` | brows up (minus) and down; `browTurn` 0 = angry, 1 = calm and kind, 2 = sad or worried |
| `eyes`, `blink`, `lookX`, `lookY` | big or small eyes, closed (1), where they look (-1 to 1) |
| `mouth`, `mouthOpen`, `mouthWide` | own, smile, laugh, closed, sad, o |
| `shake`, `tremble`, `chew`, `talk` | go on by themselves, 0 to 1. `talk` only opens and closes the mouth, it does not follow a voice |

R and L are the character's own right and left arm.

## Hands and things

| Hand | Is for |
| --- | --- |
| rest | an arm that hangs: seen from the side of the thumb, fingers together and a little bent |
| rest back | a hand on the hip or the knee: the back, fingers a little apart |
| open (back), palm | raised, on the chest |
| point, peace, ok, thumb, thumb back, punch, punch back | signs |
| fist | mic, spoon, rolling pin, ice cream, long ice cream, bottle, slipper as a threat |
| pinch | tea, cup, cupcake, burger |
| handle, handle back | mug, cane |
| hook, hook palm | bag, handbag, briefcase, beads, simit, tea tray, flasks. `hook` shows the back of the hand, the thumb on the side of the body. `hook palm` is only for the far arm of somebody who stands sideways (the nephew) |
| phone, together | phone; fingers next to each other |

The words `loose`, `raised`, `thumbs`, `thumbs down`, `angry` and `by the handle` choose the hand that looks right on that arm. Use them in a pose for everybody.
A thing that does not fit its hand stops with an error. Some things have settings, for example `{ colour }` for bag, handbag, briefcase, beads and bottle (a colour, or the name of one of the character's own `colours`, so both change together), `{ bites }` for the simit; they are at `things` in `ink.js`. The settings of one character are in `things` in their own file: `things: { simit: { bites: 0 } }`.

### Before you draw or place a hand

1. Say which arm it is. Somebody who looks to OUR LEFT: the arm in front of the body is the LEFT one, the arm behind it the RIGHT one. Looking to our right: the other way round.
2. Say which side we see. A raised arm in front, seen from the side, shows the BACK of the hand (nails, knuckles, no palm lines). It shows its palm when the body is turned well towards us. The arm behind mostly shows its palm.
3. Then the thumb. Fingers up, palm to us: a right hand has its thumb on OUR right, a left hand on our left. Back to us: the other way round. Fingers down: turn that picture upside down.
4. The thumb grows from low in the hand, near the wrist. Seen from the back it starts behind the hand.
5. Fingers grow out of the hand: no line between a finger and the palm.
6. A hand follows its forearm. Make the pose with your own body first: what you can not do, they can not do.
7. A thing that hangs, hangs straight down, whatever the arm does.
8. The arm behind is short of room: `toL: "heart"` puts that hand behind the body, and it is gone. Use the arm in front. At the mouth and the cheek both arms work, there the hand comes in front.
9. A spot too close to the shoulder folds the arm in a way no arm can. Move the spot away.
10. Zoom in on every hand at three or more moments of the film.

In code: the wrist is 0,0, fingers go up (minus y), the thumb is on our right, and a hand is about 130 wide. A hand is drawn for one arm (`of`), the other arm gets the mirror.
For a hand that is seen from the other side a mirror is not enough: it needs its own drawing (`handle` and `handle back`).

### What a good fist looks like

A wide soft ball. Four LONG fingers, from the knuckle to the middle of the palm. A fat thumb that grows from the side of the hand and lies ACROSS the fingers, its tip towards the little finger. A narrow wrist.
Round a stick: the fingers lie on top of each other as four thick tubes, and the thumb with its soft pad is one piece that comes over the first finger.

### How people hold things

- Tea glass: by the rim, thumb and first finger, the other fingers spread. Never in a fist, it is hot.
- Mug: fingers through a thick handle, thumb on top, the mug in front of the hand and not over the wrist.
- Phone: we see the back of the hand and the back of the phone, fingers across it, the thumb round the other edge. The eyes look at the phone.
- Bag, tray and beads: over bent fingers. The bag does not go below the floor: `armR: "carry"` lifts it for somebody with short legs.
- Microphone, spoon, rolling pin: a fist round it.
- Slipper: up in a fist it is a threat.

## Make a new character

```
node tools/new-ink.js noor --from dona        copies a person and writes the name in every list
node tools/look.js noor --out noor.jpg        all poses, in seconds
node tools/check-ink.js noor                  what a computer can see: a missing part, a bag under the floor, an elbow or a hand the wrong way, a film that jumps ...
```

Copy the one whose BODY is closest: a skirt `dona`, trousers `delikanli`, shorts `jogger`, a big belly `bigman`, a child `kid`. Then change one piece at a time and **look after every piece**: legs, body, head, hair, face, arms, poses. Under 60 lines in all.

1. **One strong shape for the body**, seen as a black shadow: a ball, a pear, a bean pole. Take it from the joke: a tea man in the shape of his tea glass, a tired man like a drop. The numbers that fit are in "Proportions" below.
2. **Give them one feeling and one small joke** (one slipper, a button that is gone, beads, shoes with trodden backs).
3. **Draw in a field of 0 to 1200, feet at about y 1213.** Every piece is one `part()`, see "The pen" below. Blush on nose and cheeks.
4. **Loose parts**, each a group: `up` (all above the legs), `legs`, `body`, `armR`, `armL`, `head`, `face`, `eL`, `eR`, pupils `eLp`, `eRp`, `browL`, `browR`, `brows`, `nose`, `mouth`. More is fine (`tache`, `cap`).
   Ready pieces in the pen `K`, so a face is a few lines:

   | Piece | Gives |
   | --- | --- |
   | `K.eye(G, to, "eL", x, y, rx, ry, skin, { shape, lid, look, lashes, pupil })` | eye, pupil and lid. `shape`: round, almond, droopy, dot. `lid`: 0 wide open, .5 sleepy. `look`: where the pupil is at rest |
   | `K.brows(G, face, [[xR, yR], [xL, yL]], w, h, colour)` | both brows, drawn the right way for `browTurn` |
   | `K.nose(G, face, x, y, r, skin, B, side, long, shape)` | nose. `long`: how far the bridge goes up (1.6). `shape`: round, button, long, hook, wide, snub |
   | `K.ear(to, x, y, r, skin, side)` | ear |
   | `K.shoe(to, x, y, long, colour, side, { sole, toe, laces, high })` | shoe. `laces`: true for white, or a colour |
   | `K.cloud(cx, cy, rx, ry, n, deep)` | the outline of a cloud with n curls: curly hair, steam, fluffy slippers |

   Most of the twenty have the same round nose and round eye, and it shows when they stand together. **Give a new one another shape.** See them all: sheet `"shapes"`.
   Long or curly hair behind the head is its own part `hair`, drawn FIRST in `up`, with the same spot as the head and `more: { head: [["hair", { turn: 1 }]], headDown: [["hair", { y: 1 }]], shake: [["hair", { turn: 2 }]] }`. Draw `armR` last, or a raised hand disappears in the hair.
   A beard shadow follows both cheeks and comes after the blush. A point `[x, y, 1]` is a sharp corner: use it for things with straight sides.
5. **`spots`**: the point where each part turns. Neck for the head, hips for `up`, the middle of the eye for an eye.
6. **`arms`**: shoulder, length of upper and lower arm, widths, `out` (which side it goes to), and `places` for hip, heart and mouth. The wrist hangs at the hip, not at the knee.
7. **`controls`**: `Ink.usual({ far: [x, y], more: { control: [[part, { ... }]] }, range: { control: [a, b] } })` makes all of them. `more` moves extra parts along: a moustache that moves when he talks. It needs the parts `up`, `legs`, `head`, `brows`, `browR`, `browL`, `eL`, `eR`, `eLp`, `eRp`, `mouth` and `nose`.
   Draw the brows so that `browTurn` 0 is angry and 1 is calm, or all poses for everybody get the wrong mood.
   `chin: [y of the chin, lowest y of the own mouth]` keeps a wide open mouth on the face: the mouth moves up a little and opens less. Leave it out and nothing holds the mouth back.
8. **`rest`** (what they do when nobody says anything), own **`poses`** and a short **`film`**. `front: "L"` when the arm in front is the left one: the poses for everybody then change arms.
   `shut: { eL: 30, eR: 26 }` = eyes that close to one thick line. `marks` = things that come and go (drops, z z z).
9. **`Ink.add("name", { ... })`** stops with an error that says what is missing or wrong.
10. **Look.** Every pose, big: `node tools/look.js noor --big --pose bag --out big.jpg`. Zoom in on every hand and on the far eye. Then the three sheets in Chrome, then `node tools/check.js --only ink --save`.

The lists a person is in (`new-ink.js` does this, `check-ink.js` looks if it is right): `sheets/ink-people.html`, `examples/ink-everybody.html`, `SCRIPTS` in `tools/check.js`, `src/ink/index.mjs` and the table above.

### The pen

`draw(all, colours, K)` gets the pen `K` and ends with `return G`, the list of parts. `K.part(to, points, colour, options)` draws one closed piece, in this order: colour, pattern, shadow, light, what is inside, the ink line.

| Word | What it does |
| --- | --- |
| points | `[x, y]` round the piece, 6 to 12 of them; the pen makes them soft. `[x, y, 1]` = a sharp corner |
| `w` | the ink line round it: 9 big pieces (nothing said), 7 small ones, 0 none |
| `rim: [x, y]` | a shadow along the whole edge, away from the light. [20, -14] on a body, [8, -8] on something small |
| `shade: [[points], ...]` | shadow shapes you draw yourself: a fold, under the chin |
| `tone`, `dark` | the shadow colour (`K.LINE` on skin, a dark blue on jeans) and how strong it is (.24) |
| `light: [[points], ...]` | the same in white, for a shine |
| `pattern: (c) => ...` | drawn on the cloth and under the shadow: flowers, stripes, dots |
| `inside: (c) => ...` | drawn over the shadow: a pocket, a seam, a second colour |

What you draw in `c` is cut off at the edge of the piece, so a stripe may run over it. `part()` gives that `c` back too.

| Also in the pen | |
| --- | --- |
| `K.line(to, points, w, colour)` | an open line, thin at both ends: folds, wrinkles. Not for letters or numbers: they fall apart. Draw those with `part` |
| `K.brush(K.P(points), w, true, to)` | only the ink line round a closed shape |
| `K.el(name, {...}, to)` | any piece of SVG: `K.el("ellipse", { cx, cy, rx, ry, fill }, to)` |
| `K.flower`, `K.leaf` | for a pattern |
| `K.blush(all)` | a colour for warm cheeks: `fill: B` on an ellipse |
| `K.rnd()` | a number from 0 to 1, always the same row, so the picture never changes. Never use `Math.random()` |

### Every field of a character

| Field | What it is |
| --- | --- |
| `colours` | names with a colour. `skin` must be there. A scene can change them |
| `stands: [x, y]` | the middle between the feet, on the floor |
| `head` | y of the top of the head. `tall` in a scene counts from here |
| `mouth` | size of the shared mouths, about .8 |
| `chin: [chin, mouth]` | y of the chin, and the lowest y of their own mouth |
| `spots` | the point each part turns round. The part must have the same name in `G` |
| `arms.R`, `arms.L` | `shoulder`, `out` (-1 = this arm is on our left, 1 = on our right), `upper` and `fore` (lengths), `wide` (shoulder, elbow, wrist), `hand` (size), `colour` and `cuff` (NAMES from `colours`), `places` (wrist on hip, heart, mouth) |
| more in an arm | `loose`, `raised` = the hand when it hangs, when it is up. `down` = how far a hanging arm stands out: 10 to 36, more for a wide body. `line` = its ink line. `band` = a stripe round the upper arm (a colour name), `bandAt: [.5, .82]` = where, from shoulder 0 to elbow 1 |
| `front` | "L" when the arm in front is the left one |
| `shut` | eyes that close to one thick line, with half its width |
| `controls`, `rest`, `poses`, `film` | see the steps above |
| `marks(G, v, t, wrist)` | runs for every picture, for things that come and go: drops, z z z. `v` = the controls now, `t` = the second |
| `things` | settings for a thing in this hand: `{ simit: { bites: 0 } }` |
| `trail` | what comes after the head in a film |

### A control of your own

A hat that flies up. The part `cap` is in `G` and has a spot:

```js
controls: { ...Ink.usual(), hat: { range: [0, 1], moves: [["cap", { y: -60, turn: -8 }]] } },
poses: { surprise: { hat: 1, eyes: .2, mouth: "o" } },
```

- `x`, `y` and `turn` (degrees) are added, `wide` and `high` make it bigger (.2 = a fifth). All of them times the value of the control. 0 = as drawn.
- `hz: 3` makes it go on by itself, three times a second, as `chew` does.
- Two drawings of one part (a leg up, a leg down): a control without moves, `foot: { range: [0, 1], moves: [] }`, and `marks: (G, v) => { G.legUp.style.display = v.foot > .5 ? "" : "none"; G.legDown.style.display = v.foot > .5 ? "none" : ""; }`.

### Proportions

Measured on the twenty (low / middle / high). The floor is y 1213, the middle x about 606. "Face" = the skin without hair.

| Part | |
| --- | --- |
| whole person | 923 / 1084 / 1193 high |
| face | .25 / .30 / .44 of the whole height, about 300 wide and 320 high |
| head with hair or hat | .35 / .45 / .59 of the whole height |
| body | .88 / 1.46 / 1.89 times as wide as the face |
| shoulder to shoulder | .61 / .90 / 1.11 times the face |
| legs we see | .06 / .18 / .34 of the whole height |
| near eye, far eye | at .34 and .77 of the width of the face, .40 down from the top. The far one is .85 of the near one |
| eye | .18 / .26 / .44 of the face wide, about as high as wide |
| brows | a little wider than the eye, 1.6 half eyes above its middle. Leave 25 free above them, or a hat hides them |
| nose | middle at .62 of the width, its bottom at .71 of the height. .21 / .32 / .71 of the face wide |
| mouth | at .83 of the height, about half the face wide |
| ear | half its width = .14 of the face, between the eye and the bottom of the nose |
| neck | about a third of the face |
| arm | upper and lower together .22 / .27 / .30 of the whole height; the lower one a tiny bit shorter. A hanging wrist ends at the hip |
| sleeve | .35 of the face at the shoulder, .92 of that at the elbow, .76 at the cuff |
| hand | size .78 to 1.0 |
| shoe | .35 / .52 / .78 of the face long |
| ink line | 9 to 10 outside, 7 to 8 face and edges of clothes, 3.5 to 6 inside |

Order, from back to front: floor shadow, legs and shoes, hair behind, far arm, body, clothes, ear, head, hair, eyes, brows, mouth, moustache, nose, near arm. One person who needs it another way: `layers`, see "Use one in a scene". Is it wrong in every scene? Then change the order in the file of the character.

### Tests before you call somebody finished

- **Shadow.** Fill everything black and put it next to the others. Can you see who it is? The hat, the hair and the thing do more than the body.
- **Grey.** Two dark pieces next to each other become one blob: trousers and shoes, waistcoat and trousers. Make one lighter, or give the shoe a light sole.
- **Skin.** Cloth that touches the skin must be clearly another colour. `check-ink.js` gives the distance: under 30 is too close.
- **Small.** Somebody with a joke in the hand needs about 120 px, only colour and shape 80 px. Smaller: draw the thing bigger.
- **Next to each other.** Not again the same nose, the same hair, the same look to the side.

These limits come from this cast and our own eyes. Nobody has tested them on an audience.

### What goes wrong, and why

The first twenty: arms too long; a sad face in every pose (brows, step 7); a mouth hidden by the moustache; closed eyes that vanished; a thumb that pointed down in "thumbs up"; a mug over the wrist; things cut off at the edge of the picture; a hand hidden behind the body; a bag below the floor; an open mouth that ran over the chin (`chin`, step 7); a waving hand behind a big head (give them their own `wave R`); a hand on the heart that was behind the body; curls with points like a sun; a number or a bottle nobody could read at small size.

Later, and harder to see:

- **The hanging hand.** We gave everybody the back of the hand with five nails, like two gloves. A hand that hangs turns its thumb to the front, so we look at the side: a narrow hand, fingers together, each one a little more bent.
- **The nose cut the far eye open.** The skin of the nose covers what is behind it, also the line of the eye. Zoom in on the far eye when you move a nose.
- **One nose for seventeen people.** A ready piece is quick, and after ten people it is a uniform.
- **A stripe that broke at the elbow.** Something on a sleeve must slide with the cloth, not stay on a fixed spot.
- **A tray that leaned with the body.** Something that hangs cancels EVERY turn above it: hand, arm and body.
- **A film that was a row of photos.** All parts started and stopped in the same picture. Nobody moves like that: see "Life".
- **An elbow that goes from in to out** has to pass 0, and 0 is a straight arm. Mix two poses by numbers and you get poses nobody makes. Look at the pictures between two poses too.
- **A sad face that looked cross.** `browTurn` stopped too early, so "sad" had no worried brows. Brows need room to 2, and sad shoulders hang.
- **A shrug with only hands** looks like "come here". The shoulders do it.
- **A hand "on the mouth" that was behind the head.** The near arm was drawn before the face, and an arm of the right length does not fit between shoulder and mouth. In a real body the elbow comes towards us: the arm looks shorter and is in front of all.
- **Every point of a line asked from the browser** was slow. The pen counts them itself now, the same picture to a fifth of a unit, and it works without a browser too.
- **A word like "constructor" passed as a pose.** In JavaScript `name in list` also finds what every object has. Use `Object.hasOwn`.
- **A brow says more than a mouth.** `browTurn` alone turns a smile into a threat. When a mood is wrong, look at the brows first.

## Not possible yet

- One angle only (half turned, and its mirror with `flip`): no front, side or back, they do not turn, walk or sit. Next to build: front, side and back, first for `teyze`, then for everybody. Move somebody in or out with `who.place({ x })` (what you leave out stays as it was), or cut.
- No crossed arms, no hands behind the back, no relaxed hand on a cheek, no two hands on one thing.
- No lips that follow a voice.
- A thing does not go from one hand to the other: it shrinks in the one and grows in the other. Keep that change short (.15 s), or do it out of sight.
- `examples/ink-everybody.html` makes some people smaller than others, and their ink line with them.
- The auntie always has one slipper on and one foot in a sock.
