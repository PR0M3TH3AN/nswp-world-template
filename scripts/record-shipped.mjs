// Records the template's own README.md, src/index.html and items/README.md in scripts/shipped.json, by git's hash of
// each (`git hash-object`), so that `npm run update` can tell a world's copy that is still the template's own, word for
// word, from one its owner changed. Run it in the template whenever one of those files changes; its test fails until
// you do. A world never needs it.
//
//   node scripts/record-shipped.mjs
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
/** The files a world gets from the template once, and an update may bring again while they are still the template's own. */
export const SHIPPED_FILES = ["README.md", "src/index.html", "items/README.md"];
export const SHIPPED = join(root, "scripts", "shipped.json");

/** Git's hash of a file in this folder, or null where it isn't there. */
export const blobOf = (path, at = root) => (existsSync(join(at, path)) ? execFileSync("git", ["-C", at, "hash-object", "--", path], { encoding: "utf8" }).trim() : null);

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const shipped = existsSync(SHIPPED) ? JSON.parse(readFileSync(SHIPPED, "utf8")) : {};
  let added = 0;
  for (const path of SHIPPED_FILES) {
    const blob = blobOf(path);
    const list = (shipped[path] ??= []);
    if (blob && !list.includes(blob)) list.push(blob), added++;
  }
  writeFileSync(SHIPPED, `${JSON.stringify(shipped, null, 2)}\n`);
  console.log(added ? `recorded ${added} file${added === 1 ? "" : "s"} in scripts/shipped.json` : "scripts/shipped.json has every one already");
}
