/* Image upload from the dashboard. The session cookie is SameSite=Lax, so other sites cannot post here. */
import { isAdmin } from "@/lib/server/auth";
import { detectFileType, WEB_IMAGE_TYPES } from "@/lib/server/file-type";
import { createMedia } from "@/lib/server/media";

const refuse = (error: string, status: number) => Response.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  if (!(await isAdmin())) return refuse("Votre session a expiré. Reconnectez-vous.", 401);
  const file = (await request.formData().catch(() => null))?.get("image");
  if (!(file instanceof File)) return refuse("Aucune image reçue.", 400);
  if (file.size > 4_000_000) return refuse("Cette image dépasse 4 Mo.", 400);
  const data = Buffer.from(await file.arrayBuffer());
  const mime = detectFileType(data);
  if (!mime || !WEB_IMAGE_TYPES.includes(mime)) return refuse("Format non pris en charge : utilisez JPG, PNG ou WebP.", 400);
  return Response.json({ ok: true, id: await createMedia(mime, data) });
}
