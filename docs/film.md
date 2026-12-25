# A film from a story file

You write who is there, what they do at which second, what the camera looks at and which words stand on the picture. That is one small file, and it is only data. You do not touch the code.

**A new film?** The new people have their own plan and command, `tools/new-film.js`: [make-a-film.md](make-a-film.md). This page is for The Neighbours and the old flat people.

| | Ink people | Flat people |
| --- | --- | --- |
| The story, **change this one** | [`examples/story.js`](../examples/story.js) | [`examples/story-flat.js`](../examples/story-flat.js) |
| The page that shows it, leave it alone | [`examples/story-film.html`](../examples/story-film.html) | [`examples/story-film-flat.html`](../examples/story-film-flat.html) |

1. Open the page in your browser. Press "Play or stop". The buttons "tall", "wide" and "square" show the same story in another shape.
2. Change a line in the story file, save, and load the page again. A mistake is written on the page, with the words you can choose from.
3. Make the film: `node tools/render.js examples/story-film.html --frames 192 --out film.mp4`. Frames = seconds x 24.

| Add this | For |
| --- | --- |
| `--shape wide` | another shape without changing the story |
| `--fps 30 --frames 240` | 30 pictures a second. The same second gives the same picture, there are only more of them |
| `--alpha --out people.webm` | only the people and the words, see-through behind them, to lay over another film |
| `--audio ding.wav@0.9 --audio pop.wav@1.3` | sounds, each at its second |

## The words of a story

Seconds and metres everywhere. `x: 0` is the middle of the floor, minus is to the left.

| Part | What it can say |
| --- | --- |
| `seconds`, `shape` | how long; `"tall"` (phone), `"wide"` (television) or `"square"` |
| `back` | `{ wall, floor }`: two colours. `svg`: your own drawing behind the people (400 units are one metre, the floor is y = 0, up is minus) |
| `people` | `name`, `x`, `tall` in metres (a child about 1.2). The same person twice needs an `id`. `z: .5` stands half a metre nearer to us |
| a person in ink | `do: [[second, pose, how long the change takes]]`, `flip: true` looks the other way, `blink: [seconds]`, `colours`. The poses: [ink-people.md](ink-people.md). Between the poses they get ready, sway and come to rest by themselves: `life: 0` turns that off, 1 is more |
| a flat person | `face`, `walk`, `look`, `act`, `hold`, `mood`, `talk`, `style`: the words at the top of `src/skeleton/acting.js`. Spots on the floor are `[x, z]` |
| `shots` | `at` = when it starts (the first one at 0), `size` = `"wide"`, `"face"` or `"hand"`, `who`, `hand: "L"` or `"R"` = the person's **own** left or right |
| | `push: 1.1` moves in slowly, until everything is 1.1 times as big. `.9` moves out |
| | `only: ["chef"]` = who is in the picture. Without it a neighbour's elbow can hang in a close-up |
| | `room: 1.3` = more air round it, `dx`, `dy` = move the camera, in metres |
| `words` | `from`, `to`, `text`, and `place`: `"top"` or `"bottom"` |
| `font` | a font of your computer. Never bold here |

**What it does for you**

- **The camera finds the face or the hand itself**, with the thing in the hand, and keeps it in the picture for the whole shot, also when it moves.
- **A pose that starts exactly on a cut is there at once.** Without this the first picture of the new shot still shows the old pose. Start a pose a moment later if we should see it change.
- **The words stay in the safe area.** Tall: 14 % free at the top, 35 % at the bottom and 6 % at the sides, because the phone apps put their own buttons there. That is the rule of Meta for Reels, as two other sites write it down; other apps differ a little. Wide and square: 5 % on every side. Long words get more lines first and smaller letters after that.
- **Hands stay sharp in a close-up.** See below.

**What it does not do:** walking ink people (they have no steps), more than one background, a camera that travels from one person to the next, music. A film with flat and ink people together works, but it looks like two films.

## Sharp hands in a close-up (flat people)

A flat hand is a small picture inside the drawing. `sharp` in `Flat.person` says how many pixels it gets: **set it to how far you zoom in**, the picture pixels for one unit of your drawing. `shots.js` does that by itself.

| | |
| --- | --- |
| Left out | 2.2. Good for whole people, and until 1 unit is about 6 pixels |
| A picture where 1 unit is 5 pixels | `sharp: 5` |
| The most | a hand picture never gets more than 1200 pixels. At `size: 400` that is reached at `sharp: 3.9`, at `size: 800` at 1.9. A higher number changes nothing |
| The price | a hand with more pixels takes longer, and only the last 40 are kept. So not for whole people |

A hand gets `3 x sharp` pixels for each unit until that ceiling: measured on a hand of 104 units. We looked at the same mug close up, at about 10 pixels for a unit: left out it is soft, with 4 the lines are clear, and with 20 it is the same as with 4. So one hand can fill a picture of about 1200 pixels before it gets soft. The ink people are lines, they are sharp at any size.

**Check it before you look:** `node tools/check-film.js my-film.html` reads the whole film without drawing it and names the second, the person, the mistake and the repair. Only for pages you made or trust: it runs the scripts of the page on your computer.

## For those who write code

`Shots.film(STORY)` gives `draw(canvas, second, { shape, alpha })` and `svg(second, ...)`. `Shots.check(STORY)` gives the mistakes as a list, so a program or an AI that writes stories can check itself. `Shots.page(STORY)` makes the page.
Your own page can do the same three things without it:

- `const t = i / (window.FILM?.fps || 24)` in `frame(i)`. `tools/render.js` sets `window.FILM = { fps, alpha, shape }` before your page starts.
- See-through: when `window.FILM.alpha` is true, leave the background out and give `canvas.toDataURL("image/png")`.
- A camera is a `viewBox`. Paint the words on the canvas **after** the people: a drawing inside a picture only knows the fonts of the computer.
