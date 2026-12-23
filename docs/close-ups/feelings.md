# Feelings: eyes, brows, mouth
Pictures: 9, 10, 11, 12, 46, 47, 48, 49. Measured: 98 faces in 8 pictures (32 close ups of eyes and brows, 66 whole faces: 24 front, 24 half turned, 18 side).

## What we see
- The eyebrows tell most of the feeling. The eyes only help.
- Surprised: the whole brow jumps up by a third of an eye width, and the eye opens about 1.4 times as high. The iris gets a little smaller, and a thin line of white shows above and below it.
- Sad: only the end of the brow near the nose goes up. The outer half goes slightly down. The upper lid hangs a little on the outside. The lower lid stays where it is.
- Laugh: the open eye becomes one hill shaped line. Both ends of the hill are at the same height and its top is in the middle.
- Soft smile: nothing moves around the eyes. Only the mouth gets wider and its corners go up.
- Doubt: one brow goes up, most of all in its outer half. The other brow gets flat, but its nose end does not go down. A brow that dives at the nose is anger, not doubt.
- Turned heads: a feeling moves brows and lids up and down by the same amount in every view. Only the widths get smaller with the turn.
- From the side the eye is a wedge, about two thirds as long as from the front and about as high. The brow starts in front of the eye.
- The small lines between the brows and under the eyes are not needed. The feeling is clear without them.

## The numbers
Unit: 1 = the width of the open eye seen from the front. In our code (`src/drawing/face.js`) that is 29.2 units. Zero height is the middle of the iris of the calm face. Plus is up. The heads do not move inside one row, so the difference against the calm face is exact.

All eight pictures come from one image generator. When they agree, that is one opinion, not eight. There is no calm close up, so the close ups are compared with the calm face of 9-12. The head turn of the half views is not written anywhere: by the width of the far eye it is about 25 degrees in 9-12 and about 30 degrees in 46-49.

Brows. The five values are: inner end / quarter / middle / three quarters / outer tip. These are the same five points as in our code.

| what | view or bend | middle value | from - to | pictures |
|---|---|---|---|---|
| calm, height above the zero line | front | 0.61 / 0.70 / 0.75 / 0.72 / 0.53 | 0.59 to 0.63 / 0.68 to 0.71 / 0.74 to 0.77 / 0.70 to 0.73 / 0.52 to 0.55 | 9-12 |
| soft smile, change against calm | front | 0.01 / 0.01 / 0.01 / 0.00 / 0.00 | -0.01 to 0.02 / 0.00 to 0.02 / 0.00 to 0.01 / -0.01 to 0.01 / -0.01 to 0.00 | 9-12 |
| laugh, change against calm | front | 0.14 / 0.14 / 0.11 / 0.08 / 0.04 | 0.09 to 0.17 / 0.10 to 0.17 / 0.09 to 0.15 / 0.05 to 0.12 / 0.03 to 0.09 | 9-12 |
| laugh, change against calm | front, close up | 0.10 / 0.09 / 0.06 / 0.02 / -0.01 | 0.08 to 0.12 / 0.08 to 0.12 / 0.05 to 0.09 / 0.01 to 0.05 / -0.02 to 0.00 | 46-49 |
| surprised, change against calm | front | 0.35 / 0.35 / 0.32 / 0.25 / 0.13 | 0.33 to 0.38 / 0.33 to 0.39 / 0.30 to 0.37 / 0.22 to 0.30 / 0.11 to 0.17 | 9-12 |
| surprised, change against calm | front, close up | 0.27 / 0.29 / 0.28 / 0.22 / 0.12 | 0.24 to 0.33 / 0.26 to 0.35 / 0.26 to 0.33 / 0.20 to 0.26 / 0.11 to 0.15 | 46-49 |
| sad, change against calm | front | 0.28 / 0.07 / -0.04 / -0.06 / -0.07 | 0.23 to 0.33 / 0.04 to 0.11 / -0.08 to 0.00 / -0.10 to -0.03 / -0.11 to -0.03 | 9-12 |
| sad, change against calm | front, close up | 0.29 / 0.09 / 0.00 / -0.04 / -0.06 | 0.27 to 0.30 / 0.09 to 0.10 / -0.01 to 0.00 / -0.05 to -0.03 / -0.08 to -0.04 | 46-49 |
| doubt, the raised brow, change | front | 0.13 / 0.11 / 0.20 / 0.22 / 0.18 | 0.12 to 0.14 / 0.11 to 0.14 / 0.19 to 0.23 / 0.21 to 0.24 / 0.16 to 0.18 | 9, 10, 11 |
| doubt, the raised brow, change | front, close up | 0.07 / 0.07 / 0.21 / 0.24 / 0.18 | 0.05 to 0.11 / 0.04 to 0.08 / 0.15 to 0.21 / 0.20 to 0.25 / 0.17 to 0.19 | 46-49 |
| doubt, the other brow, change | front | 0.03 / -0.11 / -0.11 / -0.08 / -0.05 | 0.03 to 0.03 / -0.12 to -0.10 / -0.12 to -0.10 / -0.08 to -0.07 / -0.07 to -0.04 | 9, 11 |
| doubt, the other brow, change | front, close up | -0.04 / -0.15 / -0.12 / -0.07 / -0.03 | -0.10 to -0.02 / -0.21 to -0.13 / -0.18 to -0.09 / -0.11 to -0.04 / -0.06 to 0.01 | 46-49 |
| surprised, near brow, change | half | 0.33 / 0.34 / 0.31 / 0.23 / 0.11 | 0.30 to 0.36 / 0.31 to 0.36 / 0.28 to 0.35 / 0.21 to 0.27 / 0.09 to 0.15 | 9-12 |
| surprised, far brow, change | half | 0.31 / 0.33 / 0.31 / 0.24 / 0.12 | 0.29 to 0.36 / 0.30 to 0.35 / 0.28 to 0.35 / 0.21 to 0.29 / 0.05 to 0.17 | 9-12 |
| sad, near brow, change | half | 0.26 / 0.04 / -0.06 / -0.07 / -0.09 | 0.21 to 0.31 / 0.00 to 0.08 / -0.12 to -0.03 / -0.13 to -0.04 / -0.12 to -0.04 | 9-12 |
| sad, far brow, change | half | 0.24 / 0.05 / -0.07 / -0.11 / -0.17 | 0.20 to 0.30 / 0.02 to 0.12 / -0.10 to 0.00 / -0.15 to -0.05 / -0.21 to -0.12 | 10, 11, 12 |
| laugh, change against calm | side | 0.05 / 0.06 / 0.05 / 0.03 / 0.00 | 0.04 to 0.05 / 0.05 to 0.07 / 0.04 to 0.08 / 0.02 to 0.07 / 0.00 to 0.04 | 9, 10, 11 |
| surprised, change against calm | side | 0.35 / 0.38 / 0.33 / 0.23 / 0.10 | 0.31 to 0.37 / 0.33 to 0.38 / 0.30 to 0.33 / 0.22 to 0.24 / 0.09 to 0.11 | 9, 10, 11 |
| sad, change against calm | side | 0.21 / 0.01 / -0.10 / -0.10 / -0.11 | 0.16 to 0.23 / -0.04 to 0.03 / -0.15 to -0.08 / -0.14 to -0.07 / -0.16 to -0.08 | 9, 10, 11 |
| doubt, change against calm | side | -0.02 / -0.09 / 0.01 / 0.09 / 0.10 | -0.05 to -0.01 / -0.13 to -0.07 / -0.07 to 0.04 / -0.01 to 0.12 / 0.02 to 0.11 | 9, 10, 11 |

In 12 the doubting head is tilted and in 10 one brow could not be read, so "the other brow" from the front has only two whole faces, plus the four close ups.

Shape of the brow.

| what | view or bend | middle value | from - to | pictures |
|---|---|---|---|---|
| brow length, calm | front | 1.34 | 1.29 to 1.36 | 9-12 |
| brow length, surprised | front | 1.22 | 1.15 to 1.25 | 9-12 |
| brow length, sad | front | 1.34 | 1.33 to 1.39 | 9-12 |
| brow thickness, inner end, calm | front | 0.17 | 0.14 to 0.20 | 9-12 |
| brow thickness, quarter, calm | front | 0.25 | 0.23 to 0.26 | 9-12 |
| brow thickness, middle, calm | front | 0.22 | 0.20 to 0.23 | 9-12 |
| brow thickness, three quarters, calm | front | 0.16 | 0.15 to 0.17 | 9-12 |
| brow length, near, calm | half | 1.46 | 1.42 to 1.51 | 9-12 |
| brow length, far, calm | half | 0.86 | 0.82 to 0.87 | 9-12 |
| brow length, near, surprised | half, close up | 1.39 | 1.35 to 1.43 | 46-49 |
| brow length, far, surprised | half, close up | 0.67 | 0.61 to 0.69 | 46-49 |
| brow length, calm | side | 1.30 | 1.30 to 1.32 | 9, 10, 11 |
| brow length, surprised | side | 1.17 | 1.12 to 1.19 | 9, 10, 11 |
| brow length, sad | side | 1.30 | 1.29 to 1.34 | 9, 10, 11 |
| brow length, doubt | side | 1.40 | 1.38 to 1.44 | 9, 10, 11 |
| brow starts this far in front of the eye | side | 0.40 | 0.38 to 0.41 | 9, 10, 11 |

The brow length is counted from the tip to the middle of the inner end. Counted to the lowest corner of the inner end it is 0.03 to 0.05 longer.

Angles, in degrees.

| what | view or bend | middle value | from - to | pictures |
|---|---|---|---|---|
| outer corner of the eye higher than the inner corner, calm | front | 6 | 5 to 7 | 9-12 |
| outer corner of the eye higher than the inner corner, sad | front | 0 | -1 to 2 | 9-12 |
| inner half of the brow rises outwards (minus = falls), calm | front | 14 | 12 to 15 | 9-12 |
| inner half of the brow rises outwards (minus = falls), surprised | front | 15 | 11 to 17 | 9-12 |
| inner half of the brow rises outwards (minus = falls), sad | front | -19 | -20 to -18 | 9-12 |
| inner half of the brow rises outwards, doubt, raised brow | front | 18 | 13 to 25 | 9, 10, 11, 46, 47, 48, 49 |
| inner half of the brow rises outwards, doubt, other brow | front | 1 | -4 to 2 | 9, 11, 46, 47, 48, 49 |
| outer half of the brow falls, calm | front | 13 | 11 to 14 | 9-12 |
| outer half of the brow falls, laugh | front | 18 | 17 to 20 | 9-12 |
| outer half of the brow falls, surprised | front | 28 | 26 to 29 | 9-12 |
| outer half of the brow falls, sad | front | 17 | 16 to 18 | 9-12 |

The open eye.

| what | view or bend | middle value | from - to | pictures |
|---|---|---|---|---|
| eye open, calm | front | 0.46 | 0.41 to 0.48 | 9-12 |
| eye open, soft smile | front | 0.44 | 0.39 to 0.46 | 9-12 |
| eye open, surprised | front | 0.62 | 0.60 to 0.65 | 9-12 |
| eye open, sad | front | 0.42 | 0.37 to 0.43 | 9-12 |
| eye open, surprised | front, close up | 0.65 | 0.64 to 0.66 | 46-49 |
| eye open, sad | front, close up | 0.42 | 0.39 to 0.44 | 46-49 |
| iris width, calm | front | 0.52 | 0.51 to 0.53 | 9-12 |
| iris width, surprised | front | 0.47 | 0.45 to 0.47 | 9-12 |
| iris width, sad | front | 0.55 | 0.54 to 0.56 | 9-12 |
| iris width, surprised | front, close up | 0.49 | 0.47 to 0.51 | 46-49 |
| iris width, sad | front, close up | 0.52 | 0.50 to 0.53 | 46-49 |
| white above the iris (minus = lid covers it), calm | front | -0.08 | -0.10 to -0.04 | 9-12 |
| white below the iris, calm | front | 0.01 | -0.01 to 0.03 | 9-12 |
| white above the iris (minus = lid covers it), surprised | front | 0.10 | 0.09 to 0.12 | 9-12 |
| white below the iris, surprised | front | 0.06 | 0.03 to 0.06 | 9-12 |
| white above the iris (minus = lid covers it), sad | front | -0.13 | -0.18 to -0.10 | 9-12 |
| white below the iris, sad | front | -0.01 | -0.02 to 0.00 | 9-12 |
| white above the iris, surprised | front, close up | 0.09 | 0.07 to 0.09 | 46-49 |
| white below the iris, surprised | front, close up | 0.06 | 0.06 to 0.09 | 46-49 |
| white above the iris, sad | front, close up | -0.09 | -0.11 to -0.07 | 46-49 |
| white below the iris, sad | front, close up | -0.02 | -0.03 to 0.00 | 46-49 |
| upper lid moves up, inner part, surprised | front | 0.14 | 0.10 to 0.19 | 9-12 |
| upper lid moves up, middle part, surprised | front | 0.15 | 0.12 to 0.20 | 9-12 |
| upper lid moves up, outer part, surprised | front | 0.12 | 0.11 to 0.18 | 9-12 |
| lower lid moves up, middle, surprised | front | -0.03 | -0.05 to 0.01 | 9-12 |
| upper lid moves up, inner part, sad | front | 0.01 | 0.00 to 0.01 | 9-12 |
| upper lid moves up, middle part, sad | front | -0.06 | -0.07 to -0.02 | 9-12 |
| upper lid moves up, outer part, sad | front | -0.07 | -0.09 to -0.04 | 9-12 |
| lower lid moves up, middle, sad | front | -0.01 | -0.03 to 0.00 | 9-12 |
| pupil width, calm | front | 0.25 | 0.21 to 0.27 | 9-12 |
| pupil width, surprised | front | 0.20 | 0.18 to 0.21 | 9-12 |
| light dot, size | front | 0.10 | 0.08 to 0.11 | 9-12 |
| light dot, above the middle of the iris | front | 0.06 | 0.04 to 0.06 | 9-12 |
| light dot, to the left in the picture | front | 0.12 | 0.10 to 0.12 | 9-12 |
| lash line thickness | front | 0.08 | 0.07 to 0.09 | 9-12 |
| lid crease above the lash line, calm | front | 0.11 | 0.09 to 0.11 | 9-12 |
| lid crease above the lash line, surprised | front | 0.10 | 0.09 to 0.11 | 9-12 |
| lid crease above the lash line, sad | front | 0.14 | 0.11 to 0.19 | 9-12 |
| eye width, near, calm | half | 1.02 | 0.99 to 1.03 | 9-12 |
| eye width, far, calm | half | 0.79 | 0.75 to 0.80 | 9-12 |
| eye width, near, surprised | half, close up | 1.04 | 1.02 to 1.05 | 46-49 |
| eye width, far, surprised | half, close up | 0.74 | 0.72 to 0.75 | 46-49 |
| iris width, near, surprised | half, close up | 0.47 | 0.46 to 0.47 | 46-49 |
| iris width, far, surprised | half, close up | 0.38 | 0.37 to 0.38 | 46-49 |
| eye open, calm | side | 0.41 | 0.37 to 0.41 | 9, 10, 11 |
| eye open, surprised | side | 0.65 | 0.62 to 0.66 | 9, 10, 11 |
| eye open, sad | side | 0.35 | 0.31 to 0.38 | 9, 10, 11 |
| eye open, doubt | side | 0.41 | 0.25 to 0.46 | 9, 10, 11 |
| eye length, calm | side | 0.62 | 0.58 to 0.63 | 9, 10, 11 |
| eye length, sad | side | 0.66 | 0.64 to 0.66 | 9, 10, 11 |
| iris width, calm | side | 0.23 | 0.21 to 0.25 | 9, 10, 11 |
| eye open, doubt, side of the raised brow | front, close up | 0.49 | 0.32 to 0.49 | 46-49 |
| eye open, doubt, other side | front, close up | 0.36 | 0.20 to 0.46 | 46-49 |
| iris moves aside, doubt | front | 0.21 | 0.19 to 0.23 | 9-12 |

The laughing eye (12 keeps a slit of iris and is left out).

| what | view or bend | middle value | from - to | pictures |
|---|---|---|---|---|
| arc, length | front | 1.00 | 0.98 to 1.03 | 9, 10, 11 |
| arc, height | front | 0.28 | 0.28 to 0.29 | 9, 10, 11 |
| arc, thickness | front | 0.16 | 0.16 to 0.17 | 9, 10, 11 |
| arc, top above the zero line | front | 0.22 | 0.17 to 0.25 | 9, 10, 11 |
| arc, inner end | front | -0.05 | -0.11 to -0.02 | 9, 10, 11 |
| arc, outer end | front | -0.05 | -0.10 to -0.04 | 9, 10, 11 |
| arc, length | front, close up | 1.02 | 0.97 to 1.05 | 46-49 |
| arc, height | front, close up | 0.25 | 0.23 to 0.26 | 46-49 |
| arc, thickness | front, close up | 0.12 | 0.12 to 0.13 | 46-49 |
| arc, top above the zero line | front, close up | 0.11 | 0.10 to 0.12 | 46-49 |
| arc, inner end | front, close up | -0.15 | -0.16 to -0.14 | 46-49 |
| arc, outer end | front, close up | -0.13 | -0.15 to -0.11 | 46-49 |
| arc, length, near eye | half | 1.04 | 0.93 to 1.08 | 9, 10, 11, 46, 47, 48, 49 |
| arc, length, far eye | half | 0.74 | 0.73 to 0.85 | 9, 10, 11, 46, 47, 48, 49 |
| arc, length | side | 0.83 | 0.80 to 0.86 | 9, 10, 11 |
| arc, height | side | 0.19 | 0.15 to 0.21 | 9, 10, 11 |
| line under the eye, length | front, close up | 0.36 | 0.33 to 0.43 | 46-49 |
| line under the eye, below the inner end of the arc | front, close up | 0.09 | 0.08 to 0.11 | 46-49 |

The mouth. Width against calm is a ratio, the heights are in eye widths, minus is down.

| what | view or bend | middle value | from - to | pictures |
|---|---|---|---|---|
| mouth width, calm | front | 1.56 | 1.53 to 1.58 | 9-12 |
| mouth width against calm, soft smile | front | 1.15 | 1.11 to 1.18 | 9-12 |
| mouth width against calm, laugh | front | 1.33 | 1.30 to 1.39 | 9-12 |
| mouth width against calm, surprised | front | 0.75 | 0.71 to 0.80 | 9-12 |
| mouth width against calm, sad | front | 0.92 | 0.90 to 0.95 | 9-12 |
| mouth width against calm, doubt | front | 0.93 | 0.80 to 0.95 | 9-12 |
| corners go up, soft smile | front | 0.15 | 0.13 to 0.18 | 9-12 |
| corners go up, laugh | front | 0.37 | 0.32 to 0.43 | 9-12 |
| corners go up, surprised | front | -0.25 | -0.28 to -0.21 | 9-12 |
| corners go up, sad | front | -0.22 | -0.26 to -0.18 | 9-12 |
| low corner goes up, doubt | front | -0.18 | -0.22 to -0.15 | 9-12 |
| high corner goes up, doubt | front | 0.12 | 0.08 to 0.16 | 9-12 |
| upper edge goes up, laugh | front | 0.37 | 0.32 to 0.38 | 9-12 |
| mouth open, laugh | front | 0.63 | 0.63 to 0.65 | 9-12 |
| upper edge goes up, surprised | front | 0.20 | 0.12 to 0.23 | 9-12 |
| mouth open, surprised | front | 0.66 | 0.49 to 0.78 | 9-12 |

What the close ups change in the older study:
- Confirmed: the surprised eye is 1.33 to 1.46 times as high, its iris 0.9 times as wide, and all mouth widths.
- Corrected: the sad lid covers 17 to 24 percent of the iris, not a third.
- Corrected: the low brow of doubt does not go down at the nose end (between +0.03 and -0.04). Its dip is at the quarter and the middle (-0.11 to -0.15).
- Corrected: surprised lifts the nose end of the brow by 0.27 in the close ups and 0.35 in the whole faces. Anything between is right.

## How to draw it
1. Work with differences. Draw the calm face of the person first, then add the changes below. Never set a brow or a lid to a fixed height, because every person has another calm face.
2. Every feeling has a strength from 0 to 1. Multiply all changes by it: height = calm height + strength x change. In our code this is `size` in `Face.feeling(name, size)`.
3. Brow heights come from five points. Lift in eye widths = (6.5 x `brow` - 0.36 x `smile` + 7 x `inner_brow` x a + 7 x `brow_tail` x b) / 29.2. For the five points use a = 1, 0.4, 0.05, 0, 0 and b = 0, 0, 0.1, 0.5, 1. The values of a are the new ones of point 4 under "Ours today". The code still has 1, 0.62, 0.2, 0, 0.
4. Aim for these lifts at full strength (inner end / quarter / middle / three quarters / tip). They lie halfway between the whole faces and the close ups:

| feeling | lift of the brow |
|---|---|
| soft smile | 0 / 0 / 0 / 0 / 0 |
| laugh | +0.12 / +0.11 / +0.09 / +0.05 / +0.02 |
| surprised | +0.31 / +0.32 / +0.30 / +0.24 / +0.13 |
| sad | +0.28 / +0.08 / -0.02 / -0.05 / -0.06 |
| doubt, raised brow | +0.10 / +0.10 / +0.20 / +0.23 / +0.18 |
| doubt, other brow | 0 / -0.13 / -0.12 / -0.07 / -0.04 |

5. A smile that grows moves the mouth first and the brows late. With m = corner lift divided by 0.37, the brow lift is the laugh row x (m - 0.4) / 0.6, and 0 below m = 0.4. This line goes through the two smiles we could measure.
6. The eye opens above the calm height only for surprise: 1.35 to 1.4 times. The upper lid goes up by 0.15 in the middle, the lower lid goes down by 0.03 (`blink` below 0). For a calm face keep the calm eye, never the big round one.
7. When the eye opens wide the iris gets 0.9 to 0.94 times as wide (`stare`). The white above and below the iris is 0.06 to 0.10 each. Ours has 0.20 above and that already stares.
8. Sad lids: upper lid 0 on the inside, -0.06 in the middle, -0.07 outside (`lid_droop`). The lower lid does not move, so no white shows under the iris.
9. Laughing eye (`squint` = 1): one line, 1.0 long and 0.25 to 0.28 high. Both ends are at the same height, the top is in the middle. The line is 0.12 to 0.16 thick in the middle. No iris and no second line.
10. Doubt: raise one brow, flatten the other one, look aside (`look_x`), away from the raised brow, by 0.14 to 0.21, one corner of the mouth up by 0.12 and the other down by 0.18. The raised brow and the raised corner of the mouth are on the same side.
11. In doubt the raised brow belongs on the side that we see best. From the front either side is good. When the head is turned more than about 20 degrees, put it on the near side. Choose the side when the feeling starts and keep it while the head turns.
12. A turned head keeps all lifts of rule 4 for both brows. Only the widths change. Interpolate between these (our code already does this well). A surprised brow is about 0.9 times as long as a calm one:

| turn | near eye | far eye | near brow | far brow |
|---|---|---|---|---|
| 0 | 1.00 | 1.00 | 1.34 | 1.34 |
| about 25 | 1.02 | 0.79 | 1.46 | 0.86 |
| about 30 (surprised) | 1.04 | 0.74 | 1.39 | 0.67 |
| 90 | 0.62 | not seen | 1.30 | not seen |

13. The far brow is cut by the edge of the face before it reaches its thin tip. So its visible end is higher and thicker than the near tip. Do not squeeze the whole brow into the smaller width.
14. From the side the eye is about as high as from the front, or a little lower: calm 0.41 against 0.46, surprised 0.65 against 0.62 to 0.65, sad 0.35 against 0.42. So `SE` must give the same height as `FE` in every feeling. The iris touches the front end, the white is behind it, and the lashes stick out 0.24 in front.
15. From the side the brow starts 0.40 in front of the eye and is 1.30 long. In surprise it gets shorter (1.17), because it bends more.
16. The lid crease stays 0.10 to 0.14 above the lash line in every feeling. It moves with the lid and does not get further away when the eye opens.
17. The light dot sits on the same side in both eyes, a little above the middle. It moves with the iris, not with the feeling. Its place does not change when the head turns.
18. The mouth, against calm:

| feeling | width | corners | open |
|---|---|---|---|
| soft smile | x 1.15 | +0.15 | closed |
| laugh | x 1.33 | +0.37 | 0.63 |
| surprised | x 0.75 | -0.25 | 0.5 to 0.8 |
| sad | x 0.92 | -0.22 | closed |
| doubt | x 0.93 | -0.18 and +0.12 | closed |

19. The cheeks only go up. `cheek` is never below 0, also not when the mouth goes down.
20. Leave out all lines between the brows, under the eyes and beside the mouth. If one line is ever wanted for a very strong laugh, it is 0.36 long, only under the inner half of the eye, 0.09 below the end of the arc.

## Do not copy
- 9, 10, 11, doubt from the side: it looks angry. The brow goes down near the nose (-0.09) and up at the outside (+0.10), and that slope is anger. Right: show the raised brow with its nose end lifted too.
- 10, 11 and 49, doubt: from the front one brow is up, half turned it is the other brow of the same person. Right: one side for the whole feeling.
- 46 to 49, doubt: the nose end of the raised brow stays low (+0.07) and the brow slopes to the nose. With the frown line beside it this is close to angry. Right: lift the nose end by 0.10 to 0.13 too.
- Side view: the lashes of the far eye stick out in front of the face. In 9 in laugh, surprised and doubt, in 10 and 11 only in the laugh. From the real side the far eye is not seen. Right: one eye, one row of lashes.
- 12, side row: this is not a side view, the far eye is visible. Do not measure a side view from it.
- 12, laugh: a slit of iris is left under the hill. Right: fully closed or open, not between.
- All front views: a thin line beside only one side of the nose root. It belongs to a turned head. Right: none from the front.
- 47, doubt from the front: the eye under the low brow is half closed (0.20 open, in 48 and 49 the same eye is 0.43 to 0.46). It looks sleepy. Right: at most 0.05 lower than the other eye.
- All half views: the wing of the far lashes crosses the outline of the face at only 25 to 30 degrees. Right: the lashes stay inside the face until about 35 degrees, as ours do.
- 46 to 49 and 9 to 12: worry lines beside the brows, an arc above the raised brow, lines under the eyes, lines at the outer eye corner, brown shadow between brow and lid, dark shadow under the sad eye, folds beside the nose in the laugh, small ticks at the corners of the mouth. They make a young face old. Right: leave them out.
- 46 to 49 and 9 to 12: long lashes with spikes, big lips and dark outlines inside the brow are the style of these pictures. We do not take them over.
- Surprised in 46 to 49: the very round eye is only for real surprise. It is not a calm face.

## Ours today
This list is from our diary of 23 December 2026: what our own drawings did that day, and what we tried. Much of it is built since then, so search for the code and do not trust a line number.


Worst first:
1. Doubt looks cross. The inner end of the low brow dives by 0.15 (should be 0). `FEELINGS.doubt`, line 180. After: low brow -0.02 / -0.08 / -0.11 / -0.08 / -0.04, raised brow +0.11 / +0.17 / +0.21 / +0.21 / +0.19, corners of the mouth -0.21 and +0.08.

| value | from | to |
|---|---|---|
| `"smile.L"` | .2 | .65 |
| `"smile.R"` | -1 | -.7 |
| `"cheek.L"` | .1 | .2 |
| `mouth_wide` | -1.3 | -.6 |
| `"brow.L"` | 1.2 | 1.05 |
| `"inner_brow.L"` | -.45 | -.5 |
| `"brow_tail.L"` | not there | -.15 |
| `"brow.R"` | -.5 | -.65 |
| `"inner_brow.R"` | -.2 | .5 |
| `"brow_tail.R"` | .5 | .4 |
| `"blink.R"` | .2 | .15 |
| `look_x` | -.7 | -.8 |

   An older try set `"brow.L"` to 1.5 and `"smile.L"` to -.05. That goes the wrong way: the raised brow is then 0.23 to 0.34 up (pictures 0.07 to 0.24), the high corner of the mouth goes down by 0.06 (pictures up by 0.12), and the low brow still dives by 0.15. Use the table above in its place.
2. Doubt half turned and from the side shows the low brow in front, so it looks cross again. It needs a mirror. Three small changes:
   - `Face.feeling`, line 184: from `(name, size = 1) =>` to `(name, size = 1, mirror = false) =>`.
   - The same line: from `if (side) delete out[m]; out[k] = F[k] * size;` to `if (side) delete out[m]; out[side && mirror ? m + (side === "L" ? ".R" : ".L") : k] = F[k] * size * (mirror && k === "look_x" ? -1 : 1);`.
   - `Act.play`, line 120 of `acting.js`: from `Face.feeling(m,o?.size)` to `Face.feeling(m,o?.size,o?.mirror)`.

   Use it when the head is turned to the right of the picture by more than 20 degrees at the start of the feeling: `[1, "doubt", { mirror: true }]` in a mood list, `Face.feeling("doubt", 1, true)` for a still picture. For a head turned to the left it is not needed. After: the raised brow is on the near side, and it reads as doubt half turned and from the side.
3. Sad shows white under the iris, because the cheek goes below zero (-0.76) and pulls the lower lid down by 0.06 (should be 0). `read`, line 187: from `each(smile, a => a * .8)` to `each(smile, a => Math.max(0, a) * .8)`. `feeling`, line 184: from `cheek: (F.smile || 0) * .8 * size` to `cheek: Math.max(0, F.smile || 0) * .8 * size`. After: eye open 0.44 instead of 0.50, no white under the iris, and the cheeks keep their colour.
4. Sad brows are too strong: +0.34 / +0.19 / +0.01 / -0.10 / -0.14 (should be +0.28 / +0.08 / -0.02 / -0.05 / -0.06). Weights of `inner` in the brow, line 271: from `[1, .62, .2, 0, 0]` to `[1, .4, .05, 0, 0]`. `FEELINGS.sad`, line 179: `smile` from -.95 to -.75, `brow` from -.35 to -.3, `inner_brow` from 1.7 to 1.4, `brow_tail` from -.3 to 0. After: +0.28 / +0.08 / -0.04 / -0.06 / -0.06, corners of the mouth -0.23 instead of -0.31. The happy brow changes by 0.01 only.
5. Surprised stares. The white above the iris is 0.20 (should be about 0.10). `FEELINGS.surprised`, line 178: `blink` from -.34 to -.24, `brow` from 1.3 to 1.35, `inner_brow` from .35 to .1, `brow_tail` from -.45 to -.65. `stare`, line 256: from `Math.max(0, open - 1.15) / .25` to `lim((open - 1.05) / .2, 0, 1)`. After: white above 0.15, eye open 0.74 instead of 0.79, brow +0.33 / +0.31 / +0.29 / +0.23 / +0.15. The inner end went up by 0.38 and that looked a little afraid.
6. The eye from the side is too high: 0.61, from the front 0.54. `SE`, line 251: from `[[-1, 0], [-.98, -7.4], [-.5, -9.6], [.25, -6.6], [1, .2], [.3, 4.8], [-.45, 7.6], [-.94, 6.6]]` to `[[-1, 0], [-.98, -6.6], [-.5, -8.5], [.25, -5.9], [1, .2], [.3, 4.3], [-.45, 6.8], [-.94, 5.9]]`. After, together with 3 and 5: 0.54 calm, 0.74 surprised instead of 0.88, 0.43 sad instead of 0.53.
7. Soft smile is hard to tell from calm: mouth x 1.04 and corners +0.07 (should be x 1.15 and +0.15). `FEELINGS["soft smile"]`, line 176: `smile` from .5 to .75, `cheek` from .35 to .4, new `mouth_wide` .5. After: x 1.12 and +0.11.
8. The laughing mouth is a little narrow: x 1.24 (should be x 1.33). `FEELINGS.laugh`, line 177: new `mouth_wide` .5. After: x 1.30.
9. The lid crease moves away from the lid when the eye opens wide. Line 269: from `mix(.5, 1, open)` to `mix(.5, 1, Math.min(1, open))`.

Left as it is, on purpose:
- The corners of the laughing mouth go up by 0.25, in the pictures by 0.37. `smile` ends at 1, and the laugh already reads as a laugh.
- In doubt the iris goes 0.14 aside, in the pictures 0.21. The code stops at 0.16. More would show a lot of white.
- Our brow from the front is 1.22 long, in the pictures 1.34. It stays 1.22 in surprise too, which is what the pictures have there.

Ours is already good here, and it stays:
- Calm eye and iris are a bit bigger than in the pictures (0.54 against 0.46 open, iris 0.58 against 0.52). That is our look.
- The widths of a turned head: near eye 1.00, far eye 0.73, near brow 1.50, far brow 0.62 at 30 degrees (calm). The lifts stay the same in every view, as they should.
- The brow from the side: it starts 0.37 in front of the eye and is 1.36 long.
- Laughing brows (+0.08 / +0.08 / +0.07 / +0.06 / +0.03) and the hill of the laughing eye. A lower outer end was tried. The hill got steeper and looked worse, so leave it.
- The surprised mouth (x 0.69, open 0.74), the two light dots, and no worry lines around the eyes. Ours is cleaner than the pictures.
- Our side view shows only one eye. The pictures get that wrong in 12.
