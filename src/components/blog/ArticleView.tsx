import Image from "next/image";
import { Breadcrumbs } from "@/components/SiteChrome";
import { formatDate } from "@/lib/format";
import type { Post } from "@/lib/server/posts";

/** One article, as visitors see it. Also used by the draft preview in the dashboard. */
export function ArticleView({ post }: { post: Post }) {
  return (
    <article className="bg-[#f5f5f5] pb-14 pt-24 sm:pb-20 sm:pt-28">
      <div className="container">
        <div className="mx-auto max-w-[760px]">
          <Breadcrumbs parent={{ label: "Blog", href: "/blog" }} current={post.title} />
          <h1 className="mt-7 text-[clamp(2rem,5vw,3.2rem)] font-extrabold leading-[1.08] tracking-[-.045em] text-[#202020] [overflow-wrap:anywhere]">{post.title}</h1>
          {post.published_at && <p className="mt-4 text-[14px] font-semibold text-[#6b6b6b]">Publié le <time dateTime={post.published_at.toISOString()}>{formatDate(post.published_at)}</time></p>}
        </div>
        {post.cover_id && (
          <div className="relative mx-auto mt-8 aspect-[16/9] max-w-[960px] overflow-hidden rounded-[24px] bg-[#e4e4e4] sm:mt-10">
            <Image src={`/media/${post.cover_id}`} alt={post.cover_alt} fill priority sizes="(min-width: 1000px) 960px, 100vw" className="object-cover" />
          </div>
        )}
        {/* Cleaned by cleanArticleHtml on every save. */}
        <div className="article-body mx-auto mt-9 max-w-[680px] sm:mt-12" dangerouslySetInnerHTML={{ __html: post.content }} />
      </div>
    </article>
  );
}
