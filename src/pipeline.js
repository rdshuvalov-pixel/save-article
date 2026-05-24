import fs from "node:fs/promises";
import path from "node:path";
import { fetchHtml } from "./fetch.js";
import { extractArticle } from "./parse.js";
import { downloadAll, getAssetsDir } from "./image-downloader.js";
import { cleanMarkdownWithLlm } from "./llm-clean.js";
import { buildArticleMarkdown, buildArticlePaths } from "./md-builder.js";
import { saveLocal, uploadArticle, cleanupTmp } from "./storage.js";

/**
 * Полный пайплайн: fetch → extract → images → LLM → save → WebDAV.
 */
export async function processArticle(url, config, { skipWebdav = false } = {}) {
  const html = await fetchHtml(url, config.requestTimeoutMs);
  const extracted = extractArticle(html, url, config.titleMaxLength);
  const { slug } = buildArticlePaths(extracted.title);
  const tmpDir = config.tempDir;

  const imageMap = await downloadAll(extracted.images, {
    tmpDir,
    slug,
    maxSizeMb: config.imageMaxSizeMb,
    timeoutMs: config.requestTimeoutMs,
  });

  const cleanedMarkdown = await cleanMarkdownWithLlm(
    extracted.markdown,
    extracted.title,
    config,
    imageMap
  );

  const body = buildArticleMarkdown({
    title: extracted.title,
    sourceUrl: url,
    cleanedText: cleanedMarkdown,
  });

  const { filePath, month } = await saveLocal(config, extracted.title, body);
  const assetsDir = getAssetsDir(tmpDir, slug);

  let webdavPath = null;
  if (!skipWebdav) {
    webdavPath = await uploadArticle({
      config,
      mdPath: filePath,
      assetsDir,
      slug,
      month,
    });
  }

  await cleanupTmp(tmpDir, slug);

  return {
    title: extracted.title,
    localPath: filePath,
    webdavPath,
    imageCount: imageMap.size,
    chars: body.length,
  };
}
