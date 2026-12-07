// A world that moved (scripts/lib.mjs, `carryOf`; NSWP-02, "A world that moves"): world.json's `moved` names its old
// addresses, and the new one is world.url's. Made-up addresses: this file runs in every world.
import { test } from "node:test";
import assert from "node:assert/strict";
import { carryOf } from "./lib.mjs";

const world = (o = {}) => ({ world: { url: "https://new.example/" }, airlock: "https://my-client.example/go/", ...o });

test("a world that names no move has no carry", () => {
  assert.equal(carryOf(world()), null);
});

test("a move goes to world.url's address, from each old one, and back only to the world's client", () => {
  assert.deepEqual(carryOf(world({ moved: { from: ["https://old.example", "https://older.example"] } })), {
    to: "https://new.example",
    from: ["https://old.example", "https://older.example"],
    chain: {},
    home: ["https://my-client.example"],
  });
});

test("a move that isn't one is said plainly", () => {
  for (const moved of [{}, { from: [] }, { from: ["http://old.example"] }, { from: ["https://new.example"] }, "https://old.example"]) {
    assert.throws(() => carryOf(world({ moved })), /world\.json: "moved" is \{ "from": \[/, JSON.stringify(moved));
  }
  assert.throws(() => carryOf(world({ world: { url: "not an address" }, moved: { from: ["https://old.example"] } })), /not an https address/);
});
