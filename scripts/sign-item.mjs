// Signs an item's description (NSWP-17) with this world's own publisher key, or another key of yours.
//
//   npm run sign-item -- lantern.item.json                       with this world's key (the one `npm run sign` uses)
//   npm run sign-item -- lantern.item.json --key-file <file>     with a key of its own, kept for items
//   npm run sign-item -- lantern.item.json --out lantern.event.json
//
// It checks the description as a reader will, and refuses one with a word that stops it, saying each word and why.
// Once signed, it writes the signed item to signed/items/<d>.event.json (or --out), and says the item's coordinate
// and its address (naddr1…), which is what a visitor's Bag takes. It needs no network, and publishes nothing.
//
// The key decides who made it, everywhere: every item signed with one key reads as one maker's, in every world and
// every bag. Signed with this world's key, it is this world's. That can't be changed later.
//
// Publishing it is yours to do, by hand: node vendor/nswp/nswp-cli.js publish signed/items/<d>.event.json
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { keyPath, readConfig, root } from "./lib.mjs";

const args = process.argv.slice(2);
const value = (name) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 ? args[at + 1] : undefined;
};
const taken = new Set(["--key-file", "--out", "--out-dir"].flatMap((f) => (args.includes(f) ? [args.indexOf(f), args.indexOf(f) + 1] : [])));
const input = args.find((a, i) => !a.startsWith("--") && !taken.has(i));
if (!input) {
  console.error("Say which description to sign: npm run sign-item -- lantern.item.json [--key-file <file>] [--out <file>]");
  process.exit(1);
}
const { config } = readConfig();
const own = value("key-file");
const key = own ?? keyPath(config);
if (!existsSync(key)) {
  console.error(own ? `No key at ${own}.` : `No key at ${key}. Run \`npm run keygen\` first, set NSWP_KEY_FILE, or give --key-file.`);
  process.exit(1);
}
console.log(own ? `Signing with the key at ${own}.` : "Signing with this world's own key: the item will read as made by this world, everywhere.");
const out = value("out") ? ["--out", value("out")] : ["--out-dir", value("out-dir") ?? join(root, "signed", "items")];
if (out[0] === "--out-dir") mkdirSync(out[1], { recursive: true });
// The kit's own command does the signing, and only the key's path is handed to it: the key is read there and nowhere else.
const relays = Array.isArray(config.relays) && config.relays.length ? ["--relays", config.relays.join(",")] : [];
const run = spawnSync(process.execPath, [join(root, "vendor", "nswp", "nswp-cli.js"), "sign-item", input, "--key-file", key, ...out, ...relays], { stdio: "inherit" });
if (run.status === 0) console.log("Publishing it is yours to do: node vendor/nswp/nswp-cli.js publish <the signed file>. Public relays, for good.");
process.exit(run.status ?? 1);
