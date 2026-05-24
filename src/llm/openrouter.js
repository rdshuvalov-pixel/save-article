import axios from "axios";
import { extractOpenAiContent, formatAxiosError, stripCodeFences } from "./utils.js";

const DEFAULT_BASE = "https://openrouter.ai/api/v1";

export function createOpenRouterClient(llm) {
  const baseUrl = (llm.baseUrl || DEFAULT_BASE).replace(/\/$/, "");

  return {
    async chat({ system, user }) {
      const payload = {
        model: llm.model,
        max_tokens: llm.maxTokens,
        reasoning: { enabled: false },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      };

      let response;
      try {
        response = await axios.post(`${baseUrl}/chat/completions`, payload, {
          timeout: llm.timeoutMs || 120000,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${llm.apiKey}`,
            "HTTP-Referer": "https://github.com/hermes-agent/save-article",
            "X-Title": "Hermes Save Article",
          },
        });
      } catch (err) {
        throw formatAxiosError("openrouter", err);
      }

      const content = extractOpenAiContent(response.data?.choices?.[0]?.message);
      if (!content?.trim()) {
        throw formatAxiosError("openrouter", new Error("пустой ответ"));
      }
      return stripCodeFences(content.trim());
    },
  };
}
