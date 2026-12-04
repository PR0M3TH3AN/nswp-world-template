// Tries an item before it is signed: hands an unsigned description to `npm run dev`, so you can hold it in your own
// world on this machine (NSWP-17, "Trying an item before it is published").
//
//   npm run try-item -- lantern.item.json                 try it (its files are looked for beside it)
//   npm run try-item -- lantern.item.json            (its files from items/, where make-item --files items put them)
//                                                         …its files are in that folder, named as its addresses name them
//   npm run try-item -- --clear                           try nothing
//
// What it does: checks the description as a reader will, and says each word that stops it being an item, and why.
// Then it copies the files it names into try/, each checked against its SHA-256, and adds the description to
// try/items.json. `npm run dev` serves that folder, and your world's Bag shows the item as "Try: …", seen only by you.
// It is never in a bag, never said to anyone else in the room, and never published. `npm run build` leaves try/ out.
//
// Signing it, once it is right, is `npm run sign-item`.
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename, dirname, join, resolve } from "node:path";
import { itemProblems } from "../vendor/nswp/nswp-core.js";
import { ITEMS, root } from "./lib.mjs";

/**
 * The coordinates in world.json's `items_offered` that a tried item stands in for: those whose name (`d`, after the
 * second colon) is the tried item's. On this machine, a press on the thing that offers one holds the tried item.
 */
export function standsInFor(d, world) {
  const offered = Array.isArray(world?.items_offered) ? world.items_offered : [];
  return offered.filter((c) => typeof c === "string" && c.split(":").length >= 3 && c.split(":").slice(2).join(":") === d);
}

export const TRY = join(root, "try");
const LIST = join(TRY, "items.json");
/** The address a tried file is named at: this machine's own, which `npm run dev` serves. The world asks for its path. */
export const TRY_HOST = "https://127.0.0.1/try/";
/** A file's name as try/ keeps it: plain, as its address ends. */
const FILE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;

/** Every file an item's description names: its model, picture, script, sounds, and the models of what it sends. */
export function filesNamed(words) {
  const out = [];
  const add = (where, f) => f && typeof f === "object" && out.push({ where, file: f });
  add("model", words.model);
  add("thumb", words.thumb);
  add("script", words.script);
  for (const [name, f] of Object.entries(words.sounds && typeof words.sounds === "object" ? words.sounds : {})) add(`sounds.${name}`, f);
  (Array.isArray(words.sends) ? words.sends : []).forEach((s, i) => add(`sends[${i}].model`, s?.model));
  return out;
}

/**
 * The description as it is tried: each file named at this machine's own address, under try/, by the name its own
 * address ends with. Everything else as written. Plus the files to copy there, or each word that stops it.
 */
export function forTrying(words, folder) {
  const problems = [];
  const copies = [];
  const tried = structuredClone(words);
  for (const { where, file } of filesNamed(tried)) {
    let name = "";
    try {
      name = basename(new URL(file.url).pathname);
    } catch {
      /* itemProblems says why */
    }
    if (!FILE_NAME.test(name)) {
      problems.push(`${where}: its address must end with a plain file name, as make-item names it (<sha256>.glb).`);
      continue;
    }
    const from = join(folder, name);
    if (!existsSync(from)) {
      problems.push(`${where}: ${name} isn't in ${folder}. Give the folder its files are in with --files.`);
      continue;
    }
    const got = createHash("sha256").update(readFileSync(from)).digest("hex");
    if (got !== file.sha256) {
      problems.push(`${where}: ${name} in ${folder} isn't the file it names: its SHA-256 is ${got}, and the description says ${file.sha256}.`);
      continue;
    }
    copies.push({ from, name });
    file.url = `${TRY_HOST}${name}`;
  }
  return { tried, copies, problems };
}

/** world.json's `world`, or nothing where it can't be read. */
const worldHere = () => {
  try {
    return JSON.parse(readFileSync(join(root, "world.json"), "utf8")).world;
  } catch {
    return undefined;
  }
};

const main = () => {
  const args = process.argv.slice(2);
  if (args.includes("--clear")) {
    rmSync(TRY, { recursive: true, force: true });
    console.log("✔ Nothing is being tried now. Reload your world.");
    return 0;
  }
  const at = args.indexOf("--files");
  const input = args.find((a, i) => !a.startsWith("--") && (at < 0 || i !== at + 1));
  if (!input) {
    console.error("Say which description to try: npm run try-item -- lantern.item.json [--files <folder>] (its files are looked for in items/ unless --files says another folder)");
    return 1;
  }
  // The folder its files are in: --files, else items/ (where `make-item --files items` puts them, and the build serves
  // them from), else the description's own folder.
  const folder = resolve(at >= 0 && args[at + 1] ? args[at + 1] : existsSync(ITEMS) ? ITEMS : dirname(resolve(input)));
  const read = JSON.parse(readFileSync(input, "utf8"));
  const list = Array.isArray(read) ? read : [read];
  const had = existsSync(LIST) ? JSON.parse(readFileSync(LIST, "utf8")) : [];
  const kept = Array.isArray(had) ? had : [];
  let failed = false;
  let now = 0;
  for (const words of list) {
    const name = typeof words?.d === "string" ? words.d : "an item";
    const { errors, warnings } = itemProblems(words);
    for (const w of warnings) console.warn(`  ! ${w.message} [${w.code}]`);
    if (errors.length) {
      failed = true;
      console.error(`✘ ${name} can't be an item as it stands. Nothing of it is tried:`);
      for (const e of errors) console.error(`  ✘ ${e.message} [${e.code}]`);
      continue;
    }
    const { tried, copies, problems } = forTrying(words, folder);
    if (problems.length) {
      failed = true;
      console.error(`✘ ${name}'s files aren't all here. Nothing of it is tried:`);
      for (const p of problems) console.error(`  ✘ ${p}`);
      continue;
    }
    mkdirSync(TRY, { recursive: true });
    for (const c of copies) copyFileSync(c.from, join(TRY, c.name));
    const at = kept.findIndex((k) => k?.d === tried.d);
    if (at >= 0) kept[at] = tried;
    else kept.push(tried);
    now++;
    console.log(`✔ Trying ${tried.d} (${copies.length} file${copies.length === 1 ? "" : "s"}, each checked by its SHA-256).`);
    for (const c of standsInFor(tried.d, worldHere())) console.log(`  It stands in for ${c}, which this world offers: on this machine a press on the thing that offers it holds this one.`);
  }
  if (now) {
    mkdirSync(TRY, { recursive: true });
    writeFileSync(LIST, `${JSON.stringify(kept, null, 2)}\n`);
    console.log(`In your world's Bag, with \`npm run dev\` running: "Try: …", seen only by you. Reload to see a change.`);
    console.log("Or a picture with it in hand, with no browser: npm run look -- --hold <its name>");
    console.log("Nobody else sees it, and nothing is published. Once it is right: npm run sign-item -- <description>");
  }
  return failed ? 1 : 0;
};

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) process.exit(main());
