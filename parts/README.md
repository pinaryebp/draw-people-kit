# One person in loose parts

Made by `node tools/guide.js parts bun` from `Flat.parts` in `src/drawing/flat.js`. Another person: `node tools/guide.js parts scarf`. Do not change a drawing here by hand: the next run writes it again.

| In `bun/` | What it is |
| --- | --- |
| `torso.svg`, `forearm-left.svg`, `head.svg` ... | one part each. The group inside has the same name |
| [`together.svg`](bun/together.svg) | all parts in their place. Open it in a browser. It only points to the other files, so keep them beside it |
| [`order.json`](bun/order.json) | which part lies on top, where it belongs, where it turns |

**What is in `order.json`**

| Name | Unit | What it is |
| --- | --- | --- |
| `width`, `height` | units | the size of the whole picture |
| `floor` | units from the top | where the feet stand |
| `metre` | units | how many units are one metre |
| `order` | | the parts, from the back to the front |
| `x`, `y`, `width`, `height` | units | where the part lies in the whole picture |
| `turns_around` | units | the joint: turn the part around this spot |
| `joints` | units | every joint of the skeleton, as drawn |

Left and right are the person's own. Arms and legs have round ends, so they can turn a little without a gap. For a whole movement use the code, not these files: `Act.play` and `Flat.person`.
