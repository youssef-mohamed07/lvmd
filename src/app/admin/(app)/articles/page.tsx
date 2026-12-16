import type { Metadata } from "next";
import { Plus } from "lucide-react";
import Link from "next/link";
import { cardClass, primaryButton } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/server/auth";
import { listAllPosts } from "@/lib/server/posts";

export const metadata: Metadata = { title: "Articles" };

export default async function ArticlesPage() {
  await requireAdmin();
  const posts = await listAllPosts();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-extrabold leading-tight">Articles</h1>
        <Link href="/admin/articles/nouveau" className={primaryButton}><Plus size={17} /> Nouvel article</Link>
      </div>
      {posts.length === 0 ? (
        <div className={`${cardClass} mt-5 px-6 py-14 text-center`}>
          <p className="text-[16px] font-bold">Aucun article pour le moment</p>
          <p className="mt-1.5 text-[14px] text-[#5a5a5a]">Écrivez le premier : il restera en brouillon jusqu’à sa publication.</p>
        </div>
      ) : (
        <ul className={`${cardClass} mt-5 divide-y divide-[#202020]/8 overflow-hidden`}>
          {posts.map((post) => (
            <li key={post.id}>
              <Link href={`/admin/articles/${post.id}`} className="flex items-center gap-4 px-4 py-3.5 transition hover:bg-[#fafafa] sm:px-5">
                <span className="hidden h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#eeeeee] sm:block">
                  {post.cover_id && <img src={`/media/${post.cover_id}`} alt="" loading="lazy" className="h-full w-full object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-[15px] font-bold">{post.title}</span>
                  <span className="block text-[13px] text-[#5a5a5a]">
                    {post.status === "published" && post.published_at ? `Publié le ${formatDate(post.published_at)}` : `Modifié le ${formatDate(post.updated_at)}`}
                  </span>
                </span>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold leading-4 ${post.status === "published" ? "bg-[#d9ece5] text-[#1f5445]" : "bg-[#ebebeb] text-[#5a5a5a]"}`}>
                  {post.status === "published" ? "En ligne" : "Brouillon"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
