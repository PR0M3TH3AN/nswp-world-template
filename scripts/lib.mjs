// Shared by the scripts: reading the world's files, and building the site.
import { build as esbuild, context } from "esbuild";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, unwatchFile, watchFile, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
import { basename, dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { acousticsProblems, uiProblems, buildLayoutEvent, buildWorldEvent, CARRY_CSP, CARRY_HTML, carryScript, cleanItemLists, cleanItemsRule, cleanLightningAddress, cleanMove, itemListsIssue, decodeNpub, itemBoxCsp, ITEM_BOX_HTML, withCarryTag, itemsOffered, KIT_VERSION, parseLayoutEvent, parseWorldEvent, signerAt, stampBuild, stampPage, stockIssue, verifyEvent } from "../vendor/nswp/nswp-core.js";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const dist = join(root, "dist");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

/**
 * The client this world sends its visitors through (its Airlock's site), under each of its names while it moves
 * (src/plumbing/client-names.json): the sites that may show this world in a frame. The page names the same
 * (src/plumbing/boot.ts). Empty where the Airlock isn't an https address.
 */
export function clientNames(airlock) {
  let origin;
  try {
    const at = new URL(airlock);
    if (at.protocol !== "https:") return [];
    origin = at.origin;
  } catch {
    return [];
  }
  const { groups } = readJson(join(root, "src", "plumbing", "client-names.json"));
  const group = groups.find((g) => g.includes(origin));
  return group ? [origin, ...group.filter((o) => o !== origin)] : [origin];
}

/**
 * Where this world moved from, as world.json's `moved` says: `{ "from": ["https://its-old-address.example"] }`, the new
 * address being world.url's. Null where it names none. A world that moved hands its visitors' things over from each old
 * address to the new one, once, in the visitor's own browser, and after that only sends on (NSWP-02, "A world that
 * moves"): this world's site must then be served at its old addresses too, the same build, never sent on by the host.
 * A client the world is shown through may take a visitor through its carry and back (`home`, its names).
 */
export function carryOf(config) {
  if (config.moved === undefined) return null;
  let to = null;
  try {
    to = new URL(config.world.url).origin;
  } catch {
    /* said below */
  }
  const move = cleanMove({ to, from: config.moved?.from });
  if (!move) throw new Error(`world.json: "moved" is { "from": ["https://your-old-address.example"] }: each old address an https site, other than world.url's (${to ?? "not an https address"}).`);
  return { ...move, chain: {}, home: clientNames(config.airlock) };
}

const PICTURES = join(root, "pictures");
const SOUNDS = join(root, "sounds");
const SOUND_FILE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,80}\.(ogg|oga|opus|mp3|m4a|aac|wav|webm|flac)$/;
const CUE_NAMES = ["step", "land", "bump", "grab", "drop", "hover", "press", "menuOpen", "menuClose", "cross", "arrive", "join", "leave", "micOn", "micOff", "notice", "error"];
/** The files in sounds/ that can be served: sound files with plain names. */
export function soundFiles() {
  return existsSync(SOUNDS) ? readdirSync(SOUNDS).filter((f) => SOUND_FILE.test(f)) : [];
}

/**
 * An item's own files, served by this world at /items/ (its model, and any other file its description names there):
 * named by their hash, as `make-item … --host https://<this world>/items/ --files items` writes the model. Only
 * those are served, since each is served as never changing. Any world may draw the item, so each is open to every
 * site (`Access-Control-Allow-Origin: *`).
 */
export const ITEMS = join(root, "items");
const ITEM_FILE = /^[0-9a-f]{64}\.[a-z0-9]{1,8}$/;
/** The files in a folder that the build serves at /items/, and the ones it leaves out because they aren't named by their hash. */
export function itemFiles(dir = ITEMS) {
  const all = existsSync(dir) ? readdirSync(dir).filter((f) => !f.startsWith(".") && f !== "README.md") : [];
  return { served: all.filter((f) => ITEM_FILE.test(f)), unnamed: all.filter((f) => !ITEM_FILE.test(f)) };
}
/**
 * world.json with `world.previews` set to `previews`, every other line left as written: the one line is replaced where
 * it is, or put in after `url`. A builder's own file stays theirs to read (the stranger's walk, 2026-12-04, stop 10:
 * `npm run preview` rewrote the whole file, and 41 lines became 131). Where the file is laid out in a way this can't
 * place one line in, it is written whole, as before, and `whole` says so.
 */
export function withPreviews(text, previews) {
  const want = JSON.parse(text);
  want.world.previews = previews;
  const value = JSON.stringify(previews).replace(/","/g, '", "').replace(/,"/g, ', "').replace(/":/g, '": ').replace(/\{"/g, '{ "').replace(/"\}/g, '" }').replace(/(\d)\}/g, "$1 }");
  // The same object, whatever order its keys are in (the new line goes after `url`).
  const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
  const same = (t) => {
    try {
      return JSON.stringify(sorted(JSON.parse(t))) === JSON.stringify(sorted(want));
    } catch {
      return false;
    }
  };
  // Where the value of a key starts and ends, outside any string.
  const valueEnd = (from) => {
    let depth = 0;
    let inString = false;
    for (let i = from; i < text.length; i++) {
      const c = text[i];
      if (inString) {
        if (c === "\\") i++;
        else if (c === '"') inString = false;
      } else if (c === '"') inString = true;
      else if (c === "[" || c === "{") depth++;
      else if (c === "]" || c === "}") {
        depth--;
        if (depth === 0) return i + 1;
      }
    }
    return -1;
  };
  const at = text.search(/"previews"\s*:\s*\[/);
  if (at >= 0) {
    const open = text.indexOf("[", at);
    const end = valueEnd(open);
    if (end > 0) {
      const t = `${text.slice(0, open)}${value}${text.slice(end)}`;
      if (same(t)) return { text: t, whole: false };
    }
  } else {
    const url = /^([ \t]*)"url"\s*:\s*"[^"\n]*"(,?)[ \t]*$/m.exec(text);
    if (url) {
      const lineEnd = url.index + url[0].length;
      const t = url[2] ? `${text.slice(0, lineEnd)}\n${url[1]}"previews": ${value},${text.slice(lineEnd)}` : `${text.slice(0, lineEnd)},\n${url[1]}"previews": ${value}${text.slice(lineEnd)}`;
      if (same(t)) return { text: t, whole: false };
    }
  }
  return { text: `${JSON.stringify(want, null, 2)}\n`, whole: true };
}

/**
 * A host name that never exists on the internet: reserved for examples and tests (RFC 2606, RFC 6761). A world whose
 * `url` is at one can do every step on this machine and never be put online (the stranger's walk, 2026-12-04, stop 3).
 */
export const madeUpHost = (host) => /\.(example|test|invalid|localhost)$/.test(host) || ["example", "test", "invalid", "localhost", "example.net", "example.org"].includes(host);

/** The header rule for /items/, in both forms: open to every site, and kept, since a file there never changes. */
export const ITEMS_RULE = ["/items/*", "/items/(.*)", [["Access-Control-Allow-Origin", "*"], ["Cache-Control", "public, max-age=31536000, immutable"]]];

/**
 * The item descriptions made here: each `signed/items/*.event.json` (what `sign-item` writes) and each `*.item.json`
 * beside world.json (what `make-item --out` writes), with every https address it names.
 */
export function itemDescriptions(dir = root) {
  const out = [];
  const strings = (v) => (typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);
  const add = (label, json) => out.push({ label, urls: [...new Set(strings(json).filter((x) => /^https:\/\//.test(x)))] });
  const signedItems = join(dir, "signed", "items");
  if (existsSync(signedItems)) for (const f of readdirSync(signedItems).filter((f) => f.endsWith(".event.json")).sort()) {
    try {
      add(`signed/items/${f}`, readJson(join(signedItems, f)).tags ?? []);
    } catch {
      add(`signed/items/${f}`, []);
    }
  }
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".item.json")).sort()) {
    try {
      add(f, readJson(join(dir, f)));
    } catch {
      add(f, []);
    }
  }
  return out;
}

/**
 * The files the items made here name at this world's own address that aren't in the built site: each would answer
 * 404, and every world would draw the item as a plain block (the stranger's walk, 2026-12-04, stop 14).
 */
export function itemFilesOwed(worldUrl, descriptions, built = dist) {
  let here;
  try {
    here = new URL(worldUrl).origin;
  } catch {
    return [];
  }
  const owed = [];
  for (const { label, urls } of descriptions) {
    for (const u of urls) {
      let url;
      try {
        url = new URL(u);
      } catch {
        continue;
      }
      if (url.origin !== here || url.pathname.endsWith("/")) continue;
      let path;
      try {
        path = decodeURIComponent(url.pathname);
      } catch {
        path = url.pathname;
      }
      if (!existsSync(join(built, path))) owed.push({ label, url: u, path });
    }
  }
  return owed;
}

/** The rules each file is served with, written in the two forms static hosts read (Vercel's, and Cloudflare's and Netlify's). */
export function writeHeaderFiles(dir, rules) {
  writeFileSync(join(dir, "vercel.json"), `${JSON.stringify({ headers: rules.map(([, source, h]) => ({ source, headers: h.map(([key, value]) => ({ key, value })) })) }, null, 2)}\n`);
  writeFileSync(join(dir, "_headers"), `${rules.map(([path, , h, off = []]) => `${path}\n${[...off.map((k) => `  ! ${k}`), ...h.map(([k, v]) => `  ${k}: ${v}`)].join("\n")}`).join("\n\n")}\n`);
}
/** What is wrong with world.json's "sounds", in words for the builder. */
function soundProblems(sounds) {
  const out = [];
  if (sounds === undefined) return out;
  if (!sounds || typeof sounds !== "object" || Array.isArray(sounds)) return ['world.json: "sounds" is { "cues": { … }, "music": … }.'];
  const have = new Set(soundFiles());
  const checkOne = (what, value) => {
    const name = typeof value === "string" && value.startsWith("sounds/") ? value.slice(7) : null;
    if (!name || !SOUND_FILE.test(name)) out.push(`world.json: ${what} is "sounds/<file>", a sound file in the sounds folder, or null for silence. It can't be an address on another site.`);
    else if (!have.has(name)) out.push(`world.json: ${what} names sounds/${name}, which isn't in the sounds folder.`);
  };
  // One file, or a list of them: several for a cue are chosen among, several pieces of music play in turn.
  const check = (what, value) => {
    if (value === null || value === undefined) return;
    for (const v of Array.isArray(value) ? value : [value]) checkOne(what, v);
  };
  for (const [cue, value] of Object.entries(sounds.cues ?? {})) {
    if (!CUE_NAMES.includes(cue)) out.push(`world.json: "${cue}" isn't a sound the plumbing makes. The cues are: ${CUE_NAMES.join(", ")}.`);
    else check(`the "${cue}" sound`, value);
  }
  check('"music"', sounds.music);
  if (Array.isArray(sounds.hum)) out.push('world.json: "hum" is one file, or null for none.');
  else check('"hum"', sounds.hum);
  return out;
}
const MAX_PICTURE_BYTES = 1024 * 1024; // the protocol's ceiling for a picture in a frame

/**
 * A frame in home.json may name a file in pictures/ instead of an address and
 * a hash. This fills both in, so the owner never works out a hash by hand.
 */
function resolvePictures(config, home) {
  const files = [];
  const problems = [];
  const items = (Array.isArray(home.items) ? home.items : []).map((item) => {
    const name = item?.type === "frame" ? item.args?.[0] : undefined;
    if (typeof name !== "string" || /^https?:/i.test(name)) return item;
    const file = join(PICTURES, name);
    if (basename(name) !== name || !existsSync(file)) {
      problems.push(`home.json: a frame names "${name}", but there is no such file in pictures/.`);
      return item;
    }
    const bytes = readFileSync(file);
    if (bytes.length > MAX_PICTURE_BYTES) {
      problems.push(`pictures/${name} is ${(bytes.length / 1024 / 1024).toFixed(1)} MB. A picture in a frame can be 1 MB at most; save a smaller copy.`);
      return item;
    }
    files.push(name);
    return { ...item, args: [new URL(`pictures/${encodeURIComponent(name)}`, config.world.url).href, createHash("sha256").update(bytes).digest("hex")] };
  });
  return { home: { ...home, items }, files, problems };
}

/**
 * world.json and home.json, as written by the world's owner. `written` is
 * home.json untouched; `home` has its pictures' addresses and hashes filled in.
 */
export function readConfig() {
  const config = readJson(join(root, "world.json"));
  const written = readJson(join(root, "home.json"));
  const { home, files, problems } = resolvePictures(config, written);
  return { config, home, written, pictures: { files, problems } };
}

const DOORS = join(root, "doors");
/**
 * The 360° pictures this world's doors show (scripts/doors.mjs): which door shows which, and the files. A picture
 * is shipped only if it is there and is the file its name says it is, so a page never fetches one that isn't.
 */
export function readDoors() {
  const path = join(DOORS, "index.json");
  const doors = {};
  /** What kind of place each door leads to, as that world's announcement said when `npm run doors` last asked. */
  const kinds = {};
  /** Where each door leads, as that world's announcement said: for leaving out a rating a place asked for itself. */
  const places = {};
  /** What each place does with the things visitors carry, where its announcement said: "allowed" or "play". */
  const carried = {};
  /** Each place's own lists of the items it takes, where its announcement named any (NSWP-17, "A world's lists"). */
  const listed = {};
  /**
   * What each place offers, as its announcement said when `npm run doors` last asked: the modes and capabilities it
   * names, word for word, and the listings it says it is entered by. A door noted before this was kept has none,
   * and shows no tiles until it is asked about again: nothing is known, which is not the same as nothing offered.
   */
  const offered = {};
  /** What each door's place is called, as its announcement said: for a door's details before relays name it. */
  const titles = {};
  const files = [];
  const problems = [];
  if (!existsSync(path)) return { doors, kinds, places, carried, listed, offered, titles, files, problems, watch: [] };
  let index = {};
  try {
    index = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    problems.push("doors/index.json isn't readable. Run `npm run doors` to make it again.");
  }
  for (const [coordinate, entry] of Object.entries(index)) {
    if (typeof entry?.category === "string" && /^[a-z]{1,20}$/.test(entry.category)) kinds[coordinate] = entry.category;
    // Whatever the place said, turned off included: a door says "No items here" too.
    if (entry?.items === "none" || entry?.items === "allowed" || entry?.items === "play") carried[coordinate] = entry.items;
    // And its own lists, as a reader takes them: its sign then says "Only some items here".
    if (entry?.items_only !== undefined || entry?.items_refused !== undefined) listed[coordinate] = cleanItemLists(entry).lists;
    if (typeof entry?.url === "string" && /^https:\/\/[^\s]{1,300}$/.test(entry.url)) places[coordinate] = entry.url;
    if (typeof entry?.title === "string" && entry.title.trim()) titles[coordinate] = entry.title.replace(/\s+/g, " ").trim().slice(0, 80);
    const words = (list, shape = /^[a-z0-9-]{1,40}$/) => (Array.isArray(list) ? list.filter((w) => typeof w === "string" && shape.test(w)).slice(0, 40) : null);
    if (words(entry?.modes) && words(entry?.capabilities)) offered[coordinate] = { modes: words(entry.modes), capabilities: words(entry.capabilities), ...(words(entry.access, /^30078:[0-9a-f]{64}:[^\s]{1,200}$/)?.length ? { access: words(entry.access, /^30078:[0-9a-f]{64}:[^\s]{1,200}$/) } : {}) };
    // A door with no picture is listed only for what kind of place it leads to.
    if (entry?.sha256 === undefined) continue;
    const hash = String(entry.sha256 ?? "");
    const file = join(DOORS, `${hash}.webp`);
    if (!/^[0-9a-f]{64}$/.test(hash) || !existsSync(file)) problems.push(`doors/index.json names a picture that isn't in doors/ (${hash.slice(0, 12)}…). Run \`npm run doors\`.`);
    else if (createHash("sha256").update(readFileSync(file)).digest("hex") !== hash) problems.push(`doors/${hash.slice(0, 12)}….webp doesn't match its name. Run \`npm run doors\`.`);
    else {
      doors[coordinate] = hash;
      if (!files.includes(`${hash}.webp`)) files.push(`${hash}.webp`);
    }
  }
  return { doors, kinds, places, carried, listed, offered, titles, files, problems, watch: [path] };
}

/** Where this world's publisher key is kept. Never inside the repository. */
export function keyPath(config) {
  return process.env.NSWP_KEY_FILE ?? join(homedir(), ".config", "nswp", `${config.world.d}.key`);
}

/** The unsigned events that world.json and home.json describe right now. */
export function templates({ config, home }) {
  return { world: buildWorldEvent(config.world), layout: buildLayoutEvent(home) };
}

/** The signed events in signed/, if `npm run sign` has been run. Each is checked. */
export function readSigned() {
  const out = {};
  for (const name of ["world", "layout"]) {
    const path = join(root, "signed", `${name}.event.json`);
    if (!existsSync(path)) continue;
    const event = readJson(path);
    if (!verifyEvent(event)) throw new Error(`signed/${name}.event.json has a bad signature; run \`npm run sign\` again`);
    out[name] = event;
  }
  return out;
}

/** True when a signed event still says what the file it was made from says. */
export function upToDate(signed, template) {
  return JSON.stringify(signed.tags) === JSON.stringify(template.tags) && signed.content === template.content;
}

/** Problems in world.json and home.json, as { errors, warnings } of plain sentences. */
export function validate({ config, home, pictures }) {
  const errors = [...(pictures?.problems ?? [])];
  const warnings = [];
  const t = templates({ config, home });
  const world = parseWorldEvent(t.world);
  const layout = parseLayoutEvent(t.layout);
  for (const [name, r] of [["world.json", world], ["home.json", layout]]) {
    if (!r.ok) errors.push(...r.errors.map((e) => `${name}: ${e.message}`));
    warnings.push(...r.warnings.map((w) => `${name}: ${w.message}`));
  }
  if (!config.entryPoints?.["main-entrance"]) errors.push('world.json: entryPoints needs a "main-entrance".');
  // Its own lists of the items it takes (NSWP-17, "A world's lists"): signed only as a reader takes them, and never
  // refusing what it offers itself. The kit's `nswp sign-world` refuses the same.
  const listedIssue = itemListsIssue(config.world);
  if (listedIssue) errors.push(`world.json: ${listedIssue}`);
  // What it stocks as a shop (NSWP-17, "What a world stocks"): signed in its announcement, its own list apart from
  // `items_only`, and never what it refuses. The kit's `nswp sign-world` refuses the same.
  const stockedIssue = stockIssue(config.world);
  if (stockedIssue) errors.push(`world.json: ${stockedIssue}`);
  // Who the world is for is the builder's to say, and a site that keeps adult worlds out reads it.
  if (config.world?.audience === undefined) warnings.push('world.json: say who this world is for with "audience": "kids", "general" (not made for kids) or "adult" (NSFW). Without it, sites that are careful may not list it.');
  else if (!["kids", "general", "adult"].includes(config.world.audience)) errors.push('world.json: "audience" is "kids", "general" or "adult".');
  errors.push(...soundProblems(config.sounds));
  if (config.sharedMusic !== undefined && typeof config.sharedMusic !== "boolean") errors.push('world.json: "sharedMusic" is true or false.');
  // The room's echo, each number within its bounds (the kit's `acousticsProblems`).
  errors.push(...acousticsProblems(config.acoustics).map((p) => `world.json: ${p}.`));
  // How the visitor's console is drawn here (the kit's `uiProblems`): what it can't read, and colours it must lift to read.
  const ui = uiProblems(config.ui);
  errors.push(...ui.errors.map((p) => `world.json: ui: ${p}`));
  warnings.push(...ui.warnings.map((p) => `world.json: ui: ${p}`));
  const wasm = webassemblyProblem(config);
  if (wasm) errors.push(wasm);
  // The works it performs, each brought in and as its pins say. Its engine is WebAssembly: without it on, the browser
  // refuses the engine and only the stand-in voices sing.
  errors.push(...musicProblems(config));
  if (musicWorks(config).length && !webassemblyOn(config)) warnings.push('world.json names music, and WebAssembly is off: the browser will refuse the music engine, and only stand-in voices will sing. Add "webassembly": true beside "world".');
  // Where someone signs in who opened this address themselves. Left out it is BitLogin's; "" offers none.
  if (config.signer !== undefined && config.signer !== "" && signerAt(config.signer) === null) errors.push('world.json: "signer" is an https address, such as "https://bitlogin.network/", or "" for none.');
  if (config.owner !== undefined && ownerKey(config) === null) errors.push('world.json: "owner" isn\'t a public key. It is your own, the way your sign-in shows it: npub1… and 63 characters long. Never a secret key.');
  return { errors, warnings, world: world.ok ? world.value : null, layout: layout.ok ? layout.value : null };
}

/**
 * Whether this world's page may run WebAssembly: `"webassembly": true` in world.json, beside `world` (the site's own
 * setting, never part of the signed announcement). Off unless it is exactly true. It is the builder's choice for their
 * own world. Off by default as one more layer of defence: WebAssembly runs in the browser's same sandbox, but it lets a
 * page compile code at runtime from bytes it fetched, beyond the files it shipped. Most worlds don't need that. One
 * that uses an engine shipped as WebAssembly does: Godot, a voice engine, a physics engine.
 */
export const webassemblyOn = (config) => config?.webassembly === true;
/** What is wrong with world.json's "webassembly", in words for the builder, or null. */
export function webassemblyProblem(config) {
  const v = config?.webassembly;
  return v === undefined || typeof v === "boolean" ? null : `world.json: "webassembly" is true or false (it is ${JSON.stringify(v)}). Left out, it is off.`;
}
/**
 * The works this world performs (NSWP-18, "Where the sound comes from"): `"music": ["<work>", …]` in world.json, beside
 * `world` (the site's own setting, never part of the signed announcement). Each is brought into music/<work>/ by
 * `node vendor/nswp/nswp-cli.js music add <work>`, its files pinned in its fetched.json. Where it names any, the build serves the kit's
 * music engine at music/kit/ (vendor/nswp/music/, with its provenance and licences) and each work beside it, so the
 * kit's `makeSingerParts` makes each singer's part on the visitor's device. Left out, none of it is served.
 */
export const musicWorks = (config) => (Array.isArray(config?.music) ? config.music : []);
const MUSIC = join(root, "music");
/**
 * What is wrong with world.json's "music", in words for the builder: its shape, each work brought in, and every file
 * of it (and every soundfont it names) as its fetched.json pins it.
 */
export function musicProblems(config, at = root) {
  const said = config?.music;
  if (said === undefined) return [];
  if (!Array.isArray(said) || !said.length || said.some((w) => typeof w !== "string" || !/^[a-z0-9-]{3,120}$/.test(w)) || new Set(said).size !== said.length)
    return ['world.json: "music" is a list of the works this world performs, by their ids, each once, such as ["hymns-doxology-old-hundredth"]. Bring each in with `node vendor/nswp/nswp-cli.js music add <work>`.'];
  const problems = [];
  for (const work of said) {
    const pins = join(at, "music", work, "fetched.json");
    if (!existsSync(pins)) {
      problems.push(`world.json names the work ${work}, and it isn't in music/${work}/. Bring it in: node vendor/nswp/nswp-cli.js music add ${work}`);
      continue;
    }
    const record = JSON.parse(readFileSync(pins, "utf8"));
    const fonts = record.soundfonts ?? [];
    if (fonts.some((f) => !/^music\/kit\/engine\/instruments\/[\w.-]+$/.test(f.file ?? ""))) {
      problems.push(`music/${work}/fetched.json names a soundfont outside music/kit/engine/instruments/.`);
      continue;
    }
    const files = [...(record.files ?? []).map((f) => ({ ...f, path: join(at, "music", work, f.file) })), ...fonts.map((f) => ({ ...f, path: join(at, f.file) }))];
    const off = files.filter((f) => !existsSync(f.path) || createHash("sha256").update(readFileSync(f.path)).digest("hex") !== f.sha256);
    if (!files.length || off.length) problems.push(`music/${work}: ${files.length ? `${off.map((f) => f.file).join(", ")} isn't the file its fetched.json pins` : "its fetched.json pins no files"}. Check it with node vendor/nswp/nswp-cli.js music check ${work}, or bring it in again.`);
  }
  return problems;
}
/** Into the built site: the kit's music engine at music/kit/ and each work world.json names, with its soundfonts. */
function serveMusic(config, dist) {
  const works = musicWorks(config);
  const kit = join(root, "vendor", "nswp", "music");
  if (!works.length || !existsSync(kit)) return;
  cpSync(kit, join(dist, "music", "kit"), { recursive: true });
  for (const work of works) {
    cpSync(join(MUSIC, work), join(dist, "music", work), { recursive: true });
    for (const f of JSON.parse(readFileSync(join(MUSIC, work, "fetched.json"), "utf8")).soundfonts ?? []) cpSync(join(root, f.file), join(dist, f.file));
  }
}

/**
 * This page's script rules: its own files, and WebAssembly only where world.json turns it on
 * (`'wasm-unsafe-eval'`, which compiles WebAssembly and nothing else). `'unsafe-eval'`, which would let a string run as
 * code, is never here, whatever world.json says.
 */
export const scriptSrc = (config) => (webassemblyOn(config) ? "script-src 'self' 'wasm-unsafe-eval'" : "script-src 'self'");
/**
 * Whether a set of content rules (a Content-Security-Policy) lets WebAssembly run, and whether it lets a string run as
 * code (`'unsafe-eval'`), read from its script-src. For `npm run check`, which reads what the build wrote.
 */
export function scriptRulesIn(csp) {
  const src = String(csp).split(";").map((d) => d.trim().split(/\s+/)).find((w) => w[0] === "script-src") ?? [];
  return { webassembly: src.includes("'wasm-unsafe-eval'"), unsafeEval: src.includes("'unsafe-eval'") };
}

/** Everything the build needs: the owner's two files, and the signed events if there are any. */
export function readState() {
  return { ...readConfig(), signed: readSigned() };
}

/**
 * The owner's own public key, when world.json names one: the identity they sign in with, as an npub or hex. It
 * is a different key from the one this folder signs with, which lives in a file and never leaves this computer.
 * Null when it is there and isn't a key; undefined when it isn't there.
 */
export function ownerKey(config) {
  if (config.owner === undefined || config.owner === "") return undefined;
  if (typeof config.owner !== "string" || /^nsec/i.test(config.owner.trim())) return null;
  try {
    return decodeNpub(config.owner);
  } catch {
    return null;
  }
}

/** The manifest this site serves at /.well-known/nswp.json (spec §7). */
export function manifestFor(config, publisher) {
  const w = config.world;
  const owner = ownerKey(config);
  return {
    schema: "nswp/manifest/0.3",
    // Which kit this world was built with, so a visitor's client can tell how old its controls are (NSWP-01).
    kit: KIT_VERSION,
    listing: "allow",
    // Who may announce this world: the key this folder signs with, and the owner's own key if they named it. The
    // second is what lets them show the world is theirs, for making it their home.
    publishers: { [publisher]: { worlds: [w.d] }, ...(owner && owner !== publisher ? { [owner]: { worlds: [w.d] } } : {}) },
    // Where a tip to this world goes, if world.json names a lightning address for them (`tip`). A visitor's sign-in
    // address reads it from this file, at this world's own address.
    ...(cleanLightningAddress(w.tip) ? { tip: cleanLightningAddress(w.tip) } : {}),
    // What this world offers to put in a visitor's bag, if world.json lists any (`items_offered`: items' coordinates,
    // or naddrs naming items, 60 at most). A visitor's sign-in address reads it from this file and adds nothing else.
    // It is in this file only, never in the signed announcement, so changing it needs no new signature.
    ...(itemsOffered(w).length ? { items_offered: itemsOffered(w) } : {}),
    worlds: {
      [w.d]: {
        entry: { url: w.url, modes: w.modes ?? [] },
        entry_points: Object.keys(config.entryPoints),
        capabilities: w.capabilities ?? [],
        ...(w.capabilities?.includes("rooms") ? { rooms: { transports: ["mesh"], max_mesh: 8 } } : {}),
        airlock: config.airlock,
      },
    },
    relays: config.relays,
  };
}

const vendor = (file) => join(root, "vendor", "nswp", file);
const ALIASES = {
  "@nswp/core": vendor("nswp-core.js"),
  "nswp-sdk": vendor("sdk/index.js"),
  "nswp-sdk/three": vendor("sdk/three.js"),
  "nswp-sdk/home": vendor("sdk/home.js"),
  "nswp-sdk/ui": vendor("sdk/ui.js"),
  "nswp-sdk/terminal": vendor("sdk/terminal.js"),
  "nswp-sdk/menu-above": vendor("sdk/menu-above.js"),
  "nswp-sdk/menu": vendor("sdk/menu.js"),
  "nswp-sdk/music": vendor("sdk/music.js"),
  "nswp-sdk/arrive": vendor("sdk/arrive.js"),
  "nswp-sdk/dialogue": vendor("sdk/dialogue.js"),
  "nswp-sdk/keep-open": vendor("sdk/keep-open.js"),
};
const nswpPlugin = {
  name: "nswp",
  setup(b) {
    // The protocol library and SDK come from vendor/: every entry named above, and only those.
    b.onResolve({ filter: /^(@nswp\/core|nswp-sdk(\/[a-z-]+)?)$/ }, (args) => (ALIASES[args.path] ? { path: ALIASES[args.path] } : undefined));
    // "virtual:site" is what the page reads at start: the layout to draw, and
    // who publishes this world. It is made from home.json and signed/ at build
    // time, so editing either one rebuilds the page.
    b.onResolve({ filter: /^virtual:site$/ }, () => ({ path: "site", namespace: "nswp-site" }));
    b.onLoad({ filter: /.*/, namespace: "nswp-site" }, () => {
      const state = readState();
      const shown = readDoors();
      return {
        warnings: [...state.pictures.problems, ...shown.problems].map((text) => ({ text })),
        contents: JSON.stringify({ layout: templates(state).layout, publisher: state.signed.world?.pubkey ?? null, doors: shown.doors, kinds: shown.kinds, places: shown.places, carried: shown.carried, listed: shown.listed, offered: shown.offered, titles: shown.titles }),
        loader: "json",
        watchFiles: [join(root, "home.json"), join(root, "world.json"), join(root, "src", "index.html"), join(root, "signed", "world.event.json"), ...state.pictures.files.map((f) => join(PICTURES, f)), ...shown.watch],
        watchDirs: existsSync(PICTURES) ? [PICTURES] : [],
      };
    });
  },
};

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** The size of the picture a link to this world shows: the shape chat apps and social sites draw one in. */
export const LINK_PICTURE = { width: 1200, height: 630 };
/** The link's picture in previews/ (`npm run preview` makes it), by its name; null where there is none. */
export const linkPicture = (dir = join(root, "previews")) => (existsSync(dir) ? (readdirSync(dir).filter((f) => /^[0-9a-f]{64}\.jpg$/.test(f)).sort()[0] ?? null) : null);

/**
 * What a chat app or a social site shows for a link to this world: its picture, its title and one line, all from
 * world.json. `picture` is the link's own picture; without one, the 360° picture is given, flat. A world with a content
 * warning, or for adults, gives no picture: whoever is sent the link didn't ask to see it. Until `url` is the world's
 * own address there is none to give a picture at. A page that already says `og:` things says its own, and is left as
 * it is.
 */
export function withLinkTags(html, world, picture) {
  if (/<meta\s[^>]*property=["']?og:/i.test(html)) return html;
  const placed = !!world.url && new URL(world.url).hostname !== "example.com";
  const line = world.summary || world.description || "";
  const tag = (property, content) => (content ? `<meta property="${property}" content="${escapeHtml(content)}">\n` : "");
  const pano = (world.previews ?? []).find((p) => p.type === "pano");
  const held = world.contentWarning !== undefined || world.audience === "adult";
  const shown = !placed || held ? null : picture ? { url: new URL(`previews/${picture}`, world.url).href, type: "image/jpeg", ...LINK_PICTURE } : pano ? { url: pano.url, type: "image/webp", width: pano.width, height: pano.height } : null;
  const tags = [
    tag("og:type", "website"),
    tag("og:title", world.title),
    tag("og:description", line),
    placed ? tag("og:url", world.url) : "",
    shown ? tag("og:image", shown.url) + tag("og:image:type", shown.type) + tag("og:image:width", shown.width) + tag("og:image:height", shown.height) + tag("og:image:alt", world.title) : "",
    `<meta name="twitter:card" content="${shown ? "summary_large_image" : "summary"}">\n`,
  ].join("");
  return html.replace(/<\/head>/i, () => `${tags}</head>`);
}

/** Everything in dist/ that isn't the script bundle. */
function writeStatic({ config, signed, pictures }) {
  const w = config.world;
  let html = readFileSync(join(root, "src", "index.html"), "utf8").replaceAll("%TITLE%", escapeHtml(w.title)).replaceAll("%SUMMARY%", escapeHtml(w.summary ?? ""));
  // The kit's early listener, before any module: a headset session the browser carries from the site before is heard
  // however early it says so, even before this world's scripts have loaded (the kit's docs/controls-kit.md, "However
  // early the grant"). A file of the world's own, as its content rules run no script written in the page. From kit 0.159.1.
  const kitEarly = join(root, "vendor", "nswp", "sdk", "early.js");
  if (existsSync(kitEarly) && !html.includes('src="./early.js"')) {
    cpSync(kitEarly, join(dist, "early.js"));
    const tag = '<script src="./early.js"></script>\n';
    html = /<meta charset="utf-8">\n/i.test(html) ? html.replace(/<meta charset="utf-8">\n/i, (m) => m + tag) : html.replace(/<head(\s[^>]*)?>\n?/i, (m) => `${m.trimEnd()}\n${tag}`);
  }
  writeFileSync(join(dist, "index.html"), withLinkTags(html, w, linkPicture()));
  if (existsSync(join(root, "previews"))) {
    mkdirSync(join(dist, "previews"), { recursive: true });
    for (const f of readdirSync(join(root, "previews"))) if (/^[0-9a-f]{64}\.(webp|jpg)$/.test(f)) cpSync(join(root, "previews", f), join(dist, "previews", f));
  }
  // The sounds every world starts with (the kit's), and this world's own beside them.
  const kitSounds = join(root, "vendor", "nswp", "sounds");
  if (existsSync(kitSounds)) cpSync(kitSounds, join(dist, "sounds", "kit"), { recursive: true, filter: (f) => !/\.md$/.test(f) });
  // The kit's held hands, beside its sounds, with their licence: the models are someone else's work, given under MIT.
  const kitHands = join(root, "vendor", "nswp", "hands");
  if (existsSync(kitHands)) cpSync(kitHands, join(dist, "hands", "kit"), { recursive: true });
  // The kit's Docent, the figure everyone else here is drawn as, fetched from this world's own docent/kit/ and from
  // nowhere else. Without it, other visitors are drawn as plain stand-ins. `npm run check` says if it's missing.
  const kitDocent = join(root, "vendor", "nswp", "docent");
  if (existsSync(kitDocent)) cpSync(kitDocent, join(dist, "docent", "kit"), { recursive: true });
  // The kit's music engine and the works this world performs, only where world.json names music (`"music"`).
  serveMusic(config, dist);
  const sounds = soundFiles();
  if (sounds.length) {
    mkdirSync(join(dist, "sounds"), { recursive: true });
    for (const f of sounds) cpSync(join(SOUNDS, f), join(dist, "sounds", f));
  }
  // What the doors show: only the files doors/index.json names, each checked against its name.
  const shown = readDoors();
  if (shown.files.length) {
    mkdirSync(join(dist, "doors"), { recursive: true });
    for (const f of shown.files) cpSync(join(DOORS, f), join(dist, "doors", f));
  }
  if (pictures.files.length) {
    mkdirSync(join(dist, "pictures"), { recursive: true });
    for (const f of pictures.files) cpSync(join(PICTURES, f), join(dist, "pictures", f));
  }
  // Items' own files (items/, named by their hash): served at /items/, open to every world that draws them.
  const items = itemFiles();
  if (items.served.length) {
    mkdirSync(join(dist, "items"), { recursive: true });
    for (const f of items.served) cpSync(join(ITEMS, f), join(dist, "items", f));
  }
  // GitHub Pages, published from a branch, runs Jekyll, which leaves out every folder whose name starts with a dot,
  // `.well-known/` among them, unless the site has an empty `.nojekyll` (GitHub's "Creating a GitHub Pages site").
  // Every other host ignores the file.
  writeFileSync(join(dist, ".nojekyll"), "");
  if (signed.world) {
    mkdirSync(join(dist, ".well-known"), { recursive: true });
    writeFileSync(join(dist, ".well-known", "nswp.json"), `${JSON.stringify(manifestFor(config, signed.world.pubkey), null, 2)}\n`);
  }
  // Response headers, in the two forms static hosts read. Other hosts: see the README.
  // `frame-src https:` is for one thing: the visitor's own client's hidden signer, which this world can't read
  // (NSWP-10, "Signing from a world"). Which client that is, is the visitor's choice.
  // And who may show this world in a frame: itself, and the client it sends its visitors through (`airlock` in
  // world.json), which may keep one page on the screen and show each world inside it, so a filled screen isn't
  // given up at every door (NSWP-02, "A client that keeps the screen"), under each of its names while it moves from
  // one address to another (src/plumbing/client-names.json: BitPortal, moving to bitportal.network). Nobody else: a
  // page that framed this world could lay something of its own over it.
  const clients = clientNames(config.airlock);
  // `blob:` in connect-src: three's loader takes a model's pictures out of its file as blob: addresses, and Chromium
  // fetches them, so without it no picture in any model is had and the Docent, whose paint is read from its pictures,
  // isn't drawn (as NSWP's own sites found, its PR 788). Only what this page itself made: nothing from elsewhere.
  // WebAssembly only where world.json turns it on (`scriptSrc`).
  const csp = ["default-src 'self'", scriptSrc(config), "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' blob: https://stream.wavlake.com", "connect-src 'self' blob: https: wss:", "frame-src 'self' https:", "base-uri 'none'", "form-action 'none'", `frame-ancestors 'self'${clients.map((c) => ` ${c}`).join("")}`].join("; ");
  const all = [
    ["Content-Security-Policy", csp],
    ["Referrer-Policy", "no-referrer"],
    ["X-Content-Type-Options", "nosniff"],
    ["Permissions-Policy", "xr-spatial-tracking=(self), microphone=(self)"],
  ];
  const open = [["Access-Control-Allow-Origin", "*"]];
  // Always the latest (NSWP-09, "They always get the latest"): a browser asks before it uses a copy of the page or
  // a script it kept, so an update reaches everyone on their next load. Said for each file that isn't named by its
  // hash, and not left to a host's habit: some hosts keep a page for ten minutes or more if nothing is said.
  const fresh = [["Cache-Control", "no-cache"]];
  // A world that draws what its visitors carry (NSWP-17) also serves the locked box an item's own logic runs in:
  // a page of its own, under rules that let it reach nothing. This world's other rules are left off that one
  // page, because they would stop the one script the box is for, and the box's own are far tighter. A world with
  // no items has no such page.
  const carries = cleanItemsRule(config.world?.items) !== "none";
  if (carries) writeFileSync(join(dist, "item-box.html"), ITEM_BOX_HTML);
  // A world that moved (world.json `moved`, `carryOf`): the carry page at every address it is served at, under rules of
  // its own (its own script only, reaching nothing, in no frame), and its script first in the world's page, so an old
  // address hands over before the world loads. A world that didn't move has none of it.
  const carry = carryOf(config);
  if (carry) {
    mkdirSync(join(dist, "carry"), { recursive: true });
    writeFileSync(join(dist, "carry", "index.html"), CARRY_HTML);
    writeFileSync(join(dist, "carry", "carry.js"), carryScript(carry));
    writeFileSync(join(dist, "index.html"), withCarryTag(readFileSync(join(dist, "index.html"), "utf8")));
  }
  const carryRules = [
    ["Content-Security-Policy", CARRY_CSP],
    ["Referrer-Policy", "no-referrer"],
    ["X-Content-Type-Options", "nosniff"],
    ["Cache-Control", "no-cache"],
  ];
  const box = [
    // The box is in this world, and this world may be in its visitors' client: so the box lets that client be
    // above it too, or it wouldn't start there. Nothing else about its rules changes: it reaches nothing.
    ["Content-Security-Policy", itemBoxCsp(clients)],
    ["Referrer-Policy", "no-referrer"],
    ["X-Content-Type-Options", "nosniff"],
    ["Cache-Control", "no-cache"],
  ];
  const rules = [
    ["/*", carries || carry ? `/((?!${[...(carries ? ["item-box\\.html$"] : []), ...(carry ? ["carry/"] : [])].join("|")}).*)` : "/(.*)", all],
    // In the `_headers` form a narrower path adds to the wider one, so the wider rule's content rules are taken
    // off first ("! name", which Cloudflare Pages reads). A host that can't do that serves the box under both
    // sets of rules, where it won't start: items are then shapes there, and nothing else is affected.
    ...(carries ? [["/item-box.html", "/item-box\\.html", box, ["Content-Security-Policy", "Permissions-Policy"]]] : []),
    ...(carry ? [["/carry/*", "/carry/(.*)", carryRules, ["Content-Security-Policy", "Permissions-Policy"]]] : []),
    ["/", "/", fresh],
    ["/index.html", "/index.html", fresh],
    ["/app.js", "/app.js", fresh],
    ["/early.js", "/early.js", fresh],
    ["/chunks/*", "/chunks/(.*)", fresh],
    ["/sounds/*", "/sounds/(.*)", fresh],
    ["/.well-known/nswp.json", "/.well-known/nswp.json", [...open, ["Content-Type", "application/json; charset=utf-8"], ["Cache-Control", "public, max-age=300"]]],
    ["/previews/*", "/previews/(.*)", [...open, ["Cache-Control", "public, max-age=31536000, immutable"]]],
    // What this world's own doors show: named by their hash, so a file never changes. Not opened to other sites.
    ["/doors/*", "/doors/(.*)", [["Cache-Control", "public, max-age=31536000, immutable"]]],
    // Open, so another renderer drawing this home can fetch a picture and check its hash.
    ["/pictures/*", "/pictures/(.*)", open],
    // Items' own files: any world may draw an item made here, so each is open to every site. Named by their hash.
    ITEMS_RULE,
  ];
  // The page is marked with this kit and with everything it is served with, so that it changes whenever either
  // does. A browser that is told a page hasn't changed keeps the content rules it first had with it: a change to
  // the rules above would never reach anyone who had been here before.
  writeFileSync(join(dist, "index.html"), stampPage(readFileSync(join(dist, "index.html"), "utf8"), KIT_VERSION, rules));
  writeHeaderFiles(dist, rules);
  stampBuild(readdirSync(dist, { recursive: true }), n => readFileSync(join(dist, n)), (n, data) => writeFileSync(join(dist, n), data));
}

function options(dev) {
  return {
    entryPoints: { app: join(root, "src", "main.ts") },
    bundle: true,
    splitting: true,
    format: "esm",
    target: "es2022",
    minify: !dev,
    sourcemap: dev,
    outdir: dist,
    chunkNames: "chunks/[name]-[hash]",
    legalComments: "linked",
    logLevel: "warning",
    plugins: [nswpPlugin],
  };
}

/** Build the site into dist/. */
export async function buildSite() {
  const state = readState();
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  await esbuild(options(false));
  writeStatic(state);
  return state;
}

/** Build, then keep rebuilding as files change, and serve dist/ on localhost. */
/**
 * What `npm run dev` answers at the kit's local map (`/.well-known/nswp-local.json`): an empty map, which the kit reads
 * as "no local copies here". The page asks it on every local address, and a 404 there looked like the world's own
 * fault in the console (the stranger's walk, stage B, stop 6). Only the dev server writes it: `npm run build` empties
 * dist/ first, so it is never deployed.
 */
export const LOCAL_MAP = join(dist, ".well-known", "nswp-local.json");
function writeNoLocalMap() {
  mkdirSync(dirname(LOCAL_MAP), { recursive: true });
  writeFileSync(LOCAL_MAP, "{}\n");
}

/**
 * Items made here whose file is kept in items/ but named at an address that isn't this world's: made at an address
 * the world had before. Every check passed for them, and they would be published naming a file that never answers
 * (the stranger's walk, stage B, stop 4).
 */
export function itemsMadeElsewhere(worldUrl, descriptions, dir = ITEMS) {
  let here;
  try {
    here = new URL(worldUrl).origin;
  } catch {
    return [];
  }
  const kept = new Set(existsSync(dir) ? readdirSync(dir) : []);
  const out = [];
  for (const { label, urls } of descriptions) {
    for (const u of urls) {
      let url;
      try {
        url = new URL(u);
      } catch {
        continue;
      }
      const name = url.pathname.split("/").pop() ?? "";
      if (url.origin !== here && /^[0-9a-f]{64}\.[a-z0-9]+$/.test(name) && kept.has(name)) out.push({ label, url: u, name });
    }
  }
  return out;
}

/** What each kind of file in dist/ is, as `npm run dev` says it. */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".wasm": "application/wasm",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".opus": "audio/ogg",
  ".wav": "audio/wav",
  ".flac": "audio/flac",
  ".m4a": "audio/mp4",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
};

/** The file in dist/ a request names (a folder's index.html for a folder), or null: never anything outside dist/. */
export function distFile(url) {
  let path;
  try {
    path = normalize(decodeURIComponent(new URL(url ?? "/", "http://x").pathname));
  } catch {
    return null;
  }
  let at = join(dist, path);
  if (at !== dist && !at.startsWith(dist + sep)) return null;
  try {
    let s = statSync(at);
    if (s.isDirectory()) (at = join(at, "index.html")), (s = statSync(at));
    return s.isFile() ? { path: at, size: s.size } : null;
  } catch {
    return null;
  }
}

/** Where the kit's page asks a development server for word of each new build (the kit's `LOCAL_BUILD_PATH`). */
export const BUILD_NEWS_PATH = "/.well-known/nswp-build";

/**
 * Word of each new build, for pages on this machine: server-sent events at `BUILD_NEWS_PATH`, one `built` each time,
 * as the kit's own local server sends them (NSWP `scripts/serve-local.mjs`). A page of the world that nobody is busy in
 * loads the new build at once and puts them back where they stood; one in use says it has been updated. `answer`
 * takes the request if it is for that path; `tell` says a build is done; `stop` lets every page go.
 */
export function buildNews() {
  const listening = new Set();
  const beat = setInterval(() => {
    // Now and then a line of nothing, so nothing between closes a quiet connection.
    for (const res of listening) res.write(": still here\n\n");
  }, 25_000);
  beat.unref();
  return {
    answer(req, res) {
      if ((req.url ?? "").split("?")[0] !== BUILD_NEWS_PATH) return false;
      res.writeHead(200, { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store", connection: "keep-alive" });
      res.write(": watching this world's build\n\n");
      listening.add(res);
      req.on("close", () => listening.delete(res));
      return true;
    },
    tell() {
      for (const res of listening) res.write("event: built\ndata: {}\n\n");
    },
    get listening() {
      return listening.size;
    },
    stop() {
      clearInterval(beat);
      for (const res of listening) res.end();
      listening.clear();
    },
  };
}

export async function serveSite(port) {
  const state = readState();
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  const news = buildNews();
  let built = false;
  let firstDone;
  const first = new Promise((ok) => (firstDone = ok));
  const ctx = await context({
    ...options(true),
    plugins: [
      nswpPlugin,
      {
        name: "static",
        setup(b) {
          b.onEnd((result) => {
            if (result.errors.length !== 0) return firstDone();
            writeStatic(readState()), writeNoLocalMap();
            firstDone();
            // Every build after the first is news to a page already open: only a change to what it is built from starts one.
            if (built) news.tell();
            built = true;
          });
        },
      },
    ],
  });
  await ctx.watch();
  // The world is said to be there once it is: its first build done (or failed, and said so above).
  await first;
  // Items being tried (`npm run try-item`): try/ served at /try/ by this server alone, and copied again whenever its
  // list changes. `npm run build` never takes it.
  const tried = join(root, "try");
  const copyTried = () => {
    rmSync(join(dist, "try"), { recursive: true, force: true });
    if (existsSync(tried)) cpSync(tried, join(dist, "try"), { recursive: true });
    // Nothing tried: an empty list, not a 404 in the console of every clean `npm run dev` (stage B, stop 6).
    if (!existsSync(join(dist, "try", "items.json"))) mkdirSync(join(dist, "try"), { recursive: true }), writeFileSync(join(dist, "try", "items.json"), "[]\n");
  };
  copyTried();
  watchFile(join(tried, "items.json"), { interval: 1000 }, copyTried);
  // dist/ as it stands, and word of each build. Not esbuild's own server: it builds again for every file asked of it,
  // a dozen builds for one page, each one new (the layout is stamped with the time it was made), so every page open
  // would have been told of builds that nobody made.
  const server = createServer((req, res) => {
    if (news.answer(req, res)) return;
    if (req.method !== "GET" && req.method !== "HEAD") return res.writeHead(405, { allow: "GET, HEAD" }).end();
    const file = distFile(req.url);
    if (!file) return res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("Not here.\n");
    res.writeHead(200, { "content-type": TYPES[extname(file.path).toLowerCase()] ?? "application/octet-stream", "content-length": file.size, "cache-control": "no-store" });
    if (req.method === "HEAD") return res.end();
    res.end(readFileSync(file.path));
  });
  await new Promise((ok, no) => server.once("error", no).listen(port, "127.0.0.1", ok));
  return {
    ...state,
    port: server.address().port,
    stop: () => (unwatchFile(join(tried, "items.json")), news.stop(), server.close(), ctx.dispose()),
  };
}
