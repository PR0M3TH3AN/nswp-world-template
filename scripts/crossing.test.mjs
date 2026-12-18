import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const boot = readFileSync(new URL("../src/plumbing/boot.ts", import.meta.url), "utf8");
test("T01 requests the carried session before loading the scene and scrubs arrival immediately", () => {
  const request = boot.indexOf("arriveImmersive({");
  const read = boot.indexOf("arrival.read()");
  assert.ok(request >= 0 && request < read && read < boot.indexOf("await buildScene(ctx)"));
  assert.doesNotMatch(boot.slice(request, read), /await /);
  assert.equal(boot.match(/renderer\.setAnimationLoop\(/g)?.length, 1);
});
test("V02 and A01 use one decision and one protected render after the world's last update", () => {
  const update = boot.indexOf("handle.update?.(");
  const decide = boot.indexOf("doorWalk.update(");
  const render = boot.indexOf("crossing.renderFrame(");
  assert.ok(update > 0 && update < decide && decide < render);
  assert.equal(boot.match(/renderer\.render\(scene, camera\)/g)?.length, 1);
  assert.match(boot, /onPrepared:/);
  assert.match(boot, /presence\.setTransit/);
});
