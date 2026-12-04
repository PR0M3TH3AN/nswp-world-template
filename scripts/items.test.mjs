// Items' own files, served by this world at /items/ (the stranger's walk, 2026-12-04, stop 14: the guide's
// `--files public/items` was never served, and `npm run check` passed with the item offered and its model missing).
// Every case is made up in a folder of its own: this file runs in every world made from the template.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ITEMS_RULE, itemDescriptions, itemFiles, itemFilesOwed, itemsMadeElsewhere, writeHeaderFiles } from "./lib.mjs";

const HASH = "a".repeat(64);
const MODEL = `https://my-world.example/items/${HASH}.glb`;
const inFolder = (fn) => {
  const dir = mkdtempSync(join(tmpdir(), "nswp-items-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test("the build serves only the files in items/ named by their hash, and says which it leaves out", () => {
  inFolder((dir) => {
    for (const f of [`${HASH}.glb`, `${"b".repeat(64)}.ogg`, "lantern.glb", "README.md", ".DS_Store"]) writeFileSync(join(dir, f), "x");
    const { served, unnamed } = itemFiles(dir);
    assert.deepEqual(served.sort(), [`${HASH}.glb`, `${"b".repeat(64)}.ogg`]);
    assert.deepEqual(unnamed, ["lantern.glb"]);
  });
  assert.deepEqual(itemFiles(join(tmpdir(), "nswp-no-such-folder")), { served: [], unnamed: [] });
});

test("both header files the build writes open /items/ to every site", () => {
  inFolder((dir) => {
    writeHeaderFiles(dir, [ITEMS_RULE]);
    const vercel = JSON.parse(readFileSync(join(dir, "vercel.json"), "utf8")).headers;
    assert.deepEqual(vercel.find((r) => r.source === "/items/(.*)")?.headers.find((h) => h.key === "Access-Control-Allow-Origin"), { key: "Access-Control-Allow-Origin", value: "*" });
    assert.match(readFileSync(join(dir, "_headers"), "utf8"), /^\/items\/\*\n {2}Access-Control-Allow-Origin: \*$/m);
  });
});

test("reads every item made here, signed or not, with each https address it names", () => {
  inFolder((dir) => {
    mkdirSync(join(dir, "signed", "items"), { recursive: true });
    writeFileSync(join(dir, "signed", "items", "lantern.event.json"), JSON.stringify({ kind: 37303, tags: [["d", "lantern"], ["model", MODEL, "glb"], ["sound", "https://elsewhere.example/a.ogg", "use"]] }));
    writeFileSync(join(dir, "lantern.item.json"), JSON.stringify({ d: "lantern", model: { url: MODEL, sha256: HASH } }));
    writeFileSync(join(dir, "world.json"), "{}");
    assert.deepEqual(itemDescriptions(dir), [
      { label: "signed/items/lantern.event.json", urls: [MODEL, "https://elsewhere.example/a.ogg"] },
      { label: "lantern.item.json", urls: [MODEL] },
    ]);
  });
});

test("check fails on a file an item names at this world's address that isn't built, and only that", () => {
  inFolder((built) => {
    const items = [{ label: "lantern.item.json", urls: [MODEL, "https://elsewhere.example/items/x.glb", "https://my-world.example/"] }];
    // Missing: the stranger's case, the model put in public/items and never served.
    assert.deepEqual(itemFilesOwed("https://my-world.example/", items, built), [{ label: "lantern.item.json", url: MODEL, path: `/items/${HASH}.glb` }]);
    // Built: nothing owed. Another site's file, and an address that is a folder, are never this world's to serve.
    mkdirSync(join(built, "items"));
    writeFileSync(join(built, "items", `${HASH}.glb`), "x");
    assert.deepEqual(itemFilesOwed("https://my-world.example/", items, built), []);
    // An item made for another site is that site's to serve.
    assert.deepEqual(itemFilesOwed("https://other-world.example/", [{ label: "x", urls: ["https://other-world.example/items/none.glb"] }], built).length, 1);
    assert.deepEqual(itemFilesOwed("https://my-world.example/", [{ label: "x", urls: ["https://other-world.example/items/none.glb"] }], built), []);
    assert.deepEqual(itemFilesOwed("not an address", items, built), []);
  });
});

// The stranger's walk, stage B, stop 4: `url` changed, and an item made at the old address passed every check.
test("an item whose file is kept in items/ and named at an address that isn't this world's is found", () =>
  inFolder((dir) => {
    const items = join(dir, "items");
    mkdirSync(items);
    writeFileSync(join(items, `${HASH}.glb`), "a model");
    const old = { label: "lantern.item.json", urls: [`https://tide-clock.example/items/${HASH}.glb`] };
    const here = { label: "mug.item.json", urls: [`https://the-tide-clock.vercel.app/items/${HASH}.glb`] };
    const elsewhere = { label: "hat.item.json", urls: [`https://blossom.example/${"b".repeat(64)}.glb`, `https://cdn.example/${HASH}`] };
    assert.deepEqual(itemsMadeElsewhere("https://the-tide-clock.vercel.app/", [old, here, elsewhere], items), [{ label: "lantern.item.json", url: old.urls[0], name: `${HASH}.glb` }]);
    // Kept somewhere else on purpose, and not in items/: not this check's.
    assert.deepEqual(itemsMadeElsewhere("https://the-tide-clock.vercel.app/", [elsewhere], items), []);
    assert.deepEqual(itemsMadeElsewhere("not an address", [old], items), []);
    assert.deepEqual(itemsMadeElsewhere("https://the-tide-clock.vercel.app/", [old], join(dir, "none")), []);
  }));
