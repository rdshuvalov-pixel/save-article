#!/usr/bin/env node
import { loadConfig } from "../src/config.js";
import { sleep } from "../src/fetch.js";
import { processArticle } from "../src/pipeline.js";

async function main() {
  const config = loadConfig();
  const urls = process.argv.slice(2).filter((a) => a.startsWith("http"));
  if (urls.length === 0) {
    console.error("Usage: node scripts/save-article-batch.js <url1> [url2 ...]");
    process.exit(1);
  }

  const results = [];
  for (let i = 0; i < urls.length; i += 1) {
    const url = urls[i];
    if (i > 0) {
      await sleep(config.fetchDelayMs);
    }
    console.log(`\n[${i + 1}/${urls.length}] ${url}`);
    try {
      const result = await processArticle(url, config);
      results.push({ url, ok: true, ...result });
      console.log(`  → ${result.webdavPath || result.localPath}`);
    } catch (err) {
      results.push({ url, ok: false, error: err.message });
      console.error(`  → ${err.message}`);
    }
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\nDone: ${results.length - failed.length}/${results.length} ok`);
  if (failed.length) process.exit(1);
}

main();
