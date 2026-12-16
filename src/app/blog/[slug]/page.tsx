/* LVMR Group route: one article. Built on its first visit, then refreshed when the dashboard changes it. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/blog/ArticleView";
import { PostCard } from "@/components/blog/PostCard";
import { CTASection, PageFrame } from "@/components/SiteChrome";
import { getPublishedPost, listPublishedPosts } from "@/lib/server/posts";
import { getSiteUrl, ogImagePath, siteName } from "@/lib/site-url";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

export async function generateStaticParams() {
  return (await listPublishedPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPublishedPost((await params).slug);
  if (!post) return { title: { absolute: "Article introuvable — LVMR Group" }, robots: { index: false } };
  const url = `/blog/${post.slug}`;
  const images = [{ url: post.cover_id ? `/media/${post.cover_id}` : ogImagePath, alt: post.cover_alt || post.title }];
  return {
    title: { absolute: `${post.title} | LVMR Group` },
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: { type: "article", title: post.title, description: post.excerpt, url, siteName, locale: "fr_FR", images, publishedTime: post.published_at?.toISOString(), modifiedTime: post.updated_at.toISOString() },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt, images },
  };
}

export default async function ArticlePage({ params }: Props) {
  const post = await getPublishedPost((await params).slug);
  if (!post) notFound();
  const others = (await listPublishedPosts()).filter(({ id }) => id !== post.id).slice(0, 3);
  const siteUrl = getSiteUrl();
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: `${siteUrl}${post.cover_id ? `/media/${post.cover_id}` : ogImagePath}`,
    datePublished: post.published_at?.toISOString(),
    dateModified: post.updated_at.toISOString(),
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
    author: { "@type": "Organization", name: siteName, url: siteUrl },
    publisher: { "@type": "Organization", name: siteName, url: siteUrl },
  };

  return (
    <PageFrame>
      {/* Escaping "<" keeps a title such as "</script>" from closing the tag. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ArticleView post={post} />
      {others.length > 0 && (
        <section className="bg-[#f5f5f5] pb-6">
          <div className="container">
            <p className="border-t border-[#202020]/10 pt-10 text-[clamp(1.4rem,2.6vw,1.9rem)] font-extrabold tracking-[-.03em]">À lire aussi</p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => <PostCard key={other.id} post={other} />)}
            </div>
          </div>
        </section>
      )}
      <CTASection />
    </PageFrame>
  );
}
