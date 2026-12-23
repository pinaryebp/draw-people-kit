#!/usr/bin/env node
// Turns a page into pictures or a film. The page must have a function frame(i) that returns (or resolves to) a JPEG
// as base64, for example: canvas.toDataURL("image/jpeg", 0.95).split(",")[1]
//
//   node tools/render.js page.html --frames 360 --out film.mp4        the whole film (24 frames a second)
//   node tools/render.js page.html --stills 10,40,90 --out look.jpg   chosen frames side by side: use this to CHECK
//   node tools/render.js page.html --eval "sheet()" --out sheet.jpg   any expression that gives a base64 JPEG
//   node tools/render.js page.html --frames 144 --audio voice.wav --out film.mp4      a film with its sound (mouths: tools/talk.js)
//
// Options: --fps 24   --parts 2 (how many browsers work at once)   --columns 6   --width 330 (per still)
//          --from 480 (start a film at this frame: a long film in short pieces needs much less memory)
//          --crop w:h:x:y (stills: zoom in on a hand)   --software (no graphics card; slower)
//          --audio-at 1.5 (the second of the film where the sound starts). The film is as long as its frames: a shorter sound ends in silence,
//          a longer one is cut. Without --frames the film is as long as the sound, plus half a second for the mouth to close
// Needs Node 22 or newer, ffmpeg, and Chrome or Chromium (or set CHROME=/path/to/it).
const { spawn, spawnSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");

const [page, ...rest] = process.argv.slice(2), opt = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) opt[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : true;
if (!page || !opt.out) { console.log(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 15).join("\n")); process.exit(1); }

const chrome = process.env.CHROME || ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "/opt/pw-browsers/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((c) => spawnSync(c, ["--version"]).status === 0);
if (!chrome) { console.error("No Chrome or Chromium found. Set CHROME=/path/to/it"); process.exit(1); }
const run = (args) => { const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] }); if (r.error || r.status !== 0) throw Error(r.error ? "ffmpeg did not start: " + r.error.message : "ffmpeg failed (its own words are above)"); };
const audio = opt.audio === undefined ? null : path.resolve(String(opt.audio)), audioAt = +(opt["audio-at"] || 0);
if (audio && (opt.audio === true || !fs.existsSync(audio))) { console.error("No such sound file: " + (opt.audio === true ? "--audio needs a file" : opt.audio)); process.exit(1); }
if (audio && (opt.eval || opt.stills)) { console.error("--audio is for a film: use it with --frames, or alone"); process.exit(1); }
if (!(audioAt >= 0)) { console.error("--audio-at is a number of seconds, 0 or more"); process.exit(1); }
const seconds = (file) => { const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }), s = parseFloat(r.stdout); if (r.error || r.status !== 0 || !(s > 0)) throw Error("No sound found in " + file + (r.error ? " (ffprobe did not start)" : "")); return s; };

// what has to go again: the browsers and the folders in the temporary folder. Also when somebody stops us from outside (Ctrl C, a time limit)
const browsers = new Set(), folders = new Set(), folder = (name) => { const f = fs.mkdtempSync(path.join(os.tmpdir(), name)); folders.add(f); return f; }, drop = (f) => { fs.rmSync(f, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); folders.delete(f); };
for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]]) process.once(signal, () => { for (const b of browsers) b.kill("SIGKILL"); setTimeout(() => { for (const f of [...folders]) try { drop(f); } catch {} console.error("Stopped before the work was done"); process.exit(code); }, 300); });

async function open() {
  const profile = folder("draw-people-");
  const card = opt.software ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [...(process.platform === "linux" ? ["--use-angle=gl-egl"] : []), "--ignore-gpu-blocklist", "--enable-gpu"];
  const browser = spawn(chrome, ["--headless=new", "--no-sandbox", ...card, "--allow-file-access-from-files", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  browsers.add(browser);
  const close = async () => { browser.kill(); await new Promise((r) => setTimeout(r, 600)); browsers.delete(browser); drop(profile); };
  try {
    const port = await new Promise((ok, no) => { browser.on("error", (e) => no(Error("Chrome did not start: " + e.message))); browser.on("exit", () => no(Error("Chrome stopped before it was ready"))); browser.stderr.on("data", (d) => { const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(d); if (m) ok(m[1]); }); setTimeout(() => no(Error("Chrome did not start")), 20000).unref(); });
    let tab;
    for (let i = 0; i < 40 && !tab; i++) { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); if (!tab) await new Promise((r) => setTimeout(r, 100)); }
    const ws = new WebSocket(tab.webSocketDebuggerUrl), waiting = {};
    let id = 0, loaded;
    const ready = new Promise((r) => (loaded = r));
    await new Promise((r) => (ws.onopen = r));
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === "Page.loadEventFired") loaded(); if (waiting[d.id]) { waiting[d.id](d); delete waiting[d.id]; } };
    const send = (method, params) => new Promise((r) => { waiting[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
    await send("Page.enable");
    await send("Page.navigate", { url: "file://" + path.resolve(page) });
    await ready;
    const evaluate = async (expression) => {
      const d = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      const bad = d.result?.exceptionDetails;
      if (bad) throw Error("In the page: " + (bad.exception?.description || bad.text));
      return d.result.result.value;
    };
    return { evaluate, close: async () => { ws.close(); await close(); } };
  } catch (e) { await close(); throw e; }
}

const first = opt.from === undefined ? 0 : +opt.from; // --from
if (opt.from === true || !Number.isInteger(first) || first < 0) { console.error("--from is a frame number, 0 or more"); process.exit(1); }
if (opt.from !== undefined && (audio || opt.eval || opt.stills)) { console.error("--from is for a film without sound: join the pieces with ffmpeg and add the sound then"); process.exit(1); }
async function part(from, to, file, fps) {
  const b = await open();
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(fps), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p", file], { stdio: ["pipe", "inherit", "inherit"] });
  let failed; // ffmpeg can stop in the middle (full disk, no ffmpeg): then the film must not look finished
  const gone = new Promise((r) => { ff.on("error", (e) => { failed = "ffmpeg did not start: " + e.message; r(); }); ff.on("close", (code) => { if (code !== 0) failed = failed || "ffmpeg failed while it made the film (its own words are above)"; r(); }); });
  ff.stdin.on("error", () => {}); // a closed pipe; the reason comes from ffmpeg itself
  try { for (let i = from; i < to && !failed; i++) if (!ff.stdin.write(Buffer.from(await b.evaluate(`frame(${first + i})`), "base64"))) await Promise.race([new Promise((r) => ff.stdin.once("drain", r)), gone]); }
  finally { ff.stdin.end(); await gone; await b.close(); }
  if (failed) throw Error(failed);
}

let finished = false; // Node also ends quietly when nothing is left to wait for: that must never look like a film that was made
process.on("beforeExit", () => { if (!finished) { console.error("Stopped before the work was done"); process.exitCode = 1; } });
(async () => {
  const out = path.resolve(opt.out), work = folder("draw-people-out-");
  try {
    if (opt.eval) { const b = await open(); try { fs.writeFileSync(out, Buffer.from(await b.evaluate(opt.eval), "base64")); } finally { await b.close(); } }
    else if (opt.stills) {
      const list = opt.stills.split(",").map(Number), b = await open();
      try { for (let i = 0; i < list.length; i++) fs.writeFileSync(path.join(work, `s${String(i).padStart(3, "0")}.jpg`), Buffer.from(await b.evaluate(`frame(${list[i]})`), "base64")); } finally { await b.close(); }
      const columns = Math.min(list.length, +(opt.columns || 6)), rows = Math.ceil(list.length / columns);
      run(["-i", path.join(work, "s%03d.jpg"), "-vf", `${opt.crop ? `crop=${opt.crop},` : ""}scale=${opt.width || 330}:-2:flags=lanczos,tile=${columns}x${rows}:padding=4`, "-frames:v", "1", "-q:v", "3", out]);
    } else {
      const fps = +(opt.fps || 24), long = audio ? seconds(audio) : 0, frames = +opt.frames || (audio ? Math.ceil((audioAt + long + .5) * fps) : 0), parts = Math.min(+(opt.parts || 2), frames), files = [];
      if (!frames) throw Error("Say how many frames: --frames 360");
      if (audio && audioAt + long > frames / fps + .02) console.error(`The sound ends at ${(audioAt + long).toFixed(2)} s, the film at ${(frames / fps).toFixed(2)} s: the rest of the sound is cut off`);
      const done = await Promise.allSettled(Array.from({ length: parts }, (_, k) => { files.push(path.join(work, `p${k}.mp4`)); return part(Math.floor((frames * k) / parts), Math.floor((frames * (k + 1)) / parts), files[k], fps); })), bad = done.find((d) => d.status === "rejected");
      if (bad) throw bad.reason;
      fs.writeFileSync(path.join(work, "list.txt"), files.map((f) => `file '${f}'`).join("\n"));
      // the sound starts at its second, silence fills the rest, and the film is exactly as long as its frames
      const sound = audio ? ["-i", audio, "-map", "0:v:0", "-map", "1:a:0", "-af", `${audioAt ? `adelay=${Math.round(audioAt * 1000)}:all=1,` : ""}apad`, "-c:a", "aac", "-b:a", "160k", "-t", String(frames / fps)] : [];
      run(["-f", "concat", "-safe", "0", "-i", path.join(work, "list.txt"), ...sound, "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
    }
    console.log("Made", out);
  } catch (e) { console.error(String(e.message || e).slice(0, 1200)); process.exitCode = 1; }
  drop(work); finished = true;
})();
