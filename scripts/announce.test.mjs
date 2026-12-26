// Where a world is announced, and what `npm run announce -- --yes` says at the end. Nothing is sent here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { announceRelays, sentWords } from "./lib.mjs";

const [BIT, NOS, PRIMAL, SNORT, MOM] = ["wss://relay.bitblocks.network", "wss://nos.lol", "wss://relay.primal.net", "wss://relay.snort.social", "wss://nostr.mom"];
const both = { world: "ok", layout: "ok" };

test("a world that still has the four relays it came with is announced on BitRelay too, first", () => {
  assert.deepEqual(announceRelays([NOS, PRIMAL, SNORT, MOM]), [BIT, NOS, PRIMAL, SNORT, MOM]);
  assert.deepEqual(announceRelays([MOM, NOS, PRIMAL, SNORT]), [BIT, MOM, NOS, PRIMAL, SNORT]);
});

test("a list somebody chose is kept to, one without BitRelay too", () => {
  for (const chosen of [[NOS, PRIMAL], [NOS, PRIMAL, SNORT, "wss://mine.example"], [BIT, NOS], [NOS, BIT, PRIMAL, SNORT, MOM]]) assert.deepEqual(announceRelays(chosen), chosen);
  assert.deepEqual(announceRelays([NOS, NOS, PRIMAL]), [NOS, PRIMAL]);
});

test("says how many took it, and names those that didn't", () => {
  assert.equal(sentWords({ [BIT]: both, [NOS]: both }), "Your world and its home are on 2 of 2 relays.");
  assert.equal(sentWords({ [BIT]: both, [NOS]: both, [MOM]: { world: "timeout", layout: "rejected: no" } }), `Your world and its home are on 2 of 3 relays.\nNot on ${MOM}.`);
  assert.match(sentWords({ [BIT]: both, [NOS]: both, [MOM]: { world: "ok", layout: "timeout" } }), /on 2 of 3 relays\.\nwss:\/\/nostr\.mom has only the world\./);
});

test("warns where one relay alone has it, and says so where none has", () => {
  assert.match(sentWords({ [BIT]: { world: "timeout", layout: "timeout" }, [PRIMAL]: both }), /on 1 of 2 relays\.\nNot on wss:\/\/relay\.bitblocks\.network\.\nWhile one relay is away/);
  assert.equal(sentWords({ [BIT]: { world: "timeout", layout: "timeout" } }), "No relay took it: nothing is announced.");
});
