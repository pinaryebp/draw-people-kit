// The cast: every person is one small list of settings. The films, the rig sheets and the people maker (app/people-maker.html) all read this shape.
//   Flat.person(People.cast.bun, {...})     People.make(settings)  fills in what is missing, so a saved person of an older version still works
// To add somebody made in the people maker: paste the settings here with a name. Draw at size * who.tall, and walk with Act.play({ size: who.tall }).
//   hair "bun" | "short" | "long" | "curly" | "hijab"     glasses "none" | "round" | "square", colours.glasses = the frame     legs "jeans" | "chinos" | "smart"     knit "cable" | "aran" | "none" | "hoodie"     broad 0..1
//   the body, 1 = as drawn: shoulders .88..1.12 (narrow, wide)     waist 0..2 (straight, curved)     hips .87..1.17 (slim, strong: hips and legs)     legLength .95..1.06
//   detail 0..1: a simple drawing with flat colours and only the main lines .. everything (1). Less is also quicker to draw
//   portrait.age 0..1: a young adult .. about seventy, small lines beside the mouth and the eyes     portrait.grey 0..1: silver in the hair
//   portrait.size: the measures in Face.MEASURES (forehead, cheeks, chin, jaw, jawShape (soft, square), nose, eyes, mouth ...), 1 = as drawn; stay between .8 and 1.2     head, tall: 1 = normal
//   portrait.views: { side: { nose: .9 } } the same for one view only: front, little, half, side, down
const People = (() => {
  const make = q => {
    const p = q.portrait || {}, c = p.colours || {}, skin = q.skin || c.skin || "#f8d3bf";
    return { tall: 1, top: "#438396", trousers: "#b89a6c", shoes: "#8a5d42", legs: "jeans", knit: "cable", broad: 0, shoulders: 1, waist: 1, hips: 1, legLength: 1, detail: 1, ...q, skin,
      portrait: { hair: "bun", glasses: "none", freckles: 0, knot: 1, loose: 1, age: 0, grey: 0, ...p, size: { ...p.size }, colours: { hair: "#b9592f", iris: "#5d8a94", lips: "#cf7f74", cloth: "#3a9088", glasses: "#4a3a3c", ...c, skin } } };
  };
  const cast = {
    bun: { name: "Bun", portrait: { hair: "bun", knot: 1.05, freckles: 1 }, skin: "#f8d3bf", top: "#438396", trousers: "#b89a6c", shoes: "#8a5d42", legs: "chinos", turnup: true },
    quiff: { name: "Quiff", tall: 1.045, portrait: { hair: "short", colours: { hair: "#5a3d2b", iris: "#5a3a24", lips: "#c97f6c" } }, skin: "#f3c3a0", top: "#80547c", knit: "aran", trousers: "#4b6f8d", shoes: "#f3f1ee", legs: "jeans", broad: 1 },
    long: { name: "Long hair", portrait: { hair: "long", colours: { hair: "#54382a", iris: "#5a3a26", lips: "#c4705f" } }, skin: "#e6b088", top: "#d5604f", trousers: "#344c69", shoes: "#f3f1ee", legs: "jeans" },
    scarf: { name: "Headscarf", portrait: { hair: "hijab", colours: { hair: "#3a2820", iris: "#4a3020", lips: "#c06a5c", cloth: "#3a9088" } }, skin: "#d99c6c", top: "#dcab4a", trousers: "#323547", shoes: "#f3f1ee", legs: "smart" },
    silver: { name: "Silver hair", tall: .98, portrait: { hair: "long", age: .85, grey: .95, glasses: "round", size: { brows: .85, jawShape: .9 }, colours: { hair: "#7d5233", iris: "#5d8a94", lips: "#c4705f", glasses: "#8e3f46" } }, skin: "#f3c3a0", top: "#4f6fa3", knit: "cable", trousers: "#d9d2c5", shoes: "#8a5d42", legs: "smart", shoulders: .95, waist: 1.2, hips: 1.05, legLength: .98 },
    broad: { name: "Broad", tall: 1.05, headSize: 1.03, portrait: { hair: "short", size: { jawShape: 1.35, chin: 1.12, brows: 1.15, nose: 1.05 }, colours: { hair: "#2b2022", iris: "#3a2618", lips: "#a3605a" } }, skin: "#a06a45", top: "#7d9a5b", knit: "hoodie", trousers: "#323547", shoes: "#f3f1ee", legs: "chinos", turnup: false, broad: 1, shoulders: 1.05, waist: .6, hips: 1.08 },
    strong: { name: "Strong", tall: 1.07, portrait: { hair: "curly", size: { jawShape: 1.2, cheeks: 1.04 }, colours: { hair: "#2b2022", iris: "#5a3a26", lips: "#a3484e" } }, skin: "#7f5236", top: "#dcab4a", knit: "none", trousers: "#344c69", shoes: "#f3f1ee", legs: "jeans", broad: .1, shoulders: 1.07, waist: 2, hips: 1.12, legLength: 1.04 },
  };
  for (const k in cast) cast[k] = make(cast[k]);
  return { cast, make };
})();
