import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";
import TurndownService from "turndown";
import { cleanTitle } from "./slug.js";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  emDelimiter: "*",
});

turndown.addRule("removeScripts", {
  filter: ["script", "style", "noscript", "iframe"],
  replacement: () => "",
});

function resolveUrl(base, relative) {
  try {
    return new URL(relative, base).href;
  } catch {
    return null;
  }
}

function pickImageSrc(img) {
  const candidates = [
    img.getAttribute("src"),
    img.getAttribute("data-src"),
    img.getAttribute("data-original"),
    img.getAttribute("data-lazy-src"),
  ];
  for (const c of candidates) {
    if (c && !c.startsWith("data:")) return c;
  }
  const srcset = img.getAttribute("srcset");
  if (srcset) {
    const first = srcset.split(",")[0]?.trim().split(/\s+/)[0];
    if (first && !first.startsWith("data:")) return first;
  }
  return null;
}

function collectImageUrls(root, pageUrl) {
  const urls = new Set();
  for (const img of root.querySelectorAll("img")) {
    const src = pickImageSrc(img);
    if (!src) continue;
    const absolute = resolveUrl(pageUrl, src);
    if (absolute && !absolute.startsWith("data:")) {
      urls.add(absolute);
    }
  }
  return [...urls];
}

function extractTitle(document, article, titleMaxLength) {
  const habr = document.querySelector(".article-content__title");
  if (habr?.textContent?.trim()) {
    return cleanTitle(habr.textContent.trim(), titleMaxLength);
  }

  const pageH1 = document.querySelector("article h1, main h1, h1");
  if (pageH1?.textContent?.trim()) {
    return cleanTitle(pageH1.textContent.trim(), titleMaxLength);
  }

  if (article?.content) {
    const contentDom = new JSDOM(article.content);
    const h1 = contentDom.window.document.querySelector("h1");
    if (h1?.textContent?.trim()) {
      return cleanTitle(h1.textContent.trim(), titleMaxLength);
    }
  }

  const raw = article?.title || document.title || "article";
  return cleanTitle(raw, titleMaxLength);
}

/**
 * Извлекает статью через Readability и возвращает markdown + метаданные.
 */
export function extractArticle(html, url, titleMaxLength = 70) {
  const dom = new JSDOM(html, { url });
  const { document } = dom.window;

  const reader = new Readability(document);
  const article = reader.parse();

  if (!article?.content) {
    throw new Error(`Не удалось извлечь контент статьи: ${url}`);
  }

  const contentDom = new JSDOM(article.content, { url });
  const contentDoc = contentDom.window.document;
  const title = extractTitle(document, article, titleMaxLength);
  const images = collectImageUrls(contentDoc, url);
  const markdown = turndown.turndown(contentDoc.body.innerHTML).trim();

  return {
    title,
    html: article.content,
    markdown,
    images,
    sourceUrl: url,
  };
}

/** @deprecated используй extractArticle */
export function htmlToMarkdown(html, titleMaxLength) {
  const result = extractArticle(html, "https://example.com/", titleMaxLength);
  return { title: result.title, markdown: result.markdown, sourceUrl: result.sourceUrl };
}

export function extractTitleFromDocument(document, titleMaxLength) {
  return extractTitle(document, null, titleMaxLength);
}
