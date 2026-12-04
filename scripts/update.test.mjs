// `npm run update` and the kit's rules (scripts/update.mjs): RULES.md is the kit's and comes with every update;
// AGENTS.md is the owner's and is never touched; CLAUDE.md is replaced only while it is still the template's own,
// word for word; and a world from before RULES.md is told once. Each case is a made-up template and a made-up world,
// both real git repositories in a temporary folder, and the world's own update.mjs run against the template.
//
//   npm test
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { claudeChange, gitignoreMissing, OWNED, rulesNotes, shippedChange, TEMPLATE_CLAUDE } from "./update.mjs";
import { blobOf, SHIPPED_FILES } from "./record-shipped.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const work = mkdtempSync(join(tmpdir(), "nswp-update-test-"));
after(() => rmSync(work, { recursive: true, force: true }));
const git = (dir, ...a) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const repo = (name, files) => {
  const dir = join(work, name);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  git(dir, "init", "-q", "-b", "main");
  git(dir, "-c", "user.name=t", "-c", "user.email=t@example.invalid", "add", "-A");
  git(dir, "-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-q", "-m", "made");
  return dir;
};
const NEW_CLAUDE = "# CLAUDE\n\nRead [`RULES.md`](RULES.md), then [`AGENTS.md`](AGENTS.md).\n";
const OLD_AGENTS = "# Instructions\n\n## Rules that must survive any change\n\n1. Every way out is a portal.\n";
/** The template as it is now: RULES.md, the newest CLAUDE.md, and the kit's scripts (this update.mjs). */
const template = () =>
  repo(`template-${Math.random().toString(36).slice(2)}`, {
    "RULES.md": "# The kit's rules\n\n1. Every way out is a portal, through ctx.addPortal().\n",
    "AGENTS.md": "# Instructions\n\nRead RULES.md first.\n",
    "CLAUDE.md": NEW_CLAUDE,
    "scripts/update.mjs": readFileSync(join(here, "update.mjs"), "utf8"),
    "scripts/record-shipped.mjs": readFileSync(join(here, "record-shipped.mjs"), "utf8"),
    "package.json": JSON.stringify({ name: "t", scripts: { update: "node scripts/update.mjs" } }),
  });
/** A world made before RULES.md: the kit's rules in its AGENTS.md, and a CLAUDE.md as given. */
const world = (claude) =>
  repo(`world-${Math.random().toString(36).slice(2)}`, {
    "AGENTS.md": OLD_AGENTS,
    ...(claude === null ? {} : { "CLAUDE.md": claude }),
    "scripts/update.mjs": readFileSync(join(here, "update.mjs"), "utf8"),
    "scripts/record-shipped.mjs": readFileSync(join(here, "record-shipped.mjs"), "utf8"),
    "package.json": JSON.stringify({ name: "mine", scripts: { update: "node scripts/update.mjs" } }),
  });
const update = (dir, from) => spawnSync(process.execPath, [join(dir, "scripts", "update.mjs")], { encoding: "utf8", env: { ...process.env, NSWP_TEMPLATE: from, NSWP_TEMPLATE_BRANCH: "main" } });

describe("the kit's rules, carried by an update", () => {
  it("brings RULES.md in, leaves AGENTS.md as it was, replaces the template's own CLAUDE.md, and says so once", () => {
    const from = template();
    const mine = world(TEMPLATE_CLAUDE[0]);
    const ran = update(mine, from);
    assert.equal(ran.status, 0, ran.stderr);
    assert.equal(readFileSync(join(mine, "RULES.md"), "utf8"), readFileSync(join(from, "RULES.md"), "utf8"));
    assert.equal(readFileSync(join(mine, "AGENTS.md"), "utf8"), OLD_AGENTS);
    assert.equal(readFileSync(join(mine, "CLAUDE.md"), "utf8"), NEW_CLAUDE);
    assert.match(ran.stdout, /This world's AGENTS\.md has the kit's rules as they were\. They are in RULES\.md now, and RULES\.md wins wherever the two differ\./);
    assert.match(ran.stdout, /`CLAUDE\.md` was still the template's own/);
    // Committed, and updated again from a newer template: the line isn't said a second time.
    git(mine, "-c", "user.name=t", "-c", "user.email=t@example.invalid", "add", "-A");
    git(mine, "-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-q", "-m", "updated");
    writeFileSync(join(from, "RULES.md"), "# The kit's rules\n\n1. Every way out is a portal.\n2. Never ask for a key.\n");
    git(from, "-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-q", "-am", "a rule more");
    const again = update(mine, from);
    assert.equal(again.status, 0, again.stderr);
    assert.match(readFileSync(join(mine, "RULES.md"), "utf8"), /Never ask for a key/);
    assert.doesNotMatch(again.stdout, /has the kit's rules as they were/);
  });

  it("leaves a CLAUDE.md the owner changed, and tells them what to add", () => {
    const from = template();
    const theirs = "# CLAUDE\n\nRead AGENTS.md. Also: this world is a puzzle game; keep it hard.\n";
    const mine = world(theirs);
    const ran = update(mine, from);
    assert.equal(ran.status, 0, ran.stderr);
    assert.equal(readFileSync(join(mine, "CLAUDE.md"), "utf8"), theirs);
    assert.match(ran.stdout, /Your `CLAUDE\.md` is your own, so it was left as it is: add `Read RULES\.md first\.` at its top\./);
    assert.equal(existsSync(join(mine, "RULES.md")), true);
  });

  it("knows what is the kit's: RULES.md is owned; a CLAUDE.md is the template's only word for word", () => {
    assert.ok(OWNED.includes("RULES.md"));
    assert.ok(!OWNED.includes("AGENTS.md") && !OWNED.includes("CLAUDE.md"));
    assert.equal(claudeChange(TEMPLATE_CLAUDE[0], NEW_CLAUDE), "replaced");
    assert.equal(claudeChange(null, NEW_CLAUDE), "replaced");
    assert.equal(claudeChange(`${TEMPLATE_CLAUDE[0]} `, NEW_CLAUDE), "theirs");
    assert.equal(claudeChange(NEW_CLAUDE, NEW_CLAUDE), "same");
    assert.equal(claudeChange("anything", null), "same");
    assert.deepEqual(rulesNotes(true, "same"), []);
    assert.equal(rulesNotes(false, "theirs").length, 2);
    // The template's own CLAUDE.md now is what an update would replace an old one with, and is the template's.
    const now = readFileSync(join(here, "..", "CLAUDE.md"), "utf8");
    assert.equal(claudeChange(TEMPLATE_CLAUDE[0], now), "replaced");
  });

  it("is what this folder ships: RULES.md is the kit's head, and AGENTS.md and CLAUDE.md name it first", () => {
    const root = join(here, "..");
    assert.match(readFileSync(join(root, "RULES.md"), "utf8"), /^# The kit's rules\n\nThe kit's rules\. Every `npm run update` replaces this file\. Where it and `AGENTS\.md` differ, this file wins\./);
    assert.match(readFileSync(join(root, "AGENTS.md"), "utf8"), /Read \[`RULES\.md`\]\(RULES\.md\) first/);
    assert.match(readFileSync(join(root, "CLAUDE.md"), "utf8"), /Read \[`RULES\.md`\]\(RULES\.md\), then \[`AGENTS\.md`\]\(AGENTS\.md\)/);
  });
});

// The stranger's walk, stage B, stops 1 to 3: what an update left behind, and --check straight after one.
describe("the files a world gets from the template once, and --check after an update", () => {
  const T = (dir) => ["-c", "user.name=t", "-c", "user.email=t@example.invalid"];
  const blob = (text) => execFileSync("git", ["hash-object", "--stdin"], { input: text, encoding: "utf8" }).trim();
  const OLD_README = "# My world\n\nnpm run try-item -- lantern.item.json --files public/items\n";
  const NEW_README = "# My world\n\nnpm run try-item -- lantern.item.json\n";
  const scripts = { "scripts/update.mjs": readFileSync(join(here, "update.mjs"), "utf8"), "scripts/record-shipped.mjs": readFileSync(join(here, "record-shipped.mjs"), "utf8") };
  const templateNow = () =>
    repo(`tpl-${Math.random().toString(36).slice(2)}`, {
      "RULES.md": "# rules\n",
      "README.md": NEW_README,
      "src/index.html": "<!doctype html><link rel=icon href=data:,>\n",
      "items/README.md": "# items/\n",
      ".gitignore": "node_modules/\ndist/\n# logs\n*.log\n",
      ...scripts,
      "scripts/shipped.json": JSON.stringify({ "README.md": [blob(OLD_README), blob(NEW_README)], "src/index.html": [blob("<!doctype html>\n")] }),
      "package.json": JSON.stringify({ name: "t", scripts: {} }),
    });
  const worldOf = (files) => repo(`w-${Math.random().toString(36).slice(2)}`, { ...scripts, "package.json": JSON.stringify({ name: "mine", scripts: {} }), ".gitignore": "node_modules/\ndist/\nmy-notes.txt\n", ...files });

  it("replaces the README and src/index.html while each is still the template's own; leaves the owner's, saying where the newest is", () => {
    const from = templateNow();
    const mine = worldOf({ "README.md": OLD_README, "src/index.html": "<!doctype html>\n" });
    const ran = update(mine, from);
    assert.equal(ran.status, 0, ran.stderr);
    assert.equal(readFileSync(join(mine, "README.md"), "utf8"), NEW_README);
    assert.match(readFileSync(join(mine, "src/index.html"), "utf8"), /rel=icon/);
    assert.match(ran.stdout, /`README\.md` was still the template's own, so it is the newest\./);
    const own = worldOf({ "README.md": "# The Tide Clock\n\nMy own words.\n", "src/index.html": "<!doctype html><title>mine</title>\n" });
    const left = update(own, from);
    assert.equal(left.status, 0, left.stderr);
    assert.equal(readFileSync(join(own, "README.md"), "utf8"), "# The Tide Clock\n\nMy own words.\n");
    assert.match(left.stdout, /Your `README\.md` is your own, so it was left as it is\. The template's newest, to compare: .*\/blob\/main\/README\.md/);
    assert.match(left.stdout, /Your `src\/index\.html` is your own/);
  });

  it("adds items/README.md where there is none, and the template's .gitignore lines the world lacks, taking none away", () => {
    const from = templateNow();
    const mine = worldOf({ "README.md": OLD_README });
    const ran = update(mine, from);
    assert.equal(ran.status, 0, ran.stderr);
    assert.equal(readFileSync(join(mine, "items/README.md"), "utf8"), "# items/\n");
    assert.equal(readFileSync(join(mine, ".gitignore"), "utf8"), "node_modules/\ndist/\nmy-notes.txt\n*.log\n");
    assert.match(ran.stdout, /`items\/README\.md` is new/);
    assert.match(ran.stdout, /`\.gitignore`: the template's `\*\.log` added\. Nothing of yours was taken away\./);
  });

  it("ends by saying to commit, and --check straight after an update that isn't committed says it is up to date", () => {
    const from = templateNow();
    const mine = worldOf({ "README.md": OLD_README });
    const ran = update(mine, from);
    assert.equal(ran.status, 0, ran.stderr);
    assert.match(ran.stdout, /These changes are staged and not committed\. Commit them once `npm run check` passes/);
    const check = spawnSync(process.execPath, [join(mine, "scripts", "update.mjs"), "--check"], { encoding: "utf8", env: { ...process.env, NSWP_TEMPLATE: from, NSWP_TEMPLATE_BRANCH: "main" } });
    assert.equal(check.status, 0, check.stderr);
    assert.match(check.stdout, /Up to date/);
    assert.match(check.stdout, /isn't committed yet: commit it once `npm run check` passes/);
    assert.doesNotMatch(check.stdout, /newer kit is out/);
    git(mine, ...T(mine), "commit", "-q", "-m", "kit");
    const committed = spawnSync(process.execPath, [join(mine, "scripts", "update.mjs"), "--check"], { encoding: "utf8", env: { ...process.env, NSWP_TEMPLATE: from, NSWP_TEMPLATE_BRANCH: "main" } });
    assert.match(committed.stdout, /^Up to date[^\n]*\n?$/);
  });

  it("brings them even when the kit is the template's already: a world updated by an older update.mjs gets them next time", () => {
    const from = templateNow();
    // The kit's own files as the template has them now, and the README and .gitignore as the world was made with them.
    const mine = worldOf({ "RULES.md": "# rules\n", "scripts/shipped.json": readFileSync(join(from, "scripts/shipped.json"), "utf8"), "README.md": OLD_README });
    const ran = update(mine, from);
    assert.equal(ran.status, 0, ran.stderr);
    assert.match(ran.stdout, /is the template's\. From the template's own files:/);
    assert.equal(readFileSync(join(mine, "README.md"), "utf8"), NEW_README);
    assert.match(readFileSync(join(mine, ".gitignore"), "utf8"), /\*\.log/);
    git(mine, "-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-q", "-m", "once");
    assert.match(update(mine, from).stdout, /^Up to date/);
  });

  it("decides each file: the same, the template's own, added where it may be, or the owner's", () => {
    assert.equal(shippedChange("a", "a", ["a"]), "same");
    assert.equal(shippedChange("a", "b", ["a"]), "replaced");
    assert.equal(shippedChange("c", "b", ["a"]), "theirs");
    assert.equal(shippedChange(null, "b", ["a"]), "same");
    assert.equal(shippedChange(null, "b", [], { addIfMissing: true }), "added");
    assert.equal(shippedChange("a", null, ["a"]), "same");
    assert.deepEqual(gitignoreMissing("dist/\n*.log\n", "dist/\n# a comment\n\n*.log\ntry/\n"), ["try/"]);
    assert.deepEqual(gitignoreMissing("", "a\n"), ["a"]);
  });

  // In the template itself only: each of those files as it is now must be recorded, or an update would take a world's
  // unchanged copy of it for the owner's own. `node scripts/record-shipped.mjs` records it.
  const isTemplate = (() => {
    try {
      return /PR0M3TH3AN\/nswp-world-template(\.git)?$/.test(execFileSync("git", ["-C", join(here, ".."), "remote", "get-url", "origin"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim());
    } catch {
      return false;
    }
  })();
  it("records the template's own README.md, src/index.html and items/README.md as they are now", { skip: !isTemplate && "only in the template's own repository" }, () => {
    const shipped = JSON.parse(readFileSync(join(here, "shipped.json"), "utf8"));
    for (const path of SHIPPED_FILES) {
      const now = blobOf(path, join(here, ".."));
      if (now) assert.ok(shipped[path]?.includes(now), `${path} as it is now isn't in scripts/shipped.json: run node scripts/record-shipped.mjs`);
    }
  });
});
