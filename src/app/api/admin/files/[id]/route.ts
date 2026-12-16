/* Attachments of quote requests: private, only for a signed-in admin. */
import { isAdmin } from "@/lib/server/auth";
import { getQuoteFile } from "@/lib/server/quotes";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new Response("Connexion requise", { status: 401 });
  const file = await getQuoteFile((await params).id);
  if (!file) return new Response("Fichier introuvable", { status: 404 });
  /* Browsers cannot display HEIC, so it is downloaded instead. */
  const disposition = file.mime === "image/heic" ? "attachment" : "inline";
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime,
      "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
