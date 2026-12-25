# Make a film: cast for your story

For any agent who makes a video with these people. The kit gives you bodies, hands and movement that are right. **You bring the story, the person and the idea.** The people in the examples are there to show the code, not to star in your film.

**In one minute:** copy a plan from [`examples/new-people/`](../examples/new-people), change who does what, then

```
node tools/new-film.js plan.js --strip look.jpg         # the whole film as rows of small pictures. Look at every hand
node tools/new-film.js plan.js --out film.mp4           # the film
```

A plan is a program: `new-film.js` runs what is in it. **Never run a plan from somebody you do not know** without reading it first.

## 1. One line first

*Who feels what, and what changes?* Then: *which one picture can only belong to this story?* If your picture also fits another story, go on thinking.

## 2. Choose the group

| Group | For | How |
| --- | --- | --- |
| **The new people** | **the first choice for every new film.** Walk, sit, wave, read, write, hold a cup, carry a baby | a plan and `tools/new-film.js`, this page |
| **The Neighbours** (thick ink) | a joke, a folk tale, family, food | [ink-people.md](ink-people.md) |
| The old flat Friends (`People.make`, `Flat.person`) | only to change a film that was made with them | [film.md](film.md), [recipe.md](recipe.md) |

Never two groups in one film.

## 3. Cast one of the new people

There are nine bodies. The body stays; colours and face are yours, so one body can be many people.

| `who` | Body and hair |
| --- | --- |
| `quiff` | slim man, short hair that stands up in front, sweater |
| `bun` | slim woman, hair in a knot, sweater |
| `long` | woman, smooth hair to the shoulders, sweater |
| `broad` | tall, broad man, short hair, hoodie |
| `headscarf` | woman with a headscarf and a long top |
| `six` | girl of six, dark hair in two bunches, sweater ([what children can do](new-look-bodies.md#the-children)) |
| `ten` | boy of ten, curls, sweater |
| `toddler` | small child who just walks, sweater |
| `baby` | baby in one soft suit |

```js
{ who: "quiff", person: {
    top: "#4f7a5c", skin: "#a06a45",
    colours: { hair: "#2b2022", trousers: "#6b5b4a", turnup: "#8a7a67" },
    features: { nose: "wide", lips: "full", face: "square" } } }
```

- **Colours** are `#` and six signs. `skin` and `top` stand by themselves, the rest in `colours`: `hair`, `brows`, `iris`, `lips`, `blush`, `collar`, `trousers`, `turnup`, `shoes`, `sole`, `laces`, `scarf`, `undercap` and a few more ([clothes](new-look-bodies.md#colours-of-clothes-and-shoes), [heads](new-look-heads.md)). Who changes `trousers` sets `turnup` too. Give each person one colour that is theirs.
- **Face shapes** in `features`:

| | Words |
| --- | --- |
| `nose` | usual, small, button, long, wide, narrow, curved, low bridge, round tip, big |
| `face` | usual, oval, round, heart, square, long, wide cheekbones, narrow jaw |
| `lips` | usual, thin, full, very full, small, wide, heart, full lower lip |
| `eyes` | usual, round, almond, narrow, hooded, single lid, turned up, turned down, big, small |
| `brows` | usual, thin, thick, straight, arched, soft, low |

A number works too: [new-look-heads.md](new-look-heads.md#the-numbers). A wrong word stops the film and says which ones there are.

## 4. The plan

```js
module.exports = {
  seconds: 8, size: "16:9",                        // or "9:16", "1:1", "4:5", [1200, 900]
  background: "#cfe0dc",                           // a colour, an SVG as text, or a file (svg, png, jpg, webp)
  camera: { turn: 20 },                            // or keys: [[0, { turn: 0 }], [4, { turn: 30 }]]. Left out: everybody fits in the picture
  people: [
    { who: "headscarf", x: -.55, face: 18, arms: [[0, "book", { turn: [2.6] }]] },
    { who: "quiff", x: .55, face: -28, plan: { style: "calm", look: [[1.6, -20]] }, arms: [[0, "cup"], [3.4, "give"], [6, "cup"]] },
  ],
};
```

- `x` metres to the right, `z` metres to us, `face` degrees (90 = looks to the right). Who is nearer covers who is further away.
- `plan`: walk, look (an angle, and how high: -22 = to the floor), act, style, rest. The words of [`acting.js`](../src/skeleton/acting.js): `walk: { from: [-2.2, 0], to: [0, 0], start: 0, face: 0 }`, `act: [[3.9, "wave", { arm: "R" }]]`.
- `move` or `moves`: a [recorded movement](../SKILL.md#recorded-movements) in place of `plan`: `moves: [[.5, "bow"], [3, "shrug"]]`.
- All words of a plan: [MOVEMENT-FILE.md](../friends-3d/MOVEMENT-FILE.md#the-plan).

### The arms of every day

`arms: [[second, name], ...]`. From that second on the arms go there, and the thing is in the hand.

| Name | What one sees |
| --- | --- |
| `hang` | the arms hang, swing in a walk and do the gestures of `plan` |
| `book` | reads an open book. `{ turn: [2, 5] }` = turns a page at these seconds |
| `phone` | both thumbs type |
| `cup`, `give` | a cup that waits before the belly, a cup held out to somebody beside |
| `heart` | one flat hand on the chest |
| `wave` | upper arm out, forearm up, the hand swings |
| `lap`, `knees` | sits on a chair, one hand on the other, or a hand on each thigh |
| `write` | sits at a table and writes |
| `carry` | **a baby in the arms.** `{ baby: { top: "#e9a13b" } }` = its clothes, skin, hair; the words are in [`baby.js`](../src/drawing/baby.js) |

- Each arm its own: `[0, { R: "cup", L: "heart" }]`. More words (`in`, `nod`, `empty`, `colour`): [MOVEMENT-FILE.md](../friends-3d/MOVEMENT-FILE.md#arms-by-name).
- Who sits, sits the whole film. The baby is there from the first second to the last.
- **An arm that no person can make stops the film** and says who, when and what to do. Do not go round it: take another gesture. `funnyArms: true` is only for a character who is funny on purpose. Why: [arms.md](arms.md).

### What goes on every body, and what does not

| | All five grown-ups | Stops with some or all of them |
| --- | --- | --- |
| `act` | wave, smallwave, hi, nod, tilt, chin, tiptoe, laugh, hip, front, show | heart and pray (not bun), peek (not bun), clap (not bun, broad), hearts, cross, fold, cheeks |
| `move` | walk, wave hello, shrug, bow, stretch and yawn, high five, twist, jumping jacks, show the way, talk, happy dance, hooray | jump, run, curtsey, clap, peek-a-boo (depends on the body); laugh, pick up, salsa, kick a ball (nobody) |

For a hand on the heart use `arms: [[2, "heart"]]`: that goes with all five grown-ups.

**Children.** Their arms are short and their heads are big, so some things stop. These go:

| | `act` | `moves` | `arms` | sits |
| --- | --- | --- | --- | --- |
| `six` | wave, smallwave, hi, nod, tilt, chin, tiptoe, laugh, front, show | walk, wave hello, shrug, bow, stretch and yawn, high five, twist, show the way, talk, happy dance, hooray, jump, curtsey | all but heart; lap only from second 0 | yes |
| `ten` | the same as `six` | the same, without jump and curtsey | all but heart and lap; book only when he sits; knees only from second 0 | yes |
| `toddler` | wave, hi, nod, tilt, chin, tiptoe, laugh, show | walk, wave hello, stretch and yawn, high five, twist, show the way; hooray from second 1 on | hang, phone, wave, give, carry; book and write only from second 0 | not looked at yet |
| `baby` | not looked at yet: for a baby in arms use `carry` | | | no |

Each of these was tried at six start times, in films of 4 and 7 seconds. Two things at once can still ask too much: then the command stops and says which arm; start one of them a little later. It checks the joints, not the looks: look at every child in a strip first. A child gets a child's chair by itself.

### More ways to call it

```
node tools/new-film.js plan.js --stills 0,1.5,4 --out look.jpg              # these seconds, large
node tools/new-film.js plan.js --out film.mp4 --audio voice.wav             # with sound. More: --audio ding.wav@0.9
node tools/new-film.js plan.js --alpha --out people.webm                    # see-through, to lay over your own film
```

Titles, cuts and moving backgrounds are not in this tool: make a see-through film and put it into your own.

## 5. What the new people cannot do yet

Plan the story round this. Do not promise it.

- **The face does not move.** No blinking, no other feeling than the small smile, and the lips do not follow a voice: `talk` moves the head and the hands only, `mood` does nothing. Show a feeling with the body: slower steps, the head down, a hand on the heart. A long talk close by needs another picture: the hands, the thing, the listener.
- **The eyes look where the head looks.** Over a book or a phone the head goes down, the eyes do not.
- **Clothes:** sweater, hoodie or the long top, with trousers. No skirts, no coats, no bare arms.
- **Nine bodies:** five grown-ups and four children. Children do not run, clap or fold their arms, and nobody crawls or lies down. No teenagers. No old people: "Silver" and "Strong" of the old Friends are not there.
- **Things:** book, phone, cup, pen and table, chair, baby. A bag, an apple or a mug with a handle is not drawn, and `hold` is refused.
- Crossed arms, running and lifting a box do not work well. Two people cannot touch.

More weak spots: [new-look-bodies.md](new-look-bodies.md#weak-spots-we-know).

## 6. Make them move like this person

The same wave is another wave when a shy girl, a proud man or a tired nurse does it. Go down [these four steps](movement-for-a-story.md): pick a movement, change its time and size, add a recorded one, or make your own pose.

| The story | The person | The movement |
| --- | --- | --- |
| First day in a new class | narrow face, one quiet colour | looks at the floor: `look: [[0, 0, -22], [3, 0, 0]]`. The head comes up first, then a tiny wave: `act: [[4.5, "smallwave"]]` |
| A father, the first night at home | broad, soft colours | the baby in his arms, he hardly moves, the camera goes slowly round him |
| The end of a night shift | one colour from top to toe | sits, `arms: [[0, "lap"]]`, and the head goes down bit by bit |

## 7. Turn the idea into something we see

The film about **Nasreddin Hodja**, the wise man of folk tales who is loved in many countries, shows how:

- **A new character, not an old one with another name:** white beard, big round turban, long plain robe, and his own poses: "once upon a time", "sly", "who, me?".
- **The story is a thing:** a golden ribbon flies from his mouth and travels from village to village.
- **The number is a thing:** seven countries are seven lanterns that light up one by one. In each country he wears another colour, because each country tells him a little differently.
- **The words are an action:** "he gets out of trouble with clever words" = a rope round him falls off while he talks.
- **Everybody is treated with warmth:** the angry man laughs too in the end.

Do the same with yours: what is the ribbon, what are the lanterns, what is the rope? Not a person beside a sign or a row of people behind a table. People who DO something, together, in a real place.

## 8. Something is missing?

A hat, a coat, a child, a new gesture: ask first if another film has made it already. If not, build that one piece the kit's way ([piece by piece](piece-by-piece.md), [joints](joints.md)) and give it back, so the next film has it too. Hands, arms and faces are never drawn by eye.

## 9. Before you show it

- **Hands:** look at `--strip`, then at `--stills` large. Which arm, back or palm, on which side is the thumb? Zoom in on each one.
- **Arms:** can you do it with your own arm? `new-film.js` has already refused what nobody can do. For an old film: `node tools/check-joints.js` and `node tools/check-film.js page.html`. A Neighbour: `node tools/check-ink.js noor`.
- **Without sound:** is the story still clear? Is the change visible?
- **Size:** people fill about half of the height or more, and at least two pictures are close by.
- **Respect:** no real person's face, nobody is the joke because of their country, age, body or skin, and the one who does worse is not always the older, heavier or darker one.
- **Swap test:** put another person in the main part. If nothing is lost, go back to step 1.
- You saw stills only. Say so, and let a person judge the movement.

How shots, words and sound work in the old films: [film.md](film.md). A voice: [talking.md](talking.md).
