// Hands at the face: the fist at the chin, the hand of a phone at the ear (a held phone cannot go there in the flat drawing: it always turns to the eyes), a palm on the cheek, "call me", a hand behind the ear. For the check: on a bigger head they must land on it, not in it
const PHONE = { on: "head", at: [.13, .035, -.07], point: [-.1, -.45, 1], palm: [-1, .15, 0], hand: "onePhone" }, CHEEK = { on: "head", at: [.1, .015, -.09], point: [-.12, -.2, 1], palm: [-1, -.25, .1], hand: "open" };
const LIST = [[.5, 2.3, "R", "think"], [2.9, 4.8, "L", PHONE], [5.4, 7.2, "R", CHEEK], [7.8, 9.6, "R", "call"], [10.2, 11.6, "L", "listen"]]; // from, to, which arm (the person's own), where
module.exports = { seconds: 12.5, fps: 24, people: [{ who: "bun", play: ({ Act, Reach, Rig, size }, seconds) => {
  const go = Act.play({ size }, seconds), ready = LIST.map(([from, , side, to]) => Reach.arm(go.at(from).pose, side, to, 1).target); // the elbow is looked for once
  return { at: t => LIST.reduce((s, [from, to, side], i) => { const u = Rig.soft(from, from + .7, t) * (1 - Rig.soft(to, to + .5, t)); return u > 0 ? { ...s, pose: Reach.arm(s.pose, side, ready[i], u).pose } : s; }, go.at(t)) };
} }] };
