// Takes this world's preview: a 360° picture from the main entrance, which a
// door or portal elsewhere can show before anyone comes here (spec §5.8), and
// its small, soft copy (`pano-soft`, NSWP-04: 256×128, a few KB, from the same
// capture), which every door in a hall shows, clear, while the full one
// loads, or instead of it where a hall never sharpens. And the picture a chat
// app shows for a link to this world: the same view, flat, 1200×630, the way
// visitors face as they arrive.
//
//   npm run preview                 take the picture, its soft copy, and the link's picture
//   npm run preview -- --soft-only  keep the picture you have, and make its soft copy from it
//   npm run preview -- --link-only  keep both, and make the link's picture: world.json isn't changed, nothing to sign
//
// It opens the built world in headless Chrome, asks it to photograph itself,
// saves each file under its SHA-256 in previews/, and records both in
// world.json. Needs Google Chrome installed. Sign again afterwards: the
// pictures' hashes are part of the announcement.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { withWorld } from "./chrome.mjs";
import { buildSite, LINK_PICTURE, root, withPreviews } from "./lib.mjs";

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

/**
 * In the page: the picture a link shows, cut out of a 360° one: what an ordinary camera sees 90° wide, turned the way
 * visitors face as they arrive (`yaw`, degrees; the middle of the 360° picture faces -Z). JPEG, which every app reads.
 */
async function linkIn(page, base64, yaw) {
  return page.evaluate(
    async ({ b64, size, yaw }) => {
      const full = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: "image/webp" }));
      const from = new OffscreenCanvas(full.width, full.height).getContext("2d", { willReadFrequently: true });
      from.drawImage(full, 0, 0);
      const src = from.getImageData(0, 0, full.width, full.height).data;
      const out = new OffscreenCanvas(size.width, size.height);
      const ctx = out.getContext("2d");
      const image = ctx.createImageData(size.width, size.height);
      const turn = (yaw * Math.PI) / 180;
      const half = size.width / 2;
      for (let y = 0; y < size.height; y++)
        for (let x = 0; x < size.width; x++) {
          const right = (x + 0.5 - half) / half;
          const up = (size.height / 2 - y - 0.5) / half;
          const u = ((Math.atan(right) - turn) / (2 * Math.PI) + 0.5) * full.width - 0.5;
          const v = (0.5 - Math.atan2(up, Math.hypot(right, 1)) / Math.PI) * full.height - 0.5;
          const [u0, v0] = [Math.floor(u), Math.floor(v)];
          const [fu, fv] = [u - u0, v - v0];
          for (let c = 0; c < 3; c++) {
            const at = (du, dv) => src[4 * (Math.min(full.height - 1, Math.max(0, v0 + dv)) * full.width + ((((u0 + du) % full.width) + full.width) % full.width)) + c];
            image.data[4 * (y * size.width + x) + c] = (at(0, 0) * (1 - fu) + at(1, 0) * fu) * (1 - fv) + (at(0, 1) * (1 - fu) + at(1, 1) * fu) * fv;
          }
          image.data[4 * (y * size.width + x) + 3] = 255;
        }
      ctx.putImageData(image, 0, 0);
      const buf = new Uint8Array(await (await out.convertToBlob({ type: "image/jpeg", quality: 0.85 })).arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      return { base64: btoa(bin) };
    },
    { b64: base64, size: LINK_PICTURE, yaw },
  );
}

const linkOnly = process.argv.includes("--link-only");
const softOnly = !linkOnly && process.argv.includes("--soft-only");
const { config } = await buildSite();
if (new URL(config.world.url).hostname === "example.com") {
  console.error("✘ world.json still has the placeholder address. The preview's address is built from `url`, so set that first.");
  process.exit(1);
}
const dir = join(root, "previews");
const kept = (config.world.previews ?? []).find((p) => p.type === "pano");
if ((softOnly || linkOnly) && !(kept && existsSync(join(dir, `${kept.sha256}.webp`)))) {
  console.error("✘ There is no 360° picture in previews/ to make it from. Run `npm run preview`.");
  process.exit(1);
}
const { shot, soft, link } = await withWorld(async (page) => {
  // The picture: taken now, or the one this world already has.
  const shot = softOnly || linkOnly ? { base64: readFileSync(join(dir, `${kept.sha256}.webp`)).toString("base64"), width: kept.width, height: kept.height } : await page.evaluate(() => window.__nswpTest.capturePreview(2048));
  // The link's is cut from one taken twice as fine, where one is taken: 90° of the usual one is only 512 pixels.
  const fine = softOnly ? null : linkOnly ? shot : await page.evaluate(() => window.__nswpTest.capturePreview(4096));
  const link = fine && (await linkIn(page, fine.base64, config.entryPoints?.["main-entrance"]?.yaw ?? 0));
  return { shot, soft: linkOnly ? null : await softIn(page, shot.base64), link };
});

const save = (picture) => {
  const bytes = Buffer.from(picture.base64, "base64");
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  return { bytes, sha256 };
};
mkdirSync(dir, { recursive: true });
if (link) {
  const flat = save(link);
  for (const f of readdirSync(dir)) if (/^[0-9a-f]{64}\.jpg$/.test(f) && f !== `${flat.sha256}.jpg`) rmSync(join(dir, f));
  writeFileSync(join(dir, `${flat.sha256}.jpg`), flat.bytes);
  console.log(`✔ previews/${flat.sha256}.jpg, what a link to this world shows (${LINK_PICTURE.width}×${LINK_PICTURE.height}, ${flat.bytes.length} bytes)`);
}
if (linkOnly) {
  console.log("Next: npm run build, and deploy. Nothing to sign.");
  process.exit(0);
}
const full = save(shot);
const small = save(soft);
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
