# The new look: heads

A flat drawn head that can turn all the way round. There are nine: **bun, quiff, long, broad, headscarf**, and four children: **six, ten, toddler, baby**. Each one can become many people: other colours, lips, eyes, eyebrows, nose and face.
This page is about the head and the shoulders alone. The same heads on whole people who stand, walk and wave, also live in the page: [new-look-bodies.md](new-look-bodies.md). The eyes look where the head looks, the mouth smiles. They cannot talk, blink or show another feeling yet. A film with them: [make-a-film.md](make-a-film.md).

## How it works, in plain words

1. Somebody makes a head in 3D, like a puppet, in a program called Blender.
2. A tool makes a small file from that puppet, so nobody needs Blender after that.
3. The page turns the puppet as you like. For every tiny square of the picture it asks two things: what is here (hair, face, nose, ear ...), and how near is it?
4. The drawing part walks along the edges between hair, face, neck and clothes, makes them smooth and puts a line there. It fills in flat colours and one soft shadow. The eyes, eyebrows, lips and blush are drawn on top, in the right place.
5. Out comes a normal drawing (SVG). It stays sharp at every size.

That is why the head looks right from every side: nobody drew each side by hand.

**Another person** = other words. For example: *head long, nose button, face heart, eyes almond, lips full*. Another nose or face moves the 3D puppet itself, so it is right from the side too. The words say shapes. They never say where somebody comes from.

## Draw one (this is all of it)

Save this next to the `src` folder and open it:

```html
<!doctype html><meta charset="utf-8"><div id="me"></div>
<script src="src/drawing/face.js"></script>
<script src="src/skin/skin.js"></script>
<script src="src/skin/live.js"></script>
<script src="src/skin/heads/bun.js"></script>
<script>
  const person = { skin: "#e9b98f", top: "#7d9a5b", colours: { hair: "#3a2a22" }, features: { nose: "button", face: "heart", lips: "full" } };
  const maps = SkinLive.maps("bun", { turn: 30, person });
  document.getElementById("me").innerHTML = `<svg viewBox="0 0 ${maps.width} ${maps.height}" width="500">${Skin.draw(maps, person, { id: "me" })}</svg>`;
</script>
```

- `turn`: degrees. 0 = to us, 90 = to the right of the picture, -90 = to the left, 180 = the back. Also `above` (the camera goes up, in degrees), `tilt` (the picture leans, in degrees), `width` (1000 when left out).
- Give the same `person` to `SkinLive.maps` and to `Skin.draw`. Without it `maps` gives the usual nose and face.
- Only the colours, lips, eyes or eyebrows changed? Keep the maps and call `Skin.draw` again.
- Two heads on one page: each needs its own `id`.
- A slider or a film: give the maps of the last picture back, `{ turn, person, old: maps }`. Then it does not need new memory (the old maps are gone after that).
- Somebody from `People.cast` can be the person too: `{ ...People.cast.bun, features: { ... } }` (load `people.js` and what it needs, see [src/README.md](../src/README.md)).
- The woman with the headscarf: `SkinLive.maps("headscarf", ...)` with the person `{ ...People.cast.scarf }`. All words and numbers below work on her too.

## The words

`person.features = { lips: "full", brows: { like: "thick", tilt: 3 }, blush: 0.7 }`: a word, or a word with your own numbers. What you leave out is `usual`, as the 3D head has it.

| | Words |
| --- | --- |
| `lips` | usual, thin, full, very full, small, wide, heart, full lower lip |
| `eyes` | usual, round, almond, narrow, hooded, single lid, turned up, turned down, big, small |
| `brows` | usual, thin, thick, straight, arched, soft, low |
| `nose` | usual, small, button, long, wide, narrow, curved, low bridge, round tip, big |
| `face` | usual, oval, round, heart, square, long, wide cheekbones, narrow jaw |

A wrong word or name stops with a message that lists the right ones. A number that is too low or too high becomes the lowest or the highest one.

## The numbers

Usual is 1. Only these are 0 when usual: `corners`, `pointed`, `hood`, `apart`, `high`, `tipUp`, `bridge`, `chinOut` and `tilt`. All in `Skin.LIMITS`, the words in `Skin.FEATURES`; both lists live in [face.js](../src/drawing/face.js), so that saving a person (`People.clean`, `People.wrong`) knows them too.

| | Number | From | To | What it does |
| --- | --- | --- | --- | --- |
| lips | `upper` | 0.5 | 2.1 | how full the upper lip is |
| | `lower` | 0.5 | 2 | how full the lower lip is |
| | `wide` | 0.75 | 1.2 | how wide the mouth is |
| | `bow` | 0 | 3.5 | the dip in the middle of the upper lip |
| | `corners` | -2 | 2 | minus = down, plus = up |
| eyes | `size` | 0.84 | 1.15 | the whole eye |
| | `open` | 0.65 | 1.2 | how far the lids are open |
| | `wide` | 0.9 | 1.1 | how wide the eye is, the coloured ring stays |
| | `tilt` | -15 | 13 | degrees. Minus = the outer corner lower |
| | `pointed` | -1 | 1 | the corners. Minus = round |
| | `fold` | 0 | 1.5 | the line above the eye, 0 = none |
| | `hood` | 0 | 1 | how much skin hangs over the lid |
| | `apart` | -1.5 | 1.5 | minus = closer together. The eyebrows go along |
| brows | `thick` | 0.5 | 2 | how thick |
| | `arch` | 0 | 3 | 0 = straight |
| | `tilt` | -8 | 8 | degrees. Minus = the outer end lower |
| | `high` | -5 | 4 | minus = closer to the eye |
| | `long` | 0.8 | 1.12 | how long |
| | `clear` | 0.4 | 1 | how strong the colour is |
| nose | `long` | 0.84 | 1.15 | how long. The mouth goes along a little |
| | `wide` | 0.76 | 1.2 | the whole nose |
| | `tip` | 0.85 | 1.25 | how big and round the tip is |
| | `tipUp` | -1.2 | 3 | minus = down, plus = up |
| | `bridge` | -3 | 6.5 | minus = low, plus = high and curved |
| | `nostrils` | 0.9 | 1.12 | how wide it is low down |
| | `out` | 0.78 | 1.2 | how far it stands out |
| face | `long` | 0.92 | 1.14 | from the eyes to the chin |
| | `forehead` | 0.95 | 1.06 | how wide the forehead is |
| | `cheekbones` | 0.95 | 1.08 | how wide it is under the eyes |
| | `cheeks` | 0.93 | 1.06 | less = hollow, more = full |
| | `jaw` | 0.87 | 1.14 | how wide it is beside the mouth |
| | `chin` | 0.75 | 1.3 | less = pointed, more = broad |
| | `chinOut` | -2.5 | 2.5 | minus = back, plus = to the front |
| `blush` | one number | 0 | 1.6 | how strong the blush is, 0 = none |

## Colours

`person.colours = { hair: "#3a2a22", lips: "#c4705f" }`. Always six signs after the `#`. Lines and shadows follow by themselves. The names:
`skin, hair, sides, strands, brows, lashes, beard, iris, lips, blush, freckles, top, collar, shirt, string, scarf, undercap, band, ties`.
What you leave out is worked out from the rest: eyebrows from the hair, collar from the top. `sides` = hair cut very short (broad). `shirt`, `string` = in the neck of the hoodie (broad). `scarf` = the headscarf, with the part round the neck and the two ends. `undercap` = the small edge between scarf and forehead; left out it is a darker `scarf`. `ties` = the hair ties of the girl of six, left out they are like the top. `beard` and `band` wait for a head that has them. `Skin.colours(person)` gives them all.

## The headscarf

- **Hair, ears and neck are always covered**, from every side, in every movement and with every face shape. They are not in her file at all, so nothing can come out. Only `brows` still follow `hair`.
- **Another face moves the scarf too.** A wider or longer face pushes the skin, the cap and the edge of the scarf by the same bit at the same place. So there is no gap, and no cheek comes through the cloth.
- **The folds come from the 3D scarf** and belong to a place of the cloth. They turn with the head.
- Two soft shadows, as on the others: the scarf on the forehead, the chin on the part round the neck.

## A new head

You need Blender and 3D heads of your own, built like ours in a folder `my-3d/blender` (our own are not in this repo: `heads.py`, `kit.py` and a script for each head, such as `head_bun.py`).

```bash
blender -b --factory-startup --python tools/skin-mesh.py -- <that folder> head_mine src/skin/heads/mine.js
```

Here `head_mine.py` is the script of the new head. Copy the one that is closest and change it.

1. A few minutes for each head. Run it on a strong computer, one at a time.
2. Loose locks, a hoodie or other special pieces need a name: the list `SAY` in [tools/skin-maps.py](../tools/skin-maps.py).
3. Does this head have a body (`src/skin/bodies/`)? Make the body file again too, it knows the points of the head by their number: [new-look-bodies.md](new-look-bodies.md).
4. Load the new file like `bun.js`. `SkinLive.names()` must show it.
5. Look at it from every side. Add its name to the lists in `src/README.md` and at the top of `live.js`.

Two numbers can be added at the end, `err=0.6` and `fine=0.2` when left out. They say how far the small file may be from the big 3D head (1 = about 3 pixels in a picture 1000 wide). Smaller = finer and a bigger file. The five files are 276 to 510 KB (22,000 to 40,000 triangles; the 3D head has about 800,000 pieces). What stands in them: the first lines of [live.js](../src/skin/live.js). Hair made of thousands of small locks (the toddler) also needs `locks=thin`: without it skin shows between the locks as specks.

## For who changes the code

- `SkinLive.maps` gives `{ width, height, unit, names, part, depth, points, lines, box }`. `part` = which part every pixel is, `depth` = how near. `Skin.draw` needs nothing else, and does not care who made them: `Skin.read` makes the same from the pictures of `tools/skin-maps.py`.
- All sizes are units of the head (about 150 from chin to crown), never pixels. Line widths, shadows and lips: `Skin.LOOK`.
- Nose and face: `shaped()` in `live.js` moves the points of the mesh and the named points together. Every push is measured from the named points of that head and is gone at the hair, the ears and the lower neck. The eyes move as a whole.
- `usual` must stay the same drawing to the last sign. Compare the SVG text before and after your change.
- It also runs in Node. Put `Face`, `Skin` and `SkinLive` on `globalThis` before you load a head:

```js
globalThis.Face = require("./src/drawing/face.js"); globalThis.Skin = require("./src/skin/skin.js"); globalThis.SkinLive = require("./src/skin/live.js");
require("./src/skin/heads/bun.js");
const person = { features: { nose: "button" } }, svg = Skin.draw(SkinLive.maps("bun", { turn: 30, person }), person);
```

- Speed at 1000 pixels in Chrome on a laptop: 30 to 55 milliseconds for each picture, all together. Smooth enough for a slider; make a film picture by picture. The first other face of a head takes about 0.1 second more, once.

## Weak spots

- `forehead` hardly shows: the hairline stays where it is.
- The far eye: up to 50 degrees it is a whole eye, then it goes behind the nose, at 58 it is gone. Between 56 and 58 the last bit is half see-through. In a film that is one frame. For a still take 55 or less, or 58 and more. A *curved* nose on *broad* hides it 2 degrees earlier: there take 53 or less.
- Between 42 and 56 degrees the far eye is drawn a little narrower and further out than the 3D head has it, most with a strong nose. That is on purpose, see the mistakes below.
- *Curved* on *bun*: at 60 degrees the far cheek hides the bump. From about 65 you see it.
- All numbers at their lowest on *long*, 30 degrees: the edge between hair and jaw is a little ragged. The words are fine.
- *Long* has a small notch in the hair beside the face from the front. It is in the 3D head.
- *Headscarf* with a much shorter or more pointed face (*heart*, numbers at their lowest): the lower edge of the scarf gets a slight point under the chin.
- A see-through SVG straight on a canvas can show thin straight lines at its border on some graphics cards. Put a rectangle with the background colour into the SVG, or make the canvas with `{ willReadFrequently: true }`.

## Mistakes we made, and the cure

| It looked like | Cause | Cure |
| --- | --- | --- |
| a second, see-through eye on the nose at 45 degrees | the far eye faded out | it slides behind the nose. Only the last bit fades, within 2 degrees |
| the far eye jumped while the head turned | it slid away in too few degrees | a longer way: from 50 to 58 degrees |
| a bare dark splinter instead of the far eye at 45 degrees | the bridge of the 3D nose covers most of the eye there, and what was left had no lid and no white | at least 0.72 of the coloured ring is always seen up to 50 degrees: the bridge gives way, the eye gets a little narrower and moves out. The line of the lid follows what is seen. Under about a third it is gone (`hide` in `Skin.LOOK`) |
| *curved* looked like *usual* from the side | the bridge was pushed out a little, but it is hollow in the 3D head: that only made it straight | the push also fills the hollow of that head, and begins softly between the eyebrows |
| the shade under the nose and the nostrils went on and off | yes or no at one angle | everything that goes away gets a number from 1 to 0 |
| bumps along a wider jaw | the mesh had long triangles there, and each height was pushed on its own | long triangles of the skin are cut in halves first, heights go softly into each other |
| a double chin with *round* | the neck was measured from the line of the jaw only | measured from the whole underside of the jaw |
| cheeks that came out through long hair | nobody asked how much room there is | the push is smaller where hair is close |
| a few short lines in the hair that do not belong there (only with the maps from Blender) | Blender keeps few steps of a number in a picture, the depth went in steps of 3 units | `skin-maps.py` sends the depth in two colours: whole units, and the rest |
| old, heavy or a caricature | the numbers went too far | small limits. Look at 0, 30, 60 and 90 degrees on two heads before you add a word |
