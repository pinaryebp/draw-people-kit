# Draw people

Cartoon people drawn fully in code. They walk, point, talk, blink and laugh. No AI pictures, no stock.

[![Watch the introduction film (105 seconds)](images/intro-film.jpg)](film/intro-film.mp4)

**[Watch the introduction film](film/intro-film.mp4)** (105 seconds, with sound): how our people looked before, and how they look now. Bun, her friends and the twenty funny characters in it are drawn by the code in this repo. The other little films in it come from [Lupa](https://lupa-lu.app), our app, and are not in this repo.

We made this with Claude, and it taught us a lot: how a wrist turns, why a headscarf is hard from behind, what a hand does with a mug.
So here is all of it, free for everyone: the code, the recipe, and every mistake we made on the way. Thank you, Claude. Thank you, Anthropic.

![Six people, standing](images/people-standing.jpg)
![Four friends meet in the square](images/friends-meet.jpg)
![Somebody behind a table points at a plant](images/hands-on-a-table.jpg)
![Twenty funny characters with a thick ink line, among them an angry auntie, a tea man, a grandfather, a chef, a jogger and a tiny boss](images/ink-people.jpg)
![The same woman with a mug, drawn in six styles: today's look, big nose and shaky ink, big head and dot eyes, noodle arms, cut paper and loose ink](images/six-styles.jpg)
![A rig sheet: the whole person, the bones, every loose piece with its turning point, mouths, hands, moods and colours](images/rig-sheet.jpg)
![How a head turns, with the formulas](images/rig-formulas.jpg)

## What is where

| Folder | What is in it |
| --- | --- |
| `src/skeleton/` | how people move: bones, walking, looks, gestures, recorded movements |
| `src/drawing/` | how people look: face, hands, clothes, and the list of people |
| `src/close-up/` | somebody close by behind a table: sleeves, resting and pointing hands |
| `src/ink/` | the other style: funny characters with a thick ink line, also as rigs ([how](docs/ink-people.md)) |
| `examples/` | pages to copy, from one person who waves to people who hold things, a small film, somebody who talks and 22 real movements |
| `sheets/` | rig sheets with every piece and every formula, heads, hand poses, shoulders and elbows |
| `app/` | the People maker and the film page: buttons and sliders, no code |
| `docs/` | [the recipe](docs/recipe.md), [hands and arms](docs/hands-and-arms.md) and [talking](docs/talking.md), with every mistake we made; [the close-up study](docs/close-ups/README.md), 74 reference pictures measured |
| `tools/` | pictures, films with sound, mouths from a voice, one-page copies, Blender import, the drawing alarm |
| `ideas/` | first tries: [one woman in six styles](ideas/README.md). One pose each, nothing moves yet |
| `checks/` | [the drawing alarm](checks/README.md): the good pictures and hand numbers that `tools/check.js` compares with |

For Claude (or any other AI): start with [SKILL.md](SKILL.md).

## Make something

You need Node 22 or newer, ffmpeg, and Chrome or Chromium (somewhere unusual? Set `CHROME=/path/to/it`). Nothing to install. Only draw pages you trust: the tool lets a page read files on your computer.

```
node tools/render.js examples/start-here.html --frames 144 --out hello.mp4
node tools/render.js examples/intro-film.html --frames 927 --parts 4 --out intro.mp4      # the parts of the introduction film with Bun and the funny characters
node tools/render.js examples/friends-meet.html --frames 312 --out friends-meet.mp4
node tools/render.js examples/hands-on-a-table.html --frames 96 --out table.mp4
node tools/render.js examples/holding-things.html --frames 192 --out holding.mp4       # a mug, an open book, a bag, a pen and a pad
node tools/render.js examples/ink-people.html --frames 192 --out ink-people.mp4        # auntie, nephew and uncle
node tools/render.js examples/ink-everybody.html --frames 144 --out everybody.mp4     # all twenty ink people
node tools/render.js ideas/styles/styles.html --eval "frame(0)" --out styles.jpg         # one woman in six styles
node tools/render.js sheets/ink-people.html --eval "frame(0)" --out ink-sheet.jpg      # three sheets a person, the last one (60) the hands
node tools/render.js sheets/rig-sheets.html --eval "frame(0)" --out rig-sheet.jpg      # 0 to 3 people, 4 to 8 formulas
node tools/render.js sheets/rig-sheets.html --eval "drawing(0)" --out person.svg       # layers for Figma or Inkscape
node tools/one-file.js examples/friends-meet.html friends-meet.html                    # all the code in one page
node tools/check.js                                                                    # did a drawing change by accident? (checks/README.md)
```

Somebody who talks needs a voice file and [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync/releases) (MIT; not in this repo, set `RHUBARB=/path/to/rhubarb`). How: [docs/talking.md](docs/talking.md).

```
espeak-ng -v en-us+f3 -s 125 -w voice.wav "Hello! My name is Bun. I have five very fine plums for my best friend."   # a plain computer voice
node tools/talk.js voice.wav --text "Hello! My name is Bun. I have five very fine plums for my best friend." --name hello --out examples/somebody-talks-words.js
node tools/render.js examples/somebody-talks.html --frames 204 --audio voice.wav --audio-at 0.8 --out talks.mp4
```

## Use it as a Claude skill

Link this folder into your skills: `ln -s "$PWD" ~/.claude/skills/draw-people`

## Licence and thanks

Our code and drawings are free to use, change and share, also in paid work: [MIT](LICENSE).
**Two things are not in that licence.** The recorded movements (`src/skeleton/moves-data.js`): you may use them in films, apps and games, but not sell them as movement data. And the name Lupa, its logo and the clips from its films in the introduction film: you may share the film and use parts of it, but not the parts from Lupa on their own. The rules: [THIRD-PARTY.md](THIRD-PARTY.md).

- Movements: the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. BVH conversion by Bruce Hahne (cgspeed.com). Clips were trimmed and changed to fit our own characters.
- The bones (`src/skeleton/rig-data.js`) come from "Rowan", made by ChatGPT in Blender for us.
- Written with [Claude](https://claude.com) (Anthropic).
- In the introduction film: Lupa's own computer voice (designed with [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS), it copies no real person), music made by AI ([ACE-Step](https://github.com/ace-step/ACE-Step-1.5)), lips timed with [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync).
