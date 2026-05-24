import fs from "node:fs/promises";
import path from "node:path";
import axios from "axios";

const EXT_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
  "image/avif": ".avif",
};

function extFromMime(mime) {
  if (!mime) return ".jpg";
  const base = mime.split(";")[0].trim().toLowerCase();
  return EXT_BY_MIME[base] || ".jpg";
}

function extFromUrl(imageUrl) {
  try {
    const pathname = new URL(imageUrl).pathname;
    const ext = path.extname(pathname).toLowerCase();
    if ([".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".avif"].includes(ext)) {
      return ext === ".jpeg" ? ".jpg" : ext;
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Скачивает изображения статьи.
 * @returns {Promise<Map<string, string>>} originalUrl → localFilename
 */
export async function downloadAll(imageUrls, { tmpDir, slug, maxSizeMb = 10, timeoutMs = 30000 }) {
  const assetsDir = path.join(tmpDir, slug, "assets");
  await fs.mkdir(assetsDir, { recursive: true });

  const imageMap = new Map();
  const maxBytes = maxSizeMb * 1024 * 1024;
  let index = 0;

  for (const imageUrl of imageUrls) {
    if (imageMap.has(imageUrl)) continue;

    index += 1;
    const padded = String(index).padStart(3, "0");

    try {
      const response = await axios.get(imageUrl, {
        timeout: timeoutMs,
        responseType: "arraybuffer",
        maxContentLength: maxBytes,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; HermesSaveArticle/1.0; +https://github.com/hermes-agent)",
        },
        validateStatus: (s) => s >= 200 && s < 400,
      });

      const contentType = response.headers["content-type"] || "";
      if (!contentType.startsWith("image/")) {
        console.warn(`[image] skip non-image ${imageUrl} (${contentType})`);
        continue;
      }

      const size = response.data?.byteLength ?? 0;
      if (size > maxBytes) {
        console.warn(`[image] skip oversized ${imageUrl} (${size} bytes)`);
        continue;
      }

      const ext = extFromUrl(imageUrl) || extFromMime(contentType);
      const filename = `${slug}_img_${padded}${ext}`;
      await fs.writeFile(path.join(assetsDir, filename), response.data);
      imageMap.set(imageUrl, filename);
    } catch (err) {
      console.warn(`[image] failed ${imageUrl}: ${err.message}`);
    }
  }

  return imageMap;
}

export function getAssetsDir(tmpDir, slug) {
  return path.join(tmpDir, slug, "assets");
}
