#!/usr/bin/env node
// Starts a new ink person: copies one that is there and writes the name in every list.
//   node tools/new-ink.js noor --from dona        (or: npm run new:ink -- noor --from dona)
// Which one to copy? The one whose BODY is closest: a skirt dona, trousers delikanli, shorts jogger, a big belly bigman, a child kid.
// Then change src/ink/noor.js piece by piece (docs/ink-people.md, "Make a new character") and look after every piece: node tools/look.js noor --out noor.jpg
const fs = require("fs"), path = require("path"), { load } = require("./look.js"), at = (f) => path.join(__dirname, "..", f);
const stop = (why) => { console.error("new-ink: " + why); process.exit(1); };
const args = process.argv.slice(2), i = args.indexOf("--from"), from = i < 0 ? null : args.splice(i, 2)[1], [name] = args, { Ink } = load(), all = Object.keys(Ink.cast);
if (args.length !== 1 || !from) stop("node tools/new-ink.js name --from dona\nThere is: " + all.join(", "));
if (!all.includes(from)) stop(`there is no "${from}" to copy. There is: ${all.join(", ")}`);
if (!/^[a-z][a-z0-9]*$/.test(name)) stop(`"${name}" can not be a name: only small letters a to z and numbers, a letter first. It is also the name of the file`);
if (name === "ink" || fs.existsSync(at(`src/ink/${name}.js`))) stop(`src/ink/${name}.js is there already`);

// every list, first in memory: if one of them looks different from what we expect, nothing is written
const files = {}, change = (file, find, put) => { const old = files[file] ?? fs.readFileSync(at(file), "utf8"), next = old.replace(find, put); if (next === old) stop(`could not find the list in ${file}. Nothing is written`); files[file] = next; };
const body = fs.readFileSync(at(`src/ink/${from}.js`), "utf8"), start = body.indexOf("Ink.add("), poses = Object.keys(Ink.cast[from].poses).join(", ");
files[`src/ink/${name}.js`] = `// ${name}: say here who this is, the one feeling and the one small joke, and which arm is in front. Copied from ${from}: change the body, the head, the colours and the poses.\n` + body.slice(start).replace(`Ink.add("${from}"`, `Ink.add("${name}"`);
const last = fs.readFileSync(at("tools/check.js"), "utf8").match(/"ink\/(\w+)\.js"\]/)?.[1], tag = (n) => `<script src=../src/ink/${n}.js></script>`;
for (const page of ["sheets/ink-people.html", "examples/ink-everybody.html"]) change(page, tag(last), tag(last) + tag(name));
change("examples/ink-everybody.html", /const rows=(\[\[.*?\]\]),/, (_, r) => { const rows = JSON.parse(r); if (rows.at(-1).length < 5) rows.at(-1).push(name); else rows.push([name]); return `const rows=${JSON.stringify(rows)},`; });
change("tools/check.js", `"ink/${last}.js"]`, `"ink/${last}.js", "ink/${name}.js"]`);
change("src/ink/index.mjs", `import "./${last}.js";\n`, `import "./${last}.js";\nimport "./${name}.js";\n`);
change("docs/ink-people.md", new RegExp("(\\| `" + last + "`.*\\n)"), (row) => row + `| \`${name}\`, say who | ${poses} |\n`);
for (const f in files) fs.writeFileSync(at(f), files[f]);
console.log(`Made src/ink/${name}.js, a copy of ${from}, and put the name in: ${Object.keys(files).slice(1).join(", ")}.
Now change it, one piece at a time, and look after every piece:
  node tools/look.js ${name} --out ${name}.jpg          all poses, without a browser
  node tools/check-ink.js ${name}                 what a computer can see
Stopping? Delete src/ink/${name}.js and take the name out of the same lists (node tools/check-ink.js says where it still is).`);
