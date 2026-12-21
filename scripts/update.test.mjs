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
import { claudeChange, gitignoreMissing, OWN_LINE, OWNED, ownLinesFate, rulesChanged, rulesNotes, shippedChange, TEMPLATE_CLAUDE, UPDATE_TOOK } from "./update.mjs";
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
    assert.match(ran.stdout, /Next, in this order:\n  1\. npm run check\n  2\. Look at the world\.\n  3\. Commit what the update changed \(it is staged, not committed\): git commit -m "Kit update"/);
    // Said once: no second "Next" line after it.
    assert.equal(ran.stdout.match(/Next/g).length, 1);
    const check = spawnSync(process.execPath, [join(mine, "scripts", "update.mjs"), "--check"], { encoding: "utf8", env: { ...process.env, NSWP_TEMPLATE: from, NSWP_TEMPLATE_BRANCH: "main" } });
    assert.equal(check.status, 0, check.stderr);
    assert.match(check.stdout, /Up to date/);
    assert.match(check.stdout, /isn't committed yet: run `npm run check`, then commit it/);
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

// The stranger's walk, 0.125.0 to 0.128.0, in The Tide Clock: a world left as the last update left it, updated again.
describe("an update after one that isn't committed yet, and what it says", () => {
  const T = ["-c", "user.name=t", "-c", "user.email=t@example.invalid"];
  const scripts = { "scripts/update.mjs": readFileSync(join(here, "update.mjs"), "utf8"), "scripts/record-shipped.mjs": readFileSync(join(here, "record-shipped.mjs"), "utf8") };
  const RULES_1 = "# The kit's rules\n\nThe kit's rules.\n\n## Doors\n\nEvery way out is a portal.\n\n## Keys\n\nNever ask for a key.\n";
  const RULES_2 = "# The kit's rules\n\nThe kit's rules.\n\n## Doors\n\nEvery way out is a portal.\n\n## Keys\n\nNever ask for a key, nor hold one.\n\n## Updating the kit\n\nCommit what an update changed.\n";
  const tpl = () => repo(`tpl2-${Math.random().toString(36).slice(2)}`, { "RULES.md": RULES_1, "vendor/nswp/nswp-core.js": 'const KIT_VERSION = "0.127.0";\n', ...scripts, "package.json": JSON.stringify({ name: "t", scripts: {} }) });
  const newer = (from, files) => {
    for (const [path, text] of Object.entries(files)) writeFileSync(join(from, path), text);
    git(from, ...T, "commit", "-q", "-am", "newer");
  };
  const worldNow = () => repo(`w2-${Math.random().toString(36).slice(2)}`, { "RULES.md": "# rules\n", ...scripts, "package.json": JSON.stringify({ name: "mine", scripts: {} }) });
  const run = (dir, from, args = [], env = {}) => spawnSync(process.execPath, [join(dir, "scripts", "update.mjs"), ...args], { encoding: "utf8", env: { ...process.env, NSWP_TEMPLATE: from, NSWP_TEMPLATE_BRANCH: "main", ...env } });

  it("goes on over its own last output, not committed yet, and remembers which template commit it took", () => {
    const from = tpl();
    const mine = worldNow();
    const first = run(mine, from);
    assert.equal(first.status, 0, first.stderr);
    assert.equal(git(mine, "config", "--get", UPDATE_TOOK).trim(), git(from, "rev-parse", "HEAD").trim());
    // Not committed; the template moves on; updated again.
    newer(from, { "RULES.md": RULES_2, "vendor/nswp/nswp-core.js": 'const KIT_VERSION = "0.128.0";\n' });
    const second = run(mine, from);
    assert.equal(second.status, 0, second.stderr);
    assert.equal(readFileSync(join(mine, "RULES.md"), "utf8"), RULES_2);
    assert.match(second.stdout, /The kit: 0\.127\.0 → 0\.128\.0/);
    // The rules that are new or changed are named.
    assert.match(second.stdout, /`RULES\.md` has new or changed rules: "Keys", "Updating the kit"\. Read them before you go on: they win over AGENTS\.md\./);
    assert.equal(git(mine, "config", "--get", UPDATE_TOOK).trim(), git(from, "rev-parse", "HEAD").trim());
  });

  it("still stops where something was changed after it, and says a way back that works for staged files", () => {
    const from = tpl();
    const mine = worldNow();
    assert.equal(run(mine, from).status, 0);
    writeFileSync(join(mine, "RULES.md"), `${readFileSync(join(mine, "RULES.md"), "utf8")}\nMy own line.\n`);
    newer(from, { "RULES.md": RULES_2 });
    const stopped = run(mine, from);
    assert.equal(stopped.status, 1);
    assert.match(stopped.stderr, /These would be replaced, and have changes that aren't committed:/);
    assert.match(stopped.stderr, /Commit them \(git commit\), or put them back as they were last committed \(git checkout HEAD -- <path>\)/);
    // The way back it says does put a staged file back.
    git(mine, "checkout", "HEAD", "--", "RULES.md");
    assert.equal(readFileSync(join(mine, "RULES.md"), "utf8"), "# rules\n");
    // Staged by hand too: not the update's own output, so it stops.
    const other = worldNow();
    assert.equal(run(other, from).status, 0);
    writeFileSync(join(other, "RULES.md"), "# rules, mine\n");
    git(other, "add", "RULES.md");
    newer(from, { "RULES.md": `${RULES_2}\n## More\n\nMore.\n` });
    assert.equal(run(other, from).status, 1);
  });

  it("speaks to a person at a terminal, and to whoever reads the weekly job's pull request, each once", () => {
    const from = tpl();
    const mine = worldNow();
    const notesAt = join(mine, "..", `notes-${Math.random().toString(36).slice(2)}.md`);
    const ran = run(mine, from, [], { NSWP_UPDATE_NOTES: notesAt });
    assert.equal(ran.status, 0, ran.stderr);
    assert.match(ran.stdout, /Next, in this order:/);
    assert.doesNotMatch(ran.stdout, /Before merging|merge this pull request/);
    const forPr = readFileSync(notesAt, "utf8");
    assert.match(forPr, /The weekly job ran `npm install` and `npm run check` on this, and they passed\. Look at the world, then merge this pull request\./);
    assert.doesNotMatch(forPr, /Next, in this order|git commit/);
  });

  it("--check says 0 to a person always, and with --exit-code 10 where there is something to take in", () => {
    const from = tpl();
    const mine = worldNow();
    assert.equal(run(mine, from).status, 0);
    git(mine, ...T, "commit", "-q", "-m", "kit");
    assert.equal(run(mine, from, ["--check", "--exit-code"]).status, 0);
    newer(from, { "vendor/nswp/nswp-core.js": 'const KIT_VERSION = "0.128.0";\n' });
    const person = run(mine, from, ["--check"]);
    assert.equal(person.status, 0);
    assert.match(person.stdout, /A newer kit is out/);
    assert.equal(run(mine, from, ["--check", "--exit-code"]).status, 10);
  });

  it("names the parts of the rules that are new or changed, by their headings", () => {
    assert.deepEqual(rulesChanged(RULES_1, RULES_1), []);
    assert.deepEqual(rulesChanged(RULES_1, RULES_2), ["Keys", "Updating the kit"]);
    assert.deepEqual(rulesChanged("# R\n\nOld opening.\n", "# R\n\nNew opening.\n"), ["the opening"]);
    assert.deepEqual(rulesNotes(true, "same", ["Keys"]), ['- `RULES.md` has new or changed rules: "Keys". Read them before you go on: they win over AGENTS.md.']);
    assert.deepEqual(rulesNotes(true, "same", []), []);
  });
});

describe("a world in a folder of a bigger repository", () => {
  // The Agent Playground is worlds/playground in nswp-agents (2026-12-21): its update stopped at its first
  // `git checkout FETCH_HEAD -- RULES.md`, which looked for worlds/playground/RULES.md in the template.
  const T = ["-c", "user.name=t", "-c", "user.email=t@example.invalid"];
  const scripts = { "scripts/update.mjs": readFileSync(join(here, "update.mjs"), "utf8"), "scripts/record-shipped.mjs": readFileSync(join(here, "record-shipped.mjs"), "utf8") };
  const run = (dir, from, args = []) => spawnSync(process.execPath, [join(dir, "scripts", "update.mjs"), ...args], { encoding: "utf8", env: { ...process.env, NSWP_TEMPLATE: from, NSWP_TEMPLATE_BRANCH: "main" } });

  it("takes the template's files into the folder, stages them there, says it is up to date after, and goes on over its own output", () => {
    const from = repo(`tpl3-${Math.random().toString(36).slice(2)}`, {
      "RULES.md": "# The kit's rules\n\nEvery way out is a portal.\n",
      "vendor/nswp/nswp-core.js": 'const KIT_VERSION = "0.170.1";\n',
      "src/plumbing/run.js": "export const run = 1;\n",
      "items/README.md": "# Items\n",
      ...scripts,
      "package.json": JSON.stringify({ name: "t", scripts: {} }),
    });
    const big = repo(`big-${Math.random().toString(36).slice(2)}`, {
      "README.md": "# A bigger project\n",
      "worlds/playground/RULES.md": "# old rules\n",
      "worlds/playground/vendor/nswp/nswp-core.js": 'const KIT_VERSION = "0.170.0";\n',
      "worlds/playground/vendor/nswp/gone.js": "// the template has no such file any more\n",
      ...Object.fromEntries(Object.entries(scripts).map(([path, text]) => [`worlds/playground/${path}`, text])),
      "worlds/playground/package.json": JSON.stringify({ name: "playground", scripts: {} }),
    });
    const mine = join(big, "worlds", "playground");

    const first = run(mine, from);
    assert.equal(first.status, 0, first.stderr);
    assert.match(first.stdout, /The kit: 0\.170\.0 → 0\.170\.1/);
    assert.equal(readFileSync(join(mine, "RULES.md"), "utf8"), "# The kit's rules\n\nEvery way out is a portal.\n");
    assert.equal(readFileSync(join(mine, "src/plumbing/run.js"), "utf8"), "export const run = 1;\n");
    assert.equal(readFileSync(join(mine, "items/README.md"), "utf8"), "# Items\n");
    assert.ok(!existsSync(join(mine, "vendor/nswp/gone.js")), "what the template no longer has is gone");
    // Nothing at the bigger repository's top, and every change staged in the folder.
    for (const path of ["RULES.md", "vendor", "src", "items", "scripts"]) assert.ok(!existsSync(join(big, path)), `${path} at the top`);
    const status = git(big, "status", "--porcelain").split("\n").filter(Boolean);
    assert.ok(status.length > 0);
    for (const line of status) assert.match(line, /^[AMDR]  worlds\/playground\//, line);

    // Straight after, not committed: up to date.
    const check = run(mine, from, ["--check"]);
    assert.equal(check.status, 0, check.stderr);
    assert.match(check.stdout, /Up to date: this world has kit 0\.170\.1/);

    // The template moves on; the uncommitted update is known as its own, and gone over.
    writeFileSync(join(from, "vendor/nswp/nswp-core.js"), 'const KIT_VERSION = "0.171.0";\n');
    git(from, ...T, "commit", "-q", "-am", "newer");
    const second = run(mine, from);
    assert.equal(second.status, 0, second.stderr);
    assert.match(second.stdout, /The kit: 0\.170\.1 → 0\.171\.0/);
    assert.equal(readFileSync(join(mine, "vendor/nswp/nswp-core.js"), "utf8"), 'const KIT_VERSION = "0.171.0";\n');

    // Committed, then a change of the world's own to what the template owns still stops it.
    git(big, ...T, "commit", "-q", "-m", "kit");
    assert.match(run(mine, from, ["--check"]).stdout, /Up to date/);
    writeFileSync(join(mine, "RULES.md"), "# mine\n");
    writeFileSync(join(from, "RULES.md"), "# The kit's rules, newer\n");
    git(from, ...T, "commit", "-q", "-am", "newer rules");
    const stopped = run(mine, from);
    assert.equal(stopped.status, 1);
    assert.match(stopped.stderr, /These would be replaced/);
  });
});

describe("a world's own lines in the template's files, marked // world:", () => {
  // The Agent Playground (2026-12-21): an update replaced scripts/ whole, and its own lines in scripts/lib.mjs (its build
  // hooks) went with it. npm run check passed; only its deploy check saw the build was wrong.
  const T = ["-c", "user.name=t", "-c", "user.email=t@example.invalid"];
  const scripts = { "scripts/update.mjs": readFileSync(join(here, "update.mjs"), "utf8"), "scripts/record-shipped.mjs": readFileSync(join(here, "record-shipped.mjs"), "utf8") };
  const run = (dir, from, args = []) => spawnSync(process.execPath, [join(dir, "scripts", "update.mjs"), ...args], { encoding: "utf8", env: { ...process.env, NSWP_TEMPLATE: from, NSWP_TEMPLATE_BRANCH: "main" } });
  const LIB = "// Shared by the scripts.\nimport { build } from \"esbuild\";\n\nfunction options(dev) {\n  return {\n    bundle: true,\n  };\n}\n\nexport const done = 1;\n";
  const MINE = "// world: this world's own additions to the build.\nimport { own } from \"../own-build.mjs\";\n// Shared by the scripts.\nimport { build } from \"esbuild\";\n\nfunction options(dev) {\n  // world: its own aliases.\n  return own({\n    bundle: true,\n  });\n}\n\nexport const done = 1;\n";
  const commit = (dir, message) => {
    git(dir, ...T, "add", "-A");
    git(dir, ...T, "commit", "-q", "-m", message);
  };
  const files = (kit, lib) => ({ "RULES.md": "# The kit's rules\n", "vendor/nswp/nswp-core.js": `const KIT_VERSION = "${kit}";\n`, "scripts/lib.mjs": lib, ...scripts, "package.json": JSON.stringify({ name: "t", scripts: {} }) });
  /** A template, and a world that took it and then added its own lines (at the top, or in `folder` of a bigger repository). */
  const setUp = (folder = "") => {
    const from = repo(`tpl4-${Math.random().toString(36).slice(2)}`, files("0.170.1", LIB));
    const big = repo(`own-${Math.random().toString(36).slice(2)}`, Object.fromEntries(Object.entries({ ...files("0.170.1", LIB), "package.json": JSON.stringify({ name: "mine", scripts: {} }) }).map(([p, text]) => [`${folder}${p}`, text])));
    const mine = join(big, folder);
    writeFileSync(join(mine, "scripts/lib.mjs"), MINE);
    writeFileSync(join(mine, "scripts/own-check.mjs"), "// world: a check of this world's own.\nexport const mine = true;\n");
    commit(big, "Its own lines");
    return { from, big, mine };
  };
  const newer = (from, kit, lib) => {
    writeFileSync(join(from, "vendor/nswp/nswp-core.js"), `const KIT_VERSION = "${kit}";\n`);
    writeFileSync(join(from, "scripts/lib.mjs"), lib);
    commit(from, "newer");
  };

  for (const folder of ["", "worlds/playground/"]) {
    it(`keeps them, merged with the template's newest${folder ? ", in a folder of a bigger repository" : ""}; a file of its own too; and is up to date after`, () => {
      const { from, big, mine } = setUp(folder);
      newer(from, "0.171.0", LIB.replace("export const done = 1;", "export const done = 2;"));
      const out = run(mine, from);
      assert.equal(out.status, 0, out.stderr);
      assert.match(out.stdout, /The kit: 0\.170\.1 → 0\.171\.0/);
      assert.match(out.stdout, /Your own lines \(marked `\/\/ world:`\) were kept in `scripts\/lib\.mjs`, `scripts\/own-check\.mjs`, merged with the template's newest\./);
      assert.equal(readFileSync(join(mine, "scripts/lib.mjs"), "utf8"), MINE.replace("export const done = 1;", "export const done = 2;"));
      assert.equal(readFileSync(join(mine, "scripts/own-check.mjs"), "utf8"), "// world: a check of this world's own.\nexport const mine = true;\n");
      assert.equal(readFileSync(join(mine, "vendor/nswp/nswp-core.js"), "utf8"), 'const KIT_VERSION = "0.171.0";\n');
      // All of it staged, nothing left unstaged.
      for (const line of git(big, "status", "--porcelain").split("\n").filter(Boolean)) assert.match(line, /^[AMD]  /, line);
      // Not committed, then committed: up to date both times, and an update then changes nothing.
      assert.match(run(mine, from, ["--check"]).stdout, /Up to date/);
      commit(big, "Kit 0.171.0");
      assert.match(run(mine, from, ["--check"]).stdout, /Up to date/);
      const again = run(mine, from);
      assert.equal(again.status, 0, again.stderr);
      assert.equal(git(big, "status", "--porcelain"), "");
    });
  }

  it("goes on over its own output, not committed yet, carrying the lines again", () => {
    const { from, mine } = setUp();
    newer(from, "0.171.0", LIB.replace("export const done = 1;", "export const done = 2;"));
    assert.equal(run(mine, from).status, 0);
    newer(from, "0.172.0", LIB.replace("export const done = 1;", "export const done = 3;"));
    const second = run(mine, from);
    assert.equal(second.status, 0, second.stderr);
    assert.equal(readFileSync(join(mine, "scripts/lib.mjs"), "utf8"), MINE.replace("export const done = 1;", "export const done = 3;"));
  });

  it("stops, changing nothing, where the template changed the same lines, and says what to do", () => {
    const { from, big, mine } = setUp();
    newer(from, "0.171.0", LIB.replace("    bundle: true,\n  };", "    bundle: true,\n    splitting: true,\n  };"));
    const out = run(mine, from);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /lines of your own \(marked \/\/ world:\) that this update can't carry over by itself, so it changed nothing:\n  scripts\/lib\.mjs: the template changed the same lines\n/);
    assert.match(out.stderr, /Take your lines out of them and commit, run this again, then put your lines back/);
    assert.equal(git(big, "status", "--porcelain"), "");
    assert.equal(readFileSync(join(mine, "scripts/lib.mjs"), "utf8"), MINE);
  });

  it("stops where there is no copy of the template's from before the lines, and --check says there is something to take in", () => {
    const from = repo(`tpl5-${Math.random().toString(36).slice(2)}`, files("0.170.1", LIB));
    const mine = repo(`own5-${Math.random().toString(36).slice(2)}`, { ...files("0.170.1", MINE), "package.json": JSON.stringify({ name: "mine", scripts: {} }) });
    newer(from, "0.170.1", LIB.replace("export const done = 1;", "export const done = 2;"));
    assert.match(run(mine, from, ["--check"]).stdout, /The template has changes to its own files/);
    const out = run(mine, from);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /scripts\/lib\.mjs: there is no copy of the template's from before your lines to tell them apart by/);
    assert.equal(git(mine, "status", "--porcelain"), "");
  });

  it("knows a marked line, and decides each file", () => {
    assert.ok(OWN_LINE.test("a\n  // world: mine\nb"));
    assert.ok(OWN_LINE.test("//world: mine"));
    assert.ok(!OWN_LINE.test("const s = \"// world: not a comment\";"));
    assert.ok(!OWN_LINE.test("// the world: a comment of the template's"));
    const merge = (ours, before, theirs) => (before === "b" ? `${ours}+${theirs}` : null);
    assert.deepEqual(ownLinesFate("o", null, null, merge), { keep: "o", how: "yours" });
    assert.deepEqual(ownLinesFate("o", "b", null, merge), { problem: "the template no longer has this file" });
    assert.deepEqual(ownLinesFate("o", null, "t", merge), { problem: "there is no copy of the template's from before your lines to tell them apart by" });
    assert.deepEqual(ownLinesFate("o", "t", "t", merge), { keep: "o", how: "same" });
    assert.deepEqual(ownLinesFate("o", "b", "t", merge), { keep: "o+t", how: "merged" });
    assert.deepEqual(ownLinesFate("o", "x", "t", merge), { problem: "the template changed the same lines" });
  });
});
