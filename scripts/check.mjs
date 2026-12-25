// Checks that this world still follows the protocol's rules. Run it after any
// change, by hand or by an AI assistant:  npm run check
//
// It fails (exit code 1) on anything marked ✘. A line marked ! is worth reading
// but doesn't fail the check.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { checkEntryPlaces, doorPictureOwed, softPictureMissing, itemsOffered, KIT_VERSION, parseManifest, parseWorldEvent, portalTarget, verifyOrigin } from "../vendor/nswp/nswp-core.js";
import { dist, itemDescriptions, itemFiles, itemFilesOwed, itemsMadeElsewhere, linkPicture, LOCAL_MAP, madeUpHost, musicWorks, readConfig, readDoors, readSigned, root, scriptRulesIn, templates, upToDate, validate, webassemblyOn } from "./lib.mjs";

let failed = 0;
const ok = (msg) => console.log(`✔ ${msg}`);
const warn = (msg) => console.log(`! ${msg}`);
const bad = (msg) => {
  failed++;
  console.log(`✘ ${msg}`);
};
const sha256 = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));

const PLUMBING = join(root, "src", "plumbing");
const LOCK = join(root, "vendor", "plumbing.json");
const plumbingHashes = () => Object.fromEntries(walk(PLUMBING).map((f) => [relative(PLUMBING, f), sha256(f)]).sort());
if (process.argv.includes("--lock-plumbing")) {
  // For maintainers of the template: record the plumbing as shipped.
  writeFileSync(LOCK, `${JSON.stringify(plumbingHashes(), null, 2)}\n`);
  console.log("recorded src/plumbing/ in vendor/plumbing.json");
  process.exit(0);
}

// 1. The two files the owner writes.
const files = readConfig();
const v = validate(files);
for (const e of v.errors) bad(e);
for (const w of v.warnings) warn(w);
if (v.errors.length === 0) ok("world.json and home.json are valid");
(files.written.items ?? []).forEach((item, i) => {
  if (item?.type !== "frame" || !/^https?:/i.test(item.args?.[0] ?? "")) return;
  if (/^0+$/.test(item.args?.[1] ?? "")) warn(`home.json: frame ${i + 1} has a made-up hash, so its picture will never show. Put the file in pictures/ and name it there instead.`);
  else warn(`home.json: frame ${i + 1} shows a picture from another address. It can't be checked from here; a picture that doesn't match its hash stays blank.`);
});
// Places to arrive (NSWP-01): each entry point a set, enough of them, a metre or more apart, so people arriving
// together land apart. One spot written the old way still works, with a ring round it: a warning, not a failure.
{
  const issues = checkEntryPlaces(files.config.entryPoints ?? {}, { capabilities: files.config.world.capabilities ?? [] });
  for (const i of issues) (i.level === "error" ? bad : warn)(`world.json: ${i.message}`);
  if (!issues.length) ok(`every entry point in world.json has its places to arrive (${Object.keys(files.config.entryPoints ?? {}).length})`);
}
// Scores and achievements (NSWP-15, NSWP-16): what world.json names and what its announcement says agree.
{
  const caps = files.config.world.capabilities ?? [];
  const pairs = [
    ["scores", "boards", (files.config.boards ?? []).length],
    ["achievements", "achievements", (files.config.achievements ?? []).length],
  ];
  for (const [cap, field, count] of pairs) {
    if (count && !caps.includes(cap)) bad(`world.json names ${field} (${count}) but its capabilities don't say "${cap}": add it, so doors and lobbies say this world keeps them.`);
    else if (!count && caps.includes(cap)) bad(`world.json says "${cap}" in its capabilities but names no ${field}: name them, or take "${cap}" out.`);
    else if (count) ok(`world.json's ${field} (${count}) and its "${cap}" capability agree`);
  }
}
const placeholder = new URL(files.config.world.url).hostname === "example.com";
if (placeholder) warn("world.json still has the placeholder address (example.com). Set `url` before you announce this world.");
// A name that never exists on the internet (the stranger's walk, 2026-12-04, stop 3: `https://tide-clock.example/`
// went through every step, and check said it "will show as verified"). Reserved for examples and tests (RFC 2606).
const madeUp = !placeholder && madeUpHost(new URL(files.config.world.url).hostname);
if (madeUp) warn(`world.json's url is at ${new URL(files.config.world.url).hostname}, a name that never exists on the internet. Choose your host and its address first (README, "Put it online"), set \`url\` to it, then take the picture and sign again: both carry the address.`);

// 2. Nothing in your own code breaks the three rules.
const RULES = [
  {
    what: "leaves this site without a portal. Use ctx.addPortal(), so the visitor's Airlock shows them where they are going",
    test: /\blocation\s*\.\s*(assign|replace)\s*\(|\blocation(\s*\.\s*href)?\s*=(?!=)|\bwindow\s*\.\s*open\s*\(|<a\s[^>]*href\s*=\s*["']https?:/i,
  },
  {
    what: "asks for a password, a key or a signer. A world never needs one, and a place that asks looks like a phishing page",
    test: /type\s*=\s*["']password["']|\bnsec1|\bwindow\s*\.\s*nostr\b|autocomplete\s*=\s*["'](current|new)-password/i,
  },
  {
    what: "loads code from another site. Keep every script in this folder, so nothing foreign can read how a visitor arrived",
    test: /<script[^>]+src\s*=\s*["'](https?:)?\/\/|\bimport\s*\(\s*["'`]https?:|\bfrom\s+["']https?:|\bimportScripts\s*\(/i,
  },
];
let ruleHits = 0;
for (const file of walk(join(root, "src"))) {
  if (file.startsWith(PLUMBING)) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const rule of RULES) {
      if (rule.test.test(line)) {
        ruleHits++;
        bad(`${relative(root, file)}:${i + 1} ${rule.what}.`);
      }
    }
  });
}
if (ruleHits === 0) ok("your code keeps to portals, asks for no credentials and loads no outside scripts");

// 3. The page still starts through the plumbing.
const main = readFileSync(join(root, "src", "main.ts"), "utf8");
if (/from\s+["']\.\/plumbing\/boot(\.js)?["']/.test(main) && /startWorld\s*\(/.test(main)) ok("src/main.ts starts the world through the plumbing");
else bad("src/main.ts no longer calls startWorld() from ./plumbing/boot. That is what reads and scrubs the arrival context.");
if (!/id\s*=\s*["']stage["']/.test(readFileSync(join(root, "src", "index.html"), "utf8"))) bad('src/index.html has no element with id="stage" for the world to be drawn in.');
if (existsSync(LOCK)) {
  const shipped = JSON.parse(readFileSync(LOCK, "utf8"));
  const now = plumbingHashes();
  const changed = [...new Set([...Object.keys(shipped), ...Object.keys(now)])].filter((f) => shipped[f] !== now[f]);
  if (changed.length) warn(`src/plumbing/ differs from the template (${changed.join(", ")}). That's allowed. The rules in RULES.md are then yours to keep by hand.`);
  else ok("src/plumbing/ is as the template shipped it");
}

// The kit's rules are read first: AGENTS.md (the owner's) says so. Information only, never a failure.
if (existsSync(join(root, "RULES.md")) && existsSync(join(root, "AGENTS.md")) && !readFileSync(join(root, "AGENTS.md"), "utf8").includes("RULES.md")) warn("AGENTS.md doesn't name RULES.md: add `Read RULES.md first.` at its top.");

// 4. The vendored protocol library is untouched.
try {
  execFileSync(process.execPath, [join(root, "scripts", "vendor.mjs"), "--check"], { stdio: "pipe" });
  ok(`vendor/nswp/ matches its integrity record (kit ${KIT_VERSION}; npm run update -- --check says whether a newer one is out)`);
} catch (e) {
  bad(`vendor/nswp/ has been changed by hand. Restore it; fixes belong in the NSWP repository.\n${e.stderr?.toString().trim() ?? ""}`);
}

// 5. The announcement, the manifest, and whether they agree.
let signed = {};
try {
  signed = readSigned();
} catch (e) {
  bad(e.message);
}
if (!signed.world) {
  warn("This world isn't signed yet, so it can't be verified. When you're ready: npm run keygen, then npm run sign.");
} else {
  const t = templates(files);
  if (!upToDate(signed.world, t.world)) bad("world.json has changed since it was signed. Run `npm run sign` again.");
  if (signed.layout && !upToDate(signed.layout, t.layout)) bad("home.json has changed since it was signed. Run `npm run sign` again.");
  if (signed.layout && signed.layout.pubkey !== signed.world.pubkey) bad("The announcement and the home layout were signed by different keys.");
  const manifestPath = join(dist, ".well-known", "nswp.json");
  if (!existsSync(manifestPath)) bad("dist/.well-known/nswp.json is missing. Run `npm run build`.");
  else {
    const manifest = parseManifest(JSON.parse(readFileSync(manifestPath, "utf8")), { byteLength: statSync(manifestPath).size });
    const world = parseWorldEvent(signed.world);
    if (!manifest.ok) bad(`The manifest is invalid: ${manifest.errors.map((e) => e.message).join(" ")}`);
    else if (!world.ok) bad(`The signed announcement is invalid: ${world.errors.map((e) => e.message).join(" ")}`);
    else {
      const result = verifyOrigin(world.value, manifest.value, new URL("/.well-known/nswp.json", world.value.url).href);
      if (result.verified && (placeholder || madeUp)) warn(`the manifest vouches for the announcement, but at ${new URL(world.value.url).host}, which can't be put online: nothing will show it as verified until \`url\` is your world's real address.`);
      else if (result.verified) ok(`the manifest vouches for the announcement: this world will show as verified at ${new URL(world.value.url).host}, once it is online there and announced`);
      else for (const c of result.checks.filter((c) => !c.ok)) bad(`Not verified: ${c.message}`);
    }
  }
}

// 5a. What this world offers to put in a visitor's bag (`items_offered` in world.json), and the manifest saying the same.
{
  const said = files.config.world.items_offered;
  if (said !== undefined) {
    const offered = itemsOffered(files.config.world);
    if (!Array.isArray(said) || offered.length !== said.length) bad(`"items_offered" in world.json must be a list of items' coordinates (37303:<maker>:<name>) or naddrs naming items, each once, at most 60.`);
    const manifestPath = join(dist, ".well-known", "nswp.json");
    if (existsSync(manifestPath)) {
      const served = itemsOffered(JSON.parse(readFileSync(manifestPath, "utf8")));
      if (JSON.stringify(served) !== JSON.stringify(offered)) bad(`world.json offers ${offered.length === 1 ? "1 item" : `${offered.length} items`} for a visitor's bag, and the built manifest (dist/.well-known/nswp.json) ${served.length === 1 ? "1" : served.length}: they differ. Run \`npm run build\`.`);
      else if (offered.length) ok(`the manifest offers what world.json does (${offered.length === 1 ? "1 item" : `${offered.length} items`}), for a visitor's bag`);
    }
  }
}

// 5a1. Items' own files that this world serves (items/, at /items/): every file an item made here names at this
// world's own address must be in the built site, or it answers 404 and every world draws the item as a plain block.
// Found by a stranger's walk (2026-12-04, stop 14): the guide's `--files public/items` was never served, and nothing
// said so before the item was published for good.
{
  const owed = itemFilesOwed(files.config.world.url, itemDescriptions());
  // Made at an address this world had before: its file is kept here, and named where this world isn't.
  const moved = itemsMadeElsewhere(files.config.world.url, itemDescriptions());
  for (const m of moved) bad(`${m.label} names ${m.url}: its file is kept in items/ here, but that address isn't this world's (${files.config.world.url}), so it would never answer. Make the item again with the same model and \`--host ${files.config.world.url.replace(/\/?$/, "/")}items/ --files items\`, and sign it again.`);
  for (const o of owed) bad(`${o.label} names ${o.url}, which this world would serve, and dist${o.path} isn't there: it would answer 404, and every world would draw the item as a plain block. Put the file in items/ (make-item writes it there with --files items) and run \`npm run build\`.`);
  const { served, unnamed } = itemFiles();
  for (const f of unnamed) warn(`items/${f} isn't named by its hash, so it isn't served. make-item names an item's model by its hash; name any other file the same way.`);
  if (!owed.length && !moved.length && served.length) ok(`items/ is served at /items/, open to every world (${served.length} file${served.length === 1 ? "" : "s"}), and every item made here has its files there`);
}

// 5a2. What this world stocks as a shop (`stock` in world.json; NSWP-17, "What a world stocks"), said so the builder
// knows it is signed and what it is for. A malformed one is refused with the rest of world.json (section 1).
{
  const stock = files.config.world.stock;
  if (Array.isArray(stock) && stock.length && v.errors.length === 0) ok(`this world stocks ${stock.length} thing${stock.length === 1 ? "" : "s"} as a shop ("stock"), signed in its announcement: the share a maker may offer a shop is paid here once selling is switched on, which it isn't yet`);
}

// 5b. What the doors show (scripts/doors.mjs). A door with no picture works; it is only plainer.
{
  const shown = readDoors();
  for (const text of shown.problems) bad(text);
  const doors = (files.written.items ?? []).filter((item) => item.type === "portal").map((item) => portalTarget(String(item.args?.[0] ?? ""))).filter((t) => t && "pubkey" in t);
  const without = doors.filter((t) => !shown.doors[`37300:${t.pubkey}:${t.d}`]);
  if (doors.length && !without.length && !shown.problems.length) ok(`every door in home.json has the picture it shows (${doors.length})`);
  else if (without.length) warn(`${without.length} of the doors in home.json ${without.length === 1 ? "has" : "have"} no picture to show. To fetch what their worlds announced: npm run doors`);
}

// 5c. The kit's own files, which this world serves itself and the kit fetches from it and from nowhere else: each in
// dist/, as the kit in vendor/ has it. One missing isn't an error in the page, only something quietly not drawn: since
// kit 0.116.0 the Docent is the only standard body, and a world without docent/kit/ drew every other visitor as a
// plain stand-in.
{
  const served = [
    ["docent", "docent/kit", ["docent.glb", "docent-faces.json", "docent-faces.png"], "other visitors would be drawn as plain stand-ins, not as the Docent"],
    ["hands", "hands/kit", ["hand-left.glb", "hand-right.glb", "controller-left.glb", "controller-right.glb"], "a Quest's controllers would be drawn without the kit's hands"],
    ["sounds", "sounds/kit", ["sounds.json"], "the kit's sounds would be silent"],
  ];
  let missing = 0;
  for (const [kit, at, names, without] of served) {
    for (const name of names) {
      const from = join(root, "vendor", "nswp", kit, name);
      const to = join(dist, at, name);
      if (!existsSync(from)) bad(`The kit in vendor/ has no ${kit}/${name}, so ${without}. Run \`npm run update\`.`);
      else if (!existsSync(to)) bad(`dist/${at}/${name} is missing, so ${without}. Run \`npm run build\`.`);
      else if (sha256(from) !== sha256(to)) bad(`dist/${at}/${name} isn't the kit's own. Run \`npm run build\`.`);
      else continue;
      missing++;
    }
  }
  if (!missing) ok(`the kit's own files are served from this world: the Docent (docent/kit/), the held hands and the sounds`);
}

// 5c'. Music (NSWP-18): where world.json names the works this world performs, the kit's music engine is served at
// music/kit/, every file as the kit in vendor/ has it, and each work beside it as brought in. Where it names none,
// none of it is served.
{
  const works = musicWorks(files.config);
  const kit = join(root, "vendor", "nswp", "music");
  if (!works.length) {
    if (existsSync(join(dist, "music"))) bad("dist/music/ is there, and world.json names no music. Run `npm run build`.");
    else ok("music: none named in world.json, and none served");
  } else if (!existsSync(kit)) bad("world.json names music, and the kit in vendor/ has no music/. Run `npm run update`.");
  else {
    const kitFiles = (function list(d, base = d) {
      return readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? list(join(d, e.name), base) : [relative(base, join(d, e.name))]));
    })(kit);
    const off = kitFiles.filter((f) => !existsSync(join(dist, "music", "kit", f)) || sha256(join(kit, f)) !== sha256(join(dist, "music", "kit", f)));
    const missing = works.filter((w) => !existsSync(join(dist, "music", w, "render.json")));
    if (off.length) bad(`dist/music/kit/ isn't the kit's own (${off.length} file${off.length === 1 ? "" : "s"}, such as ${off[0]}). Run \`npm run build\`.`);
    else if (missing.length) bad(`dist/music/ has no ${missing.join(", ")}. Run \`npm run build\`.`);
    else ok(`music: the kit's engine at music/kit/ (${kitFiles.length} files), and ${works.length === 1 ? `the work ${works[0]}` : `${works.length} works`} beside it`);
    if (!webassemblyOn(files.config)) warn('world.json names music, and WebAssembly is off: the browser will refuse the music engine, and only stand-in voices will sing. Add "webassembly": true beside "world".');
  }
}

// 5d. Items being tried (`npm run try-item`) are for this machine alone: never in what is deployed.
if (existsSync(join(dist, "try"))) bad("dist/try/ is there: items being tried would be served to everyone. Run `npm run build`, which leaves try/ out.");
else ok("no item being tried is in dist/");
if (existsSync(LOCAL_MAP)) bad("dist/.well-known/nswp-local.json is there: it is `npm run dev`'s, for this machine alone. Run `npm run build`, which leaves it out.");

// 5e. WebAssembly: allowed in this page's rules only where world.json says `"webassembly": true`, and the rules the
// build wrote say the same, on both hosts' forms. A string run as code (`'unsafe-eval'`) is never allowed.
{
  const want = webassemblyOn(files.config);
  const written = [];
  try {
    const page = JSON.parse(readFileSync(join(dist, "vercel.json"), "utf8")).headers.find((h) => h.headers.some((x) => x.key === "Content-Security-Policy") && h.source !== "/item-box\\.html");
    written.push(["dist/vercel.json", page.headers.find((x) => x.key === "Content-Security-Policy").value]);
  } catch {
    /* said below */
  }
  try {
    const block = readFileSync(join(dist, "_headers"), "utf8").split(/\n\s*\n/).find((b) => b.startsWith("/*\n"));
    written.push(["dist/_headers", /Content-Security-Policy: (.*)/.exec(block)[1]]);
  } catch {
    /* said below */
  }
  if (written.length < 2) bad("dist/ has no page rules to read (vercel.json and _headers). Run `npm run build`.");
  let agree = written.length === 2;
  for (const [where, csp] of written) {
    const r = scriptRulesIn(csp);
    if (r.unsafeEval) (bad(`${where} lets a string run as code ('unsafe-eval'). Nothing in this world should, and the build never writes it.`), (agree = false));
    else if (r.webassembly !== want) (bad(`${where} ${r.webassembly ? "allows" : "doesn't allow"} WebAssembly, and world.json says ${want ? '"webassembly": true' : "it is off"}. Run \`npm run build\`.`), (agree = false));
  }
  if (agree) ok(want ? "WebAssembly: allowed in this world's page rules (\"webassembly\": true in world.json)" : "WebAssembly: off in this world's page rules, as it is unless world.json says \"webassembly\": true");
}

// 6. The picture a door to this world shows, which a world must have (NSWP-04).
if (doorPictureOwed(files.config.world)) {
  if (signed.world) bad("This world has no 360° picture, and a world must have one: it is what a door to it shows. Run `npm run preview`, then `npm run sign`.");
  else warn("No 360° picture of this world yet. A world must have one before it is signed: once world.json has your address, run `npm run preview`.");
}
for (const p of files.config.world.previews ?? []) {
  const file = join(root, "previews", `${p.sha256}.webp`);
  if (!existsSync(file)) bad(`world.json names a preview that isn't in previews/ (${p.sha256.slice(0, 12)}…). Run \`npm run preview\`.`);
  else if (sha256(file) !== p.sha256) bad(`previews/${p.sha256.slice(0, 12)}….webp doesn't match its name. Run \`npm run preview\`.`);
  else if (p.type === "pano-soft" && statSync(file).size > 16 * 1024) bad(`previews/${p.sha256.slice(0, 12)}….webp, the soft picture, is over 16 KB: no reader takes it. Run \`npm run preview -- --soft-only\`.`);
  else ok(p.type === "pano-soft" ? "the soft picture matches the hash in world.json" : "the preview picture matches the hash in world.json");
}
// Its small, soft copy (NSWP-04, `pano-soft`): not owed as the picture is, but every door in a hall shows it.
if (softPictureMissing(files.config.world))
  warn("No small, soft copy of the 360° picture (\"pano-soft\"). A hall of doors shows a door to this world as water until it has one. Run `npm run preview -- --soft-only` (it keeps your picture), then `npm run sign`.");

// The picture a chat app shows for a link to this world: from the same 360° picture, and never owed.
if ((files.config.world.previews ?? []).some((p) => p.type === "pano")) {
  const flat = linkPicture();
  if (!flat) warn("A link to this world in a chat shows its 360° picture, bent. For a flat one, run `npm run preview -- --link-only` (nothing to sign afterwards).");
  else if (sha256(join(root, "previews", flat)) !== flat.slice(0, 64)) bad(`previews/${flat.slice(0, 12)}….jpg doesn't match its name. Run \`npm run preview -- --link-only\`.`);
  else ok("the picture a link to this world shows matches its name");
}

// 6. Whether the address answers yet (the stranger's walk, stop 3): said plainly, and never a failure, since a world is
// checked here long before it is online. Only the page at `url` is asked, once, with nothing sent but the request;
// `npm run check -- --offline` asks nothing.
if (!placeholder && !madeUp && !process.argv.includes("--offline")) {
  const url = files.config.world.url;
  const answer = await fetch(url, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(5000) }).then(
    (r) => ({ status: r.status, ok: r.ok }),
    (e) => ({ error: e?.name === "TimeoutError" ? "no answer in 5 seconds" : (e?.cause?.code ?? e?.message ?? "no answer") }),
  );
  if (answer.ok) ok(`${url} answers (HTTP ${answer.status}). \`npm run check:live -- ${url}\` says whether it is verified.`);
  else warn(`${url} doesn't answer yet (${answer.error ?? `HTTP ${answer.status}`}). That is expected until dist/ is uploaded there; then \`npm run check:live -- ${url}\`.`);
}

console.log(failed ? `\n${failed} problem${failed === 1 ? "" : "s"} to fix.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
