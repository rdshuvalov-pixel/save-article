import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import axios from "axios";
import { downloadAll } from "../src/image-downloader.js";

describe("downloadAll", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("downloads images and returns filename mapping", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "save-article-test-"));
    const imageData = Buffer.from("fake-image");

    mock.method(axios, "get", async () => ({
      data: imageData,
      headers: { "content-type": "image/jpeg" },
    }));

    const map = await downloadAll(["https://example.com/photo.jpg"], {
      tmpDir,
      slug: "test-article",
      maxSizeMb: 10,
      timeoutMs: 5000,
    });

    assert.equal(map.size, 1);
    assert.ok(map.has("https://example.com/photo.jpg"));
    const filename = map.get("https://example.com/photo.jpg");
    assert.match(filename, /^test-article_img_001\.jpg$/);

    const saved = path.join(tmpDir, "test-article", "assets", filename);
    const content = await fs.readFile(saved);
    assert.equal(content.toString(), "fake-image");

    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("skips non-image content types", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "save-article-test-"));

    mock.method(axios, "get", async () => ({
      data: Buffer.from("not-image"),
      headers: { "content-type": "text/html" },
    }));

    const map = await downloadAll(["https://example.com/page.html"], {
      tmpDir,
      slug: "test-article",
      maxSizeMb: 10,
      timeoutMs: 5000,
    });

    assert.equal(map.size, 0);
    await fs.rm(tmpDir, { recursive: true, force: true });
  });
});
