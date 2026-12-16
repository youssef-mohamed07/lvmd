import type { MetadataRoute } from "next";
import { listPublishedPosts } from "@/lib/server/posts";
import { environmentServices, premiumServices } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const pages = ["", "/groupe", "/premium", "/environnement", "/expertises", "/realisations", "/blog", "/contact", "/devis", "/conditions-generales", "/mentions-legales", "/confidentialite", "/cookies"];
  const services = [
    ...premiumServices.map((item) => `/premium/${item.slug}`),
    ...environmentServices.map((item) => `/environnement/${item.slug}`),
  ];
  const posts = await listPublishedPosts();

  return [
    ...[...pages, ...services].map((path) => ({
      url: `${base}${path}`,
      changeFrequency: path.includes("/premium/") || path.includes("/environnement/") ? ("monthly" as const) : ("weekly" as const),
      priority: path === "" ? 1 : path === "/devis" || path === "/contact" ? 0.9 : 0.7,
    })),
    ...posts.map((post) => ({ url: `${base}/blog/${post.slug}`, lastModified: post.updated_at, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
