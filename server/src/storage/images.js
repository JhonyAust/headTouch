const crypto = require("crypto");
const sharp = require("sharp");
const { getDriver } = require("./drivers");
const { badRequest } = require("../core/errors");

/**
 * Every image is stored as WebP in three sizes that differ only by suffix:
 *   <base>-full.webp   <base>-medium.webp   <base>-thumb.webp
 * The database keeps only the "-full" URL (same single string as before); the website derives the
 * smaller ones from it. Keep in step with client/src/lib/image.js.
 */
const SIZES = { full: 1600, medium: 800, thumb: 400 };
// Homepage banners fill the whole width of large screens, so they keep more detail.
const BANNER_SIZES = { full: 2560, medium: 1280, thumb: 640 };
const FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif", "heif", "tiff"]);

sharp.cache(false); // keeps memory flat on small servers
sharp.concurrency(1);

async function assertImage(buffer) {
  const meta = await sharp(buffer).metadata().catch(() => null);
  if (!meta || !FORMATS.has(meta.format)) throw badRequest("This file is not a supported image. Use JPG, PNG or WebP.");
  if (meta.width * meta.height > 80_000_000) throw badRequest("This image is too large. Use a smaller one.");
}

/** Saves all sizes and returns the public URL of the full one. `base` is the key without suffix. */
async function storeImage(buffer, base = `uploads/${new Date().toISOString().slice(0, 7)}/${crypto.randomBytes(10).toString("hex")}`, sizes = SIZES) {
  const driver = getDriver();
  await assertImage(buffer);
  const files = [];
  for (const [name, size] of Object.entries(sizes)) {
    const body = await sharp(buffer)
      .rotate() // applies the camera orientation, then metadata (including GPS) is dropped
      .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
      .webp({ quality: name === "thumb" ? 76 : sizes === BANNER_SIZES ? 88 : 82, effort: 5, smartSubsample: true })
      .toBuffer();
    files.push([`${base}-${name}.webp`, body]);
  }
  await Promise.all(files.map(([key, body]) => driver.put(key, body, "image/webp")));
  return driver.url(`${base}-full.webp`);
}

module.exports = { storeImage, SIZES, BANNER_SIZES };
