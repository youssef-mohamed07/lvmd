import "server-only";
import { isDatabaseConfigured, isUuid, query } from "./db";

export async function createMedia(mime: string, data: Buffer): Promise<string> {
  const [row] = await query<{ id: string }>("INSERT INTO media (mime, size, data) VALUES ($1, $2, $3) RETURNING id", [mime, data.length, data]);
  return row.id;
}

export async function getMedia(id: string): Promise<{ mime: string; data: Buffer } | null> {
  if (!isDatabaseConfigured || !isUuid(id)) return null;
  const [row] = await query<{ mime: string; data: Buffer }>("SELECT mime, data FROM media WHERE id = $1", [id]);
  return row ?? null;
}

/* The one-day margin protects images just uploaded into a form that is not saved yet. */
export async function deleteUnusedMedia(): Promise<void> {
  await query(
    `DELETE FROM media WHERE created_at < now() - interval '1 day'
       AND NOT EXISTS (SELECT 1 FROM posts WHERE cover_id = media.id OR strpos(content, media.id::text) > 0)
       AND NOT EXISTS (SELECT 1 FROM site_content WHERE strpos(value::text, media.id::text) > 0)`,
  );
}
