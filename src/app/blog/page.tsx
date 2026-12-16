/* LVMR Group route: blog index. Refreshed as soon as an article is published from the dashboard. */
import type { Metadata } from "next";
import { PostCard } from "@/components/blog/PostCard";
import { CTASection, PageFrame, PageHero } from "@/components/SiteChrome";
import { listPublishedPosts } from "@/lib/server/posts";
import { imageSet } from "@/lib/site";

const title = "Blog — Conseils propreté et environnement | LVMR Group";
const description = "Conseils et retours de terrain de LVMR Group sur l’entretien de locaux professionnels, la remise en état et les interventions techniques en Île-de-France.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title, description, url: "/blog", siteName: "LVMR Group", locale: "fr_FR", type: "website", images: ["/og-image.png"] },
};

export const revalidate = 300;

export default async function BlogPage() {
  const [latest, ...others] = await listPublishedPosts();
  return (
    <PageFrame>
      <PageHero
        eyebrow="Blog"
        title={<span>Conseils de terrain.</span>}
        intro="Entretien, remise en état, nuisibles, hottes : ce que nos équipes apprennent sur site, expliqué simplement."
        backgroundImage={imageSet.groupMethodology}
      />
      <section className="bg-[#f5f5f5] py-12 sm:py-16">
        <div className="container">
          {latest ? (
            <>
              <PostCard post={latest} featured />
              {others.length > 0 && (
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {others.map((post) => <PostCard key={post.id} post={post} />)}
                </div>
              )}
            </>
          ) : (
            <div className="py-10 text-center">
              <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold tracking-[-.03em]">Les premiers articles arrivent bientôt.</h2>
              <p className="mx-auto mt-3 max-w-[440px] text-[15px] leading-7 text-[#424242]">En attendant, notre équipe répond directement à vos questions.</p>
            </div>
          )}
        </div>
      </section>
      <CTASection />
    </PageFrame>
  );
}
