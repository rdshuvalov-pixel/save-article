import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { replaceImagePlaceholders } from "../src/llm-clean.js";

describe("replaceImagePlaceholders", () => {
  it("replaces PLACEHOLDER:url with _assets path", () => {
    const map = new Map([
      ["https://example.com/a.jpg", "article_img_001.jpg"],
    ]);
    const input = "Text ![alt](PLACEHOLDER:https://example.com/a.jpg) end";
    const result = replaceImagePlaceholders(input, map);
    assert.equal(result, "Text ![alt](_assets/article_img_001.jpg) end");
  });

  it("replaces direct image URLs from map", () => {
    const map = new Map([
      ["https://example.com/b.png", "article_img_002.png"],
    ]);
    const input = "![pic](https://example.com/b.png)";
    const result = replaceImagePlaceholders(input, map);
    assert.equal(result, "![pic](_assets/article_img_002.png)");
  });

  it("removes unresolved PLACEHOLDER images", () => {
    const input = "![broken](PLACEHOLDER:https://missing.com/x.jpg)";
    const result = replaceImagePlaceholders(input, new Map());
    assert.equal(result.trim(), "");
  });
});
