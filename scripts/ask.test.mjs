import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { transformSync } from "esbuild";

const { code } = transformSync(readFileSync(new URL("../src/plumbing/ask.ts", import.meta.url), "utf8"), { loader: "ts", format: "esm" });
const { createAsk, wordsOf } = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));

/** The kit's keyboard, as much as is asked of it: a second ask gives up the first, as the real one does. */
const keyboard = () => {
  let done = null;
  const board = {
    asked: [],
    get open() { return !!done; },
    ask(o) { board.cancel(); board.asked.push(o); return new Promise((resolve) => (done = resolve)); },
    say(text) { const d = done; done = null; d?.(text); },
    cancel() { board.say(null); },
  };
  return board;
};
const world = (over = {}) => {
  const board = keyboard();
  const now = { presenting: true, here: true, ...over };
  let boxDone = null;
  const boxes = [];
  const words = createAsk({ keyboard: () => board, presenting: () => now.presenting, here: () => now.here, box: (o, done) => { boxes.push(o); boxDone = done; return () => (boxDone = null); } });
  return { board, now, boxes, words, write: (t) => boxDone(t) };
};

test("words are one line, trimmed, no longer than asked, and never half a character", () => {
  assert.equal(wordsOf("  the \n Lantern  ", 40), "the Lantern");
  assert.equal(wordsOf("abcdef", 3), "abc");
  assert.equal(wordsOf("ab🚤", 3), "ab");
  for (const none of ["", "  \n ", null]) assert.equal(wordsOf(none, 40), null);
});

test("in a headset a scene's question goes to the kit's keyboard, and answers with the words", async () => {
  const { board, words, boxes } = world();
  const said = words.ask({ title: " Name\nyour boat ", maxLength: 12 });
  assert.deepEqual(board.asked, [{ title: "Name your boat", maxLength: 12 }]);
  assert.equal(words.onPage, false);
  board.say(" the Lantern of the north ");
  assert.equal(await said, "the Lantern");
  assert.equal(boxes.length, 0);
});

test("one at a time: a second question, and one over the visitor's own writing, answer nothing and disturb nothing", async () => {
  const { board, words } = world();
  const first = words.ask({ title: "First" });
  assert.equal(await words.ask({ title: "Second" }), null);
  board.say("one");
  assert.equal(await first, "one");
  const chat = words.row({ title: "Say to the room", maxLength: 500 });
  assert.equal(await words.ask({ title: "Third" }), null);
  board.say("hello all");
  assert.equal(await chat, "hello all");
  assert.equal(board.asked.length, 2);
});

test("a row the visitor pressed takes the keyboard from a scene's question", async () => {
  const { board, words } = world();
  const scene = words.ask({ title: "Name it" });
  const chat = words.row({ title: "Say to the room" });
  assert.equal(await scene, null);
  board.say("hello");
  assert.equal(await chat, "hello");
});

test("leaving the world, or taking the headset off, closes it with no answer", async () => {
  for (const change of [(now) => (now.here = false), (now) => (now.presenting = false)]) {
    const { board, now, words } = world();
    const said = words.ask({ title: "Name it" });
    words.tend();
    assert.equal(board.open, true);
    change(now);
    words.tend();
    assert.equal(await said, null);
    assert.equal(board.open, false);
  }
  const { board, words } = world({ here: false });
  assert.equal(await words.ask({ title: "Too late" }), null);
  assert.equal(board.asked.length, 0);
});

test("on a flat screen it is the page's box, and the mouse is the visitor's while it is up", async () => {
  const { board, boxes, words, write } = world({ presenting: false });
  const said = words.ask({ title: "Name it", maxLength: 99999 });
  assert.deepEqual(boxes, [{ title: "Name it", maxLength: 2000 }]);
  assert.equal(words.onPage, true);
  write("Lantern");
  assert.equal(await said, "Lantern");
  assert.equal(words.onPage, false);
  assert.equal(board.asked.length, 0);
});
