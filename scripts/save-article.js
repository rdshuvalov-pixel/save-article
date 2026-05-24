#!/usr/bin/env node
import { loadConfig } from "../src/config.js";
import { processArticle } from "../src/pipeline.js";

async function main() {
  const config = loadConfig();
  const url = process.argv[2] || config.defaultUrl;

  console.log(`[save-article] ${url}`);
  try {
    const result = await processArticle(url, config);
    console.log(`Статья «${result.title}» сохранена → ${result.webdavPath || result.localPath}`);
    console.log(`  local:   ${result.localPath}`);
    console.log(`  webdav:  ${result.webdavPath || "(skipped)"}`);
    console.log(`  images:  ${result.imageCount}`);
    console.log(`  size:    ${result.chars} chars`);
  } catch (err) {
    console.error(`[error] ${err.message}`);
    process.exit(1);
  }
}

main();
