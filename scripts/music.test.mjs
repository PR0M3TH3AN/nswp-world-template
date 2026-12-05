// `"music": ["<work>", …]` in world.json (NSWP-18): the works this world performs, each brought into music/<work>/ by
// `node vendor/nswp/nswp-cli.js music add <work>` and checked against its pins; the build serves the kit's music engine at music/kit/ and
// each work beside it only where world.json names music.
//
// This file runs in every world made from the template (`npm run update` brings scripts/), and a world may name music
// or not. So each case is this world's own world.json with "music" made what the case says, and the works are made up
// in a folder of the test's own, never this world's music/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { musicProblems, musicWorks, readConfig, root, validate } from "./lib.mjs";

const state = readConfig();
/** This world's own files, with "music" (and "webassembly") as given: taken out where undefined. */
const withMusic = (music, webassembly) => {
  const { music: _m, webassembly: _w, ...config } = state.config;
  return { ...state, config: { ...config, ...(music === undefined ? {} : { music }), ...(webassembly === undefined ? {} : { webassembly }) } };
};
const sha = (text) => createHash("sha256").update(text).digest("hex");
/** A world folder of the test's own, with one work brought in as `nswp music add` brings it. */
const broughtIn = (work, { changed = false } = {}) => {
  const at = mkdtempSync(join(tmpdir(), "music-test-"));
  mkdirSync(join(at, "music", work), { recursive: true });
  const files = ["work.json", "timeline.json", "render.json", "data.json"].map((file) => {
    const body = JSON.stringify({ file });
    writeFileSync(join(at, "music", work, file), changed && file === "data.json" ? "{}" : body);
    return { file, from: `test/${file}`, bytes: body.length, sha256: sha(body) };
  });
  writeFileSync(join(at, "music", work, "fetched.json"), JSON.stringify({ work, files, soundfonts: [] }));
  return at;
};

test("absent: no music, nothing to say, and nothing served", () => {
  const { config } = withMusic(undefined);
  assert.deepEqual(musicWorks(config), []);
  assert.deepEqual(musicProblems(config), []);
});

test("a work brought in, as its pins say: nothing wrong", () => {
  const at = broughtIn("hymns-doxology-old-hundredth");
  assert.deepEqual(musicProblems({ music: ["hymns-doxology-old-hundredth"] }, at), []);
  assert.deepEqual(musicWorks({ music: ["hymns-doxology-old-hundredth"] }), ["hymns-doxology-old-hundredth"]);
});

test("a work named and not brought in: says how to bring it", () => {
  const at = mkdtempSync(join(tmpdir(), "music-test-"));
  const [p] = musicProblems({ music: ["hymns-doxology-old-hundredth"] }, at);
  assert.match(p, /isn't in music\/hymns-doxology-old-hundredth\/\. Bring it in: node vendor\/nswp\/nswp-cli\.js music add hymns-doxology-old-hundredth/);
});

test("a file changed since it was pinned: names it", () => {
  const at = broughtIn("a-work", { changed: true });
  const [p] = musicProblems({ music: ["a-work"] }, at);
  assert.match(p, /data\.json isn't the file its fetched\.json pins/);
});

test("a shape that isn't a list of ids, each once: says what it is", () => {
  for (const music of [true, [], ["Not An Id"], ["a-work", "a-work"], "a-work"]) {
    const [p] = musicProblems({ music });
    assert.match(p, /"music" is a list of the works this world performs/, JSON.stringify(music));
  }
});

test("named with WebAssembly off: a warning that only stand-in voices will sing; on, none", () => {
  // In this world's own folder a made-up work isn't brought in, so only the warnings are read here.
  const off = validate(withMusic(["a-work"], false)).warnings.filter((w) => w.includes("WebAssembly is off"));
  const on = validate(withMusic(["a-work"], true)).warnings.filter((w) => w.includes("WebAssembly is off"));
  assert.equal(off.length, 1);
  assert.equal(on.length, 0);
});

test("the kit's music engine is in vendor/, with its provenance, and no soundfont", () => {
  const kit = join(root, "vendor", "nswp", "music");
  assert.ok(existsSync(join(kit, "provenance.json")));
  assert.ok(existsSync(join(kit, "render", "LICENSE")));
  const all = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(join(d, e.name)) : [e.name]));
  assert.equal(all(kit).some((n) => n.endsWith(".sf2")), false);
});
