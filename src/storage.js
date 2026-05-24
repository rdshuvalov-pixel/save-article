import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "webdav";
import { buildFilename } from "./slug.js";

export function formatArticleFile({ title, markdown, sourceUrl }) {
  const lines = [`# ${title}`, ""];
  if (sourceUrl) {
    lines.push(`Источник: ${sourceUrl}`, "");
  }
  lines.push(markdown);
  return `${lines.join("\n").trim()}\n`;
}

export async function saveLocal(config, title, body) {
  await fs.mkdir(config.outputDir, { recursive: true });
  const filename = buildFilename(title);
  const filePath = path.join(config.outputDir, filename);
  await fs.writeFile(filePath, body, "utf8");
  return filePath;
}

export async function uploadWebdav(config, localPath, title) {
  const { url, user, pass, remotePath } = config.webdav;
  if (!url || !user || !pass) {
    throw new Error("WEBDAV_URL, WEBDAV_USER, WEBDAV_PASS обязательны для выгрузки");
  }

  const client = createClient(url, { username: user, password: pass });
  const filename = path.basename(localPath);
  const remoteFile = remotePath ? `${remotePath}/${filename}` : filename;

  const body = await fs.readFile(localPath);
  try {
    if (remotePath) {
      try {
        await client.createDirectory(remotePath, { recursive: true });
      } catch {
        // каталог уже есть
      }
    }
    await client.putFileContents(remoteFile, body, { overwrite: true });
  } catch (err) {
    throw new Error(`WebDAV upload failed (${remoteFile}): ${err.message}`);
  }

  return remoteFile;
}
