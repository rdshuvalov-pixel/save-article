import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createLlmClient } from "./llm/index.js";
import { stripCodeFences } from "./llm/utils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let cachedPrompt = null;

function loadSystemPrompt(root) {
  if (cachedPrompt) return cachedPrompt;
  const promptPath = path.join(root, "prompts", "clean_article.txt");
  cachedPrompt = fs.readFileSync(promptPath, "utf8").trim();
  return cachedPrompt;
}

/**
 * Заменяет PLACEHOLDER:url на локальные пути _assets/filename.
 */
export function replaceImagePlaceholders(text, imageMap) {
  let result = text;

  for (const [originalUrl, filename] of imageMap.entries()) {
    const localPath = `_assets/${filename}`;
    const escaped = originalUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result.replace(new RegExp(`PLACEHOLDER:${escaped}`, "g"), localPath);
    result = result.replace(
      new RegExp(`!\\[([^\\]]*)\\]\\(${escaped}\\)`, "g"),
      `![$1](${localPath})`
    );
  }

  // Оставшиеся PLACEHOLDER — убрать битые картинки
  result = result.replace(/!\[[^\]]*\]\(PLACEHOLDER:[^)]+\)/g, "");
  result = result.replace(/PLACEHOLDER:[^\s)]+/g, "");

  return result;
}

export async function cleanMarkdownWithLlm(markdown, title, config, imageMap = new Map()) {
  const client = createLlmClient(config);
  const system = loadSystemPrompt(config.root);

  const userMessage = `Заголовок: ${title}

Черновик markdown:

${markdown}`;

  const cleaned = await client.chat({ system, user: userMessage });
  return replaceImagePlaceholders(stripCodeFences(cleaned), imageMap);
}
