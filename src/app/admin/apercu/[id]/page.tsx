import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/blog/ArticleView";
import { PageFrame } from "@/components/SiteChrome";
import { requireAdmin } from "@/lib/server/auth";
import { getPost } from "@/lib/server/posts";

export const metadata: Metadata = { title: "Aperçu" };

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const post = await getPost((await params).id);
  if (!post) notFound();
  return (
    <>
      <PageFrame><ArticleView post={post} /></PageFrame>
      <p className="fixed bottom-4 left-1/2 z-50 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-4 rounded-full bg-[#ffc547] px-5 py-2 text-[14px] font-semibold shadow-lg max-lg:bottom-20">
        Aperçu, visible par vous seul
        <Link href={`/admin/articles/${post.id}`} className="inline-flex min-h-9 items-center font-bold underline">Modifier</Link>
      </p>
    </>
  );
}
