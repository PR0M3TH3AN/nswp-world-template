// Every entry of the kit this folder's page uses can be found by the build and by the types, in this folder and in a
// world made before the entry existed: an update brings the page, the scripts and the kit, and an older world's own
// tsconfig.json may not name a newer entry.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { kitPathsAdded } from "./update.mjs";

const at = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(at(path), "utf8");
const plumbing = readdirSync(at("src/plumbing/")).filter((f) => f.endsWith(".ts")).map((f) => read(`src/plumbing/${f}`));
const listed = [...read("scripts/lib.mjs").matchAll(/"nswp-sdk\/([a-z-]+)": vendor\("(sdk\/[a-z-]+\.js)"\)/g)];

test("the page names by name only the entries every world's tsconfig.json has, and the rest by their file", () => {
  const byName = new Set(plumbing.flatMap((t) => [...t.matchAll(/(?:from |import\()"(nswp-sdk(?:\/[a-z-]+)?)"/g)].map((m) => m[1])));
  for (const name of byName) assert.ok(["nswp-sdk", "nswp-sdk/three", "nswp-sdk/home"].includes(name), `${name}: name it by its file (../../vendor/nswp/sdk/…), or a world made before it fails its check after an update`);
  const byFile = new Set(plumbing.flatMap((t) => [...t.matchAll(/(?:from |import\()"\.\.\/\.\.\/(vendor\/nswp\/sdk\/[a-z-]+)\.js"/g)].map((m) => m[1])));
  assert.ok(byFile.size >= 6);
  for (const file of byFile) for (const end of [".js", ".d.ts"]) assert.ok(existsSync(at(file + end)), `${file}${end} is missing`);
});

test("the build and tsconfig.json know every entry the kit here has", () => {
  const entries = readdirSync(at("vendor/nswp/sdk/")).filter((f) => f.endsWith(".d.ts") && f !== "index.d.ts").map((f) => f.slice(0, -5));
  assert.ok(entries.includes("keep-open"));
  for (const name of entries) {
    assert.ok(listed.some(([, n, file]) => n === name && file === `sdk/${name}.js`), `nswp-sdk/${name} is not in scripts/lib.mjs`);
    assert.ok(read("tsconfig.json").includes(`"nswp-sdk/${name}"`), `nswp-sdk/${name} is not in tsconfig.json`);
  }
});

test("an update adds the entries a world's tsconfig.json doesn't name, and changes nothing else in it", () => {
  const theirs = '{\n    "paths": {\n      "nswp-sdk": ["./a.d.ts"],\n      "nswp-sdk/three": ["./three.d.ts"],\n      "nswp-sdk/ui": ["./ui.d.ts"],\n      "nswp-sdk/music": ["./music.d.ts"]\n    }\n}\n';
  const mine = '{\n  // mine\n    "paths": {\n      "nswp-sdk/three": ["./three.d.ts"],\n      "my-own": ["./own.ts"]\n    }\n}\n';
  const out = kitPathsAdded(mine, theirs);
  assert.deepEqual(out.added, ["nswp-sdk/ui", "nswp-sdk/music"]);
  assert.equal(out.text, '{\n  // mine\n    "paths": {\n      "nswp-sdk/three": ["./three.d.ts"],\n      "nswp-sdk/ui": ["./ui.d.ts"],\n      "nswp-sdk/music": ["./music.d.ts"],\n      "my-own": ["./own.ts"]\n    }\n}\n');
  // The last line of its list, with no comma after it.
  const last = kitPathsAdded('{ "paths": {\n  "nswp-sdk/three": ["./three.d.ts"]\n} }', theirs);
  assert.deepEqual(Object.keys(JSON.parse(last.text).paths), ["nswp-sdk/three", "nswp-sdk/ui", "nswp-sdk/music"]);
  // Named already, however it is written, none here, or one laid out some other way: left as it is.
  for (const same of [theirs, '{ "paths": { "nswp-sdk/three": ["./x"], "nswp-sdk/ui": ["./y"] } }', "{}", null]) assert.deepEqual(kitPathsAdded(same, theirs), { text: same, added: [] });
});
