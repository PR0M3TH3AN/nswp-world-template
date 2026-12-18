import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { transformSync } from "esbuild";
import { Object3D, Vector3 } from "three";

const source = readFileSync(new URL("../src/plumbing/wrist.ts", import.meta.url), "utf8");
const { code } = transformSync(source, { loader: "ts", format: "esm" });
const { wristSlider } = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));

const grab = { id: "brush", direction: new Vector3(1, 0, 0), width: .2, at: .25, max: 100 };

test("dragging projects onto the original wrist axis and flushes the release once", () => {
  const hand = new Object3D(), updates = [];
  const slider = wristSlider(() => "tools", (...v) => updates.push(v));
  hand.position.x = 1;
  assert.ok(slider.begin(0, hand, grab));
  slider.begin(1, new Object3D(), { ...grab, id: "other" });
  slider.end(1);
  hand.position.set(1.08, 2, -1);
  hand.rotation.z = Math.PI;
  slider.end(0);
  slider.end(0);
  assert.deepEqual(updates, [["brush", 25], ["brush", 65]]);
});

test("the visitor menu, a tab change, tracking loss and session end cannot apply a stale drag", () => {
  const hand = new Object3D(), updates = [];
  let tab;
  const slider = wristSlider(() => tab, (...v) => updates.push(v));
  assert.equal(slider.begin(0, hand, grab), false);
  for (const cancel of [() => tab = undefined, () => tab = "other", () => hand.visible = false, slider.cancel]) {
    tab = "tools";
    hand.visible = true;
    slider.begin(0, hand, grab);
    hand.position.x++;
    cancel();
    slider.update();
    tab = "tools";
    hand.visible = true;
    slider.end(0);
  }
  assert.deepEqual(updates, Array(4).fill(["brush", 25]));
});
