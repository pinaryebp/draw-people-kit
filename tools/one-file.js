#!/usr/bin/env node
// Puts an example and everything it loads into ONE page that works anywhere, also without the repo:
//   node tools/one-file.js examples/friends-meet.html friends-meet-code.html        (more pages at once: page out page out ...)
// The page's own code comes first, so it is easy to find and change. The long body data is in the middle, the engine at the end.
const fs = require("fs"), path = require("path"), list = process.argv.slice(2);
if (!list.length || list.length % 2) { console.log("node tools/one-file.js page.html out.html"); process.exit(1); }
for (let i = 0; i < list.length; i += 2) one(list[i], list[i + 1]);
function one(page, out) {
// a style file of our own goes into the page too; one from the web stays a link
const html = fs.readFileSync(page, "utf8").replace(/<link rel="?stylesheet"? href="?(?!https?:)([^\s">]+)"?>/g, (m, f) => "<style>\n" + fs.readFileSync(path.resolve(path.dirname(page), f), "utf8") + "</style>"), loads = [...html.matchAll(/<script src="?([^\s">]+)"?><\/script>/g)];
const files = loads.map((m) => { const code = fs.readFileSync(path.resolve(path.dirname(page), m[1]), "utf8"); if (/<\/script/i.test(code)) throw Error(m[1] + " cannot be put inside a page"); return [path.basename(m[1]), code]; });
let own = html; for (const m of loads) own = own.replace(m[0], "");
const names = [...own.matchAll(/^(?:async )?function (\w+)/gm)].map((m) => m[1]).join(", "); // so tools/render.js can find frame()
own = own.replace("<script>", () => "\n<!-- 1. THE SCENE: read and change this part. -->\n<script>\nfunction scene() {").replace(/<\/script>\s*$/, () => "Object.assign(window, { " + names + " });\n}\n</script>");
const notes = "<!-- Made with https://github.com/pinaryebp/draw-people-kit. Everything is in this one file: open it in a browser.\n     1 the scene (change this)   2 " + files.map((f) => f[0]).join("   then ") + " -->\n";
fs.writeFileSync(out, own.replace(/<meta charset=utf-8>/, (m) => m + (/<title>/.test(own) ? "\n" : "<title>" + path.basename(page, ".html").replace(/-/g, " ") + "</title>\n") + notes) + files.map(([n, c], i) => `<!-- ${i + 2}. ${n} -->\n<script>\n${c}\n</script>\n`).join("") + "<script>scene();</script>\n");
console.log("Made " + path.resolve(out) + ", " + Math.round(fs.statSync(out).size / 1024) + " KB");
}
