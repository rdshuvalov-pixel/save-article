import { JSDOM } from "jsdom";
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

function pickArticleRoot(document) {
  const selectors = [
    ".article-content",
    ".post-content",
    "article",
    "[itemprop='articleBody']",
    "main",
  ];
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el && el.textContent.trim().length > 200) return el;
  }
  return document.body;
}

export function extractTitle(document, titleMaxLength) {
  const habr = document.querySelector(".article-content__title");
  const raw = habr?.textContent?.trim() || document.title || "article";
  return cleanTitle(raw, titleMaxLength);
}

export function htmlToMarkdown(html, titleMaxLength) {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  const title = extractTitle(document, titleMaxLength);
  const root = pickArticleRoot(document);
  const markdown = turndown.turndown(root.innerHTML).trim();
  return { title, markdown, sourceUrl: dom.window.location?.href };
}
