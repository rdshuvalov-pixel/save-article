import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "webdav";
import { buildArticlePaths } from "./md-builder.js";

export async function saveLocal(config, title, body, date = new Date()) {
  const { slug, month, filename } = buildArticlePaths(title, date);
  const dir = path.join(config.outputDir, month);
  await fs.mkdir(dir, { recursive: true });
  const filePath = path.join(dir, filename);
  await fs.writeFile(filePath, body, "utf8");
  return { filePath, slug, month, filename };
}

async function ensureDirectory(client, remotePath) {
  try {
    await client.createDirectory(remotePath, { recursive: true });
  } catch {
    // каталог уже есть
  }
}

export async function uploadArticle({
  config,
  mdPath,
  assetsDir,
  slug,
  month,
}) {
  const { url, user, pass, articlesRoot } = config.webdav;
  if (!url || !user || !pass) {
    throw new Error("WEBDAV_URL, WEBDAV_USER, WEBDAV_PASS обязательны для выгрузки");
  }

  const client = createClient(url, { username: user, password: pass });
  const remoteBase = `${articlesRoot}/${month}/${slug}`;
  const remoteMd = `${remoteBase}/${slug}.md`;
  const remoteAssets = `${remoteBase}/_assets`;

  await ensureDirectory(client, remoteBase);
  await ensureDirectory(client, remoteAssets);

  const mdBody = await fs.readFile(mdPath);
  await client.putFileContents(remoteMd, mdBody, { overwrite: true });

  try {
    const files = await fs.readdir(assetsDir);
    for (const file of files) {
      const localFile = path.join(assetsDir, file);
      const stat = await fs.stat(localFile);
      if (!stat.isFile()) continue;
      const body = await fs.readFile(localFile);
      await client.putFileContents(`${remoteAssets}/${file}`, body, { overwrite: true });
    }
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }

  return remoteBase;
}

export async function cleanupTmp(tmpDir, slug) {
  const dir = path.join(tmpDir, slug);
  try {
    await fs.rm(dir, { recursive: true, force: true });
  } catch {
    // ignore
  }
}
