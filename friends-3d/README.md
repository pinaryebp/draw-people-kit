# Friends in 3D: the movement

The 3D bodies (body, hands, bones, weights, heads) are made in Blender and are not in this repo; their small 2D files are in `src/skin/`. **This folder gives them their movement:** the same walking, waving and talking as the flat people, as one file for each film.

| I want to | go to |
| --- | --- |
| build a body that fits | [JOINTS.md](JOINTS.md): every joint, the rest pose, which way it bends. For a program: `joints.json` |
| put a movement on a body | [MOVEMENT-FILE.md](MOVEMENT-FILE.md): what is in the file and the rule to apply it |
| try it now | [examples/](examples/): Bun and Quiff wave and walk, 2 seconds each. Quiff's are for the 3D body |
| make a film with the drawn people of the new look | `node tools/new-film.js plan.js --out film.mp4`: [docs/make-a-film.md](../docs/make-a-film.md). It uses the movement of this folder |
| give somebody a book, a cup or a baby | `arms` in a plan: [MOVEMENT-FILE.md](MOVEMENT-FILE.md#arms-by-name), code in `everyday.js` |
| make a new movement | write a plan as in [plans/](plans/), then `node friends-3d/move.js plan.js --out film.json` |
| use the drawn people of the new look | `move.js ... --look new` (`bodies.js` finds their joints in `src/skin/bodies/`) |
| use a body with other lengths | `move.js ... --joints a.json`. What this table must hold: [MOVEMENT-FILE.md](MOVEMENT-FILE.md#a-body-with-other-lengths) |
| know if it is right | `node friends-3d/check-move.js` (no browser, no Blender, 1 to 2 minutes). For the new look: `--look new`. For another body: `--joints a.json` |
| see how a human arm moves | `node friends-3d/arm-moves.js --out folder`: 24 short films: each joint from hanging to where it stops, things one does with several joints, and the quiet arms of every day. Every number: `LIMITS` in `src/skeleton/joints.js` |

Made films and their movement files stay out of git; only the four examples are in.
