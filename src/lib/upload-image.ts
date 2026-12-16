import { shrinkImage } from "@/lib/shrink-image";

export type UploadResult = { ok: true; id: string } | { ok: false; error: string };

/** Browser only: sends an image from the dashboard. It is then served at /media/<id>. */
export async function uploadImage(file: File): Promise<UploadResult> {
  try {
    const body = new FormData();
    body.append("image", await shrinkImage(file, 2000));
    const response = await fetch("/api/admin/media", { method: "POST", body });
    const result = (await response.json().catch(() => null)) as { ok: boolean; id?: string; error?: string } | null;
    if (result?.ok && result.id) return { ok: true, id: result.id };
    return { ok: false, error: result?.error ?? "L’image n’a pas pu être envoyée. Réessayez." };
  } catch {
    return { ok: false, error: "Connexion impossible : l’image n’a pas été envoyée." };
  }
}
