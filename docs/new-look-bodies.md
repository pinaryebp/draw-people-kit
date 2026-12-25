# Whole people in the new look

Whole cartoon people, drawn in the page itself: from any side, standing or in any movement. There are nine. Five grown-ups: **quiff, bun, long, broad, headscarf** (a woman with a headscarf and a long top). Four children: **six** (a girl of six, 1.16 m), **ten** (a boy of ten, 1.18 m), **toddler** (0.87 m) and **baby** (0.73 m). Each one can become many people: another nose, face, lips, eyes, eyebrows, and all colours. The heads have their own page: [new-look-heads.md](new-look-heads.md).

## In plain words

1. **A small 3D puppet with bones is in a file.** Nobody sees it. It is there so that arms, hands and folds are always in the right place, from every side.
2. **The page bends the puppet and looks at it.** For every tiny square of the picture it asks: what is here (left sleeve, left cuff, left thumb ...), and how near is it?
3. **The drawing is made from that.** The edges of the parts become lines, the parts get flat colours, and a few soft shadows are added. What is nearer is painted later, so a hand always lies on top of the sleeve or the leg behind it.

A still picture and a film are the same thing: a film is only many pictures. There is no drawing by hand and no code for one single person. Another person is another file.

**The look, always the same:** a thick line round the person, thinner lines inside, never black but the dark tone of the part itself. Four shadows, not more: the chin on the neck and collar, an arm on what is behind it, the sweater on the trousers, and the leg that is further away is a bit darker.

## Draw one (this is all of it)

Save this as `person.html` in the main folder of this repo and open it with a double click:

```html
<!doctype html><meta charset="utf-8"><title>A whole person</title>
<input id="turn" type="range" min="-180" max="180" value="30">
<div id="me"></div>
<script src="src/skeleton/rig-data.js"></script><script src="src/skeleton/rig.js"></script>
<script src="src/drawing/face.js"></script><script src="src/drawing/people.js"></script>
<script src="src/skin/skin.js"></script><script src="src/skin/body.js"></script><script src="src/skin/live.js"></script>
<script src="src/skin/heads/quiff.js"></script><script src="src/skin/bodies/quiff.js"></script>
<script>
  const turn = document.getElementById("turn"), me = document.getElementById("me");
  const person = { ...People.cast.quiff, features: { nose: "wide", face: "square", lips: "full" }, colours: { trousers: "#6b5b4a", turnup: "#8a7a67" } };
  let maps;
  function show() {
    maps = SkinLive.maps("quiff", { whole: true, turn: +turn.value, tall: 1400, person, old: maps });
    me.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" height="700" viewBox="0 0 ${maps.width} ${maps.height}">${Skin.draw(maps, person, { id: "me" })}</svg>`;
  }
  turn.oninput = show; show();
</script>
```

| | What it is |
| --- | --- |
| `whole: true` | the whole person. Without it: the head only |
| `turn` | degrees. 0 = to us, 90 = to the right of the picture, -90 = to the left, 180 = the back |
| `above`, `tilt` | how many degrees higher the camera is (minus = from below), and how the picture leans |
| `tall` | how many pixels high he is in the map. 1400 is good for a person of up to about 900 pixels, 3000 for films and close views. Or `width` of the picture |
| `person` | give the same one to `SkinLive.maps` and to `Skin.draw`. Only colours, lips, eyes or eyebrows changed? Keep the maps, call only `Skin.draw` again |
| `old` | the maps of the last picture. Their memory is used again: faster in a slider or a film |
| `move`, `frame`, `camera` | a movement, see below |

The picture has the same size for every turn, so nothing jumps. Two people on one page: each drawing needs its own `id`. `SkinLive.names("bodies")` says who is loaded. The woman with the headscarf is `"headscarf"` with the person `{ ...People.cast.scarf }`. The words for nose, face, lips, eyes and eyebrows are in [new-look-heads.md](new-look-heads.md).

## Somebody who moves

**You want a film? One plan, one command:** `node tools/new-film.js examples/new-people/walk-wave-talk.js --out film.mp4`. Several people, a camera, things in the hands, a background: [make-a-film.md](make-a-film.md). The rest of this part is for your own page.

A movement is a file that says for every picture how each bone is turned. `friends-3d/move.js` writes it. With `--look new` it finds the bones of the drawn person by itself:

```bash
node friends-3d/move.js friends-3d/plans/walk.js --who quiff --look new --out quiff-walk.json
```

**On the spot**, seen from where you like: `SkinLive.maps("quiff", { whole: true, turn, move: film.people[0], frame: 12, person, old })`. He turns only when the film turns him: `film.people[0].at[12][2]` is where he looks, 90 = to the right. In the walk he goes to the right already, so `turn: 0` shows him from the side.

**Through the picture, as the camera of the film sees it.** Every drawing is only as large as the person; `left` and `top` say where it belongs. (`fetch` needs a server: `python3 -m http.server 8000 --bind 127.0.0.1` in the main folder, then `http://127.0.0.1:8000/`.)

```js
const film = await (await fetch("quiff-walk.json")).json();
let maps;
function picture(frame) {                                              // 0 to film.frames - 1, 24 for each second
  maps = SkinLive.maps("quiff", { whole: true, move: film.people[0], camera: film.camera, frame, person, tall: 1400, old: maps });
  const k = 1080 / maps.picture[1];                                    // the whole picture is 1080 pixels high
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${maps.picture[0] * k}" height="1080">${Skin.draw(maps, person, { scale: k, x: maps.left * k, y: maps.top * k, id: "me" })}</svg>`;
}
```

Several people and things in one picture, sorted by who is nearer: `SkinFilm.open(film, { cast, back })` in [film.js](../src/skin/film.js), with [things.js](../src/skin/things.js) for the book, the cup, the chair and the baby. `new-film.js` uses it.

Tried as films: walking, waving, a hand on the hip, sitting, both arms up, reading, typing, writing, a cup, a hand on the heart, a baby in the arms (all five people). Which gestures and recorded movements go on which body: [make-a-film.md](make-a-film.md#what-goes-on-every-body-and-what-does-not).

**The face stays the same.** A movement file has blinking, smiling and the lips of `talk` in it, but the 2D drawing does not use them yet. We looked: with `talk` the head and the hands move, the mouth does not. The eyes do not follow a book or a phone either, only the head goes down.

## How big the head is

**Everybody's head is drawn 15% smaller than in the 3D person.** Looked at next to each other, the heads of the 3D people were a little too big for the 2D drawing. It is one number, `HEAD_SIZE = .85` in [live.js](../src/skin/live.js): 1 = as in the 3D person. Films read the same number (`friends-3d/bodies.js`), so a hand still lands on the face and the phone stays in front of it.

- **One drawing with another size:** `SkinLive.maps("six", { whole: true, headSize: .92 })`. In a film everybody has the usual size.
- **How:** each point moves towards the place where the head sits on the neck, as far as it follows the bone `Head`. So the neck gets narrower softly, hair and scarf that lie on the shoulders stay there, and no gap opens.
- The body does not change. The person gets a few centimetres shorter, so somebody with `tall: 1400` is a little less than 1400 pixels high.
- **After another number:** look at all nine from the front, 45, 90 and 180, at a wave, a phone and the headscarf. We looked at .85, .92 and 1.
- A head alone (`SkinLive.maps("bun", { turn: 40 })`) has no body beside it and stays as it is.

## How big and how fast

| | quiff | bun | long | broad | headscarf |
| --- | --- | --- | --- | --- | --- |
| body file | 1.05 MB | 1.19 MB | 1.04 MB | 1.40 MB | 1.13 MB |
| the same, packed by a server (gzip) | 0.59 MB | 0.67 MB | 0.57 MB | 0.78 MB | 0.63 MB |

The head file comes on top (0.3 to 0.5 MB, the children's up to 0.95 MB). Maps and drawing together, on a normal laptop with nothing else to do: **42 to 49 ms at `tall: 1400`, 100 to 117 ms at `tall: 3000`**. The very first pictures of a page take 0.15 to 0.2 seconds. Without a graphics card, and in Node too.

## Colours of clothes and shoes

Each can be set for one person with `colours: { trousers: "#374355" }`. Lines and shadows follow by themselves. What is not set comes from the 3D person (his colours are in the body file), and if that has none, from the last column. So who changes the `trousers` should set the `turnup` too: it keeps the colour of the 3D person.

| Name | What it paints | If nobody says anything |
| --- | --- | --- |
| `top` | sweater or hoodie: body, sleeves, hood, pocket | the person's `top` in `People.cast` (it does not come from the 3D person) |
| `collar` | everything knitted in ribs: collar, cuffs, hem | `top`, a little lighter |
| `trousers` | both legs | the person's `trousers` |
| `turnup` | the turn-up, or the band at the end of a leg | `trousers`, lighter |
| `shoes` | the upper of the shoe | the person's `shoes` |
| `sole` | the sole | `#efeae8` |
| `toecap` | the cap over the toes | `sole` |
| `laces` | four short strokes. On a shoe of nearly the same colour they get the line colour | `sole` |
| `shirt`, `string` | what shows in the neck of a hoodie, and its two strings | `#efe8da`, and `top` much lighter |
| `scarf` | the headscarf, the part round the neck and the two ends down the back | the scarf of the person in `People.cast`, else like `top` |
| `undercap` | the small edge between scarf and forehead | `scarf`, darker |
| `ties` | the hair ties of the girl of six | `top` |
| `socks` | what shows between trousers and shoe on the children | `#f1ece4` |
| `skin` | hands and ankles | the person's `skin` |

## The children

- **Their colours are in `People.young`**, not in `People.cast`: `SkinLive.maps("six", { whole: true, person: People.young.six })`. In a plan for `tools/new-film.js` you only write `who: "six"`.
- **A child is its own 3D person, never a small grown-up.** The head is much bigger beside the body, and arms and legs are short. So never make a child by drawing a grown-up smaller.
- **The baby wears one suit.** There is no hem between top and trousers, so no line and no shadow there: the file says so by itself (`suit` in the maps). Its colour is `top`.
- **Short arms.** Their wrists would have to bend too far for some everyday arms, and the film command says so. What each child can do: [make-a-film.md](make-a-film.md#what-goes-on-every-body-and-what-does-not).
- **A child's chair.** `chair` in `friends-3d/everyday.js` is as deep as the thighs are long. On a chair for grown-ups their legs went through the seat.
- **The neck of the head is cut just under the collar** (`tools/skin-body-mesh.py`). A child's neck gets wider quickly, and without the cut it came out over the collar at the back.

## Sleeves, cuffs, hems and hands, and why

- **Cuff.** The end of a sleeve is one smooth curve laid over the wrist. In 3D the wrist pokes through the cloth in some poses; everything of the hand above that curve is given back to the cuff. So there is no gap, no step and no wrist beside the sleeve.
- **Hem and turn-up.** The same: one smooth curve from the points of the band. The trousers that come through the sweater at the hips are given back to the sweater.
- **Sleeve on the body.** No line runs from the shoulder down the chest: it looks like the seam of a doll. There is only a short crease at the armpit. The rest of the arm gets a line only where it really stands in front of the body.
- **Folds.** Elbow and knee have two short lines, only when bent more than 40 degrees, and they grow until 62. So they do not pop up in a film.
- **A long top** (headscarf). Its hem is the same smooth curve, down at the thighs. The side is open: the slit gets a line, and the trousers that show in it stay trousers. The inside of the back is a part of its own (`top.inside`), darker than the top. When the hem lifts and the inside shows only as a thin strip, it is not drawn: one would see a dirty line. When she walks or sits, front and back go along with the thighs by themselves. In `LOOK`: `lining` (how dark the inside is), `peep` (how thin a strip may be), `vent` (how far beside the slit counts as slit). A skirt or a coat can use the same.
- **The headscarf** on the shoulders. The part round the neck (`wrap`) and the two ends (`end.L`, `end.R`) are cloth like the scarf: one colour, a few thin folds from the 3D, and a soft shadow of the chin. They follow neck and chest. There is no skin of neck and chest in her file, so none can show.
- **Ribs.** On collar, cuffs and hem. On a sweater that is knitted in ribs all over they are very faint.
- **Hands.** A line stands only where one finger really lies on another, in one even width. No knuckles, no nails, no line across the palm or the root of a finger. Between thumb and hand one short line. A gap between two fingers that is thinner than a line becomes one line: two lines side by side run together into a blot.
- **Far arm or leg.** When it looks out from behind the near one by only a hair, it is not drawn: one would see a thick broken edge and not a leg.

All numbers for this are in `LOOK` at the top of `src/skin/body.js`, each with a word on what it does.

## A new person, or a changed 3D person

You need Blender 5.2 and a 3D person of your own, built like ours (our 3D files are not in this repo; below, `my-3d` is the folder they are in). There `./make_person.sh quiff build` writes `people/quiff.blend` and `people/quiff-joints.json`.

1. The head file first: `tools/skin-mesh.py`, see [new-look-heads.md](new-look-heads.md).
2. Then the body file, one command, about a minute for each person. Use a strong computer, one at a time:

```bash
blender -b --factory-startup --python tools/skin-body-mesh.py -- my-3d/blender my-3d/people/quiff.blend src/skin/bodies/quiff.js
```

3. A new person also goes into `People.cast` in `src/drawing/people.js`: skin, hair and `top` are read from there.
4. Look at the turns 0, 30, 60, 90, 135 and 180 and at a walk. Look at every hand from close by: which hand is it, back or palm, where is the thumb?

- **The head file was made again? Make the body file again too.** The body knows the points of the head by their number. `live.js` stops with a message when the number of points is another one.
- The tool finds the parts by the names of the objects: `<name>.top`, `.trousers`, `.shoe.L`, `.hand.L` and so on. Other clothes keep their own name as a part. A mesh can also say it itself with an attribute `part`: see "WHAT THE 3D SIDE CAN GIVE" at the top of `tools/skin-body-maps.py`.
- `err=0.5` and `fine=0.2` at the end of the command say how far the small file may be from the big 3D body (in units of the head, 1 = about 2 mm; `fine` for hands and edges). Larger = a smaller file.
- What stands in the file: the first lines of [live.js](../src/skin/live.js).

No change in the drawing code should be needed for a person with the same kinds of clothes. A skirt or a coat can use the rules of the long top: name the parts and lines in the same way (`top.hem`, `top.inside`, `top.slit.L`, `top.slit.R`). It was not tried yet. Bare arms have no rule for their edge.

**How head and body are joined.** The head is the one of the head file, so nose, face and hair are the same as in a drawing of the head alone. Its neck stops about 3 cm below the chin. The body file has its own neck, which begins a little higher: there the two lie on each other, so no gap shows when the neck bends. Hanging hair and the neck of the head follow the bones too.

## The other way: maps from Blender

The page needs no Blender. But the maps can also come from Blender itself, from the full 3D body. Use it to check the small files, or for a 3D person who has none yet.

```bash
blender -b --factory-startup --python tools/skin-body-maps.py -- my-3d/blender my-3d/people/quiff.blend maps turns=0,30 tall=3000 near=0
blender -b --factory-startup --python tools/skin-body-maps.py -- my-3d/blender my-3d/people/quiff.blend maps film=quiff-walk.json tall=3000 near=0
```

`maps` now has `030-parts.png`, `030-depth.png` and `030.json` (and the same for `000`), or one set for every picture of the film. The first run for a person takes about two minutes longer: it builds the head alone once and keeps the result beside the `.blend` (`quiff-head.json`). In the page, with the scripts from above (`live.js`, heads and bodies are not needed) and with a server:

```js
const picture = file => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = file; });
const maps = Skin.read(await (await fetch("maps/030.json")).json(), await picture("maps/030-parts.png"), await picture("maps/030-depth.png"));
```

`Skin.draw(maps, person, ...)` is then the same. These maps know nothing of `features.nose` and `.face`: another nose or face is only possible live.

**Live beside Blender**, `tall` 1400, standing (six turns), walking and waving: 0.1 to 0.35 % of the pixels show another part for *quiff* and *bun*, 0.6 to 1.5 % for *long* (which strand of the hanging hair lies on top), 3 to 6 % for *broad* (almost only names: live, the short locks on his crown are single ones), 0.1 to 0.25 % for *headscarf* (standing, walking, waving, sitting, arms up, arms crossed). Next to each other the drawings look the same, but for those locks.

## Weak spots we know

- **Folded hands in the lap** (sitting down) sink into each other. This is in the movement and the 3D hands.
- **A hand on the hip:** on its way down, the far hand of *bun* goes through the thigh for a few pictures.
- **Crossed arms:** the 3D sleeves are wide. The hands need places farther to the front than on a thin body, or they sink into the other sleeve. A few fingertips still dip into it.
- **Small dark ticks** of the sleeve can stand beside a hand that is held right in front of its own sleeve (one picture on the way up of both arms) and under hands in the lap.
- **Hanging hair** follows head and neck. It does not fall down by its weight when he bends forward.
- **A stretched arm** that points hangs a little at the elbow, and under a raised arm the cloth has only two short folds. This is in the 3D body.
- **Shoes:** when the foot points far down in a step, the heel leaves the end of the trouser leg. This is in the 3D body.
- **The long top** (headscarf): a leg comes through the open side by nearly 2 cm in a step and when she sits, the back hangs straight down when she sits, and with both arms up the scarf goes into the top at the neck. All three are in the 3D body. Half on the way to the chair, seen from behind on the side of the slit, the corner of the hem is untidy for a few pictures.
- **A bowed head** (on the way to the chair) looks a bit stern from the front: the eyebrows slope down to the nose. It comes from the drawing of the face that all people share.
- **The ends of the scarf** do not swing. When she looks far over her shoulder, one end can stand out behind as a small point.
- **Neck from behind** (135 and 180 degrees): the border between jaw and neck is a little ragged.
- **From behind** (180) the fingertips can have one or two very small lines. At 135 the darker tone of the far leg ends on the seat of the trousers in a faint edge.
- **Laces** on the far shoe seen from the side are dots, and the tongue of a high shoe can be a small bump.
- **A hand or cuff that comes out from behind something** can be a small sliver for one or two pictures: it is really there in 3D.
- **The baby in the arms** covers the chin of *bun* from the front, and of *long* a little. With *quiff* a small light dot can stand on the sleeve near the elbow when he is turned about 50 degrees.
- **Between arm and body** a gap of one pixel can stay open in a very small picture and look like a fleck.
- **Never tried:** lying down, two people who touch, a skirt, a coat. Running is refused for four of the five: the arms go too far back.

## Mistakes we made, and the cure

| It looked like | Cause | Cure |
| --- | --- | --- |
| a step in the hem of the sweater | the map tool did not find the lower edge at some points and gave the upper one | such points are filled from their neighbours (`refit` in `body.js`) |
| notches in the outline of a leg | thin strips of the far leg were cut away to the background | they go to the near leg, a strip that is thin everywhere goes as a whole (`slivers`) |
| small knobs where trouser and shoe meet | the gap between them was given half to each | all of it goes to the shoe (`closeShoe`) |
| the rib of the sweater seen through a hand | everything was painted in a fixed order of names | paint by how near it is (`lines` in `body.js`) |
| a seam from the shoulder down the chest | sleeve and body are two parts, so there was an edge | a line only where one is clearly in front of the other, and a short crease at the armpit (`partly`) |
| thick blots of ink between the fingers | two lines with a hair of space between them | close the gap and draw one line (`gaps`) |
| a line between two fingers with a hole in it | the line changes from one pair of fingers to the next, and each piece got thin at its end | where a next piece goes on, the line keeps its width (`goesOn` in `lines`) |
| one or two dark specks beside a leg | of a hand hidden behind the hip the thin strips were taken away and the wider bits between them stayed | what is left of a hand after that and is only a crumb goes too (`handCrumbs`) |
| a small star at the elbow | the short fold began at the edge of the sleeve, but there that edge has no line, and it crossed the crease beside it | such a fold begins at the crease (`folds`) |
| a knob on the back of the near leg, in one frame | the heel of the far shoe looked out there and was given to the near leg | a short thick bit goes to the background, only a long thin strip goes to the leg (`slivers`) |
| a fold at the shoulder that came and went in the walk | the crease was measured anew in each frame, just around its limit | a hanging arm has no crease close to the shoulder (`clear`) |
| two or three loose lines on the belly beside an arm | only a corner of the pocket looked out from behind the arm | such a small corner becomes plain sweater (`pocketCrumbs`) |
| a tail of cloth under the back of the hoodie | the far side of the hem was seen below the near side | what hangs out under the near hem goes, up to 18 cm deep (`end`) |
| the long top stood still while the legs walked | the 3D has helper bones for front and back that look at the shins; a movement file does not have them | `live.js` works them out, with the same limits as the 3D (`flap` in `skeleton`) |
| a bar of the top's colour across the open side | the hem was closed right across the slit | the slit stays open down to its end (`slits`) |
| a black bar between the knees of somebody who sits in a long top | the seat, seen as a strip hardly thicker than its two lines | it becomes inside of the top too (`bars` in `peeps`) |
| thin dark splinters under the lifted hem | a hair of the inside looked out | a strip thinner than `peep` goes to the leg or the background (`peeps`) |
| the page stays white | `people.js` was loaded without `rig-data.js` and `rig.js`; or the page waited for `im.decode()`, which never ends in a browser without a window | load the files in the order above, wait with `onload` |
| a small dark lump under the chin, only with a round face | the file of the body had a bit of the underside of the chin. With a shorter face the chin went up and this bit stayed | what lies in front of the neck is no longer in the body file (`surface` in `skin-body-mesh.py`) |
| an arm that goes through the chest and the other sleeve in crossed arms | the plan of the movement used places for a thin body, the 3D sleeves are wider | own places, farther to the front, in the plan |
| a pencil stuck on the sweater | a slit between arm and body, a finger wide, with the chair shining through | a closed hole between sleeve and body narrower than 1.6 cm gets cloth (`armGaps` in `live.js`). Looking from the front only did not show it: turn the camera past every new pose |
| a chair seat that cuts a table leg | things were painted by how near their middle is; a seat is large, a leg thin | ask which flat side has the other thing whole behind it (`inOrder` in `things.js`) |
| a walking person seen from the side at `turn: 0` | the film turns him already | take away where he looks: `turn - move.at[frame][2]` |
