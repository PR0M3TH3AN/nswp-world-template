// "stock" in world.json: what a world sells as a shop (NSWP-17, "What a world stocks"). Refused where it is malformed
// or stocks what the world refuses; signed in the announcement where it is right. Every case is a made-up world: this
// file runs in every world made from the template, whatever its own world.json says.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readConfig, templates, validate } from "./lib.mjs";

const state = readConfig();
const MAKER = "a".repeat(64);
const HAT = `37303:${MAKER}:a-hat`;
/** This world's own files, with its `world` given these lines in place of its own lists and stock. */
const withWorld = (more) => {
  const { stock: _s, items_only: _o, items_refused: _r, items: _i, items_offered: _f, ...world } = state.config.world;
  return { ...state, config: { ...state.config, world: { ...world, ...more } } };
};
const stockErrors = (more) => validate(withWorld(more)).errors.filter((e) => e.includes('"stock"') || e.includes("stock"));

test("a world may stock things and makers, apart from the items it takes, and it is signed in its announcement", () => {
  assert.deepEqual(stockErrors({ stock: [HAT, MAKER] }), []);
  assert.deepEqual(stockErrors({}), []);
  const tags = templates(withWorld({ stock: [HAT, MAKER] })).world.tags;
  assert.deepEqual(tags.filter((t) => t[0] === "stock"), [["stock", HAT], ["stock", MAKER]]);
  assert.equal(tags.some((t) => t[0] === "items-only"), false);
});

test("is refused malformed, too long, or stocking what the world refuses", () => {
  assert.match(stockErrors({ stock: "everything" }).join(" "), /"stock" must be a list/);
  assert.match(stockErrors({ stock: ["a-hat"] }).join(" "), /isn't a thing's coordinate/);
  assert.match(stockErrors({ stock: Array.from({ length: 65 }, (_, i) => `${String(i).padStart(2, "0")}`.repeat(32)) }).join(" "), /at most 64/);
  assert.match(stockErrors({ items: "none", stock: [HAT] }).join(" "), /can't stock what it refuses/);
  assert.match(stockErrors({ items_refused: [HAT], stock: [HAT] }).join(" "), /can't stock what it refuses/);
});
