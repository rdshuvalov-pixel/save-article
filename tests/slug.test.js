import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cleanTitle, slugify, buildFilename } from "../src/slug.js";

describe("cleanTitle", () => {
  it("removes Habr suffix", () => {
    assert.equal(cleanTitle("Новость дня / Хабр"), "Новость дня");
  });

  it("removes pipe suffix", () => {
    assert.equal(cleanTitle("Заголовок | Site Name"), "Заголовок");
  });

  it("truncates long titles", () => {
    const long = "а".repeat(100);
    assert.ok(cleanTitle(long, 70).length <= 70);
  });
});

describe("slugify", () => {
  it("produces filesystem-safe slug", () => {
    assert.match(slugify("Привет, мир!"), /^[a-z0-9а-яё-]+$/i);
  });
});

describe("buildFilename", () => {
  it("includes date prefix", () => {
    const name = buildFilename("Test", new Date("2026-05-24T12:00:00Z"));
    assert.equal(name, "2026-05-24-test.md");
  });
});
