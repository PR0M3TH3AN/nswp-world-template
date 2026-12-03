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
import { claudeChange, OWNED, rulesNotes, TEMPLATE_CLAUDE } from "./update.mjs";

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
    "package.json": JSON.stringify({ name: "t", scripts: { update: "node scripts/update.mjs" } }),
  });
/** A world made before RULES.md: the kit's rules in its AGENTS.md, and a CLAUDE.md as given. */
const world = (claude) =>
  repo(`world-${Math.random().toString(36).slice(2)}`, {
    "AGENTS.md": OLD_AGENTS,
    ...(claude === null ? {} : { "CLAUDE.md": claude }),
    "scripts/update.mjs": readFileSync(join(here, "update.mjs"), "utf8"),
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
