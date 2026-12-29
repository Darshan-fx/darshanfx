const path = require("path");
const {
  verifySessionRequest,
  isSameOrigin,
  readJsonBody,
  sendJson,
} = require("./_lib/auth");
const { getConfig, putFile } = require("./_lib/github");

const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB
const ALLOWED_EXTS = new Set([".webp", ".png", ".jpg", ".jpeg"]);

function detectImageType(buffer) {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return ".jpg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return ".png";
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return ".webp";
  }
  return null;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  const session = verifySessionRequest(req);
  if (!session) {
    return sendJson(res, 401, { error: "Unauthorized. Please sign in." });
  }

  if (!isSameOrigin(req)) {
    return sendJson(res, 403, { error: "Invalid request origin." });
  }

  if (!getConfig().configured) {
    return sendJson(res, 503, {
      error: "GITHUB_TOKEN is not configured on Vercel. See ADMIN-SETUP.md.",
    });
  }

  let body;
  try {
    body = await readJsonBody(req, Math.ceil(MAX_IMAGE_BYTES * 1.4) + 8192);
  } catch (err) {
    if (err.message === "PAYLOAD_TOO_LARGE") {
      return sendJson(res, 413, { error: "Image exceeds 3 MB limit." });
    }
    return sendJson(res, 400, { error: "Invalid JSON payload." });
  }

  const scope = body.scope === "og" ? "og" : "project";
  let slug = "";
  if (scope !== "og") {
    slug = String(body.slug || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug || slug.length > 60) {
      return sendJson(res, 400, { error: "Invalid project slug." });
    }
  }

  const rawName = path.basename(String(body.filename || "image.webp")).toLowerCase();
  const ext = path.extname(rawName);
  if (!ALLOWED_EXTS.has(ext)) {
    return sendJson(res, 400, {
      error: "Only .webp, .png, .jpg, and .jpeg images are allowed.",
    });
  }

  const dataBase64 = typeof body.dataBase64 === "string"
    ? body.dataBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, "")
    : "";
  if (!dataBase64) {
    return sendJson(res, 400, { error: "Missing image data." });
  }

  const buffer = Buffer.from(dataBase64, "base64");
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) {
    return sendJson(res, 400, { error: "Image must be between 1 byte and 3 MB." });
  }

  const detected = detectImageType(buffer);
  if (!detected) {
    return sendJson(res, 400, {
      error: "File contents do not match a valid WebP, PNG, or JPEG image.",
    });
  }

  const baseStem = path
    .basename(rawName, ext)
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "design";

  const finalName = `${Date.now()}-${baseStem}${detected}`;
  const targetPath =
    scope === "og"
      ? `assets/images/og/${finalName}`
      : `assets/images/projects/${slug}/${finalName}`;

  try {
    await putFile(
      targetPath,
      buffer.toString("base64"),
      `chore(admin): upload ${targetPath} (${session.username})`
    );
    return sendJson(res, 201, { ok: true, path: targetPath });
  } catch {
    return sendJson(res, 502, {
      error: "Failed to upload image to GitHub. Check GITHUB_TOKEN permissions.",
    });
  }
};
