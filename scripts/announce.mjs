// Publishes this world's signed announcement and home layout to Nostr relays.
//
//   npm run announce            show what would be sent, and send nothing
//   npm run announce -- --yes   send it
//
// Publishing is public and can't be taken back, so it never happens by default. At the end it says how many relays took
// both, and names those that didn't: a world on one relay alone is hard to find.
import { publishEvent } from "../vendor/nswp/nswp-core.js";
import { announceRelays, readConfig, readSigned, sentWords, templates, upToDate } from "./lib.mjs";

const files = readConfig();
const signed = readSigned();
if (!signed.world || !signed.layout) {
  console.error("Nothing to announce yet. Run `npm run sign` first.");
  process.exit(1);
}
const t = templates(files);
for (const name of ["world", "layout"]) {
  if (!upToDate(signed[name], t[name])) {
    console.error(`✘ ${name === "world" ? "world.json" : "home.json"} has changed since it was signed. Run \`npm run sign\` again.`);
    process.exit(1);
  }
}
const relays = announceRelays(files.config.relays);
console.log(`World:  ${files.config.world.title} at ${files.config.world.url}`);
console.log(`Signed by: ${signed.world.pubkey}`);
console.log(`Relays: ${relays.join(", ")}`);
if (!process.argv.includes("--yes")) {
  console.log("\nNothing was sent. To publish both events to these relays: npm run announce -- --yes");
  process.exit(0);
}
/** What each relay said of each, `{ [relay]: { world, layout } }`. Each is asked by itself, so that every one is waited for. */
const said = Object.fromEntries(relays.map((relay) => [relay, {}]));
for (const [name, event] of Object.entries(signed)) {
  await Promise.all(relays.map(async (relay) => void (said[relay][name] = (await publishEvent([relay], event)).relays[relay] ?? "timeout")));
  for (const relay of relays) {
    const status = said[relay][name];
    console.log(`  ${status === "ok" ? "✔" : "✘"} ${name} → ${relay}${status === "ok" ? "" : ` (${status === "timeout" ? "no answer" : status})`}`);
  }
}
console.log(`\n${sentWords(said)}`);
process.exit(Object.values(said).some((each) => Object.values(each).includes("ok")) ? 0 : 1);
