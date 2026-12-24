# What comes from other people

Everything here is drawn and written for this repo, except this.

## Recorded movements

`src/skeleton/moves-data.js` (made by `tools/make-moves.js`) comes from the CMU Graphics Lab Motion Capture Database.

> Some character movements use motion capture data. The data used in this project was obtained from mocap.cs.cmu.edu.
> The database was created with funding from NSF EIA-0196217. BVH conversion by Bruce Hahne (cgspeed.com).
> Clips were trimmed and changed to fit our own characters.

- **Allowed:** use the movements in films, apps and games, also paid ones.
- **Not allowed:** sell the movement data itself, or a "pack of moves", also when it is converted.
- **Please:** put the text above in the description of a film and in the help of an app that uses these movements.
- The [licence of this repo](CREDIT.md) does not cover these clips.
- Where this comes from: the conversion's own [read me](licences/cmu-motion-capture-READMEFIRST.txt) (2010) names no limits. Later copies of the database repeat CMU's rule against reselling the data, also when it is converted (for example [this one](https://data.4tu.nl/datasets/0448aab2-3332-449f-a8e2-d208cb58c7df)). We follow the stricter one. CMU's own page: http://mocap.cs.cmu.edu.

## Talking lips

Mouth movements timed with Rhubarb Lip Sync by Daniel Wolf (https://github.com/DanielSWolf/rhubarb-lip-sync), MIT licence.
The program itself is not in this repo, only the mouth times it made. Naming it is a courtesy, not a duty.

## The introduction film and the posts

`film/intro-film.mp4`, and the pictures and the reel in `posts/`: the drawings are ours. The voice is Lupa's own computer voice, designed and read with Qwen3-TTS (Apache 2.0); it copies no real person. The music was made by AI with ACE-Step 1.5 (MIT). Neither program is in this repo.
They also show recorded movements (see above). You may share them and use parts of them, with [our credit](CREDIT.md), but not the parts from Lupa on their own.
The name Lupa, its logo, its voice and the clips from its films belong to the makers of Lupa. The [licence of this repo](CREDIT.md) does not cover them. The words on the screen use the fonts Nunito, Noto Sans and Source Serif 4 (SIL Open Font License).

## The skeleton

The bones (`src/skeleton/rig-data.js`) come from "Rowan", made by ChatGPT in Blender for the makers of this repo.

Ideas from the "Rowan Motion Kit" (editions 1 to 3, made by ChatGPT for the same skeleton): asking for a place of the wrist with a direction for the elbow, eight hand shapes,
and the long arm that points or reaches. `src/skeleton/reach.js` and the shapes in `src/drawing/hand-rig.js` are our own code and our own numbers. No file, picture or movement of the kit is in this repo.

## The letters of the field guide

Grandstander, copyright 2020 The Grandstander Project Authors, SIL Open Font License 1.1: `guide/font/`, with its licence in [guide/font/OFL.txt](guide/font/OFL.txt). It may be used and shared, also in paid work, but not sold by itself.
