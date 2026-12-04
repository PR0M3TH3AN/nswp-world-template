// The world's address (the stranger's walk, 2026-12-04, stops 3 and 4): a made-up address is said to be one, and the
// build writes what GitHub Pages needs to serve `/.well-known/`. Made-up cases only: this file runs in every world.
import { test } from "node:test";
import assert from "node:assert/strict";
import { madeUpHost } from "./lib.mjs";

test("a name reserved for examples and tests is made up; a real host's free name isn't", () => {
  for (const host of ["tide-clock.example", "my.world.test", "a.invalid", "x.localhost", "example.net", "example.org"]) assert.equal(madeUpHost(host), true, host);
  for (const host of ["my-world.pages.dev", "name.github.io", "my-world.netlify.app", "example.com.au", "examples.org", "test.dev"]) assert.equal(madeUpHost(host), false, host);
});
