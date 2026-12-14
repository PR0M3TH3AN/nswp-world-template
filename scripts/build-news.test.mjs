// Word of each new build from `npm run dev` (scripts/lib.mjs, `buildNews`): the kit's page listens at
// /.well-known/nswp-build, as on the kit's own local server, and loads a new build by itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer, get } from "node:http";
import { buildNews, BUILD_NEWS_PATH, distFile } from "./lib.mjs";

/** A server answering only word of builds, and a page listening to it: what it has heard so far. */
async function listening() {
  const news = buildNews();
  const server = createServer((req, res) => {
    if (!news.answer(req, res)) res.writeHead(404).end("not word of a build");
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const port = server.address().port;
  let heard = "";
  const res = await new Promise((ok) => get({ host: "127.0.0.1", port, path: BUILD_NEWS_PATH }, ok));
  res.setEncoding("utf8");
  res.on("data", (d) => (heard += d));
  const until = async (what) => {
    for (let i = 0; i < 100 && !heard.includes(what); i++) await new Promise((ok) => setTimeout(ok, 20));
    return heard.includes(what);
  };
  return { news, server, port, res, heard: () => heard, until, close: () => (news.stop(), server.close()) };
}

test("the page is told of each build, as server-sent events", async () => {
  const l = await listening();
  try {
    assert.equal(l.res.headers["content-type"], "text/event-stream; charset=utf-8");
    assert.equal(l.res.headers["cache-control"], "no-store");
    assert.ok(await l.until("watching"), "it says it is watching");
    assert.equal(l.news.listening, 1);
    assert.ok(!l.heard().includes("event: built"), "nothing before a build");
    l.news.tell();
    assert.ok(await l.until("event: built\ndata: {}\n\n"), l.heard());
    l.news.tell();
    await new Promise((ok) => setTimeout(ok, 100));
    assert.equal(l.heard().split("event: built").length - 1, 2, "once for each build");
  } finally {
    l.close();
  }
});

test("only that path is taken; a page that goes is let go", async () => {
  const l = await listening();
  try {
    const other = await new Promise((ok) => get({ host: "127.0.0.1", port: l.port, path: "/index.html" }, ok));
    other.resume();
    assert.equal(other.statusCode, 404);
    await l.until("watching");
    l.res.destroy();
    for (let i = 0; i < 100 && l.news.listening; i++) await new Promise((ok) => setTimeout(ok, 20));
    assert.equal(l.news.listening, 0);
  } finally {
    l.close();
  }
});

test("npm run dev answers only from dist/", () => {
  for (const url of ["/../package.json", "/%2e%2e/package.json", "/..%2fpackage.json", "/%2e%2e%2fscripts%2flib.mjs", "/chunks/../../README.md"]) {
    assert.equal(distFile(url), null, url);
  }
});
