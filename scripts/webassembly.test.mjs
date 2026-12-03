// `"webassembly": true` in world.json: WebAssembly in this world's page rules, and nothing else. Off unless it is
// exactly true; a value that isn't true or false stops `npm run check` and `npm run sign`; and a string run as code
// (`'unsafe-eval'`) is never allowed, whatever is set.
//
// This file runs in every world made from the template (`npm run update` brings scripts/), and a world may set the
// line either way. So each case is this world's own world.json with the line made what the case says, never the line
// as this world has it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readConfig, scriptRulesIn, scriptSrc, validate, webassemblyOn, webassemblyProblem } from "./lib.mjs";

const state = readConfig();
/** This world's own files, with "webassembly" as given: taken out where it is undefined. */
const withSetting = (value) => {
  const { webassembly: _theirs, ...config } = state.config;
  return { ...state, config: value === undefined ? config : { ...config, webassembly: value } };
};
const wasmErrors = (value) => validate(withSetting(value)).errors.filter((e) => e.includes('"webassembly"'));

test("on: true allows WebAssembly in the page's script rules, and nothing else", () => {
  const { config } = withSetting(true);
  assert.equal(webassemblyOn(config), true);
  assert.equal(scriptSrc(config), "script-src 'self' 'wasm-unsafe-eval'");
  assert.deepEqual(wasmErrors(true), []);
});

test("off: false keeps the page's script rules as every world has them", () => {
  const { config } = withSetting(false);
  assert.equal(webassemblyOn(config), false);
  assert.equal(scriptSrc(config), "script-src 'self'");
  assert.deepEqual(wasmErrors(false), []);
});

test("absent: the same as off", () => {
  const { config } = withSetting(undefined);
  assert.equal("webassembly" in config, false);
  assert.equal(webassemblyOn(config), false);
  assert.equal(scriptSrc(config), "script-src 'self'");
  assert.deepEqual(wasmErrors(undefined), []);
});

test("a value that isn't true or false is refused, and is off meanwhile", () => {
  for (const bad of ["yes", "true", 1, 0, null, {}, []]) {
    assert.equal(webassemblyOn({ webassembly: bad }), false, JSON.stringify(bad));
    assert.equal(scriptSrc({ webassembly: bad }), "script-src 'self'", JSON.stringify(bad));
    assert.match(webassemblyProblem({ webassembly: bad }) ?? "", /"webassembly" is true or false/, JSON.stringify(bad));
    assert.equal(wasmErrors(bad).length, 1, JSON.stringify(bad));
  }
});

test("npm run check reads both ways from the rules the build wrote, and finds 'unsafe-eval' wherever it is", () => {
  const rules = (script) => `default-src 'self'; ${script}; style-src 'self' 'unsafe-inline'`;
  assert.deepEqual(scriptRulesIn(rules(scriptSrc({ webassembly: true }))), { webassembly: true, unsafeEval: false });
  assert.deepEqual(scriptRulesIn(rules(scriptSrc({}))), { webassembly: false, unsafeEval: false });
  assert.deepEqual(scriptRulesIn(rules("script-src 'self' 'unsafe-eval'")), { webassembly: false, unsafeEval: true });
  // Only script-src counts: the words elsewhere allow nothing.
  assert.deepEqual(scriptRulesIn("default-src 'self' 'wasm-unsafe-eval'; script-src 'self'"), { webassembly: false, unsafeEval: false });
});
