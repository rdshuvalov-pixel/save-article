import axios from "axios";
import { formatAxiosError, stripCodeFences } from "./utils.js";

const DEFAULT_BASE = "https://api.anthropic.com/v1";

export function createAnthropicClient(llm) {
  const baseUrl = (llm.baseUrl || DEFAULT_BASE).replace(/\/$/, "");

  return {
    async chat({ system, user }) {
      const payload = {
        model: llm.model,
        max_tokens: llm.maxTokens,
        system,
        messages: [{ role: "user", content: user }],
      };

      let response;
      try {
        response = await axios.post(`${baseUrl}/messages`, payload, {
          timeout: llm.timeoutMs || 120000,
          headers: {
            "Content-Type": "application/json",
            "x-api-key": llm.apiKey,
            "anthropic-version": "2023-06-01",
          },
        });
      } catch (err) {
        throw formatAxiosError("anthropic", err);
      }

      const blocks = response.data?.content;
      const text = Array.isArray(blocks)
        ? blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n")
        : "";
      if (!text?.trim()) {
        throw formatAxiosError("anthropic", new Error("пустой ответ"));
      }
      return stripCodeFences(text.trim());
    },
  };
}
