export class LlmError extends Error {
  constructor(provider, message) {
    super(`LlmError: [${provider}] ${message}`);
    this.name = "LlmError";
    this.provider = provider;
  }
}

export function stripCodeFences(text) {
  const m = text.match(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```$/);
  return m ? m[1].trim() : text;
}

export function extractOpenAiContent(message) {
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

export function formatAxiosError(provider, err) {
  const detail = err.response?.data
    ? typeof err.response.data === "string"
      ? err.response.data
      : err.response.data?.error?.message || JSON.stringify(err.response.data)
    : err.message;
  return new LlmError(provider, detail);
}
