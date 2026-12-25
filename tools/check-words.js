#!/usr/bin/env node
// Do the words for a person of the new look (colours, features) hold? No pictures, one second. The values end up in the text of an SVG, and saved people come from outside, so nothing else may get through.
//   node tools/check-words.js      ends with 0 = all is well, 1 = something is not
"use strict";
const { load } = require("./kit.js"), K = load(), { People, Face } = K; globalThis.Face = Face;
const Skin = require("../src/skin/skin.js"); let bad = 0, n = 0; const say = (ok, text) => { n++; if (!ok) { bad++; console.log("WRONG  " + text); } }, text = v => { let t; try { t = JSON.stringify(v); } catch { t = "?"; } return String(t).slice(0, 90); };
const base = People.make({}), plain = JSON.stringify(People.clean(base));
// what is right stays, letter by letter
const good = { colours: Object.fromEntries(Face.COLOURS.map((k, i) => [k, "#" + (0x102030 + i * 4099).toString(16).padStart(6, "0")])), features: { lips: "full", eyes: { like: "almond", tilt: 6 }, brows: { thick: 1.4 }, nose: "wide", face: "square", blush: .7 } };
const kept = People.clean({ ...base, ...good }); say(!People.wrong({ ...base, ...good }).length, "good words are refused: " + People.wrong({ ...base, ...good })); say(JSON.stringify(kept.colours) === JSON.stringify(good.colours) && JSON.stringify(kept.features) === JSON.stringify(good.features), "good words are lost by clean"); say(JSON.stringify(People.clean(JSON.parse(JSON.stringify(kept)))) === JSON.stringify(kept), "saved and opened again is not the same");
for (const k in Face.FEATURES) if (typeof Face.FEATURES[k] === "object") for (const w in Face.FEATURES[k]) { say(!People.wrong({ features: { [k]: w } }).length && People.clean({ features: { [k]: w } }).features?.[k] === w, `${k} "${w}"`); for (const m in Face.FEATURES[k][w]) { const [a, b] = Face.LIMITS[k][m], v = Face.FEATURES[k][w][m]; say(v >= a && v <= b, `the word ${k} "${w}": ${m} is outside its own limits`); } }
say(JSON.stringify(Object.keys(Skin.colours({}))) === JSON.stringify(Face.COLOURS), "Face.COLOURS is not the list of Skin.colours()"); say(Skin.FEATURES === Face.FEATURES && Skin.LIMITS === Face.LIMITS, "there are two lists of words");
// what is wrong: wrong() says so, clean() drops it, and what stays can be drawn
const LONG = "#" + "a".repeat(1e6), EVIL = [`"><script>alert(1)</script>`, `#fff" onload="x`, "#123456\"><script>", "#123456\n", " #123456", "url(#a)", "url(https://x.example/a)", "red", "#fff", "#12345g", "#1234567", "", LONG, 5, null, true, [], ["#123456"], {}, { toString: "#123456" }, new String("#123456")];
const nasty = JSON.parse('{"__proto__":"#123456"}'), deep = JSON.parse('{"__proto__":{"trousers":"#123456"}}'), tries = [];
for (const v of EVIL) { for (const k of ["trousers", "skin", "laces"]) tries.push({ colours: { [k]: v } }); if (typeof v !== "object" || Array.isArray(v) || v === null) tries.push({ colours: v }, { features: v }); tries.push({ features: { lips: v } }, { features: { lips: { like: v } } }, { features: { lips: { upper: v } } }, { features: { blush: v === 5 ? "1" : v } }); }
for (const k of ["cloth", "eyeWhite", "constructor", "toString", "hasOwnProperty", `x"><script>`, "a".repeat(1e5)]) tries.push({ colours: { [k]: "#123456" } }, { features: { [k]: "full" } }, { features: { lips: k } }, { features: { lips: { [k]: 1 } } });
tries.push({ colours: nasty }, { features: nasty }, { features: { lips: nasty } }, { features: { lips: { upper: NaN } } }, { features: { lips: { upper: Infinity } } }, { features: { lips: { upper: 99 } } }, { features: { blush: -1 } });
const empty = v => v && typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length; // {} is no mistake: a person with no colours of their own
const allowed = new Set(Object.keys(Face.FEATURES).flatMap(k => Object.keys(Face.FEATURES[k])));
for (const q of [...tries, deep, { colours: deep }]) {
  const w = People.wrong(q), c = People.clean(q), nothing = q === deep || empty(q.features?.lips) && !Array.isArray(q.features.lips); if (!nothing) say(w.length > 0, "not refused: " + text(q)); say(w.every(t => t.length < 700), "the message is as long as the attack: " + text(q));
  for (const [k, v] of Object.entries(c.colours || {})) say(Face.COLOURS.includes(k) && typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) && v.length === 7, `clean let through colours.${k}: ${text(v)}`);
  for (const [k, v] of Object.entries(c.features || {})) say(Object.hasOwn(Face.FEATURES, k) && (typeof v === "number" ? isFinite(v) : typeof v === "string" ? allowed.has(v) : Object.entries(v).every(([m, x]) => m === "like" ? allowed.has(x) : isFinite(x) && x >= Face.LIMITS[k][m][0] && x <= Face.LIMITS[k][m][1])), `clean let through features.${k}: ${text(v)}`);
  let drawn; try { drawn = Skin.features(c) && Skin.colours(c); } catch (e) { drawn = 0; } say(drawn, "cleaned, but it cannot be drawn: " + text(q)); say(!/script|onload|url\(/.test(JSON.stringify([c, drawn])), "bad text comes out: " + text(q)); say(c.colours !== undefined || !("colours" in c), "an empty word in the saved person");
}
say({}.trousers === undefined && {}.upper === undefined, "the prototype of all objects was changed");
// people who never heard of these words stay as they were, and Toonbox shows no new control
say(!/"(colours|features)":\{\},|"features"/.test(plain) && !Object.hasOwn(JSON.parse(plain), "colours"), "a person without the words gets them"); say(!Object.keys(People.CHOICES).some(k => /^(colours|features)/.test(k)), "the new words are in People.CHOICES: Toonbox would show buttons for them");
console.log(bad ? `${bad} of ${n} are wrong.` : `All ${n} are right: known colours and features stay, everything else is refused by wrong() and dropped by clean().`); process.exit(bad ? 1 : 0);
