import { slugify } from "./slug.js";

export function monthFolder(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

export function formatSavedAt(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function buildArticleMarkdown({ title, sourceUrl, cleanedText, savedAt = new Date() }) {
  const lines = [
    `# ${title}`,
    "",
    `> Источник: ${sourceUrl}`,
    `> Сохранено: ${formatSavedAt(savedAt)}`,
    "",
    "---",
    "",
    cleanedText.trim(),
    "",
  ];
  return lines.join("\n");
}

export function buildArticlePaths(title, date = new Date()) {
  const slug = slugify(title);
  const month = monthFolder(date);
  const filename = `${slug}.md`;
  return { slug, month, filename };
}
