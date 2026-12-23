# Ink people

Funny characters with a thick ink line, drawn fully in code. They are rigs: any scene can use them, and one more character follows the same steps.
Made on 23 December 2026.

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
```

- `flip: true` turns somebody to the other side. `colours: { scarf: "#345" }` changes a colour; the names are in `colours` in the file of the character. A wrong name stops with an error that lists the right ones.
- Who is made first stands at the back.
- Sheets with every pose, every control at its two ends and the turning points: `node tools/render.js sheets/ink-people.html --eval "frame(0)" --out sheet.jpg` (three sheets a person, in the order of the table below: 0 to 2 teyze, 3 to 5 nephew ...; the last one, 60, has the hands and things).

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

**Poses for everybody:** stand, wave L, wave R, hips, heart, shrug, laugh, thumbs up, thumbs down, ok, phone, mug, bag, sing, peace, angry, sad.

## The controls

| Control | What it does |
| --- | --- |
| `armR`, `armL` | 0 hangs, 90 to the side, 180 up |
| `armR: "down"` | hangs beside this body: a wide body needs more room. Use it in a pose for everybody |
| `armR: "carry"` | hangs too, but lifts a bag that would go below the floor |
| `elbowR`, `elbowL` | plus bends out and up, minus bends in to the body. The lower arm lies flat when arm + elbow = 90. Stay under 130 with thick sleeves |
| `wristR`, `wristL` | plus bends to the head. Keep it small |
| `toR`, `toL` | brings the wrist to `"hip"`, `"heart"`, `"mouth"` or a spot `[x, y]`; arm and elbow follow. If you give only the arm after that, the arm is straight |
| `handR`, `holdR` (and L) | the hand and the thing in it, see below |
| `lean`, `crouch`, `head`, `headDown` | body and head |
| `brows`, `browTurn` | brows up (minus) and down; `browTurn` 0 = angry, 1 = calm and kind, more = worried |
| `eyes`, `blink`, `lookX`, `lookY` | big or small eyes, closed (1), where they look (-1 to 1) |
| `mouth`, `mouthOpen`, `mouthWide` | own, smile, laugh, closed, sad, o |
| `shake`, `tremble`, `chew`, `talk` | go on by themselves, 0 to 1. `talk` only opens and closes the mouth, it does not follow a voice |

R and L are the character's own right and left arm.

## Hands and things

| Hand | Is for |
| --- | --- |
| open (back), palm, rest | raised, hanging, on the chest |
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
8. The arm behind is short of room: `toL: "heart"` or `toL: "mouth"` puts that hand behind the body or the head, and it is gone. Use the arm in front, or numbers (`armL: 57, elbowL: 122` = a hand beside the mouth).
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

Start from `src/ink/jogger.js` or `src/ink/dona.js` (under 60 lines each). `Ink.usual`, `K.eye` and the other ready pieces below do most of the work.

1. **One strong shape for the body**, seen as a black shadow: a ball, a pear, a bean pole. The head is about a third of the body, with a big nose and big eyes.
2. **Give them one feeling and one small joke** (one slipper, a button that is gone, beads, shoes with trodden backs).
3. **Draw in a field of 0 to 1200, feet at about y 1213.** `part()` is one piece: colour, pattern, one shadow colour, inside lines, then the outside line. Outside line thick (9), inside lines thin and pointed. Blush on nose and cheeks.
4. **Loose parts**, each a group: `up` (all above the legs), `legs`, `body`, `armR`, `armL`, `head`, `face`, `eL`, `eR`, pupils `eLp`, `eRp`, `browL`, `browR`, `brows`, `nose`, `mouth`. More is fine (`tache`, `cap`).
   Ready pieces in the pen `K`, so a face is a few lines:

   | Piece | Gives |
   | --- | --- |
   | `K.eye(G, to, "eL", x, y, rx, ry, skin, { lid, look, lashes, pupil })` | eye, pupil and lid |
   | `K.brows(G, face, [[xR, yR], [xL, yL]], w, h, colour)` | both brows, drawn the right way for `browTurn` |
   | `K.nose(G, face, x, y, r, skin, B, side)`, `K.ear(to, x, y, r, skin, side)` | nose, ear |
   | `K.shoe(to, x, y, long, colour, side, { sole, toe, laces, high })` | shoe |
   | `K.cloud(cx, cy, rx, ry, n, deep)` | the outline of a cloud with n curls: curly hair, steam, fluffy slippers |

   Long or curly hair behind the head is its own part `hair`, drawn FIRST in `up`, with the same spot as the head and `more: { head: [["hair", { turn: 1 }]], headDown: [["hair", { y: 1 }]], shake: [["hair", { turn: 2 }]] }`. Draw `armR` last, or a raised hand disappears in the hair.
   A beard shadow follows both cheeks and comes after the blush. A point `[x, y, 1]` is a sharp corner: use it for things with straight sides.
5. **`spots`**: the point where each part turns. Neck for the head, hips for `up`, the middle of the eye for an eye.
6. **`arms`**: shoulder, length of upper and lower arm, widths, `out` (which side it goes to), and `places` for hip, heart and mouth. The wrist hangs at the hip, not at the knee.
7. **`controls`**: `Ink.usual({ far: [x, y], more: { control: [[part, { ... }]] }, range: { control: [a, b] } })` makes all of them. `more` moves extra parts along: a moustache that moves when he talks. It needs the parts `up`, `legs`, `head`, `brows`, `browR`, `browL`, `eL`, `eR`, `eLp`, `eRp`, `mouth` and `nose`.
   Draw the brows so that `browTurn` 0 is angry and 1 is calm, or all poses for everybody get the wrong mood.
   `chin: [y of the chin, lowest y of the own mouth]` keeps a wide open mouth on the face: the mouth moves up a little and opens less. Leave it out and nothing holds the mouth back.
8. **`rest`**, own **`poses`** and a short **`film`**. `front: "L"` when the arm in front is the left one: the poses for everybody then change arms.
   `shut: { eL: 30, eR: 26 }` = eyes that close to one thick line. `marks` = things that come and go (drops, z z z).
9. **`Ink.add("name", { ... })`** stops with an error when something is missing.
10. Put the file in `sheets/ink-people.html`, in `SCRIPTS` of `tools/check.js`, and in the table above. Draw the three sheets and look at **every** pose, big. Fix. Then `node tools/check.js --only ink --save`.

What went wrong with the first twenty, so look there first: arms too long; a sad face in every pose (brows, step 7); a mouth hidden by the moustache; closed eyes that vanished; a thumb that pointed down in "thumbs up"; a mug over the wrist; things cut off at the edge of the picture; a hand hidden behind the body; a bag below the floor; an open mouth that ran over the chin (`chin`, step 7); a waving hand behind a big head (give them their own `wave R`); a hand on the heart that was behind the body; curls with points like a sun; a number or a bottle nobody could read at small size.

## Not possible yet

- One angle only (half turned, and its mirror with `flip`): no front, side or back, they do not turn, walk or sit. Next to build: front, side and back, first for `teyze`, then for everybody. Move somebody in or out with `who.place({ x })` (what you leave out stays as it was), or cut.
- No crossed arms, no hands behind the back, no relaxed hand on a cheek, no two hands on one thing.
- No lips that follow a voice.
- A thing changes hands or comes and goes in the middle of a change of pose: keep that change short (.15 s).
- The auntie always has one slipper on and one foot in a sock.
