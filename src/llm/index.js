import { LlmError } from "./utils.js";
import { createOpenRouterClient } from "./openrouter.js";
import { createAnthropicClient } from "./anthropic.js";
import { createOpenAiCompatibleClient } from "./openai-compatible.js";

const PROVIDER_ENV = {
  openrouter: "OPENROUTER_API_KEY",
  anthropic: "ANTHROPIC_API_KEY",
  openai: "OPENAI_API_KEY",
};

export function resolveLlmApiKey(provider) {
  const envName = PROVIDER_ENV[provider];
  if (!envName) return "";
  return process.env[envName] || "";
}

export function createLlmClient(config) {
  const { llm } = config;
  const provider = llm.provider;

  if (!llm.apiKey) {
    const envName = PROVIDER_ENV[provider] || "LLM API key";
    throw new LlmError(provider, `${envName} не задан — LLM-очистка обязательна`);
  }

  switch (provider) {
    case "openrouter":
      return createOpenRouterClient(llm);
    case "anthropic":
      return createAnthropicClient(llm);
    case "openai":
      return createOpenAiCompatibleClient(llm);
    default:
      throw new LlmError(provider, `неизвестный провайдер: ${provider}`);
  }
}

export { LlmError } from "./utils.js";
