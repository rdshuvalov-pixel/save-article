import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createLlmClient, LlmError } from "../src/llm/index.js";

describe("createLlmClient", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("throws when openrouter key is missing", () => {
    assert.throws(
      () =>
        createLlmClient({
          llm: {
            provider: "openrouter",
            model: "test",
            maxTokens: 1000,
            baseUrl: "",
            apiKey: "",
          },
        }),
      (err) => err instanceof LlmError && err.provider === "openrouter"
    );
  });

  it("throws for unknown provider", () => {
    assert.throws(
      () =>
        createLlmClient({
          llm: {
            provider: "unknown",
            model: "test",
            maxTokens: 1000,
            baseUrl: "",
            apiKey: "key",
          },
        }),
      (err) => err instanceof LlmError && /неизвестный провайдер/.test(err.message)
    );
  });

  it("returns client with chat method for valid openrouter config", () => {
    const client = createLlmClient({
      llm: {
        provider: "openrouter",
        model: "test/model",
        maxTokens: 1000,
        baseUrl: "",
        apiKey: "test-key",
      },
    });
    assert.equal(typeof client.chat, "function");
  });
});
