/**
 * Browser-only: shrink a photo before upload (longest side ≤ 1600px, JPEG ~82%).
 * Phone photos of 3–10 MB become ~200–500 KB, keeping uploads fast and well under
 * hosting request limits (Vercel: 4.5 MB per request). Returns null if the browser
 * can't decode the image (e.g. HEIC outside Safari).
 */
const MAX_SIDE = 1600;
const QUALITY = 0.82;

export async function compressImage(file: File): Promise<File | null> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return null;
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#fff"; // flatten transparent PNGs onto white
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", QUALITY));
  if (!blob) return null;
  const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
  // Keep the original if it was already a small JPEG and re-encoding made it bigger.
  if (file.type === "image/jpeg" && scale === 1 && file.size <= blob.size) return file;
  return new File([blob], name, { type: "image/jpeg" });
}
