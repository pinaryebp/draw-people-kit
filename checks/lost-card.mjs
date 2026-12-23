// Does a hand come back after the graphics card was lost? (On 23 December 2026 it did not: hands stayed empty in a long film.)
//   node checks/lost-card.mjs            this copy        node checks/lost-card.mjs ../other-copy    another one
// Takes the card away on purpose in a real browser and draws hands before and after. Ends with 0 = they come back, 1 = they do not, 2 = could not check.
// Needs Node 22 and Chrome (or CHROME=/path/to/it).
import { spawn } from "child_process"; import fs from "fs"; import os from "os"; import path from "path"; import { fileURLToPath } from "url";
const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), "..")), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const names = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"], places = (process.env.PATH || "").split(path.delimiter);
const chrome = [process.env.CHROME, ...names.flatMap((n) => places.map((p) => path.join(p, n)))].filter(Boolean).find((file) => fs.existsSync(file)); // looks for the file, runs nothing
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "lost-card-")); let browser;
const stop = (code, say) => { console.log(say); browser?.kill(); setTimeout(() => { fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5 }); process.exit(code); }, 500); };
if (!chrome) { console.log("COULD NOT CHECK: Chrome was not found."); process.exit(2); }
setTimeout(() => stop(2, "COULD NOT CHECK: it took longer than 80 seconds."), 80000).unref();
try {
  browser = spawn(chrome, ["--headless=new", "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files", "--remote-debugging-port=0", "--user-data-dir=" + folder, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((r) => { let b = ""; browser.stderr.on("data", (d) => { b += d; const m = b.match(/ws:\/\/[^/]*:(\d+)\//); if (m) r(m[1]); }); });
  let page; for (let i = 0; i < 20 && !page; i++) { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === "page"); if (!page) await wait(200); }
  const socket = new WebSocket(page.webSocketDebuggerUrl), waiting = {}; let n = 0; await new Promise((r) => socket.onopen = r);
  socket.onmessage = (e) => { const m = JSON.parse(e.data); waiting[m.id]?.(m); };
  const send = (method, params = {}) => new Promise((r) => { waiting[++n] = r; socket.send(JSON.stringify({ id: n, method, params })); });
  await send("Page.enable"); await send("Page.navigate", { url: "file://" + root + "/examples/hands-on-a-table.html" }); await wait(6000);
  const { result } = await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const pose = Object.values(Hand.POSES)[0], v = { f: [0, 1, 0], p: [0, 0, 1] }; let n = 0;
    const size = () => { try { return Hand.image(pose, [0, 0], { ...v, unit: 80 + n++ }).length; } catch (e) { return 0; } };
    const before = size(), canvas = Hand.draw(pose, { unit: 80, px: 300, half: 1.75, centre: [0, 0], line: 3, armLength: .3, ...v }), g = canvas.getContext("webgl2");
    g.getExtension("WEBGL_lose_context").loseContext(); await new Promise((r) => setTimeout(r, 100));
    return { before, lost: g.isContextLost(), after: size(), again: size() }; })()` });
  const r = result.result?.value; // an empty hand is a much shorter picture than a drawn one
  if (!r || !r.before || !r.lost) stop(2, "COULD NOT CHECK: " + JSON.stringify(r || result.exceptionDetails?.text || "no answer"));
  else if (r.after > r.before * .7 && r.again > r.before * .7) stop(0, `GOOD: the hands come back (${r.before}, after the loss ${r.after} and ${r.again} letters).`);
  else stop(1, `WRONG: empty hands after the loss (${r.before}, then ${r.after} and ${r.again} letters).`);
} catch (e) { stop(2, "COULD NOT CHECK: " + e.message); }
