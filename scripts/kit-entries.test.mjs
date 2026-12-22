// Every entry of the kit this folder's page uses can be found by the build and by the types, in this folder and in a
// world made before the entry existed: an update brings the page, the scripts and the kit, never the world's own
// tsconfig.json.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const plumbing = readdirSync(new URL("../src/plumbing/", import.meta.url)).filter((f) => f.endsWith(".ts"));
const used = new Set(plumbing.flatMap((f) => [...read(`src/plumbing/${f}`).matchAll(/(?:from |import\()"nswp-sdk\/([a-z-]+)"/g)].map((m) => m[1])));
const listed = [...read("scripts/lib.mjs").matchAll(/"nswp-sdk\/([a-z-]+)": vendor\("(sdk\/[a-z-]+\.js)"\)/g)];

test("the build knows every kit entry the page uses, and each one's file is here", () => {
  assert.ok(used.has("keep-open") && used.has("three"));
  for (const name of used) assert.ok(listed.some(([, n]) => n === name), `nswp-sdk/${name} is not in scripts/lib.mjs`);
  for (const [, name, file] of listed) assert.ok(existsSync(new URL(`../vendor/nswp/${file}`, import.meta.url)), `nswp-sdk/${name}: vendor/nswp/${file} is missing`);
});

test("an entry a world's tsconfig.json may not name has its types said in the plumbing, all of them", () => {
  const said = read("src/plumbing/kit-entries.d.ts");
  const named = read("tsconfig.json");
  for (const name of used) assert.ok(named.includes(`"nswp-sdk/${name}"`) || said.includes(`declare module "nswp-sdk/${name}"`), `nswp-sdk/${name} has no types`);
  for (const [, name, body] of said.matchAll(/declare module "nswp-sdk\/([a-z-]+)" \{([\s\S]*?)\n\}/g)) {
    const types = read(`vendor/nswp/sdk-types/${name}.d.ts`);
    const exported = [...types.matchAll(/^export (?:declare )?(?:const|function|class|interface|type) (\w+)/gm)].map((m) => m[1]);
    for (const list of types.matchAll(/^export \{([^}]*)\}/gm)) exported.push(...list[1].split(",").map((w) => w.trim().replace(/^type /, "").split(" as ").pop()).filter(Boolean));
    assert.ok(exported.length > 0);
    for (const word of new Set(exported)) assert.match(body, new RegExp(`export (?:const|type) ${word}\\b`), `nswp-sdk/${name}: ${word} isn't said`);
  }
});
