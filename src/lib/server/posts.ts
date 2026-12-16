import "server-only";
import { cache } from "react";
import { slugify } from "@/lib/format";
import { isUuid, publicRead, query } from "./db";
import { deleteUnusedMedia } from "./media";

export type PostStatus = "draft" | "published";

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_id: string | null;
  cover_alt: string;
  status: PostStatus;
  published_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

export type PostSummary = Omit<Post, "content">;

export type PostInput = Pick<Post, "title" | "slug" | "excerpt" | "content" | "cover_id" | "cover_alt" | "status">;

const SUMMARY = "id, slug, title, excerpt, cover_id, cover_alt, status, published_at, created_at, updated_at";

export const listPublishedPosts = cache(() =>
  publicRead(
    () => query<PostSummary>(`SELECT ${SUMMARY} FROM posts WHERE status = 'published' ORDER BY published_at DESC`),
    [],
  ),
);

export const getPublishedPost = cache((slug: string) =>
  publicRead<Post | null>(async () => {
    const [post] = await query<Post>("SELECT * FROM posts WHERE slug = $1 AND status = 'published'", [slug]);
    return post ?? null;
  }, null),
);

export function listAllPosts(): Promise<PostSummary[]> {
  return query<PostSummary>(`SELECT ${SUMMARY} FROM posts ORDER BY status, coalesce(published_at, updated_at) DESC`);
}

export async function getPost(id: string): Promise<Post | null> {
  if (!isUuid(id)) return null;
  const [post] = await query<Post>("SELECT * FROM posts WHERE id = $1", [id]);
  return post ?? null;
}

/** The wanted slug, or the same with -2, -3… when another article already uses it. */
async function freeSlug(wanted: string, ownId: string | null): Promise<string> {
  const base = slugify(wanted) || "article";
  const rows = await query<{ slug: string }>("SELECT slug FROM posts WHERE starts_with(slug, $1) AND id IS DISTINCT FROM $2::uuid", [base, ownId]);
  const taken = new Set(rows.map((row) => row.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
  return slug;
}

/** Returns null when the article no longer exists. */
export async function savePost(id: string | null, input: PostInput): Promise<{ id: string; slug: string } | null> {
  const slug = await freeSlug(input.slug || input.title, id);
  const values = [slug, input.title, input.excerpt, input.content, input.cover_id, input.cover_alt, input.status];
  const [saved] = id
    ? await query<{ id: string; slug: string }>(
        `UPDATE posts SET slug = $1, title = $2, excerpt = $3, content = $4, cover_id = $5, cover_alt = $6, status = $7,
                published_at = CASE WHEN $7 = 'published' THEN coalesce(published_at, now()) ELSE published_at END,
                updated_at = now()
          WHERE id = $8 RETURNING id, slug`,
        [...values, id],
      )
    : await query<{ id: string; slug: string }>(
        `INSERT INTO posts (slug, title, excerpt, content, cover_id, cover_alt, status, published_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $7 = 'published' THEN now() END) RETURNING id, slug`,
        values,
      );
  await deleteUnusedMedia();
  return saved ?? null;
}

export async function deletePost(id: string): Promise<void> {
  await query("DELETE FROM posts WHERE id = $1", [id]);
  await deleteUnusedMedia();
}
