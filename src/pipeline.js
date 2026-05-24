import { fetchHtml } from "./fetch.js";
import { htmlToMarkdown } from "./parse.js";
import { cleanMarkdownWithLlm } from "./llm-clean.js";
import { formatArticleFile, saveLocal, uploadWebdav } from "./storage.js";

/**
 * Полный пайплайн: fetch → parse → LLM → save → WebDAV.
 */
export async function processArticle(url, config, { skipWebdav = false } = {}) {
  const html = await fetchHtml(url, config.requestTimeoutMs);
  const parsed = htmlToMarkdown(html, config.titleMaxLength);
  parsed.sourceUrl = url;

  const cleanedMarkdown = await cleanMarkdownWithLlm(
    parsed.markdown,
    parsed.title,
    config
  );

  const body = formatArticleFile({
    title: parsed.title,
    markdown: cleanedMarkdown,
    sourceUrl: parsed.sourceUrl,
  });

  const localPath = await saveLocal(config, parsed.title, body);
  let remotePath = null;
  if (!skipWebdav) {
    remotePath = await uploadWebdav(config, localPath, parsed.title);
  }

  return {
    title: parsed.title,
    localPath,
    remotePath,
    chars: body.length,
  };
}
