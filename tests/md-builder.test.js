import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildArticleMarkdown,
  buildArticlePaths,
  formatSavedAt,
  monthFolder,
} from "../src/md-builder.js";

describe("md-builder", () => {
  const date = new Date("2026-05-24T15:30:00Z");

  it("builds markdown with metadata block", () => {
    const md = buildArticleMarkdown({
      title: "Test Title",
      sourceUrl: "https://example.com/post",
      cleanedText: "Body text here.",
      savedAt: date,
    });
    assert.match(md, /^# Test Title/);
    assert.match(md, /> Источник: https:\/\/example.com\/post/);
    assert.match(md, /> Сохранено:/);
    assert.match(md, /^---$/m);
    assert.match(md, /Body text here\./);
  });

  it("buildArticlePaths returns slug and month folder", () => {
    const paths = buildArticlePaths("Hello World", date);
    assert.equal(paths.filename, "hello-world.md");
    assert.equal(paths.month, "2026-05");
    assert.equal(paths.slug, "hello-world");
  });

  it("monthFolder returns YYYY-MM", () => {
    assert.equal(monthFolder(date), "2026-05");
  });

  it("formatSavedAt includes date and time", () => {
    const formatted = formatSavedAt(date);
    assert.match(formatted, /2026-05-24 \d{2}:\d{2}/);
  });
});
