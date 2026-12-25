# Talking: lips that move with a voice

This works for the old flat people. The new people (quiff, bun, long, broad, headscarf of [make-a-film.md](make-a-film.md)) move head and hands with `talk`, their lips not yet.

A voice file goes in, mouth shapes over time come out, and the person speaks them. Blinks, looks, gestures and moods go on as before.

## Use it

1. **A voice file** (WAV is best). For a test, a plain computer voice: `espeak-ng -v en-us+f3 -s 125 -w voice.wav "Hello! My name is Bun."`
   Never a recording or a copy of a real person's voice in this repo, and no voice files in the commits.
2. **Let Rhubarb listen** (once per line): `node tools/talk.js voice.wav --text "Hello! My name is Bun." --name hello --out hello-words.js`
   `--text` are the words that are said, in English: the mouths get much better with them. Another language: `--any-language` (it then listens to the sounds only).
3. **Load it in the page**, after `src/skeleton/talk.js`: `<script src=hello-words.js></script>`. The page now has `Talk.said.hello`.
4. **Put it in the plan:** `Act.play({ ..., talk: [[0.8, Talk.said.hello]] }, seconds)`: she starts to speak at 0.8 s. Two lines after each other are two entries.
5. **Film with sound:** `node tools/render.js page.html --frames 204 --audio voice.wav --audio-at 0.8 --out film.mp4`
   The film is as long as its frames (a shorter voice ends in silence, a longer one is cut and the tool says so). Without `--frames` it is as long as the voice plus half a second.

`examples/somebody-talks.html` does all of this. Without `Act.play`: `Talk.line(Talk.said.hello, { start: 0.8 }).at(t)` gives `{ part, jaw, wide, round, press, bite, tongue }`
for `Face.draw` or for the `face` of `Flat.person`. A line written by hand works too: `{ cues: [[0, "A"], [.1, "D"], [.4, "X"]] }`.

## The nine mouths (`Talk.SHAPES`)

| Letter | Mouth | Sounds |
| --- | --- | --- |
| A | lips closed and pressed (`press`) | M, B, P |
| B | a little open, teeth together | most consonants (K, S, T ...) |
| C | open, a little tongue | EH, AE |
| D | wide open, the chin low, upper teeth and tongue | AA |
| E | an open oval (`round` with a low jaw) | AO, ER |
| F | a small hole, lips forward (`round` with a high jaw) | OO, W |
| G | upper teeth on the lower lip (`bite`) | F, V |
| H | open, the tip of the tongue up behind the teeth (`tongue`) | L |
| X | rest | between words, and at the end |

The words in brackets are parameters of `Face.draw`. Lips and chin are two numbers: `part` opens the lips, `jaw` takes the chin down.
All mouths on all people, from the front, half turned and from the side, and with a feeling: `sheets/mouths.html`. Ready ones for a still picture: `Face.MOUTHS` (A, E, O, OO, F, L, M, neutral, happy).

## Two lists, the same letters, other mouths

`Face.MOUTHS` is named by the **sound** and is for a still picture. `Talk.SHAPES` has the **letters of Rhubarb** and is for a film. "A" is open in the first and closed in the second.

| Sound | `Face.MOUTHS` | `Talk.SHAPES` |
| --- | --- | --- |
| "ah" | `A` | `D` |
| "ee" | `E` | `B` |
| "eh" | none, take `E` | `C` |
| "aw" | `O` | `E` |
| "oo", w | `OO` | `F` |
| f, v | `F` | `G` |
| l | `L` | `H` |
| m, b, p | `M` | `A` |
| rest | `neutral` | `X` |

## What we learned

- **Mouths run into each other.** One shape glides to the next in about 0.09 s (two frames). The lips are 0.05 s earlier than the jaw. Jumping from shape to shape looks like a puppet.
- **M, B, P, F and V must be seen.** These are the sounds everybody can read from the lips, and Rhubarb often gives them only 0.03 s. So closed lips and teeth on the lip
  are ready when their sound starts and stay for 0.06 s: always at least one whole frame at 24 a second.
- **Close at the end** and between words. After the last sound the mouth closes in 0.16 s and the face gets the mouth of its mood back.
- **While somebody speaks, the mouth belongs to the words.** Cheeks, brows and eyes stay with the mood. The corners of the mouth keep about half of the smile (or of the sad curve), and none of it in a round mouth: else every sound looks like the same smile.
- **Lips and chin are not the same thing.** For "ee", F and L the lips open and the chin stays nearly where it is. When only the jaw opened the mouth, A, E and L were one shape in three sizes.
- **From the side the outline speaks.** The line of the face runs in between the lips, the lower lip and chin swing down and back, round lips come forward, for F the lower lip stays soft and full and the teeth rest on it, inside the outline. A mouth that opens only inside the outline looks shut.
- **Out of closed lips a little slower** (0.11 s). Else an L or an A after an M pops open in one frame.
- **Check the film against the cues.** Print the frames of one sentence next to the times in the `-words.js` file. Check the short closed mouths first.
- Rhubarb hears a clear voice well and a robot voice badly: always give `--text`. Its words are English only.
- Rhubarb does not always give the same times: a second run on the same voice moved a few mouths by up to 0.25 s. Make the `-words.js` file once and keep it.
- **Memory:** a big page (1800 x 2000 pixels, hands, 200 frames) needed more than 3 GB with `--software` and two browsers. On a machine with a memory limit, draw the page smaller for a test.

## Weak spots

- TH has no mouth of its own (Rhubarb does not give one): the tongue never comes between the teeth.
- Between 47 and 51 degrees the head changes from a half turned face to a side view, and the mouth changes with it in those few degrees. Do not let somebody speak while standing still at exactly that angle.
- The head does not nod with the stressed words by itself: plan `act: [[2.4, "nod"]]` and `look` by hand.
- A person must watch and listen to the film: stills cannot tell whether the lips feel in time.

## Rhubarb Lip Sync

`tools/talk.js` runs [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) by Daniel Wolf, version 1.14.0. The program is **not in this repo**. That is our own choice, to keep the repo small: its licence allows it, with its `LICENSE.md` next to it.

- **Where from:** https://github.com/DanielSWolf/rhubarb-lip-sync/releases (`Rhubarb-Lip-Sync-1.14.0-Linux.zip`; there are also Windows and macOS files). Unpack it outside the repo,
  then set `RHUBARB=/path/to/rhubarb` or put `rhubarb` on the PATH. Without it `tools/talk.js` stops and says so.
- **Licence:** MIT (Copyright (c) 2015-2016 Daniel Wolf), read in the `LICENSE.md` of the downloaded copy on 22 December 2026. The parts inside it
  (Boost, CMU Sphinx and PocketSphinx with the US English model, Flite, libogg, libvorbis, WebRTC and others) have MIT, BSD or similar free licences.
  The same file says that the mouth data made from a voice file belongs to whoever made it. So the `-words.js` files are ours and may be in the repo.
- Our own code only starts the program and reads its answer. Nothing of Rhubarb is copied into `src/` or `tools/`.
