# The numbers

Made by `node tools/guide.js data` from the code in src/. Do not change a file here by hand: change the code, then run it again.

- CSV, comma between the cells, a point in 1.5. The first row has the names of the columns. It opens in any sheet program.
- A person of size 1. Lengths are in centimetres, unless a column says palms or units.
- Left and right are the person's own.

| File | What is in it | Rows |
|---|---|---|
| [joints.csv](joints.csv) | Joints | 51 |
| [joint-limits.csv](joint-limits.csv) | How far a joint goes | 44 |
| [body-slices.csv](body-slices.csv) | The body in slices | 18 |
| [limb-thickness.csv](limb-thickness.csv) | Arms and legs | 20 |
| [hand-bones.csv](hand-bones.csv) | Finger bones | 15 |
| [hand-shapes.csv](hand-shapes.csv) | Hand shapes | 58 |
| [hand-limits.csv](hand-limits.csv) | How far a hand can be set | 14 |
| [things.csv](things.csv) | Things to hold | 11 |
| [reach.csv](reach.csv) | Where a hand can go | 19 |
| [sleeves.csv](sleeves.csv) | Cuffs and sleeves | 6 |
| [movements.csv](movements.csv) | Movements | 47 |
| [walking.csv](walking.csv) | Ways of walking | 4 |
| [face-controls.csv](face-controls.csv) | Face controls | 22 |
| [feelings.csv](feelings.csv) | Feelings | 9 |
| [mouths.csv](mouths.csv) | Mouths for talking | 18 |
| [lines.csv](lines.csv) | Lines that can be pulled | 48 |
| [settings.csv](settings.csv) | Everything you can change | 60 |
| [ink-people.csv](ink-people.csv) | The ink people | 20 |
| [ink-poses.csv](ink-poses.csv) | Poses for every ink person | 20 |
| [ink-controls.csv](ink-controls.csv) | Controls of an ink person | 17 |
| [ink-things.csv](ink-things.csv) | Things for the ink people | 21 |
| [people.json](people.json) | The ready people with all their settings: People.cast | 7 |

# What every column means

## joints.csv

Where every joint is when somebody stands still, and how far it is to the next one. A person of size 1.

| Column | Unit | What it is |
|---|---|---|
| joint |  | the name in the code: Rig.where(pose, joint) |
| what |  | the plain word |
| side |  | the person's own left or right |
| hangs_on |  | the joint before it |
| sideways | cm | from the middle, + is their left |
| behind | cm | + is behind the middle, - is in front |
| height | cm | above the floor |
| to_next | cm | length of the bone to the next joint. Empty: the last one |

## joint-limits.csv

The numbers the check uses (tools/check-joints.js). Why, and where they come from: docs/joints.md.

| Column | Unit | What it is |
|---|---|---|
| joint |  | the name in Joints.LIMITS |
| movement |  | which way |
| what |  | in plain words |
| easy_from, easy_to | degrees | every day: fine at any time. -180 = no limit on this side |
| most_from, most_to | degrees | the most: only for a moment |

## body-slices.csv

How wide and how deep the body is at each height, clothes on. For broad 0.

| Column | Unit | What it is |
|---|---|---|
| part |  | jumper, hem or hips |
| height | cm | above the floor |
| width | cm | from side to side |
| front | cm | from the middle to the front |
| back | cm | from the middle to the back |

## limb-thickness.csv

How thick a sleeve or a trouser leg is along its length. For broad 0.

| Column | Unit | What it is |
|---|---|---|
| limb |  | arm, or the kind of trousers |
| along | % | 0 = shoulder or hip, 50 = elbow or knee, 100 = wrist or ankle |
| thickness | cm | from edge to edge |

## hand-bones.csv

One palm = from the wrist to the root of the middle finger. In a person of size 1 that is 7.6 cm.

| Column | Unit | What it is |
|---|---|---|
| finger |  | finger |
| bone |  | 1 is next to the palm, 3 is the tip |
| length | palms | length |
| half_width | palms | half as wide as the finger, at the end of this bone |

## hand-shapes.csv

Every hand by its name: HandRig.pose(name). Hand.POSES has the same ones, without claw, three, four, together, beckon, call, love, promise, offer, softPoint, looseFist.

| Column | Unit | What it is |
|---|---|---|
| name |  | the name in the code |
| what |  | what it is for |
| index_1, index_2 ... little_3 | degrees | bend of the three joints of a finger: 1 = the root, 2 = the middle, 3 = the end |
| index_sideways, middle_sideways, ring_sideways, little_sideways | degrees | + is towards the thumb |
| thumb_a | degrees | thumb to the side |
| thumb_b | degrees | thumb in front of the palm |
| thumb_r | degrees | thumb rolls |
| thumb_m | degrees | middle joint of the thumb |
| thumb_i | degrees | end joint of the thumb |

## hand-limits.csv

For sliders: HandRig.LIMITS. A number outside is brought back.

| Column | Unit | What it is |
|---|---|---|
| what |  | what |
| from | degrees | from |
| to | degrees | to |

## things.csv

The names for hold in a plan. The size is that of the thing itself, next to a hand of size 1.

| Column | Unit | What it is |
|---|---|---|
| name |  | the name in the code |
| what |  | the plain word |
| held |  | how the hand holds it |
| width | cm | width |
| height | cm | height |
| depth | cm | depth |
| colour |  | as drawn. { what, colour } changes it |

## reach.csv

Reach.TARGETS: ready places for a hand. Reach.arm(pose, "R", name, 1) brings the arm there. The same numbers are right for both arms.

| Column | Unit | What it is |
|---|---|---|
| name |  | the name in the code |
| what |  | what it says |
| hand |  | the hand shape |
| arms |  | both = it needs the two arms |
| counted_from |  | shoulders = the middle between them, head = the lips |
| to_its_side, to_the_front, up | cm | where the wrist is. + is to the side of that arm |

## sleeves.csv

Two settings of a person, only in the code: People.make({ cuff: "hem", sleeve: "pushed" }). Without them the top chooses its cuff.

| Column | Unit | What it is |
|---|---|---|
| setting |  | the name in the code |
| choice, what |  | the word for it |

## movements.csv

Two kinds. A gesture is made by the skeleton: act: [[second, name]]. A recorded one is of a real person: Moves.play({ move: name }).

| Column | Unit | What it is |
|---|---|---|
| name |  | the name in the code |
| what |  | the plain word |
| kind |  | gesture or recorded |
| seconds | s | how long it takes. A gesture: measured, as it comes when you say nothing else (times and for make it longer) |
| goes_on |  | yes = it repeats by itself. with the thing = as long as the thing is in the hand |
| arms |  | which arms a gesture needs. Empty for a recorded one: the whole body moves |
| with |  | what they hold, or sit on, in the guide |

## walking.csv

Act.styles: the numbers of a style. style: "calm" in a plan.

| Column | Unit | What it is |
|---|---|---|
| style |  | style |
| step | cm | from foot to foot |
| time | s | for one step |
| speed | m/s | step divided by time |
| bounce |  | how much the body goes up and down, 1 = normal |
| arms |  | how far the arms swing, 1 = normal |

## face-controls.csv

What Face.draw takes. Eyes, smile, cheek, brows, inner, tail, squint, droop and frown also take two numbers: [their left, their right].

| Column | Unit | What it is |
|---|---|---|
| name |  | the name in the code |
| from, to |  | empty: the code names no end. Stay between -1 and 1 |
| what |  | what it does |

## feelings.csv

mood: [[second, name]]. The numbers are in the words of the skeleton; .L and .R are one side of the face only.

| Column | Unit | What it is |
|---|---|---|
| name |  | the name in the code |
| smile, cheek ... look_x |  | 0 = nothing, 1 = the whole way. Empty = not used |

## mouths.csv

Two lists. still = Face.MOUTHS, named by the sound, for one picture. film = Talk.SHAPES, the letters of Rhubarb, for a voice.

| Column | Unit | What it is |
|---|---|---|
| list |  | still or film |
| name |  | the name in the code |
| sounds |  | only for the film list |
| jaw, part ... cheek |  | see face-controls.csv. Empty = 0 |

## lines.csv

Face.LINES: every line of the head and the clothes, and its points. portrait.points moves them, the red dots of Toonbox write it: "sleeve.1": [outwards, down], in units of the drawing. 850 units are one metre.

| Column | Unit | What it is |
|---|---|---|
| line |  | the name in the code |
| say |  | the word in Toonbox |
| what |  | what it is |
| of |  | head or clothes. Of two eyes, sleeves or legs there is one line, both follow it |
| points |  | how many. The first is 0: eye.0 |
| inwards | cm | how far a point may go, each way. The widest of all points of this line |
| outwards, up | cm | on the clothes: away from the middle of that arm or leg |
| down | cm | on an arm or a leg: along it, to the hand or the foot |
| views |  | each view = pulled for that view apart, all = you choose: this angle, or all |
| more_points |  | yes = a point can be added between two others: sleeve.1.5 |

## settings.csv

People.CHOICES: every setting of a person and every word of a plan. The app reads the same list.

| Column | Unit | What it is |
|---|---|---|
| key |  | the name in the code |
| tab |  | where it is in Toonbox |
| say |  | the plain word |
| type |  | pick = one of these, dots = a colour, slide = a number between two ends |
| choices |  | the words or colours to choose from |
| from, to |  | for a slide |
| as_drawn |  | the number that changes nothing |
| low |  | what the low end looks like |
| high |  | what the high end looks like |
| only_with |  | it shows only with this choice |

## ink-people.csv

Ink.person(name, svg, { x, y, tall }).pose(pose)

| Column | Unit | What it is |
|---|---|---|
| name |  | the name in the code |
| who |  | from the first line of the file |
| own_poses |  | poses only this person has |

## ink-poses.csv

The names, and what the hands do.

| Column | Unit | What it is |
|---|---|---|
| name |  | the name in the code |
| holds |  | what is in the hands |

## ink-controls.csv

Ink.usual(): what a pose can set, besides arms, elbows, wrists and hands. docs/ink-people.md says what each one does.

| Column | Unit | What it is |
|---|---|---|
| name, from, to |  | the name in the code |

## ink-things.csv

holdR or holdL in a pose. A thing has its own hand.

| Column | Unit | What it is |
|---|---|---|
| name |  | the name in the code |
| hand |  | the hand that holds it |
| other_side |  | the hand when we see the other side |
