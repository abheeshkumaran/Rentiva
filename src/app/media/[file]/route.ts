import { readImage } from "@/lib/uploads";

export async function GET(_req: Request, ctx: RouteContext<"/media/[file]">) {
  const { file } = await ctx.params;
  const media = await readImage(file).catch(() => null);
  if (!media) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(media.data), {
    headers: {
      "Content-Type": media.contentType,
      // Each photo has a unique id and never changes, so browsers/CDNs can cache it forever.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
