"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isQuoteStatus } from "@/lib/devis";
import { findSection } from "@/lib/site-content";
import { articleExcerpt, articleText, cleanArticleHtml } from "@/lib/server/article-html";
import { adminSetupProblem, credentialsMatch, endSession, requireAdmin, startSession } from "@/lib/server/auth";
import { isUuid } from "@/lib/server/db";
import { deletePost, getPost, savePost, type PostInput } from "@/lib/server/posts";
import { deleteQuote, updateQuote } from "@/lib/server/quotes";
import { clearAttempts, recordAttempt, visitorKey } from "@/lib/server/rate-limit";
import { resetSection, saveSection } from "@/lib/server/site-content";

const MAX_LOGIN_ATTEMPTS = 5;

const text = (value: unknown, max: number): string =>
  typeof value === "string" ? value.replace(/\u0000/g, "").trim().slice(0, max) : "";

export async function login(_previous: string, form: FormData): Promise<string> {
  const problem = adminSetupProblem();
  if (problem) return problem;

  const bucket = `login:${visitorKey(await headers())}`;
  if ((await recordAttempt(bucket, 15)) > MAX_LOGIN_ATTEMPTS) return "Trop de tentatives. Réessayez dans 15 minutes.";
  if (!credentialsMatch(text(form.get("email"), 200), String(form.get("password") ?? ""))) {
    return "Adresse e-mail ou mot de passe incorrect.";
  }
  await clearAttempts(bucket);
  await startSession();
  redirect("/admin/demandes");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

export async function saveQuoteFollowUp(id: string, _previous: string, form: FormData): Promise<string> {
  await requireAdmin();
  const status = form.get("status");
  if (!isUuid(id) || !isQuoteStatus(status)) return "Cette demande est introuvable.";
  await updateQuote(id, status, text(form.get("notes"), 5000));
  revalidatePath("/admin", "layout");
  return "Enregistré.";
}

export async function removeQuote(id: string): Promise<void> {
  await requireAdmin();
  if (isUuid(id)) await deleteQuote(id);
  revalidatePath("/admin", "layout");
  redirect("/admin/demandes");
}

function refreshBlog(...slugs: string[]) {
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  for (const slug of new Set(slugs)) revalidatePath(`/blog/${slug}`);
  /* Every article lists the latest ones at the bottom. */
  revalidatePath("/blog/[slug]", "page");
}

export type ArticleForm = { title: string; slug: string; excerpt: string; content: string; coverId: string | null; coverAlt: string; status: string };
export type ArticleResult = { ok: true; id: string; slug: string } | { ok: false; error: string };

export async function saveArticle(id: string | null, form: ArticleForm): Promise<ArticleResult> {
  await requireAdmin();
  const before = id ? await getPost(id) : null;
  if (id && !before) return { ok: false, error: "Cet article n’existe plus." };

  const content = cleanArticleHtml(typeof form.content === "string" ? form.content : "");
  const input: PostInput = {
    title: text(form.title, 160),
    slug: text(form.slug, 120),
    excerpt: text(form.excerpt, 300),
    content,
    cover_id: isUuid(form.coverId) ? form.coverId : null,
    cover_alt: text(form.coverAlt, 200),
    status: form.status === "published" ? "published" : "draft",
  };
  if (!input.title) return { ok: false, error: "Donnez un titre à l’article." };
  if (input.status === "published" && !articleText(content)) return { ok: false, error: "Écrivez le texte avant de publier." };
  if (!input.excerpt) input.excerpt = articleExcerpt(content);

  const saved = await savePost(id, input);
  if (!saved) return { ok: false, error: "Cet article n’existe plus." };
  refreshBlog(saved.slug, ...(before ? [before.slug] : []));
  return { ok: true, ...saved };
}

export async function removeArticle(id: string): Promise<void> {
  await requireAdmin();
  const post = await getPost(id);
  if (post) {
    await deletePost(post.id);
    refreshBlog(post.slug);
  }
  redirect("/admin/articles");
}

/** Returns what to correct, or null once the change is online. */
export async function saveContent(key: string, value: unknown): Promise<string | null> {
  await requireAdmin();
  const section = findSection(key);
  if (!section) return "Cette rubrique est introuvable.";
  const problem = await saveSection(section, value);
  /* Every page can show these texts (phone number, services), so all of them are rebuilt. */
  if (!problem) revalidatePath("/", "layout");
  return problem;
}

export async function resetContent(key: string): Promise<void> {
  await requireAdmin();
  const section = findSection(key);
  if (section) {
    await resetSection(section);
    revalidatePath("/", "layout");
  }
  redirect("/admin/contenu");
}
