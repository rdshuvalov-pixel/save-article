import axios from "axios";

const DEFAULT_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (compatible; HermesSaveArticle/1.0; +https://github.com/hermes-agent)",
  Accept: "text/html,application/xhtml+xml",
};

export async function fetchHtml(url, timeoutMs = 30000) {
  const response = await axios.get(url, {
    timeout: timeoutMs,
    headers: DEFAULT_HEADERS,
    maxRedirects: 5,
    validateStatus: (s) => s >= 200 && s < 400,
  });
  if (typeof response.data !== "string") {
    throw new Error(`Unexpected response type for ${url}`);
  }
  return response.data;
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
