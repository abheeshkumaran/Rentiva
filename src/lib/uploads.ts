import { prisma } from "./db";
import { MAX_IMAGE_BYTES } from "./constants";

/**
 * Listing photos are stored in MongoDB (Media collection), not on disk, so the app
 * also works on hosts with a read-only filesystem (e.g. Vercel). Each listing's
 * `images` field holds names like "<mediaId>.jpg", served from /media/<name>.
 */

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const SAFE_FILE = /^([a-z0-9]{20,40})\.(jpg|png|webp)$/;

export function validateImages(files: File[]): string | null {
  for (const f of files) {
    if (!EXT[f.type]) return `"${f.name}" is not a JPG, PNG or WEBP image.`;
    if (f.size > MAX_IMAGE_BYTES) return `"${f.name}" is larger than 5 MB.`;
  }
  return null;
}

export async function saveImages(files: File[]): Promise<string[]> {
  const names: string[] = [];
  for (const f of files) {
    const media = await prisma.media.create({
      data: { contentType: f.type, size: f.size, data: new Uint8Array(await f.arrayBuffer()) },
      select: { id: true },
    });
    names.push(`${media.id}.${EXT[f.type]}`);
  }
  return names;
}

export async function deleteImages(names: string[]) {
  const ids = names.map((n) => SAFE_FILE.exec(n)?.[1]).filter((id): id is string => !!id);
  if (ids.length) await prisma.media.deleteMany({ where: { id: { in: ids } } });
}

export async function readImage(name: string) {
  const id = SAFE_FILE.exec(name)?.[1];
  if (!id) return null;
  return prisma.media.findUnique({ where: { id }, select: { contentType: true, data: true } });
}
