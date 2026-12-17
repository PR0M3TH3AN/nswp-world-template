// Takes this world's preview: a 360° picture from the main entrance, which a
// door or portal elsewhere can show before anyone comes here (spec §5.8), and
// its small, soft copy (`pano-soft`, NSWP-04: 256×128, a few KB, from the same
// capture), which every door in a hall shows, clear, while the full one
// loads, or instead of it where a hall never sharpens.
//
//   npm run preview                 take the picture, and its soft copy
//   npm run preview -- --soft-only  keep the picture you have, and make its soft copy from it
//
// It opens the built world in headless Chrome, asks it to photograph itself,
// saves each file under its SHA-256 in previews/, and records both in
// world.json. Needs Google Chrome installed. Sign again afterwards: the
// pictures' hashes are part of the announcement.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { withWorld } from "./chrome.mjs";
import { buildSite, root, withPreviews } from "./lib.mjs";

/** The soft copy's size and ceiling (the kit's PREVIEW_LIMITS["pano-soft"]). */
const SOFT = { width: 256, height: 128, bytes: 16 * 1024 };
/**
 * In the page: the soft copy of a picture (its bytes, base64), drawn down small and back up to 256×128, which softens
 * it without darkening its edges, saved as WebP at the highest quality that keeps it within 16 KB. The same as the
 * kit's own worlds' (NSWP scripts/capture-previews.mjs).
 */
async function softIn(page, base64) {
  return page.evaluate(
    async ({ b64, soft }) => {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const full = await createImageBitmap(new Blob([bytes], { type: "image/webp" }));
      const small = new OffscreenCanvas(96, 48);
      const s = small.getContext("2d");
      s.imageSmoothingQuality = "high";
      s.drawImage(full, 0, 0, 96, 48);
      const out = new OffscreenCanvas(soft.width, soft.height);
      const o = out.getContext("2d");
      o.imageSmoothingQuality = "high";
      o.drawImage(small, 0, 0, soft.width, soft.height);
      for (const quality of [0.85, 0.7, 0.5, 0.3]) {
        const blob = await out.convertToBlob({ type: "image/webp", quality });
        if (blob.size <= soft.bytes) {
          const buf = new Uint8Array(await blob.arrayBuffer());
          let bin = "";
          for (const b of buf) bin += String.fromCharCode(b);
          return { base64: btoa(bin), width: soft.width, height: soft.height };
        }
      }
      throw new Error("the soft picture would be over 16 KB");
    },
    { b64: base64, soft: SOFT },
  );
}

const softOnly = process.argv.includes("--soft-only");
const { config } = await buildSite();
if (new URL(config.world.url).hostname === "example.com") {
  console.error("✘ world.json still has the placeholder address. The preview's address is built from `url`, so set that first.");
  process.exit(1);
}
const dir = join(root, "previews");
const kept = (config.world.previews ?? []).find((p) => p.type === "pano");
if (softOnly && !(kept && existsSync(join(dir, `${kept.sha256}.webp`)))) {
  console.error("✘ There is no picture in previews/ to make a soft copy of. Run `npm run preview`.");
  process.exit(1);
}
const { shot, soft } = await withWorld(async (page) => {
  // The picture: taken now, or the one this world already has.
  const shot = softOnly ? { base64: readFileSync(join(dir, `${kept.sha256}.webp`)).toString("base64"), width: kept.width, height: kept.height } : await page.evaluate(() => window.__nswpTest.capturePreview(2048));
  return { shot, soft: await softIn(page, shot.base64) };
});

const save = (picture) => {
  const bytes = Buffer.from(picture.base64, "base64");
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  return { bytes, sha256 };
};
const full = save(shot);
const small = save(soft);
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) if (f.endsWith(".webp") && f !== `${full.sha256}.webp` && f !== `${small.sha256}.webp`) rmSync(join(dir, f));
writeFileSync(join(dir, `${full.sha256}.webp`), full.bytes);
writeFileSync(join(dir, `${small.sha256}.webp`), small.bytes);
const path = join(root, "world.json");
const before = readFileSync(path, "utf8");
const at = (sha) => new URL(`previews/${sha}.webp`, JSON.parse(before).world.url).href;
const written = withPreviews(before, [
  { url: at(full.sha256), type: "pano", sha256: full.sha256, width: shot.width, height: shot.height },
  { url: at(small.sha256), type: "pano-soft", sha256: small.sha256, width: soft.width, height: soft.height },
]);
writeFileSync(path, written.text);
console.log(softOnly ? `✔ previews/${full.sha256}.webp kept as it was` : `✔ previews/${full.sha256}.webp (${shot.width}×${shot.height}, ${full.bytes.length} bytes)`);
console.log(`✔ previews/${small.sha256}.webp, its soft copy (${soft.width}×${soft.height}, ${small.bytes.length} bytes)`);
console.log(written.whole ? "world.json now names both. It was laid out in a way one line couldn't be put in, so it was written whole: your own lines are all there, laid out afresh." : "world.json now names both, in one line: the rest of the file is as you wrote it.");
console.log("Next: npm run sign, npm run build, deploy, npm run announce.");
