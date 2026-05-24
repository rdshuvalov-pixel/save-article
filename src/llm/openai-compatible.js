import axios from "axios";
import { extractOpenAiContent, formatAxiosError, stripCodeFences } from "./utils.js";

const DEFAULT_BASE = "https://api.openai.com/v1";

export function createOpenAiCompatibleClient(llm) {
  const baseUrl = (llm.baseUrl || DEFAULT_BASE).replace(/\/$/, "");

  return {
    async chat({ system, user }) {
      const payload = {
        model: llm.model,
        max_tokens: llm.maxTokens,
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
          },
        });
      } catch (err) {
        throw formatAxiosError("openai", err);
      }

      const content = extractOpenAiContent(response.data?.choices?.[0]?.message);
      if (!content?.trim()) {
        throw formatAxiosError("openai", new Error("пустой ответ"));
      }
      return stripCodeFences(content.trim());
    },
  };
}
