const fs = require("fs");
const path = require("path");
const {
  verifySessionRequest,
  isSameOrigin,
  readJsonBody,
  sendJson,
} = require("./_lib/auth");
const { getConfig, getFile, putFile } = require("./_lib/github");

const CONTENT_PATH = "data/content.json";
const SITE_URL = "https://darshanfx.vercel.app";
const DEFAULT_OG_TITLE = "DarshanFx | Premium Graphic Designer in Rajasthan";
const DEFAULT_OG_DESC =
  "Premium posters, thumbnails, social media creatives, branding graphics, and promotional campaign visuals by Kanhaiyalal Suthar.";
const DEFAULT_OG_IMAGE = "og-image.jpg";

function isSafeImagePath(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 300) return false;
  if (trimmed.includes("..")) return false;
  if (/^https:\/\//i.test(trimmed)) return true;
  if (/^og-image\.(jpg|jpeg|png|webp)$/i.test(trimmed)) return true;
  return /^(assets|15-August)\/[a-zA-Z0-9._\-\/]+$/.test(trimmed);
}

function escapeHtmlAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function detectMimeFromPath(imgPath) {
  const clean = imgPath.split("?")[0].toLowerCase();
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

function buildAbsoluteOgImageUrl(ogImage, version) {
  const base = /^https:\/\//i.test(ogImage)
    ? ogImage.split("?")[0]
    : `${SITE_URL}/${ogImage.replace(/^\/+/, "").split("?")[0]}`;
  const v = String(version || "2").replace(/[^a-zA-Z0-9_-]/g, "") || "2";
  return `${base}?v=${v}`;
}

function replaceMetaTag(html, attrName, attrVal, newContent) {
  const escaped = escapeHtmlAttr(newContent);
  const re = new RegExp(
    `<meta\\s+${attrName}="${attrVal}"[\\s\\S]*?content="[^"]*"\\s*/?>`,
    "i"
  );
  const replacement = `<meta ${attrName}="${attrVal}" content="${escaped}">`;
  return re.test(html) ? html.replace(re, replacement) : html;
}

function updateIndexHtmlMeta(html, settings) {
  const title = settings.ogTitle || DEFAULT_OG_TITLE;
  const desc = settings.ogDescription || DEFAULT_OG_DESC;
  const ogImgPath = settings.ogImage || DEFAULT_OG_IMAGE;
  const ogImgUrl = buildAbsoluteOgImageUrl(ogImgPath, settings.ogImageVersion);
  const ogMime = detectMimeFromPath(ogImgPath);

  let updated = html;
  updated = replaceMetaTag(updated, "property", "og:title", title);
  updated = replaceMetaTag(updated, "property", "og:description", desc);
  updated = replaceMetaTag(updated, "property", "og:image", ogImgUrl);
  updated = replaceMetaTag(updated, "property", "og:image:secure_url", ogImgUrl);
  updated = replaceMetaTag(updated, "property", "og:image:type", ogMime);
  updated = replaceMetaTag(updated, "property", "og:image:alt", title);
  updated = replaceMetaTag(updated, "name", "twitter:title", title);
  updated = replaceMetaTag(updated, "name", "twitter:description", desc);
  updated = replaceMetaTag(updated, "name", "twitter:image", ogImgUrl);
  return updated;
}

function cleanStr(val, max = 300) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, max);
}

function validateContentPayload(input) {
  if (!input || typeof input !== "object") {
    return { error: "Content body must be an object." };
  }

  const rawSettings = input.settings || {};
  const settings = {
    brandName: cleanStr(rawSettings.brandName || "DarshanFx", 60),
    available: Boolean(rawSettings.available),
    availabilityText: cleanStr(
      rawSettings.availabilityText || "Available for freelance projects",
      100
    ),
    heroTitleLine1: cleanStr(rawSettings.heroTitleLine1 || "Premium design", 80),
    heroTitleLine2: cleanStr(
      rawSettings.heroTitleLine2 || "that drives attention.",
      80
    ),
    heroSubtitle: cleanStr(rawSettings.heroSubtitle, 400),
    whatsappNumber: String(rawSettings.whatsappNumber || "")
      .replace(/\D/g, "")
      .slice(0, 15),
    email: cleanStr(rawSettings.email, 120),
    location: cleanStr(rawSettings.location, 100),
    turnaroundNote: cleanStr(rawSettings.turnaroundNote, 160),
    yearsExperience: cleanStr(rawSettings.yearsExperience || "1+", 16),
    designsCreated: Math.max(0, Math.min(1000000, Number(rawSettings.designsCreated) || 0)),
    ogTitle: cleanStr(rawSettings.ogTitle || DEFAULT_OG_TITLE, 120),
    ogDescription: cleanStr(rawSettings.ogDescription || DEFAULT_OG_DESC, 260),
    ogImage: isSafeImagePath(rawSettings.ogImage)
      ? rawSettings.ogImage.trim().split("?")[0]
      : DEFAULT_OG_IMAGE,
    ogImageVersion: cleanStr(String(rawSettings.ogImageVersion || "2"), 32)
      .replace(/[^a-zA-Z0-9_-]/g, "") || "2",
  };

  if (!settings.whatsappNumber) {
    return { error: "A valid WhatsApp number is required." };
  }
  if (!settings.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email)) {
    return { error: "A valid email address is required." };
  }

  if (!Array.isArray(input.projects) || input.projects.length === 0) {
    return { error: "At least one project is required." };
  }

  const allowedCategories = new Set([
    "posters",
    "thumbnails",
    "branding",
    "social-media",
    "mockups",
  ]);
  const seenIds = new Set();
  const projects = [];

  for (const p of input.projects) {
    const id = cleanStr(p?.id, 60)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const title = cleanStr(p?.title, 100);
    const category = cleanStr(p?.category, 30);

    if (!id || seenIds.has(id)) {
      return { error: `Duplicate or invalid project ID: "${p?.id || ""}".` };
    }
    if (!title) {
      return { error: `Project "${id}" must have a title.` };
    }
    if (!allowedCategories.has(category)) {
      return { error: `Project "${title}" has an invalid category.` };
    }

    const images = Array.isArray(p.images)
      ? p.images.filter(isSafeImagePath).map((s) => s.trim())
      : [];
    if (images.length === 0) {
      return { error: `Project "${title}" must include at least one valid image.` };
    }

    const meta = Array.isArray(p.meta)
      ? p.meta.map((m) => cleanStr(m, 40)).filter(Boolean).slice(0, 6)
      : [];

    seenIds.add(id);
    projects.push({
      id,
      title,
      category,
      categoryLabel: cleanStr(p.categoryLabel || category, 40),
      unitLabel: cleanStr(p.unitLabel || "Designs", 24),
      layout: p.layout === "landscape" ? "landscape" : "collage",
      featured: Boolean(p.featured),
      description: cleanStr(p.description, 400),
      meta,
      images,
    });
  }

  const testimonials = [];
  if (Array.isArray(input.testimonials)) {
    for (const t of input.testimonials.slice(0, 12)) {
      const quote = cleanStr(t?.quote, 400);
      const author = cleanStr(t?.author, 80);
      const role = cleanStr(t?.role, 80);
      if (!quote || !author) continue;
      testimonials.push({ quote, author, role });
    }
  }

  return { data: { settings, projects, testimonials } };
}

function readLocalContent() {
  const localPath = path.join(process.cwd(), CONTENT_PATH);
  const raw = fs.readFileSync(localPath, "utf8");
  return JSON.parse(raw);
}

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const { configured } = getConfig();
      if (configured) {
        const file = await getFile(CONTENT_PATH);
        if (file?.content) {
          const decoded = Buffer.from(file.content, "base64").toString("utf8");
          const parsed = JSON.parse(decoded);
          return sendJson(res, 200, parsed, "no-store");
        }
      }
      return sendJson(res, 200, readLocalContent(), "no-store");
    } catch {
      try {
        return sendJson(res, 200, readLocalContent(), "no-store");
      } catch {
        return sendJson(res, 500, { error: "Could not load site content." });
      }
    }
  }

  if (req.method === "PUT") {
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
      body = await readJsonBody(req, 512 * 1024);
    } catch (err) {
      if (err.message === "PAYLOAD_TOO_LARGE") {
        return sendJson(res, 413, { error: "Content payload too large." });
      }
      return sendJson(res, 400, { error: "Invalid JSON payload." });
    }

    const validated = validateContentPayload(body);
    if (validated.error) {
      return sendJson(res, 400, { error: validated.error });
    }

    try {
      const jsonString = `${JSON.stringify(validated.data, null, 2)}\n`;
      const base64 = Buffer.from(jsonString, "utf8").toString("base64");
      await putFile(
        CONTENT_PATH,
        base64,
        `chore(admin): update site content via admin panel (${session.username})`
      );

      // Sync static OG/Twitter meta tags in index.html so WhatsApp/social crawlers see updates
      let metaUpdated = false;
      const indexFile = await getFile("index.html");
      if (indexFile?.content) {
        const currentHtml = Buffer.from(indexFile.content, "base64").toString("utf8");
        const nextHtml = updateIndexHtmlMeta(currentHtml, validated.data.settings);
        if (nextHtml !== currentHtml) {
          await putFile(
            "index.html",
            Buffer.from(nextHtml, "utf8").toString("base64"),
            `chore(admin): update link preview meta tags (${session.username})`
          );
          metaUpdated = true;
        }
      }

      return sendJson(res, 200, { ok: true, content: validated.data, metaUpdated });
    } catch {
      return sendJson(res, 502, {
        error: "Failed to save content to GitHub. Check GITHUB_TOKEN permissions.",
      });
    }
  }

  return sendJson(res, 405, { error: "Method not allowed." });
};

module.exports.updateIndexHtmlMeta = updateIndexHtmlMeta;
module.exports.validateContentPayload = validateContentPayload;
