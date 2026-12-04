// Takes the newest NSWP kit into this world, from the template it was made from.
//
//   npm run update              take it in
//   npm run update -- --check   say whether a newer one is out, and change nothing
//
// A world carries its own copy of the kit: nothing loads it from anywhere else
// while the world runs. So a world's copy grows old, and this is how it is
// made new again. What comes in is a change to files in this folder, which you
// can read before you build and upload it. Nothing here builds, uploads or
// announces anything.
//
// What is replaced is what the template owns, and you were never meant to edit:
//
//   RULES.md                         the kit's rules, which an assistant reads first (AGENTS.md is yours)
//   vendor/                          the NSWP library, SDK and command-line tool
//   src/plumbing/                    what reads the arrival, draws the controls and runs the doors
//   scripts/                         these tools
//   .github/workflows/update-kit.yml the job that runs this for you
//
// What is yours is never touched: AGENTS.md, world.json, home.json, src/main.ts,
// src/scenes/, pictures/, sounds/. CLAUDE.md, README.md, src/index.html and items/README.md are replaced only
// while each is still the template's own, word for word (scripts/shipped.json lists every one the template has
// shipped): one you changed is yours, and the update says where the newest is. items/README.md is added where
// there is none. Lines the template's .gitignore has and yours doesn't are added at its end; none is taken away.
// package.json is yours too: only the versions of the tools the template needs are brought up to the template's.
//
// It leaves its changes in the folder, staged and not committed: commit them once `npm run check` passes.
//
// It needs git, and this folder to be a git repository. To take the kit from
// somewhere other than the template's own repository (a fork you trust), set
// NSWP_TEMPLATE to its address.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { blobOf, SHIPPED_FILES } from "./record-shipped.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const UPSTREAM = process.env.NSWP_TEMPLATE || "https://github.com/PR0M3TH3AN/nswp-world-template.git";
const BRANCH = process.env.NSWP_TEMPLATE_BRANCH || "main";
/** What the template owns. Everything else in the folder is the world's own. */
export const OWNED = ["RULES.md", "vendor", "src/plumbing", "scripts", ".github/workflows/update-kit.yml"];
/**
 * Every CLAUDE.md the template has shipped, word for word: one of these is still the template's, and an update may
 * replace it with the newest. Anything else is the owner's, and is left as it is.
 */
export const TEMPLATE_CLAUDE = [
  "# CLAUDE\n\nRead [`AGENTS.md`](AGENTS.md). It is the single set of instructions for this\nfolder, and nothing here adds to it.\n",
];
/** What an update does with this world's CLAUDE.md: "same" (nothing to do), "replaced" (it was the template's own), or "theirs" (the owner's own, left). */
export function claudeChange(mine, theirs) {
  if (theirs === null || mine === theirs) return "same";
  return mine === null || TEMPLATE_CLAUDE.includes(mine) ? "replaced" : "theirs";
}
/**
 * What an update does with one of the files a world gets from the template once (README.md, src/index.html,
 * items/README.md): "same" (nothing to do), "replaced" (it was still the template's own, word for word), "added" (it
 * wasn't there, and is one an update adds), or "theirs" (the owner's own, left as it is).
 */
export function shippedChange(mineBlob, theirBlob, shippedBlobs, { addIfMissing = false } = {}) {
  if (!theirBlob || mineBlob === theirBlob) return "same";
  if (mineBlob === null) return addIfMissing ? "added" : "same";
  return (shippedBlobs ?? []).includes(mineBlob) ? "replaced" : "theirs";
}
/** What an update says of each of those files. */
export function shippedNotes(changes, upstream = "https://github.com/PR0M3TH3AN/nswp-world-template") {
  const web = upstream.replace(/\.git$/, "");
  return Object.entries(changes).flatMap(([path, change]) =>
    change === "replaced" ? [`- \`${path}\` was still the template's own, so it is the newest.`]
    : change === "added" ? [`- \`${path}\` is new: the template's, saying what the folder is for.`]
    : change === "theirs" ? [`- Your \`${path}\` is your own, so it was left as it is. The template's newest, to compare: ${web}/blob/main/${path}`]
    : [],
  );
}
/** The lines of the template's .gitignore that this world's lacks, in the template's order. Blank lines and comments aren't counted. */
export function gitignoreMissing(mine, theirs) {
  const have = new Set((mine ?? "").split("\n").map((l) => l.trim()));
  return (theirs ?? "").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && !have.has(l));
}
/** What an update says of the kit's rules and CLAUDE.md: once, when it brought RULES.md in, and of CLAUDE.md each time it acts. */
export function rulesNotes(hadRules, claude) {
  return [
    ...(hadRules ? [] : ["- This world's AGENTS.md has the kit's rules as they were. They are in RULES.md now, and RULES.md wins wherever the two differ. Your AGENTS.md was left as it is."]),
    ...(claude === "replaced" ? ["- `CLAUDE.md` was still the template's own, so it is the newest: read `RULES.md`, then `AGENTS.md`."] : []),
    ...(claude === "theirs" && !hadRules ? ["- Your `CLAUDE.md` is your own, so it was left as it is: add `Read RULES.md first.` at its top."] : []),
  ];
}
const checkOnly = process.argv.includes("--check");

const git = (...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const tryGit = (...args) => {
  try {
    return git(...args);
  } catch {
    return null;
  }
};
const stop = (message) => {
  console.error(message);
  process.exit(1);
};

/** The kit's version, read out of the library's own file. A kit from before it said so has none. */
export const kitIn = (text) => /KIT_VERSION\s*=\s*"(\d+\.\d+\.\d+)"/.exec(text ?? "")?.[1] ?? null;
const said = (version) => version ?? "one from before kits said their version (0.20.0 or older)";

/** What changed in the tools the template needs, as [name, from, to]. Only ever towards what the template has. */
export function toolChanges(mine, theirs) {
  const out = [];
  for (const group of ["devDependencies", "optionalDependencies"]) {
    for (const [name, version] of Object.entries(theirs[group] ?? {})) {
      const have = mine[group]?.[name];
      if (have !== version) out.push([group, name, have ?? null, version]);
    }
  }
  return out;
}
/** Commands the template has that this world's package.json doesn't yet. A command the owner has is never changed. */
export function newCommands(mine, theirs) {
  return Object.entries(theirs.scripts ?? {}).filter(([name]) => !(name in (mine.scripts ?? {})));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (tryGit("rev-parse", "--is-inside-work-tree") !== "true") stop("This folder isn't a git repository, so there is nothing to compare a newer kit with.\nRun: git init && git add -A && git commit -m \"My world\"   and try again.");

  // The newest template, fetched and not merged: nothing of this world's changes until the files are copied below.
  try {
    git("fetch", "--quiet", "--depth", "1", UPSTREAM, BRANCH);
  } catch (err) {
    stop(`Couldn't reach the template at ${UPSTREAM}.\n${String(err.stderr ?? err.message ?? err).trim().split("\n").pop()}`);
  }
  const theirs = git("rev-parse", "FETCH_HEAD");
  const mineKit = kitIn(existsSync(join(root, "vendor/nswp/nswp-core.js")) ? readFileSync(join(root, "vendor/nswp/nswp-core.js"), "utf8") : "");
  const theirKit = kitIn(tryGit("show", "FETCH_HEAD:vendor/nswp/nswp-core.js"));
  // The same files already, as they are in this folder (committed or not)? Then there is nothing to take, whatever the
  // versions say. Compared with the folder, not the last commit: straight after an update that isn't committed yet,
  // the template and the world are the same, and nothing reads as newer (the stranger's walk, stage B, stop 3).
  const differs = tryGit("diff", "--quiet", "FETCH_HEAD", "--", ...OWNED) === null;

  /**
   * The files a world gets from the template once, and its .gitignore: brought on every update, the kit's files
   * newer or not, so a world whose kit is current still gets them (the stranger's walk, stage B, stops 1 and 2).
   */
  const bringOnce = () => {
    // The files a world gets from the template once: each replaced only while it is still the template's own, word for
    // word, by the newest list of every one the template has shipped (the stranger's walk, stage B, stops 1 and 2).
    let shipped = {};
    try {
      shipped = JSON.parse(git("show", "FETCH_HEAD:scripts/shipped.json"));
    } catch {
      /* a template from before the list: nothing is replaced */
    }
    const shippedChanges = {};
    for (const path of SHIPPED_FILES) {
      const change = shippedChange(blobOf(path, root), tryGit("rev-parse", `FETCH_HEAD:${path}`), shipped[path], { addIfMissing: path === "items/README.md" });
      if (change === "replaced" || change === "added") git("checkout", "FETCH_HEAD", "--", path);
      shippedChanges[path] = change;
    }
    // .gitignore: the template's lines this world lacks, added at its end. None of the world's is taken away.
    const ignoreAt = join(root, ".gitignore");
    const ignoreMissing = gitignoreMissing(existsSync(ignoreAt) ? readFileSync(ignoreAt, "utf8") : "", tryGit("show", "FETCH_HEAD:.gitignore"));
    if (ignoreMissing.length) {
      const had = existsSync(ignoreAt) ? readFileSync(ignoreAt, "utf8") : "";
      writeFileSync(ignoreAt, `${had}${had && !had.endsWith("\n") ? "\n" : ""}${ignoreMissing.join("\n")}\n`);
    }
    return [
      ...shippedNotes(shippedChanges, UPSTREAM),
      ...(ignoreMissing.length ? [`- \`.gitignore\`: the template's ${ignoreMissing.map((l) => `\`${l}\``).join(", ")} added. Nothing of yours was taken away.`] : []),
    ];
  };
  if (!differs && !checkOnly) {
    const once = bringOnce();
    if (once.length) {
      console.log([`Your kit (${said(mineKit)}) is the template's. From the template's own files:`, "", ...once, "", "These changes are staged and not committed. Commit them once `npm run check` passes."].join("\n"));
      process.exit(0);
    }
  }
  if (!differs) {
    const staged = git("status", "--porcelain", "--", ...OWNED);
    console.log(`Up to date: this world has kit ${said(mineKit)}, and so does the template.${staged ? "\nIts last update isn't committed yet: commit it once `npm run check` passes." : ""}`);
    process.exit(0);
  }
  if (checkOnly) {
    console.log(mineKit && mineKit === theirKit
      ? `The template has changes to its own files since this world's copy, at the same kit (${mineKit}).\nRun  npm run update  to take them in. Your world's own files are left alone.`
      : `A newer kit is out.\n  This world: ${said(mineKit)}\n  The template: ${said(theirKit)}\nRun  npm run update  to take it in. Your world's own files are left alone.`);
    process.exit(0);
  }

  // Nothing of the owner's is ever overwritten unseen: what would be replaced must be as it was last committed.
  const dirty = git("status", "--porcelain", "--", ...OWNED);
  if (dirty) stop(`These would be replaced, and have changes that aren't committed:\n${dirty}\nCommit them or put them back (git checkout -- <path>), then run this again.`);

  // Whether the kit's rules were here before: a world from before RULES.md is told once what it is.
  const hadRules = existsSync(join(root, "RULES.md"));
  for (const path of OWNED) {
    tryGit("rm", "-r", "-q", "--ignore-unmatch", "--", path);
    if (tryGit("cat-file", "-e", `FETCH_HEAD:${path}`) !== null) git("checkout", "FETCH_HEAD", "--", path);
  }
  // CLAUDE.md, only while it is still the template's own word for word. Read untrimmed: a file's last line counts.
  const claudeAt = join(root, "CLAUDE.md");
  let theirClaude = null;
  try {
    theirClaude = execFileSync("git", ["-C", root, "show", "FETCH_HEAD:CLAUDE.md"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    /* a template with none */
  }
  const claude = claudeChange(existsSync(claudeAt) ? readFileSync(claudeAt, "utf8") : null, theirClaude);
  if (claude === "replaced") writeFileSync(claudeAt, theirClaude);
  const once = bringOnce();


  // The tools the template needs, at the versions it needs them. Everything else in package.json is the world's.
  const pkgPath = join(root, "package.json");
  const mine = JSON.parse(readFileSync(pkgPath, "utf8"));
  const upstream = JSON.parse(git("show", "FETCH_HEAD:package.json"));
  const tools = toolChanges(mine, upstream);
  const commands = newCommands(mine, upstream);
  for (const [group, name, , version] of tools) (mine[group] ??= {})[name] = version;
  for (const [name, command] of commands) (mine.scripts ??= {})[name] = command;
  if (tools.length || commands.length) writeFileSync(pkgPath, `${JSON.stringify(mine, null, 2)}\n`);

  const notes = [
    `This takes in the NSWP kit from the template (${UPSTREAM}, ${theirs.slice(0, 7)}).`,
    "",
    `- The kit: ${said(mineKit)} → ${said(theirKit)}`,
    "- Replaced: `RULES.md` (the kit's rules), `vendor/`, `src/plumbing/`, `scripts/` and the update job. Nothing of the world's own was touched.",
    ...rulesNotes(hadRules, claude),
    ...once,
    ...tools.map(([, name, from, to]) => `- A tool the template needs: \`${name}\` ${from ?? "(new)"} → ${to}`),
    ...commands.map(([name]) => `- A new command: \`npm run ${name}\``),
    "",
    "What changed in each version is in the protocol's changelog: https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/CHANGELOG.md",
    "",
    // One next step, the same here and in the last line (the stranger's walk, stage B, stop 10): by hand there is
    // nothing to merge, and the weekly job's pull request is merged once the same check passes.
    `Next: ${tools.length ? "`npm install`, then " : ""}\`npm run check\`, and look at the world. Nothing was built, uploaded or announced by this.`,
    "",
    "These changes are staged and not committed. Commit them once `npm run check` passes: `git commit -m \"Kit " + (theirKit ?? "update") + "\"` (from the weekly job, merge its pull request then). Then build and upload as usual.",
  ].join("\n");
  if (process.env.NSWP_UPDATE_NOTES) writeFileSync(process.env.NSWP_UPDATE_NOTES, `${notes}\n`);
  console.log(`${notes}\n`);
  console.log(tools.length ? "Next: npm install, then npm run check, then commit." : "Next: npm run check, then commit.");
}
