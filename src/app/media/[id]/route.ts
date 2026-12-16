/* Images uploaded from the dashboard. Content never changes for an id, so browsers and the CDN can keep it. */
import { getMedia } from "@/lib/server/media";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const media = await getMedia((await params).id);
  if (!media) return new Response("Image introuvable", { status: 404 });
  return new Response(new Uint8Array(media.data), {
    headers: {
      "Content-Type": media.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
