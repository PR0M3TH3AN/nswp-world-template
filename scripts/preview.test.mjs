// `npm run preview` puts its one entry in world.json and leaves the rest as written (the stranger's walk, 2026-12-04,
// stop 10: the whole file was rewritten, and 41 lines became 131). Made-up files only: this runs in every world.
import { test } from "node:test";
import assert from "node:assert/strict";
import { withPreviews } from "./lib.mjs";

const PICTURE = [{ url: "https://my-world.pages.dev/previews/ab.webp", type: "pano", sha256: "ab", width: 4096, height: 2048 }];
const FILE = `{
  "world": {
    "d": "my-world",
    "url": "https://my-world.pages.dev/",
    "modes": ["immersive-vr", "inline-3d"],
    "comfort": { "locomotion": "teleport", "intensity": "low" }
  },
  "relays": ["wss://nos.lol", "wss://relay.primal.net"]
}
`;

test("puts one line in after url, and changes no other", () => {
  const { text, whole } = withPreviews(FILE, PICTURE);
  assert.equal(whole, false);
  const before = FILE.split("\n");
  const after = text.split("\n");
  assert.equal(after.length, before.length + 1);
  assert.deepEqual(after.filter((l) => !l.includes('"previews"')), before);
  assert.deepEqual(JSON.parse(text).world.previews, PICTURE);
});

test("taken again, replaces that one line where it is", () => {
  const once = withPreviews(FILE, PICTURE).text;
  const again = withPreviews(once, [{ ...PICTURE[0], sha256: "cd" }]);
  assert.equal(again.whole, false);
  assert.equal(again.text.split("\n").length, once.split("\n").length);
  assert.equal(JSON.parse(again.text).world.previews[0].sha256, "cd");
});

test("where url is the last line of world, a comma is added to it", () => {
  const last = `{\n  "world": {\n    "d": "x",\n    "url": "https://x.pages.dev/"\n  }\n}\n`;
  const { text, whole } = withPreviews(last, PICTURE);
  assert.equal(whole, false);
  assert.deepEqual(JSON.parse(text).world, { d: "x", url: "https://x.pages.dev/", previews: PICTURE });
});

test("a file laid out on one line is written whole, and says so", () => {
  const one = JSON.stringify({ world: { d: "x", url: "https://x.pages.dev/" } });
  const { text, whole } = withPreviews(one, PICTURE);
  assert.equal(whole, true);
  assert.deepEqual(JSON.parse(text).world.previews, PICTURE);
});
