import type { Metadata } from "next";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Nouvel article" };

export default async function NewArticlePage() {
  await requireAdmin();
  return <ArticleEditor article={{ id: null, title: "", slug: "", excerpt: "", content: "", coverId: null, coverAlt: "", status: "draft" }} />;
}
