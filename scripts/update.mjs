// Takes the newest NSWP kit into this world, from the template it was made from.
//
//   npm run update              take it in
//   npm run update -- --check   say whether a newer one is out, and change nothing
//   node scripts/update.mjs --check --exit-code
//                               the same, and for a script: exit 10 where there is something to take in, 0 where
//                               not (npm would wrap any exit but 0 in an error, so a person's --check always says 0)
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
//   vendor/                          the NSWP library, SDK and command-line tool, and the guide's pages
//   src/plumbing/                    what reads the arrival, draws the controls and runs the doors
//   scripts/                         these tools
//   .github/workflows/update-kit.yml the job that runs this for you
//
// What is yours is never touched: AGENTS.md, world.json, home.json, src/main.ts,
// src/scenes/, pictures/, sounds/. CLAUDE.md, README.md, src/index.html and items/README.md are replaced only
// while each is still the template's own, word for word (scripts/shipped.json lists every one the template has
// shipped): one you changed is yours, and the update says where the newest is. items/README.md is added where
// there is none. Lines the template's .gitignore has and yours doesn't are added at its end; none is taken away.
// tsconfig.json is yours: an entry of the kit it doesn't name yet gets its line, so a scene can import it.
// package.json is yours too: only the versions of the tools the template needs are brought up to the template's.
//
// It leaves its changes in the folder, staged and not committed: commit them once `npm run check` passes. It
// remembers which of the template's commits it took, in this repository's own git settings (`nswp.updateTook`, nothing
// in the folder), so that the next update can tell its own uncommitted changes from yours and go on over them.
//
// It needs git, and this folder to be a git repository. To take the kit from
// somewhere other than the template's own repository (a fork you trust), set
// NSWP_TEMPLATE to its address.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { blobOf, SHIPPED_FILES } from "./record-shipped.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const UPSTREAM = process.env.NSWP_TEMPLATE || "https://github.com/PR0M3TH3AN/nswp-world-template.git";
const BRANCH = process.env.NSWP_TEMPLATE_BRANCH || "main";
/** What the template owns. Everything else in the folder is the world's own. */
export const OWNED = ["RULES.md", "vendor", "src/plumbing", "scripts", ".github/workflows/update-kit.yml"];
/**
 * A line of the world's own in a file the template owns: `// world:` at its start, as a comment. A file with one keeps
 * the world's changes through an update: they are merged with the template's newest (the Agent Playground,
 * 2026-12-21: an update replaced scripts/ whole, and its build hooks in scripts/lib.mjs went with it, unseen).
 */
export const OWN_LINE = /^[ \t]*\/\/[ \t]*world:/m;
/**
 * What an update does with a file of the template's that has lines of the world's own (`OWN_LINE`), given the world's
 * copy, the template's from before those lines (`before`, or null where none is known), the template's newest
 * (`theirs`, or null where it has none), and a three-way merge (`merge(ours, before, theirs)`, the merged text or null
 * where the same lines changed on both sides). Says `{ keep }`, the text to keep, or `{ problem }`, why it can't.
 */
export function ownLinesFate(ours, before, theirs, merge) {
  if (theirs === null) return before === null ? { keep: ours, how: "yours" } : { problem: "the template no longer has this file" };
  if (before === null) return { problem: "there is no copy of the template's from before your lines to tell them apart by" };
  if (theirs === before) return { keep: ours, how: "same" };
  const merged = merge(ours, before, theirs);
  return merged === null ? { problem: "the template changed the same lines" } : { keep: merged, how: merged === ours ? "same" : "merged" };
}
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
/**
 * This world's tsconfig.json with a line for every entry of the kit the template's names and it doesn't, after the last
 * one it has, so that a scene may import it: `{ text, added }`. Nothing else in it changes, and where its lines aren't
 * as the template wrote them, nothing does. The page itself doesn't need them.
 */
export function kitPathsAdded(mine, theirs) {
  const line = /^([ \t]*)"(nswp-sdk\/[a-z-]+)"[ \t]*:[ \t]*(\[[^\]\n]*\])[ \t]*,?[ \t]*$/gm;
  const have = [...(mine ?? "").matchAll(line)];
  const added = [...(theirs ?? "").matchAll(line)].filter(([, , name]) => !(mine ?? "").includes(`"${name}"`));
  if (!have.length || !added.length) return { text: mine, added: [] };
  const last = have.at(-1);
  const comma = /,\s*$/.test(last[0]);
  const lines = [last[0].replace(/[\s,]*$/, ""), ...added.map(([, , name, at]) => `${last[1]}"${name}": ${at}`)].join(",\n") + (comma ? "," : "");
  return { text: mine.slice(0, last.index) + lines + mine.slice(last.index + last[0].length), added: added.map(([, , name]) => name) };
}
/**
 * The parts of the kit's rules that are new or changed, by their headings, in the new file's order: a heading of two
 * or more #, and the lines under it. The part before the first such heading is "the opening".
 */
export function rulesChanged(old, now) {
  const parts = (text) => {
    const out = new Map();
    let name = "the opening";
    let body = [];
    for (const line of (text ?? "").split("\n")) {
      const m = /^#{2,}\s+(.*\S)\s*$/.exec(line);
      if (m) {
        out.set(name, body.join("\n").trim());
        name = m[1];
        body = [];
      } else body.push(line);
    }
    out.set(name, body.join("\n").trim());
    return out;
  };
  const before = parts(old);
  return [...parts(now)].filter(([name, body]) => before.get(name) !== body && (body || before.has(name))).map(([name]) => name);
}

/** What an update says of the kit's rules and CLAUDE.md: once, when it brought RULES.md in, and of CLAUDE.md each time it acts. */
export function rulesNotes(hadRules, claude, changed = []) {
  return [
    ...(hadRules ? [] : ["- This world's AGENTS.md has the kit's rules as they were. They are in RULES.md now, and RULES.md wins wherever the two differ. Your AGENTS.md was left as it is."]),
    // Rules that changed are named, so whoever runs the update (or an assistant) reads them before going on.
    ...(hadRules && changed.length ? [`- \`RULES.md\` has new or changed rules: ${changed.map((h) => `"${h}"`).join(", ")}. Read them before you go on: they win over AGENTS.md.`] : []),
    ...(claude === "replaced" ? ["- `CLAUDE.md` was still the template's own, so it is the newest: read `RULES.md`, then `AGENTS.md`."] : []),
    ...(claude === "theirs" && !hadRules ? ["- Your `CLAUDE.md` is your own, so it was left as it is: add `Read RULES.md first.` at its top."] : []),
  ];
}
const checkOnly = process.argv.includes("--check");
/** For a script: --check exits 10 where there is something to take in. */
const exitCode = process.argv.includes("--exit-code");
/** Where an update remembers the template commit it took: this repository's own git settings, nothing in the folder. */
export const UPDATE_TOOK = "nswp.updateTook";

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

  // Where this world is in its git repository: "" at the top, or a folder of a bigger one ("worlds/playground/" in
  // nswp-agents). The template's paths start at its own top, and this folder's at the world, so in a folder each of the
  // template's files is taken to its place here (the Agent Playground, 2026-12-21: `git checkout FETCH_HEAD -- RULES.md`
  // looked for worlds/playground/RULES.md in the template, and stopped).
  const prefix = tryGit("rev-parse", "--show-prefix") ?? "";
  /** The template's file or folder at `path`, written here and staged: what `git checkout FETCH_HEAD -- path` does at the top. */
  const take = (path) => {
    if (!prefix) return void git("checkout", "FETCH_HEAD", "--", path);
    const entries = git("ls-tree", "-r", "-z", "--full-tree", "FETCH_HEAD", "--", path).split("\0").filter(Boolean);
    const info = entries.map((line) => {
      const [about, at] = line.split("\t");
      const [mode, , object] = about.split(" ");
      return `${mode} ${object}\t${prefix}${at}\0`;
    });
    execFileSync("git", ["-C", root, "update-index", "-z", "--index-info"], { input: info.join(""), stdio: ["pipe", "pipe", "pipe"] });
    git("checkout", "--", path);
  };
  /**
   * Whether this folder's copies of what the template owns differ from the template's, committed or not. At the top,
   * `git diff FETCH_HEAD`. In a folder, the template's files are laid at this folder's place in an index of their own
   * and compared with the folder, and a file tracked here that the template hasn't is a difference too, as there.
   */
  const differsFromTemplate = () => {
    if (!prefix) return tryGit("diff", "--quiet", "FETCH_HEAD", "--", ...OWNED, ...notMarked) === null;
    const scratch = mkdtempSync(join(tmpdir(), "nswp-update-"));
    const env = { ...process.env, GIT_INDEX_FILE: join(scratch, "index") };
    const theirs = (...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env }).trim();
    try {
      theirs("read-tree", `--prefix=${prefix}`, "FETCH_HEAD");
      if (theirs("ls-files", "--", ...OWNED, ...notMarked) !== git("ls-files", "--", ...OWNED, ...notMarked)) return true;
      try {
        theirs("update-index", "-q", "--refresh");
      } catch {
        /* some differ: said below */
      }
      try {
        theirs("diff", "--quiet", "--", ...OWNED, ...notMarked);
        return false;
      } catch {
        return true;
      }
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  };

  // The files of the template's with lines of this world's own (`OWN_LINE`), as committed or staged here.
  const marked = git("ls-files", "-z", "--", ...OWNED)
    .split("\0")
    .filter(Boolean)
    .filter((path) => {
      const at = join(root, path);
      return existsSync(at) && statSync(at).isFile() && statSync(at).size < 4 << 20 && OWN_LINE.test(readFileSync(at, "utf8"));
    });
  const notMarked = marked.map((path) => `:(exclude)${path}`);
  /** A file's text at `spec` (`<commit>:<path>`), untrimmed, or null where there is none. */
  const textAt = (spec) => {
    const r = spawnSync("git", ["-C", root, "show", spec], { encoding: "utf8", maxBuffer: 64 << 20 });
    return r.status === 0 ? r.stdout : null;
  };
  /** Three texts merged as git does (`git merge-file`): the merged text, or null where the same lines changed on both sides. */
  const merge3 = (ours, before, theirs) => {
    const scratch = mkdtempSync(join(tmpdir(), "nswp-update-"));
    try {
      const [a, b, c] = ["ours", "before", "theirs"].map((name, i) => {
        writeFileSync(join(scratch, name), [ours, before, theirs][i]);
        return join(scratch, name);
      });
      const r = spawnSync("git", ["merge-file", "-p", "-L", "yours", "-L", "before", "-L", "template", a, b, c], { encoding: "utf8", maxBuffer: 64 << 20 });
      return r.status === 0 ? r.stdout : null;
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  };
  /**
   * The template's copy of a marked file from before this world's lines: the template commit the last update took, or
   * else the newest copy in this repository's own history with none of the world's lines in it (a world's lines added
   * after an update, as the playground's were).
   */
  const before = (path, took) => {
    const fromTook = took ? textAt(`${took}:${path}`) : null;
    if (fromTook !== null && !OWN_LINE.test(fromTook)) return fromTook;
    for (const commit of (tryGit("log", "--format=%H", "-n", "50", "--", path) ?? "").split("\n").filter(Boolean)) {
      const text = textAt(`${commit}:${prefix}${path}`);
      if (text !== null && !OWN_LINE.test(text)) return text;
    }
    return null;
  };

  /** Whether a file has nothing unstaged in it (or isn't there). */
  const quiet = (path) => tryGit("diff", "--quiet", "--", path) !== null;
  /**
   * Whether the uncommitted changes to what the template owns are this update's own last output, untouched: every one
   * staged, nothing changed or added since, and the template's files exactly as the commit it remembers taking has
   * them. Asked before the newest template is fetched, as finding that commit may fetch it too.
   */
  const ownLastOutput = (() => {
    const took = tryGit("config", "--get", UPDATE_TOOK);
    if (!took || !/^[0-9a-f]{40}$/.test(took)) return false;
    if (tryGit("diff", "--quiet", "--", ...OWNED) === null) return false;
    if (tryGit("ls-files", "--others", "--exclude-standard", "--", ...OWNED)) return false;
    if (tryGit("cat-file", "-e", `${took}^{commit}`) === null && tryGit("fetch", "--quiet", "--depth", "1", UPSTREAM, took) === null) return false;
    const staged = tryGit("write-tree");
    if (!staged) return false;
    // This folder's staged files beside the template's, from the repository's top, where both trees' paths start. A
    // file with the world's own lines is left out: it is merged again, whatever it is.
    const top = tryGit("rev-parse", "--show-toplevel");
    const folder = prefix ? `${staged}:${prefix.slice(0, -1)}` : staged;
    try {
      execFileSync("git", ["-C", top, "diff", "--quiet", took, folder, "--", ...OWNED, ...notMarked], { stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  })();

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
  // Each file with this world's own lines: what this update would keep of it.
  const took = tryGit("config", "--get", UPDATE_TOOK);
  const kept = marked.map((path) => ({ path, ...ownLinesFate(readFileSync(join(root, path), "utf8"), before(path, /^[0-9a-f]{40}$/.test(took ?? "") ? took : null), textAt(`FETCH_HEAD:${path}`), merge3) }));
  const differs = differsFromTemplate() || kept.some((k) => k.problem || k.how === "merged");

  /**
   * The files a world gets from the template once, and its .gitignore: brought on every update, the kit's files
   * newer or not, so a world whose kit is current still gets them (the stranger's walk, stage B, stops 1 and 2).
   */
  const bringOnce = () => {
    const ignoreQuiet = quiet(".gitignore");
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
      if (change === "replaced" || change === "added") take(path);
      shippedChanges[path] = change;
    }
    // .gitignore: the template's lines this world lacks, added at its end. None of the world's is taken away.
    const ignoreAt = join(root, ".gitignore");
    const ignoreMissing = gitignoreMissing(existsSync(ignoreAt) ? readFileSync(ignoreAt, "utf8") : "", tryGit("show", "FETCH_HEAD:.gitignore"));
    if (ignoreMissing.length) {
      const had = existsSync(ignoreAt) ? readFileSync(ignoreAt, "utf8") : "";
      writeFileSync(ignoreAt, `${had}${had && !had.endsWith("\n") ? "\n" : ""}${ignoreMissing.join("\n")}\n`);
      if (ignoreQuiet) tryGit("add", "--", ".gitignore");
    }
    return [
      ...shippedNotes(shippedChanges, UPSTREAM),
      ...(ignoreMissing.length ? [`- \`.gitignore\`: the template's ${ignoreMissing.map((l) => `\`${l}\``).join(", ")} added. Nothing of yours was taken away.`] : []),
    ];
  };
  if (!differs && !checkOnly) {
    const once = bringOnce();
    if (once.length) {
      console.log([`Your kit (${said(mineKit)}) is the template's. From the template's own files:`, "", ...once, "", "Next, in this order:", "  1. npm run check", "  2. Commit what changed (it is staged, not committed): git commit -m \"Files from the template\""].join("\n"));
      process.exit(0);
    }
  }
  if (!differs) {
    const staged = git("status", "--porcelain", "--", ...OWNED);
    console.log(`Up to date: this world has kit ${said(mineKit)}, and so does the template.${staged ? "\nIts last update isn't committed yet: run `npm run check`, then commit it." : ""}`);
    process.exit(0);
  }
  if (checkOnly) {
    console.log(mineKit && mineKit === theirKit
      ? `The template has changes to its own files since this world's copy, at the same kit (${mineKit}).\nRun  npm run update  to take them in. Your world's own files are left alone.`
      : `A newer kit is out.\n  This world: ${said(mineKit)}\n  The template: ${said(theirKit)}\nRun  npm run update  to take it in. Your world's own files are left alone.`);
    process.exit(exitCode ? 10 : 0);
  }

  // Nothing of the owner's is ever overwritten unseen: what would be replaced must be as it was last committed, or be
  // exactly the last update's own output, not committed yet (the stranger's walk, 0.125.0 to 0.128.0: a world left as
  // the last update left it could not be updated again).
  const dirty = git("status", "--porcelain", "--", ...OWNED);
  if (dirty && !ownLastOutput) stop(`These would be replaced, and have changes that aren't committed:\n${dirty}\nCommit them (git commit), or put them back as they were last committed (git checkout HEAD -- <path>), then run this again.`);
  // Lines of the world's own that this update can't carry over by itself: nothing is written, and it says which.
  const lost = kept.filter((k) => k.problem);
  if (lost.length)
    stop(
      [
        "These files have lines of your own (marked // world:) that this update can't carry over by itself, so it changed nothing:",
        ...lost.map((k) => `  ${k.path}: ${k.problem}`),
        "Take your lines out of them and commit, run this again, then put your lines back (marked // world:) and commit.",
      ].join("\n"),
    );

  // Whether the kit's rules were here before: a world from before RULES.md is told once what it is; one that had them
  // is told which of them are new or changed.
  const hadRules = existsSync(join(root, "RULES.md"));
  const oldRules = hadRules ? readFileSync(join(root, "RULES.md"), "utf8") : "";
  // What this update writes itself is staged with the rest, where nothing of the owner's waits unstaged in it: asked
  // before anything is written.
  const stageOwn = ["CLAUDE.md", ".gitignore", "package.json", "tsconfig.json"].filter(quiet);
  for (const path of OWNED) {
    tryGit("rm", "-r", "-q", "--ignore-unmatch", "--", path);
    if (tryGit("cat-file", "-e", `FETCH_HEAD:${path}`) !== null) take(path);
  }
  // The files with the world's own lines: the template's newest with them merged in, or the world's own file kept.
  for (const k of kept) {
    mkdirSync(dirname(join(root, k.path)), { recursive: true });
    writeFileSync(join(root, k.path), k.keep);
    git("add", "--", k.path);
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
  const typesAt = join(root, "tsconfig.json");
  const names = kitPathsAdded(existsSync(typesAt) ? readFileSync(typesAt, "utf8") : null, tryGit("show", "FETCH_HEAD:tsconfig.json"));
  if (names.added.length) writeFileSync(typesAt, names.text);
  for (const path of stageOwn) if (existsSync(join(root, path))) tryGit("add", "--", path);
  // Which of the template's commits this was: the next update knows its own output by it.
  tryGit("config", UPDATE_TOOK, theirs);
  const rulesNew = hadRules ? rulesChanged(oldRules, existsSync(join(root, "RULES.md")) ? readFileSync(join(root, "RULES.md"), "utf8") : "") : [];

  const notes = [
    `This takes in the NSWP kit from the template (${UPSTREAM}, ${theirs.slice(0, 7)}).`,
    "",
    `- The kit: ${said(mineKit)} → ${said(theirKit)}`,
    "- Replaced: `RULES.md` (the kit's rules), `vendor/`, `src/plumbing/`, `scripts/` and the update job. Nothing of the world's own was touched.",
    ...rulesNotes(hadRules, claude, rulesNew),
    ...(kept.length ? [`- Your own lines (marked \`// world:\`) were kept in ${kept.map((k) => `\`${k.path}\``).join(", ")}${kept.some((k) => k.how === "merged") ? ", merged with the template's newest" : ""}. Look them over.`] : []),
    ...once,
    ...tools.map(([, name, from, to]) => `- A tool the template needs: \`${name}\` ${from ?? "(new)"} → ${to}`),
    ...(names.added.length ? [`- \`tsconfig.json\`: ${names.added.map((n) => `\`${n}\``).join(", ")} named, so your scenes can import ${names.added.length === 1 ? "it" : "them"}. Nothing else in it changed.`] : []),
    ...commands.map(([name]) => `- A new command: \`npm run ${name}\``),
    "",
    "What changed in each version is in the protocol's changelog: https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/CHANGELOG.md",
    "Nothing was built, uploaded or announced by this.",
    "",
  ].join("\n");
  // One order, said once, ending with the commit: to a person at a terminal, what to do; to whoever reads the weekly
  // job's pull request, what the job did and what is theirs (the stranger's walk, 0.125.0 to 0.128.0).
  const commit = `${tools.length ? "git add package-lock.json && " : ""}git commit -m "Kit ${theirKit ?? "update"}"`;
  const byHand = [
    "Next, in this order:",
    ...(tools.length ? ["  1. npm install"] : []),
    `  ${tools.length ? 2 : 1}. npm run check`,
    `  ${tools.length ? 3 : 2}. Look at the world.`,
    `  ${tools.length ? 4 : 3}. Commit what the update changed (it is staged, not committed): ${commit}`,
    "Then build and upload as usual. Until it is committed, the next update knows these changes as its own and goes on over them; anything else changed there stops it.",
  ].join("\n");
  const byJob = "The weekly job ran `npm install` and `npm run check` on this, and they passed. Look at the world, then merge this pull request. Then build and upload as usual.";
  if (process.env.NSWP_UPDATE_NOTES) writeFileSync(process.env.NSWP_UPDATE_NOTES, `${notes}\n${byJob}\n`);
  console.log(`${notes}\n${byHand}`);
}
