// Who may show this world in a frame (scripts/lib.mjs, `clientNames`): the client its Airlock is on, under each of
// its names while it moves (src/plumbing/client-names.json; BitPortal to bitportal.network, 2026-12-05). Made-up
// Airlocks besides BitPortal's: this file runs in every world.
import { test } from "node:test";
import assert from "node:assert/strict";
import { clientNames } from "./lib.mjs";

test("an Airlock on BitPortal names it under every one of its names, its own first", () => {
  assert.deepEqual(clientNames("https://portal.bitblocks.network/go/"), ["https://portal.bitblocks.network", "https://bitportal.network", "https://www.bitportal.network"]);
  // After its move, an Airlock at the new name still lets the old one frame it while visitors come from there.
  assert.deepEqual(clientNames("https://bitportal.network/go/"), ["https://bitportal.network", "https://portal.bitblocks.network", "https://www.bitportal.network"]);
});

test("any other Airlock names only its own site, and one that isn't https names none", () => {
  assert.deepEqual(clientNames("https://my-client.example/go/"), ["https://my-client.example"]);
  for (const no of ["http://portal.bitblocks.network/go/", "", "not an address", undefined]) assert.deepEqual(clientNames(no), [], String(no));
});
