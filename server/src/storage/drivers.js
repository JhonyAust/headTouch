const fs = require("fs/promises");
const path = require("path");
const env = require("../config/env");
const { HttpError } = require("../core/errors");
const { logger } = require("../core/logger");

const UPLOAD_DIR = path.join(__dirname, "../../uploads");
const ONE_YEAR = "public, max-age=31536000, immutable";

/** Cloudflare R2 through its S3-compatible API. */
function createR2Driver({ endpoint, accessKeyId, secretAccessKey, bucket, publicUrl }) {
  const { S3Client, PutObjectCommand, HeadObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
  const client = new S3Client({
    region: "auto",
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return {
    name: "r2",
    url: (key) => `${publicUrl}/${key}`,
    put: (key, body, contentType) =>
      client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType, CacheControl: ONE_YEAR })),
    async exists(key) {
      try {
        await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
        return true;
      } catch (error) {
        if (error.$metadata?.httpStatusCode === 404) return false;
        throw error;
      }
    },
    remove: (key) => client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })),
  };
}

/** Development only: files on this computer, served by the API under /uploads. */
const localDriver = {
  name: "local",
  url: (key) => `http://localhost:${env.port}/uploads/${key}`,
  async put(key, body) {
    const file = path.join(UPLOAD_DIR, key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, body);
  },
  exists: (key) => fs.access(path.join(UPLOAD_DIR, key)).then(() => true, () => false),
  remove: (key) => fs.rm(path.join(UPLOAD_DIR, key), { force: true }),
};

let active;
function getDriver() {
  if (active) return active;
  if (!env.missingR2.length) active = createR2Driver(env.r2);
  else if (!env.isProd) active = localDriver;
  else {
    logger("storage").error("Cloudflare R2 is not configured", { missing: env.missingR2 });
    const error = new HttpError(503, "Image storage is not set up yet. Add the Cloudflare R2 settings to the server.");
    error.expose = true;
    throw error;
  }
  return active;
}

module.exports = { getDriver, UPLOAD_DIR };
