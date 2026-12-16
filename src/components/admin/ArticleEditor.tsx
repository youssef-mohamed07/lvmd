"use client";

import { ArrowLeft, ExternalLink, Eye, ImagePlus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { removeArticle, saveArticle } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import { uploadImage } from "@/lib/upload-image";
import { ConfirmDelete } from "./ConfirmDelete";
import { RichTextEditor } from "./RichTextEditor";
import { cardClass, inputClass, labelClass, primaryButton, secondaryButton } from "./ui";
import { useUnsavedWarning } from "./useUnsavedWarning";

export type EditableArticle = {
  id: string | null;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverId: string | null;
  coverAlt: string;
  status: "draft" | "published";
};

/* The first save moves to the article's own address, which loads the editor again: its confirmation is carried over here. */
let carriedNotice = "";

export function ArticleEditor({ article }: { article: EditableArticle }) {
  const router = useRouter();
  const [draft, setDraft] = useState(article);
  /* Until the article is first saved, its address follows the title. */
  const [ownSlug, setOwnSlug] = useState(Boolean(article.id));
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(() => carriedNotice);
  const [uploading, setUploading] = useState(0);
  const [pending, startTransition] = useTransition();
  useUnsavedWarning(dirty);
  useEffect(() => { carriedNotice = ""; }, []);

  const change = (values: Partial<EditableArticle>) => {
    setDraft((current) => ({ ...current, ...values }));
    setDirty(true);
    setNotice("");
  };

  const upload = async (file: File): Promise<string | null> => {
    setError("");
    setUploading((count) => count + 1);
    const result = await uploadImage(file);
    setUploading((count) => count - 1);
    if (result.ok) return result.id;
    setError(result.error);
    return null;
  };

  const save = (status: EditableArticle["status"]) =>
    startTransition(async () => {
      setError("");
      setNotice("");
      try {
        const { id, ...form } = draft;
        const result = await saveArticle(id, { ...form, status });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        const done = status === "published" ? "L’article est en ligne." : "Brouillon enregistré.";
        setDirty(false);
        if (!id) {
          carriedNotice = done;
          startTransition(() => router.replace(`/admin/articles/${result.id}`));
          return;
        }
        setDraft((current) => ({ ...current, slug: result.slug, status }));
        setNotice(done);
      } catch {
        setError("L’enregistrement a échoué. Votre texte est toujours ici : réessayez.");
      }
    });

  const published = draft.status === "published";
  const busy = pending || uploading > 0;

  return (
    <>
      <Link
        href="/admin/articles"
        className="inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#5a5a5a] hover:text-[#202020]"
      >
        <ArrowLeft size={16} /> Tous les articles
      </Link>
      <h1 className="mt-2 text-[26px] font-extrabold leading-tight">{draft.id ? "Modifier l’article" : "Nouvel article"}</h1>

      {/* Nothing can be typed while a new article is moving to its address: it would be lost. */}
      <div inert={pending && !draft.id} className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="min-w-0 space-y-5">
          <label className="block">
            <span className={labelClass}>Titre</span>
            <input
              value={draft.title}
              maxLength={160}
              onChange={(event) => change({ title: event.target.value, ...(ownSlug ? {} : { slug: slugify(event.target.value) }) })}
              placeholder="Ex. À quelle fréquence nettoyer des bureaux ?"
              className={inputClass.replace("text-[15px]!", "text-[19px]! font-bold!")}
            />
          </label>
          <div>
            <p className={labelClass}>Texte</p>
            <div className={cardClass}>
              <RichTextEditor
                initialHtml={article.content}
                onChange={(content) => change({ content })}
                uploadImage={async (file) => {
                  const id = await upload(file);
                  return id && `/media/${id}`;
                }}
              />
            </div>
          </div>
        </div>

        <aside className="space-y-5">
          <div className={`${cardClass} p-5`}>
            <p className="text-[14px]">
              Statut : <strong>{published ? "en ligne" : "brouillon"}</strong>
              {dirty && <span className="text-[#5a5a5a]">, modifications non enregistrées</span>}
            </p>
            <div className="mt-4 space-y-2.5">
              <button type="button" disabled={busy} onClick={() => save("published")} className={`${primaryButton} w-full`}>
                {pending ? "Enregistrement…" : uploading > 0 ? "Envoi de l’image…" : published ? "Mettre à jour" : "Publier"}
              </button>
              <button type="button" disabled={busy} onClick={() => save("draft")} className={`${secondaryButton} w-full`}>
                {published ? "Retirer du site" : "Enregistrer le brouillon"}
              </button>
            </div>
            <div aria-live="polite" className="text-[14px] font-medium">
              {error && <p role="alert" className="mt-3 text-[#b42318]">{error}</p>}
              {notice && <p className="mt-3 text-[#1f5445]">{notice}</p>}
            </div>
            {draft.id && (
              <a
                href={published ? `/blog/${draft.slug}` : `/admin/apercu/${draft.id}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#424242] hover:text-[#202020]"
              >
                {published ? <><ExternalLink size={16} /> Voir l’article en ligne</> : <><Eye size={16} /> Aperçu du brouillon enregistré</>}
              </a>
            )}
          </div>

          <div className={`${cardClass} space-y-4 p-5`}>
            <div>
              <p className={labelClass}>Image principale</p>
              {draft.coverId ? (
                <div className="relative">
                  <img src={`/media/${draft.coverId}`} alt="" className="aspect-[16/10] w-full rounded-xl object-cover" />
                  <button type="button" onClick={() => change({ coverId: null, coverAlt: "" })} aria-label="Retirer l’image principale" className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full bg-[#202020]/80 text-white transition hover:bg-[#202020]"><X size={16} /></button>
                </div>
              ) : (
                <label className="grid aspect-[16/10] cursor-pointer place-items-center rounded-xl border border-dashed border-[#202020]/25 bg-[#fafafa] text-[14px] font-semibold text-[#424242] transition focus-within:ring-4 focus-within:ring-[#202020]/10 hover:border-[#202020]/50">
                  <span className="flex flex-col items-center gap-2"><ImagePlus size={22} /> Choisir une image</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    className="sr-only"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      const coverId = file && (await upload(file));
                      if (coverId) change({ coverId });
                    }}
                  />
                </label>
              )}
            </div>
            {draft.coverId && (
              <label className="block">
                <span className={labelClass}>Description de l’image</span>
                <input value={draft.coverAlt} maxLength={200} onChange={(event) => change({ coverAlt: event.target.value })} className={inputClass} />
              </label>
            )}
            <label className="block">
              <span className={labelClass}>Résumé</span>
              <textarea value={draft.excerpt} maxLength={300} rows={4} onChange={(event) => change({ excerpt: event.target.value })} className={inputClass} />
              <span className="mt-1 block text-[13px] leading-5 text-[#5a5a5a]">Affiché dans la liste et sur Google. Vide, il reprend le début du texte.</span>
            </label>
            <label className="block">
              <span className={labelClass}>Adresse de la page</span>
              <input
                value={draft.slug}
                maxLength={80}
                onChange={(event) => { setOwnSlug(true); change({ slug: event.target.value }); }}
                onBlur={() => { if (slugify(draft.slug) !== draft.slug) change({ slug: slugify(draft.slug) }); }}
                className={inputClass}
              />
              <span className="mt-1 block text-[13px] leading-5 text-[#5a5a5a] [overflow-wrap:anywhere]">
                {published ? "En la changeant, les liens déjà partagés ne marcheront plus." : `/blog/${draft.slug || "titre-de-l-article"}`}
              </span>
            </label>
          </div>

          {draft.id && (
            <ConfirmDelete
              label="Supprimer l’article"
              question="L’article sera effacé définitivement, avec ses images."
              onConfirm={() => removeArticle(draft.id!)}
            />
          )}
        </aside>
      </div>
    </>
  );
}
