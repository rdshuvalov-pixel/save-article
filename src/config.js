import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { resolveLlmApiKey } from "./llm/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function projectRoot() {
  const fromEnv = process.env.HERMES_SAVE_ARTICLE_ROOT;
  if (fromEnv) return path.resolve(fromEnv);
  return path.resolve(__dirname, "..");
}

export function loadEnv() {
  const root = projectRoot();
  dotenv.config({ path: path.join(root, ".env") });
}

function loadYamlDefaults() {
  const yamlPath = path.join(projectRoot(), "config.yaml");
  if (!fs.existsSync(yamlPath)) return {};
  const text = fs.readFileSync(yamlPath, "utf8");
  const out = {};
  for (const line of text.split("\n")) {
    const m = line.match(/^([a-z_]+):\s*(.+)$/);
    if (!m) continue;
    const [, key, raw] = m;
    const value = raw.replace(/^["']|["']$/g, "").trim();
    if (value && !value.startsWith("#")) out[key] = value;
  }
  return out;
}

function resolveLlmConfig(yaml) {
  const provider = (process.env.LLM_PROVIDER || yaml.llm_provider || "openrouter").toLowerCase();
  return {
    provider,
    model: process.env.LLM_MODEL || yaml.llm_model || "qwen/qwen3.6-35b-a3b",
    maxTokens: Number(process.env.LLM_MAX_TOKENS || yaml.llm_max_tokens || 8000),
    baseUrl: process.env.LLM_BASE_URL || yaml.llm_base_url || "",
    timeoutMs: Number(process.env.LLM_TIMEOUT_MS || yaml.llm_timeout_ms || 120000),
    apiKey: resolveLlmApiKey(provider),
  };
}

export function loadConfig() {
  loadEnv();
  const yaml = loadYamlDefaults();
  const root = projectRoot();

  let outputDir = process.env.OUTPUT_DIR || yaml.output_dir || "./articles";
  if (!path.isAbsolute(outputDir)) {
    outputDir = path.join(root, outputDir);
  }

  let tempDir = process.env.TEMP_DIR || yaml.temp_dir || "";
  if (tempDir && !path.isAbsolute(tempDir)) {
    tempDir = path.join(root, tempDir);
  }
  if (!tempDir) {
    tempDir = os.tmpdir();
  }

  const webdavArticlesRoot = (
    process.env.WEBDAV_ARTICLES_ROOT ||
    yaml.webdav_articles_root ||
    "Articles"
  ).replace(/^\/+|\/+$/g, "");

  return {
    root,
    outputDir,
    tempDir,
    defaultUrl: yaml.default_url || "https://habr.com/ru/news/1018220/",
    llm: resolveLlmConfig(yaml),
    imageMaxSizeMb: Number(process.env.IMAGE_MAX_SIZE_MB || yaml.image_max_size_mb || 10),
    fetchDelayMs: Number(process.env.FETCH_DELAY_MS || yaml.fetch_delay_ms || 1500),
    requestTimeoutMs: Number(
      process.env.REQUEST_TIMEOUT_MS || yaml.request_timeout_ms || 30000
    ),
    titleMaxLength: Number(process.env.TITLE_MAX_LENGTH || yaml.title_max_length || 70),
    webdav: {
      url: process.env.WEBDAV_URL || "",
      user: process.env.WEBDAV_USER || "",
      pass: process.env.WEBDAV_PASS || "",
      articlesRoot: webdavArticlesRoot,
    },
  };
}
