#!/usr/bin/env node
// Does Toonbox still work? Makes both pages with tools/one-file.js, opens them in Chrome on three screens and tries them:
//   node tools/check-app.js              about a minute. Exit 0 = everything works, 1 = something does not, 2 = it could not check (no Chrome)
//   node tools/check-app.js --pictures out/     also keeps a picture of every screen, to look at
// It does not look at the drawings (tools/check.js does that).
// Needs Node 22 or newer and Chrome or Chromium (or set CHROME=/path/to/it).
const { spawn, spawnSync } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path");
const ROOT = path.join(__dirname, ".."), at = process.argv.indexOf("--pictures"), out = at > 0 ? path.resolve(process.argv[at + 1] || "app-pictures") : "", wait = ms => new Promise(r => setTimeout(r, ms));
const chrome = process.env.CHROME || ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "/opt/pw-browsers/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].flatMap(n => path.isAbsolute(n) ? [n] : (process.env.PATH || "").split(path.delimiter).map(d => path.join(d, n))).find(f => fs.existsSync(f));
if (!chrome) { console.error("COULD NOT CHECK: no Chrome or Chromium found. Set CHROME=/path/to/it"); process.exit(2); }
const SCREENS = [[390, 844, "phone"], [360, 640, "small phone"], [1440, 900, "computer"]];

// every try is code that runs in the page. It gives "" when all is well, or the words of what is wrong
const WIDE = `(() => { const wide = [...document.querySelectorAll("#stage *, #tray *")].filter(e => e.getClientRects().length && !e.closest("svg, .tiles, .dots, #pins, .blocks, .sheet") && e.getBoundingClientRect().right > innerWidth + 1); return wide.length ? "wider than the screen: " + wide.slice(0, 3).map(e => e.id || e.className || e.tagName).join(", ") : ""; })()`;
const TRIES = {
  "app/toonbox.html": [
    ["a long name stays inside", `who.name = "A very very long name for one person"; remember("t"); changed(); await rest(); return ${WIDE}`],
    ["every part opens", `const bad = []; for (const k of partsNow().map(p => p.id || p)) { try { go(k); await rest(60); if (!$("knobs").childElementCount) bad.push(k); } catch (e) { bad.push(k + ": " + e.message); } } go(""); return bad.join(", ")`],
    ["a red dot moves its line", `const was = JSON.stringify(who.portrait.points || {}), before = person({ id: "a" }); who.portrait.points = { all: { "eye.2": [0, -3] }, front: { "face.12": [4, 2] } }; const after = person({ id: "a" }), kept = JSON.stringify(cleanWho(JSON.parse(JSON.stringify(who))).portrait.points); who.portrait.points = JSON.parse(was); return before === after ? "the drawing stays the same" : kept !== '{"all":{"eye.2":[0,-3]},"front":{"face.12":[4,2]}}' ? "the points are not kept: " + kept : ""`],
    ["wrong points are thrown away", `const w = JSON.parse(JSON.stringify(who)); w.portrait.points = { all: { "eye.99": [1, 1], "x<y.1": [1, 1], "eye.2": ["<b>", 1e9] }, up: {} }; const p = JSON.stringify(cleanWho(w).portrait.points || {}); return /99|<|up|1000000/.test(p) ? "kept " + p : ""`],
    ["everybody can be drawn", `const bad = []; for (const w of Object.values(People.cast)) { try { bodyIn(document.createElementNS("http://www.w3.org/2000/svg", "svg"), cleanWho(w), "0 0 600 900"); } catch (e) { bad.push(w.name + ": " + e.message); } } return bad.join(", ")`],
    ["a newer copy from another phone wins, your own changes stay", `const bad = [], was = saved, one = (id, size) => { const w = cleanWho(People.cast.bun); w.name = "Test"; w.headSize = size; return { id, who: w }; }, news = o => { saved = [o]; fresh(); changed(); };
      saved = [one("ptest1", 1)]; take(saved[0].who, "ptest1"); news(one("ptest1", 1.05)); if (who.headSize !== 1.05) bad.push("the old one stays"); if (!$("keep").hidden) bad.push("Save on somebody nobody changed");
      set("headSize", .95); if ($("keep").hidden) bad.push("no Save after a change"); news(one("ptest1", 1.02)); if (who.headSize !== .95) bad.push("my change is gone"); if ($("keep").hidden) bad.push("no Save on my change");
      undo(); if (who.headSize !== 1.02 || !$("keep").hidden) bad.push("Undo brings the old one back"); saved = was; take(cleanWho(People.cast.bun), "bun"); return bad.join(", ")`],
    ["an old copy never comes back: red pen in hand, an open list, a slow save", `const bad = [], was = saved, one = (id, size) => { const w = cleanWho(People.cast.bun); w.name = id; w.headSize = size; return { id, at: "t" + size, who: w }; }, old = one("ptest1", 1);
      saved = [old]; take(old.who, "ptest1"); pen.take(true); saved = [one("ptest1", 1.05)]; fresh(); changed(); if (!$("keep").hidden) bad.push("Save with the pen in hand"); pen.take(false); if (who.headSize !== 1.05) bad.push("the old one stays after the pen");
      take(cleanWho(People.cast.bun), "bun"); saved = [one("ptest1", 1.02)]; take(old.who, "ptest1"); if (who.headSize !== 1.02 || !$("keep").hidden) bad.push("an open list gives the old one");
      set("headSize", .95); const at = base.at; saved = [one("ptest1", 1.07)]; fresh(); changed(); if (base.at !== at) bad.push("Save would wipe the newer one");
      saved = [one("ptest1", 1), one("ptest2", 1)]; take(saved[0].who, "ptest1"); set("headSize", .96); const going = save(); take(saved[1].who, "ptest2"); await going; if (here !== "ptest2" || who.name !== "ptest2") bad.push("a slow save changed who is here"); set("headSize", .97); await save(); if (saved.map(s => s.id + s.who.name).sort().join() !== "ptest1ptest1,ptest2ptest2") bad.push("saved over somebody else");
      saved = was; keepLocal(); take(cleanWho(People.cast.bun), "bun"); return bad.join(", ")`],
    ["a note about somebody unchanged has no Save", `take(cleanWho(People.cast.bun), "bun"); set("headSize", 1.05); pen.take(true); await pen.see({ id: "ntest", kind: "drawing", who: cleanWho(People.cast.bun), doing: "Stand" }); pen.take(false); return here === "bun" && $("keep").hidden ? "" : "here is " + here`],
    ["the red pen opens", `pen.take(true); await rest(); const ok = document.querySelector("textarea"); pen.take(false); return ok ? "" : "no place to write"`]],
  "app/film.html": [
    ["a long name stays inside", `film.name = "A very very long name for a film"; dirty = true; table(); await rest(); return ${WIDE}`],
    ["the film is big enough to see", `const r = $("over").getBoundingClientRect(); return r.height < 120 ? "only " + Math.round(r.height) + " high" : ""`],
    ["every card opens", `const bad = []; for (const k in CARDS) { tab = k; tray(); await rest(60); if (!$("knobs").childElementCount) bad.push(k); } return bad.join(", ")`],
    ["pulled lines come into the film", `const w = JSON.parse(JSON.stringify(Object.values(People.cast)[0])); w.portrait = { ...w.portrait, points: { side: { "face.6": [-4, 0] } } }; const f = clean({ people: [{ who: w, do: [{ what: "stand" }] }] }); return JSON.stringify(f.people[0].who.portrait.points) === '{"side":{"face.6":[-4,0]}}' ? "" : "lost: " + JSON.stringify(f.people[0].who.portrait.points)`],
    ["a moment of the film is drawn", `const c = document.createElement("canvas"); c.width = 320; c.height = Math.round(320 * SHAPES[film.shape].h / SHAPES[film.shape].w); await paint(c, film, C, 1); const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 160) seen.add(d[i] + "," + d[i + 1] + "," + d[i + 2]); return seen.size > 12 ? "" : "the picture is empty"`],
    ["the red pen opens", `pen.take(true); await rest(); const ok = document.querySelector("textarea"); pen.take(false); return ok ? "" : "no place to write"`]] };

async function open(page, [w, h]) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "toonbox-")), browser = spawn(chrome, ["--headless=new", "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--remote-debugging-port=0", "--user-data-dir=" + profile, `--window-size=${w},${h}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const close = async () => { browser.kill(); await wait(300); fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); };
  try {
    const port = await new Promise((ok, no) => { browser.on("error", no); browser.on("exit", () => no(Error("Chrome stopped at once"))); browser.stderr.on("data", d => { const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(d); if (m) ok(m[1]); }); setTimeout(() => no(Error("Chrome did not start in 20 seconds")), 20000).unref(); });
    const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === "page"), ws = new WebSocket(tab.webSocketDebuggerUrl), calls = {}, errors = []; let n = 0;
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(Error("Chrome did not answer")); });
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description?.split("\n")[0] || d.params.exceptionDetails.text); if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push(d.params.args.map(a => a.description || a.value).join(" ").split("\n")[0]); if (calls[d.id]) { calls[d.id](d.result || {}); delete calls[d.id]; } };
    const send = (method, params = {}) => new Promise(r => { calls[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
    const run = async code => { const r = await send("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? "it broke: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text).split("\n")[0] : r.result?.value; };
    await send("Runtime.enable"); await send("Page.enable"); await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 800 });
    await send("Page.navigate", { url: "file://" + page });
    for (let i = 0; i < 240 && !(await run("!!window.TRY && TRY('return ready')")); i++) await wait(250);
    return { run, errors, close, shot: async file => fs.writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64")) };
  } catch (e) { await close(); throw e; }
}

(async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "toonbox-pages-")); let bad = 0, code = 0; if (out) fs.mkdirSync(out, { recursive: true });
  try {
    for (const [page, tries] of Object.entries(TRIES)) {
      const file = path.join(folder, path.basename(page)), made = spawnSync(process.execPath, [path.join(__dirname, "one-file.js"), path.join(ROOT, page), file], { encoding: "utf8" }); if (made.status !== 0) throw Error("one-file.js: " + made.stderr);
      // a door into the page's own script, only in this copy
      const html = fs.readFileSync(file, "utf8"), door = "function scene() {"; if (!html.includes(door)) throw Error(page + ": the built page has no scene()");
      fs.writeFileSync(file, html.replace(door, () => door + `\nwindow.TRY = code => eval("(async () => { const rest = (ms = 250) => new Promise(r => setTimeout(r, ms)); " + code + "\\n})()");\n`));
      for (const screen of SCREENS) {
        const p = await open(file, screen).catch(e => { throw Object.assign(e, { chrome: true }); });
        try {
          if (await p.run("TRY('return ready')") !== true) { bad++; console.log(`NOT GOOD  ${page}, ${screen[2]}: the page does not start`, p.errors[0] || ""); continue; }
          await wait(600); if (out) await p.shot(path.join(out, path.basename(page, ".html") + "-" + screen[0] + ".png"));
          for (const [name, code] of tries) { const said = await p.run(`TRY(${JSON.stringify(code)})`); if (said !== "") { bad++; console.log(`NOT GOOD  ${page}, ${screen[2]}: ${name}: ${said}`); } }
          for (const e of new Set(p.errors)) { bad++; console.log(`NOT GOOD  ${page}, ${screen[2]}: an error in the page: ${e}`); }
        } finally { await p.close(); }
      }
      console.log(`${page}: ${tries.length} tries on ${SCREENS.length} screens`);
    }
    console.log(bad ? `\n${bad} NOT GOOD` : "\nTOONBOX WORKS"); code = bad ? 1 : 0;
  } catch (e) { console.error("COULD NOT CHECK" + (e.chrome ? " (Chrome)" : "") + ": " + e.message); code = 2; }
  fs.rmSync(folder, { recursive: true, force: true }); process.exit(code);
})();
