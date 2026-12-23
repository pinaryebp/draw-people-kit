#!/usr/bin/env node
// A voice file in, mouth shapes over time out. It listens with Rhubarb Lip Sync and writes a small file for src/skeleton/talk.js.
//
//   node tools/talk.js voice.wav --text "Hello, my friend." --out hello-words.js     a page loads it after talk.js: Talk.said.hello
//   node tools/talk.js voice.wav --out hello.json                                    the same as plain JSON
//   node tools/talk.js voice.wav                                                     only shows the mouths, writes nothing
//
// Options: --text "the words that are said" (in English; much better mouths)   --name hello (left out: the name of the --out file without -words)
//          --any-language (the voice is not English: listens to the sounds only, no words)
// Needs Rhubarb Lip Sync 1.14 (MIT, https://github.com/DanielSWolf/rhubarb-lip-sync/releases): put `rhubarb` on the PATH or set RHUBARB=/path/to/rhubarb.
// The program is not in this repo. A voice that is not a WAV or OGG file also needs ffmpeg.
// The shapes: A closed (M, B, P)  B a little open  C open  D wide open  E rounded  F puckered (OO, W)  G teeth on the lip (F, V)  H tongue up (L)  X rest
const { spawnSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");

const [voice, ...rest] = process.argv.slice(2), opt = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) opt[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : true;
if (!voice || voice.startsWith("--")) { console.log(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 12).join("\n")); process.exit(1); }
let work; const stop = (why) => { if (work) fs.rmSync(work, { recursive: true, force: true }); console.error(why); process.exit(1); };
if (!fs.existsSync(voice)) stop("No such voice file: " + voice);
if (opt.out && !/\.(js|json)$/.test(opt.out)) stop("--out must end in .js (for a page) or .json");

const rhubarb = process.env.RHUBARB || "rhubarb"; work = fs.mkdtempSync(path.join(os.tmpdir(), "draw-people-talk-"));
let made;
try {
  let wav = voice;
  if (!/\.(wav|ogg)$/i.test(voice)) { // Rhubarb only reads WAV and OGG
    wav = path.join(work, "voice.wav");
    const f = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", voice, "-ac", "1", "-ar", "24000", "-sample_fmt", "s16", wav], { stdio: ["ignore", "inherit", "inherit"] });
    if (f.error || f.status !== 0) stop(f.error ? "ffmpeg was not found. It is needed for a voice that is not a WAV or OGG file." : "ffmpeg could not read " + voice);
  }
  const args = ["-q", "-f", "json", "--extendedShapes", "GHX"];
  if (opt["any-language"]) args.push("-r", "phonetic");
  else if (typeof opt.text === "string") { fs.writeFileSync(path.join(work, "words.txt"), opt.text); args.push("--dialogFile", path.join(work, "words.txt")); }
  const r = spawnSync(rhubarb, [...args, wav], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.error) stop(r.error.code === "ENOENT"
    ? `Rhubarb Lip Sync was not found (tried "${rhubarb}").\nDownload it from https://github.com/DanielSWolf/rhubarb-lip-sync/releases, unpack it outside this repo,\nand set RHUBARB=/path/to/rhubarb or put rhubarb on the PATH.`
    : `Rhubarb Lip Sync could not start ("${rhubarb}"): ${r.error.message}`);
  if (r.status !== 0) stop("Rhubarb Lip Sync failed:\n" + String(r.stderr || r.stdout).trim().slice(0, 1200));
  const heard = JSON.parse(r.stdout), n = (v) => Math.round(v * 1000) / 1000;
  made = { seconds: n(heard.metadata.duration), text: typeof opt.text === "string" ? opt.text : "", made_with: "Rhubarb Lip Sync (MIT)", cues: heard.mouthCues.map((c) => [n(c.start), c.value]) };
} finally { fs.rmSync(work, { recursive: true, force: true }); }

const lines = "{\n " + ["seconds", "text", "made_with"].map((k) => JSON.stringify(k) + ": " + JSON.stringify(made[k])).join(",\n ") + ',\n "cues": ' + JSON.stringify(made.cues).replace(/\],\[/g, "], [") + "\n}";
if (!opt.out) console.log(lines);
else if (opt.out.endsWith(".json")) fs.writeFileSync(opt.out, lines + "\n");
else {
  const name = typeof opt.name === "string" ? opt.name : path.basename(opt.out, ".js").replace(/-words$/, "");
  fs.writeFileSync(opt.out, `// Made by tools/talk.js, never by hand: the mouths of one spoken line. Load src/skeleton/talk.js first, then this file.\nTalk.said[${JSON.stringify(name)}] = ${lines};\n`);
}
console.error(`${made.cues.length} mouths over ${made.seconds} s` + (opt.out ? " -> " + path.resolve(opt.out) : ""));
