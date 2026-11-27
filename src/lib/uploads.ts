import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { MAX_IMAGE_BYTES } from "./constants";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const SAFE_FILE = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;

export function validateImages(files: File[]): string | null {
  for (const f of files) {
    if (!EXT[f.type]) return `"${f.name}" is not a JPG, PNG or WEBP image.`;
    if (f.size > MAX_IMAGE_BYTES) return `"${f.name}" is larger than 5 MB.`;
  }
  return null;
}

export async function saveImages(files: File[]): Promise<string[]> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const names: string[] = [];
  for (const f of files) {
    const name = `${randomUUID()}.${EXT[f.type]}`;
    await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await f.arrayBuffer()));
    names.push(name);
  }
  return names;
}

export async function deleteImages(names: string[]) {
  await Promise.all(
    names.filter((n) => SAFE_FILE.test(n)).map((n) => unlink(path.join(UPLOAD_DIR, n)).catch(() => {})),
  );
}
