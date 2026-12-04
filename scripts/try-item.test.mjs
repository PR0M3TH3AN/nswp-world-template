// `npm run try-item`: the files a description names are found by the names their addresses end with, each checked
// against its SHA-256, and named again at this machine's own address under try/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { filesNamed, forTrying, standsInFor, TRY_HOST } from "./try-item.mjs";

const sha = (b) => createHash("sha256").update(b).digest("hex");

test("every file an item names: model, picture, script, sounds, and what it sends", () => {
  const f = (n) => ({ url: `https://x.example/${n}`, sha256: "0".repeat(64) });
  const named = filesNamed({ model: f("m.glb"), thumb: f("t.png"), script: f("s.js"), sounds: { fire: f("fire.ogg") }, sends: [{ model: f("dart.glb") }] });
  assert.deepEqual(named.map((n) => n.where), ["model", "thumb", "script", "sounds.fire", "sends[0].model"]);
});

test("found and checked by hash, then named at this machine's own address; the description is left as it was", () => {
  const dir = mkdtempSync(join(tmpdir(), "try-item-"));
  try {
    const bytes = Buffer.from("a model");
    const name = `${sha(bytes)}.glb`;
    writeFileSync(join(dir, name), bytes);
    const words = { d: "mug", model: { url: `https://my-site.example/items/${name}`, sha256: sha(bytes) } };
    const { tried, copies, problems } = forTrying(words, dir);
    assert.deepEqual(problems, []);
    assert.equal(tried.model.url, `${TRY_HOST}${name}`);
    assert.deepEqual(copies, [{ from: join(dir, name), name }]);
    assert.equal(words.model.url, `https://my-site.example/items/${name}`);
    // Missing, or not the file its hash names: refused, saying which.
    assert.match(forTrying({ ...words, model: { ...words.model, url: "https://my-site.example/items/other.glb" } }, dir).problems[0], /other\.glb isn't in/);
    writeFileSync(join(dir, name), "something else");
    assert.match(forTrying(words, dir).problems[0], /isn't the file it names/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a tried item stands in for what this world offers by the same name, and for nothing else", () => {
  const key = "ab".repeat(32);
  const world = { items_offered: [`37303:${key}:lantern`, `37303:${key}:lantern-two`, "naddr1qqqqqq", 7] };
  assert.deepEqual(standsInFor("lantern", world), [`37303:${key}:lantern`]);
  assert.deepEqual(standsInFor("mug", world), []);
  assert.deepEqual(standsInFor("lantern", {}), []);
  assert.deepEqual(standsInFor("lantern", undefined), []);
});
