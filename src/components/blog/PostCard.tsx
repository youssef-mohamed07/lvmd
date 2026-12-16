import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { PostSummary } from "@/lib/server/posts";
import { brandSet } from "@/lib/site";

/** `featured` is the latest article, shown wide at the top of the blog. */
export function PostCard({ post, featured = false }: { post: PostSummary; featured?: boolean }) {
  return (
    <article className={`group relative overflow-hidden rounded-[24px] border border-[#202020]/8 bg-white transition duration-300 hover:shadow-[0_18px_44px_rgba(32,32,32,.1)] ${featured ? "md:grid md:grid-cols-[1.15fr_1fr]" : "flex flex-col"}`}>
      <div className={`relative overflow-hidden bg-[#202020] ${featured ? "aspect-[16/10] md:aspect-auto md:min-h-[380px]" : "aspect-[16/10]"}`}>
        {post.cover_id ? (
          <Image
            src={`/media/${post.cover_id}`}
            alt={post.cover_alt}
            fill
            priority={featured}
            sizes={featured ? "(min-width: 768px) 620px, 100vw" : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"}
            className="object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <img src={brandSet.groupIconWhite} alt="" className="absolute left-1/2 top-1/2 h-16 w-auto -translate-x-1/2 -translate-y-1/2 opacity-30" />
        )}
      </div>
      <div className={`flex flex-1 flex-col ${featured ? "justify-center p-7 sm:p-10" : "p-6"}`}>
        {post.published_at && <time dateTime={post.published_at.toISOString()} className="text-[13px] font-semibold text-[#6b6b6b]">{formatDate(post.published_at)}</time>}
        <h2 className={`mt-2 font-extrabold leading-[1.15] tracking-[-.03em] text-[#202020] ${featured ? "text-[clamp(1.6rem,3vw,2.3rem)]" : "text-[1.25rem]"}`}>
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
        </h2>
        {post.excerpt && <p className={`mt-3 leading-7 text-[#424242] ${featured ? "text-[16px]" : "line-clamp-3 text-[14px]"}`}>{post.excerpt}</p>}
      </div>
    </article>
  );
}
