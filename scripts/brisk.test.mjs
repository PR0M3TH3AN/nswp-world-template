// The livelier way of moving (`feel: () => "brisk"`) is a scene's to ask for: a world that doesn't ask moves as it always
// has. Read from the plumbing's text alone, with no page: it says how the parts are joined, not how moving feels.
import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const boot = readFileSync(new URL("../src/plumbing/boot.ts", import.meta.url), "utf8");

test("only a scene that asks is brisk, and never in a headset or on a touch screen", () => {
  const asked = boot.match(/asked: \(\) => (.*),\n/)?.[1] ?? "";
  assert.match(asked, /handle\.feel\?\.\(\) === "brisk"/);
  assert.match(asked, /!renderer\.xr\.isPresenting/);
  assert.match(asked, /currentForm\(\) !== "touch"/);
});

test("where it isn't on, the height is the usual jump and crouch, and the usual pace is left to the kit", () => {
  assert.match(boot, /if \(raised === null\) rig\.position\.y = floorY \+ jump\.update\(dt\) - crouch\.update\(dt, !renderer\.xr\.isPresenting\) - seatDrop - brisk!\.stoop;/);
  assert.match(boot, /pace: \(running\) => \(.*: undefined\),/);
  // Every other use of it asks first whether it is on.
  for (const line of boot.split("\n").filter((l) => /brisk!\.(walk|halt|look|endZoom)\b/.test(l) && !/brisk!\.on/.test(l)))
    assert.match(boot.slice(0, boot.indexOf(line)).split("\n").slice(-4).join("\n"), /brisk!\.on/, line.trim());
});

test("a hall's door from a scene's own list goes the way every door does", () => {
  assert.match(boot, /takeDoor: \(door\) => void go\(undefined, "chosen", undefined, door\)/);
  assert.equal(boot.match(/portal\.go\(to, /g)?.length, 1);
});
