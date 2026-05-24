import axios from "axios";

const SYSTEM_PROMPT = `Ты редактор статей. На входе — черновой markdown, снятый с веб-страницы.

Задача: вернуть ТОЛЬКО очищенный markdown статьи, без пояснений и без обёртки в code fence.

Сделай:
- убери навигацию, рекламу, подписи к картинкам-мусору, дубли заголовков
- удали все гиперссылки (оставь текст ссылки без URL)
- удали все изображения и markdown-картинки (![]())
- сохрани структуру: один H1 (заголовок), далее абзацы и списки
- нормализуй пробелы и пустые строки (максимум одна пустая строка подряд)
- язык и смысл статьи не меняй, не сокращай радикально

Если вход пустой — верни пустую строку.`;

export async function cleanMarkdownWithLlm(markdown, title, config) {
  if (!config.openrouterApiKey) {
    throw new Error("OPENROUTER_API_KEY не задан — LLM-очистка обязательна перед сохранением");
  }

  const userMessage = `Заголовок: ${title}

Черновик markdown:

${markdown}`;

  const payload = {
    model: config.llmModel,
    max_tokens: config.llmMaxTokens,
    reasoning: { enabled: false },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
  };

  let response;
  try {
    response = await axios.post("https://openrouter.ai/api/v1/chat/completions", payload, {
      timeout: 120000,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.openrouterApiKey}`,
        "HTTP-Referer": "https://github.com/hermes-agent/save-article",
        "X-Title": "Hermes Save Article",
      },
    });
  } catch (err) {
    const detail = err.response?.data ? JSON.stringify(err.response.data) : err.message;
    throw new Error(`OpenRouter: ${detail}`);
  }

  const message = response.data?.choices?.[0]?.message;
  const content = extractContent(message);
  if (!content?.trim()) {
    throw new Error("OpenRouter вернул пустой ответ");
  }
  return stripCodeFences(content.trim());
}

function extractContent(message) {
  if (!message) return "";
  if (typeof message.content === "string") return message.content;
  if (Array.isArray(message.content)) {
    return message.content
      .filter((p) => p.type === "text" && p.text)
      .map((p) => p.text)
      .join("\n");
  }
  return "";
}

function stripCodeFences(text) {
  const m = text.match(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```$/);
  return m ? m[1].trim() : text;
}
