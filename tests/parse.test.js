import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extractArticle } from "../src/parse.js";

const FIXTURE_HTML = `<!DOCTYPE html>
<html>
<head><title>Test Article | Example Site</title></head>
<body>
  <nav>Navigation menu</nav>
  <article>
    <h1>Test Article Title</h1>
    <p>This is the main paragraph with enough text to pass readability checks easily.</p>
    <p>Second paragraph continues the article body content for extraction.</p>
    <img src="/images/photo.jpg" alt="Photo">
    <img data-src="https://cdn.example.com/lazy.png" alt="Lazy">
  </article>
  <footer>Footer links</footer>
</body>
</html>`;

describe("extractArticle", () => {
  it("extracts title and markdown from HTML", () => {
    const result = extractArticle(
      FIXTURE_HTML,
      "https://example.com/article",
      70
    );
    assert.equal(result.title, "Test Article Title");
    assert.match(result.markdown, /main paragraph/i);
    assert.equal(result.sourceUrl, "https://example.com/article");
  });

  it("collects absolute image URLs including data-src", () => {
    const result = extractArticle(
      FIXTURE_HTML,
      "https://example.com/article",
      70
    );
    assert.ok(result.images.includes("https://example.com/images/photo.jpg"));
    assert.ok(result.images.includes("https://cdn.example.com/lazy.png"));
  });
});
