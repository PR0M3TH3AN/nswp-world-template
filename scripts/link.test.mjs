// What a chat app shows for a link to this world (`withLinkTags`): made-up worlds only, as this runs in every world.
import { test } from "node:test";
import assert from "node:assert/strict";
import { withLinkTags } from "./lib.mjs";

const PAGE = "<!doctype html>\n<html><head>\n<title>x</title>\n</head>\n<body></body></html>\n";
const WORLD = { title: 'Ada\'s "quiet" <garden>', summary: "Moss & lanterns.", url: "https://garden.example.org/", previews: [{ url: "https://garden.example.org/previews/ab.webp", type: "pano", sha256: "ab", width: 2048, height: 1024 }] };
const FLAT = `${"c".repeat(64)}.jpg`;
const said = (html, property) => html.match(new RegExp(`<meta (?:property|name)="${property}" content="([^"]*)">`))?.[1];

test("says the world's own title, line and picture, at whole addresses", () => {
  const html = withLinkTags(PAGE, WORLD, FLAT);
  assert.equal(said(html, "og:title"), "Ada's &quot;quiet&quot; &lt;garden&gt;");
  assert.equal(said(html, "og:description"), "Moss &amp; lanterns.");
  assert.equal(said(html, "og:url"), "https://garden.example.org/");
  assert.equal(said(html, "og:image"), `https://garden.example.org/previews/${FLAT}`);
  assert.equal(said(html, "og:image:width"), "1200");
  assert.equal(said(html, "twitter:card"), "summary_large_image");
  assert.ok(html.indexOf("og:title") < html.indexOf("</head>"));
});

test("shows the 360° picture where there is no flat one yet", () => {
  const html = withLinkTags(PAGE, WORLD, null);
  assert.equal(said(html, "og:image"), WORLD.previews[0].url);
  assert.equal(said(html, "og:image:type"), "image/webp");
});

test("gives no picture of a world with a content warning, or for adults", () => {
  for (const more of [{ contentWarning: "" }, { contentWarning: "blood" }, { audience: "adult" }]) {
    const html = withLinkTags(PAGE, { ...WORLD, ...more }, FLAT);
    assert.equal(said(html, "og:image"), undefined);
    assert.equal(said(html, "og:title") !== undefined, true);
    assert.equal(said(html, "twitter:card"), "summary");
  }
});

test("names no address before the world has one, and leaves a page that says its own alone", () => {
  const html = withLinkTags(PAGE, { ...WORLD, url: "https://example.com/" }, FLAT);
  assert.equal(html.includes("example.com"), false);
  const own = PAGE.replace("</head>", '<meta property="og:title" content="Mine">\n</head>');
  assert.equal(withLinkTags(own, WORLD, FLAT), own);
});

test("a title with a dollar sign goes in as it is written", () => {
  assert.equal(said(withLinkTags(PAGE, { ...WORLD, title: "$& $1 shop" }, FLAT), "og:title"), "$&amp; $1 shop");
});
