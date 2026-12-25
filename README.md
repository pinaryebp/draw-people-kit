# Draw people

Cartoon people drawn fully in code. They walk, point, talk, blink and laugh. No AI pictures, no stock.

[![Watch the introduction film (2 minutes)](images/intro-film.jpg)](film/intro-film.mp4)

**[Watch the introduction film](film/intro-film.mp4)** (2 minutes, with sound): people are the hardest thing to draw. How ours looked at first, and how they look now. Bun, her friends and the twenty funny characters in it are drawn by the code in this repo. The other little films in it were drawn by Claude Opus 5.6 and Claude Fable for [Lupa](https://lupa-lu.app), our app, and are not in this repo. The film and the [posts](posts/README.md) show how our people looked when we made them; some faces and hands are newer now.

We made this with Claude, and it taught us a lot: how a wrist turns, why a headscarf is hard from behind, what a hand does with a mug.
So here is all of it, free for everyone: the code, the recipe, and every mistake we made on the way. Thank you, Claude. Thank you, Anthropic, also for the extra usage and the reset: all of it went into getting this right.

## Start here

| Who you are | Open | Try this first |
| --- | --- | --- |
| I do not code | Toonbox, the app: [how to open it](#toonbox) | Tap the hair of somebody, then a colour. Then "Surprise me" |
| | [`examples/story-flat.js`](examples/story-flat.js), a film as a list of words | Change "Is that my mug?", save, open `examples/story-film-flat.html`, press "Play or stop" |
| | the field guide: every part, hand, face and movement as a picture with its name ([make it](#the-field-guide)) | Find a hand you like and note its name |
| I code | [`examples/small/`](examples/small), five pages of about ten lines: [a person](examples/small/one-person.html), [a feeling](examples/small/one-feeling.html), [a recorded movement](examples/small/one-move.html), [a hand](examples/small/one-hand.html), [a Neighbour](examples/small/one-neighbour.html) | Change `People.cast.bun` to `People.cast.scarf` |
| | [`examples/start-here.html`](examples/start-here.html), somebody walks in and waves. Then [Make something](#make-something) and [what is in `src/`](src/README.md) | Change `"wave"` to `"laugh"` |
| | [`parts/bun/`](parts/README.md), every body part as its own drawing | Open `together.svg`, then move one part |
| I want a film | [`examples/new-people/`](examples/new-people), three plans for the new people. How: [make a film](docs/make-a-film.md) | `node tools/new-film.js examples/new-people/walk-wave-talk.js --out film.mp4`, then change `who: "long"` to `"quiff"` |
| I am an AI agent | [AGENTS.md](AGENTS.md): which style, which example, which page, which check | Draw `examples/small/one-person.html` and look at the picture |
| | [`data/`](data/README.md): every name, number, limit and setting as a table | Take a name from `data/movements.csv`, never invent one |

![The nine new people: five grown-ups, a boy of ten, a girl of six, a toddler and a baby](images/new-people.jpg)

**The new people** are the first choice for a new film: quiff, bun, long, broad and headscarf, and four children (six, ten, toddler, baby). Drawn from every side, with arms that move like real arms, own colours and own faces. They walk, sit, wave, dance, read, write, hold a cup and carry a baby. Their faces do not move yet: no blinking, no talking lips. [How to use them](docs/make-a-film.md), [how they are drawn](docs/new-look-bodies.md).

Beside them there are two older groups. Toonbox works with these. Choose one group for a scene, never two.

| The Friends (old, flat) | The Neighbours |
| --- | --- |
| ![Six calm people, standing](images/people-standing.jpg) | ![Twenty funny characters with a thick ink line](images/ink-people.jpg) |
| Calm and flat. Seven people on a hidden skeleton: they walk, sit, dance, turn round, hold things and talk with a voice. For a story, for explaining | Thick funny ink. Teyze, the auntie with a slipper, and 19 more. They stand, shout, wave, chew. For a joke, family, food |
| `People.cast` in `src/drawing/`, [the recipe](docs/recipe.md) | a file each in `src/ink/`, [the guide](docs/ink-people.md) |

## Toonbox

The app in `app/`. It works without internet. Somebody with Node (or any AI agent) makes two pages of it, once. Keep them in the same folder:

```
node tools/one-file.js app/toonbox.html toonbox.html app/film.html film.html
```

Open `toonbox.html` with a double click and pick somebody. Both groups are in it.

- **Tap a part** and its colours, kinds and sizes come up. "Surprise me" makes somebody new.
- **Pull the lines** (The Friends): red dots sit on the lines of the face, the hair, the scarf and the clothes, and on the hands. Pull one and the line follows.
- **Zoom:** two fingers, the wheel, or the round buttons.
- **The red pen:** draw on what looks wrong and write why. The note remembers who, which movement and which second.
- **Take it with you:** a picture, or a drawing for Figma and Inkscape. "Settings for Claude" copies the person as text, to paste to an AI or to somebody who codes.

What you save stays in that browser. The film page, and how the app is made: [app/README.md](app/README.md).

## What is new

Since 24 December 2026:

- Nine new people, five grown-ups and four children, drawn from every side. One plan makes a film with them: [make a film](docs/make-a-film.md)
- Arms that refuse what no real arm can do: [arms](docs/arms.md)
- Own colours and own faces: other lips, eyes, brows, noses and face shapes.
- New faces and new hairlines, softer hands, and cuffs and sleeves that sit well on the wrist.
- Arms that reach: say where the hand must go (to the ear, to the chin, pointing, giving), and the elbow follows. [How](docs/hands-and-arms.md#10-the-hand-goes-where-you-want-it-srcskeletonreachjs)
- In Toonbox you can pull almost every line, and zoom.
- A field guide with every part as a picture, [the tables](data/README.md) with every name and number, [one person in loose parts](parts/README.md), and [five small examples](examples/small).
- More checks: `check-film.js` looks at the hands and heads of a whole film, `check-arms.js` finds arms that look too short or wrong.

## The field guide

About sixty pages: the body and its measures, faces, hair and headscarf, hands, clothes, every movement as a strip of pictures, feelings, mouths, things, The Neighbours, films, the rules, and what it cannot do yet. A tool makes it from the code, so it says what the code does today.

```
node tools/guide.js            # everything: tables, body parts, pictures, page and PDF (a big drawing job, 3 to 15 minutes)
node tools/guide.js check      # are the tables still true, does every link and every line of code work, is no page too full
```

The page (`guide/made/field-guide.html`, works without internet) and the PDF (`guide/made/field-guide.pdf`) are too big for this repo, so they are not in it. The tables are: [data/](data/README.md).

## Make something

You need Node 22 or newer, ffmpeg, and Chrome or Chromium (somewhere unusual? Set `CHROME=/path/to/it`). Nothing to install. No graphics card? Add `--software`: slower, but it works. Only draw or check pages you trust: `render.js` lets a page read files on your computer, and `check-film.js` runs its scripts there.

```
node tools/new-film.js examples/new-people/walk-wave-talk.js --out walk.mp4              # the new people: walks in, waves, talks. The film is a plan, change only that file
node tools/new-film.js examples/new-people/book-and-cup.js --out cup.mp4                 # two people, own colours and faces, a book and a cup
node tools/new-film.js examples/new-people/man-with-baby.js --strip look.jpg             # the whole film as rows of small pictures, to check
node tools/render.js examples/start-here.html --frames 144 --out hello.mp4               # one person walks in and waves
node tools/render.js examples/start-here.html --stills 0,40,80,120 --out look.jpg        # four moments in one picture
node tools/render.js examples/friends-meet.html --frames 312 --out friends-meet.mp4      # four people in a street
node tools/render.js examples/holding-things.html --frames 192 --out holding.mp4         # a mug, an open book, a bag, a pen and a pad
node tools/render.js examples/hands-on-a-table.html --frames 96 --out table.mp4          # hands from close by
node tools/render.js examples/hand-rig.html --frames 168 --out hand.mp4                  # one hand counts to five and waves. Open the page to move it yourself
node tools/render.js examples/own-movements.html --frames 192 --out own.mp4              # walks in and waves; lifts a box with six poses made by hand
node tools/render.js examples/ink-people.html --frames 192 --out ink-people.mp4          # auntie, nephew and uncle
node tools/render.js examples/ink-everybody.html --frames 144 --out everybody.mp4        # all twenty Neighbours
node tools/look.js dona --out dona.jpg                                                   # every pose of one Neighbour, in a second, without a browser
node tools/new-ink.js noor --from dona                                                   # begin a new Neighbour: a copy, with the name in every list
node tools/render.js examples/story-film.html --frames 192 --out story.mp4              # a film from examples/story.js: change only that file
node tools/render.js examples/story-film.html --frames 192 --alpha --out people.webm    # the same, see-through
node tools/render.js sheets/rig-sheets.html --eval "frame(0)" --out rig-sheet.jpg        # 0 to 3 people, 4 to 8 formulas
node tools/render.js sheets/rig-sheets.html --eval "drawing(0)" --out person.svg         # layers for Figma or Inkscape
node tools/render.js sheets/ink-people.html --eval "frame(0)" --out ink-sheet.jpg        # three sheets a person. By name: frame("dona poses"), frame("hands")
node tools/render.js examples/intro-film.html --frames 927 --parts 4 --out intro.mp4      # the parts of the introduction film with Bun and The Neighbours
node tools/render.js ideas/styles/styles.html --eval "frame(0)" --out styles.jpg          # one woman in six styles
node tools/one-file.js examples/friends-meet.html friends-meet.html                      # all the code in one page
node tools/check-joints.js                                                               # does a joint do what no person can, does a foot slide? (no browser)
node tools/check-film.js examples/start-here.html                                        # does a hand jump, is a forearm a stub, does a head turn too fast? (no browser)
node friends-3d/check-move.js --look new                                                 # the movements on the bodies of the new people (no browser)
node tools/check-words.js                                                                # own colours and face shapes: is everything else refused? (no browser)
node tools/check-baby.js                                                                 # the joints of the baby (no browser)
node tools/check-ink.js                                                                  # the same for The Neighbours (no browser)
node tools/check-app.js                                                                  # does Toonbox still work?
node tools/check.js                                                                      # did a drawing change by accident?
```

Somebody who talks needs a voice file and [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync/releases) (MIT; not in this repo, set `RHUBARB=/path/to/rhubarb`). How: [docs/talking.md](docs/talking.md).

```
node tools/talk.js voice.wav --text "Hello! My name is Bun." --name hello --out hello-words.js               # the mouths of one line
node tools/render.js examples/somebody-talks.html --frames 204 --audio voice.wav --audio-at 0.8 --out talks.mp4
```

## What we learned

| Page | Read it when |
| --- | --- |
| [Piece by piece](docs/piece-by-piece.md) | you want to understand a character: eyes, nose, mouth, neck, hands, elbows, how a body moves, how a feeling shows. With pictures, no code needed |
| [Mistakes](docs/mistakes.md) | something looks wrong. Sorted by what it looks like, with the cause and the rule |
| [The recipe](docs/recipe.md) | you change a face, a pose, clothes or a movement of The Friends |
| [Hands and arms](docs/hands-and-arms.md) | you touch a hand, or a thing in a hand, or need the hand of a child |
| [Joints](docs/joints.md) | you write a movement: how far and how fast every joint goes |
| [Body and feelings](docs/body-and-feelings.md) | the short rules: joints, ages, eleven feelings and what makes afraid look different from surprised, hand signs that hurt in some countries |
| [Make a film](docs/make-a-film.md) | you make a film: one of the new people, colours, face, arms, the baby, the one command, on one page |
| [Bodies](docs/new-look-bodies.md) and [heads](docs/new-look-heads.md) of the new look | you want to know how the new people are drawn, or put one in your own page |
| [Arms](docs/arms.md) | you need to know how far a human arm goes, or a film refused an arm |
| [Movement for a story](docs/movement-for-a-story.md) | a story says "she is tired" and you need a movement |
| [A film from a story file](docs/film.md) | you want a film and do not write code: who, when, which shot, which words. Also: sharp hands in a close-up |
| [Talking](docs/talking.md) | lips must follow a voice |
| [Ink people](docs/ink-people.md) | you use or make one of The Neighbours |
| [Close-ups](docs/close-ups/README.md) | you change how one part looks: 74 reference pictures, measured |
| [The drawing alarm](checks/README.md) | `check.js` says something changed |

## What is where

| Folder | What is in it |
| --- | --- |
| `src/` | [the code](src/README.md): `skeleton/` moves, `drawing/` draws, `close-up/` hands behind a table, `skin/` the new people, `ink/` The Neighbours, `film/` a film from a story file |
| `examples/` | pages to copy, and two story files to change without code. `new-people/`: three plans for the new people. `small/`: five tiny ones |
| `data/` | [the tables](data/README.md): joints, sizes, hands, movements, faces, settings. Made by `tools/guide.js data` |
| `parts/` | [one person in loose parts](parts/README.md), an SVG each. Made by `tools/guide.js parts` |
| `guide/` | the words, the pictures and the look of the field guide |
| `sheets/` | pages to check with: every piece, every formula, heads, hands, mouths, feelings, joints, every side |
| `friends-3d/` | [the movement](friends-3d/README.md) for the new people and for 3D: plans, arms by name, joints, the movement file |
| `app/` | Toonbox |
| `docs/` | everything we learned, see above |
| `film/`, `posts/` | the introduction film, and [the pictures and the reel](posts/README.md) for Instagram |
| `tools/` | pictures and films, mouths from a voice, one-page copies, the field guide and its tables, Blender import, the checks |
| `checks/` | the good pictures and hand numbers that `tools/check.js` compares with |
| `ideas/` | first tries that are not rigs yet: [one woman in six styles](ideas/README.md) |

![Four friends meet in the square](images/friends-meet.jpg)
![The same woman with a mug, drawn in six styles: today's look, big nose and shaky ink, big head and dot eyes, noodle arms, cut paper and loose ink](images/six-styles.jpg)
![A rig sheet: the whole person, the bones, every loose piece with its turning point, mouths, hands, moods and colours](images/rig-sheet.jpg)
![How a head turns, with the formulas](images/rig-formulas.jpg)

## Use it as a Claude skill

Link this folder into your skills: `ln -s "$PWD" ~/.claude/skills/draw-people`

## Licence and thanks

Our code and drawings are free to use, change and share, also in paid work. **You must credit us** ([CC BY 4.0](LICENSE)). Copy this line:

> People drawn with Draw People by Pınar and Lupa (https://github.com/pinaryebp/draw-people-kit), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

Drew your own characters with our code, and you share only the picture or the film? Please credit us too: "Made with Draw People by Pınar and Lupa (https://github.com/pinaryebp/draw-people-kit)". Changed one of ours? Then the line above is required.

Where to put it: [CREDIT.md](CREDIT.md). If your film shows the recorded movements, please add their lines too: [THIRD-PARTY.md](THIRD-PARTY.md).

**Not in that licence:** the recorded movements, the Lupa parts, the font of the field guide (`guide/font/`, it has its own), and other people's texts in `licences/`. The recorded movements (`src/skeleton/moves-data.js`): you may use them in films, apps and games, but not sell them as movement data. The name Lupa, its logo, its voice and the clips from its films in the introduction film and the [posts](posts/README.md): you may share them and use parts of them, but not the parts from Lupa on their own. The rules: [THIRD-PARTY.md](THIRD-PARTY.md).

- Movements: the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. BVH conversion by Bruce Hahne (cgspeed.com). Clips were trimmed and changed to fit our own characters.
- The bones (`src/skeleton/rig-data.js`) come from "Rowan", made by ChatGPT in Blender for us.
- Written with [Claude](https://claude.com) (Anthropic).
- In the introduction film: Lupa's own computer voice (designed with [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS), it copies no real person), music made by AI ([ACE-Step](https://github.com/ace-step/ACE-Step-1.5)), lips timed with [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync).
