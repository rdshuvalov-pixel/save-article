/**
 * Очистка заголовка и безопасное имя файла.
 */
export function cleanTitle(raw, maxLength = 70) {
  if (!raw) return "article";
  let title = raw.trim();
  title = title.replace(/\s*\/\s*Хабр.*$/i, "");
  title = title.replace(/\s*\|\s*.*$/, "");
  title = title.replace(/[^\p{L}\p{N}\s\-–—.,!?():«»""'']/gu, " ");
  title = title.replace(/\s+/g, " ").trim();
  if (title.length > maxLength) {
    title = `${title.slice(0, maxLength - 1).trim()}…`;
  }
  return title || "article";
}

export function slugify(title) {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base || "article";
}

export function buildFilename(title, date = new Date()) {
  const ymd = date.toISOString().slice(0, 10);
  return `${ymd}-${slugify(title)}.md`;
}
