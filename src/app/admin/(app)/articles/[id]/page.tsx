import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { requireAdmin } from "@/lib/server/auth";
import { getPost } from "@/lib/server/posts";

export const metadata: Metadata = { title: "Modifier l’article" };

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const post = await getPost((await params).id);
  if (!post) notFound();
  return (
    <ArticleEditor
      article={{ id: post.id, title: post.title, slug: post.slug, excerpt: post.excerpt, content: post.content, coverId: post.cover_id, coverAlt: post.cover_alt, status: post.status }}
    />
  );
}
