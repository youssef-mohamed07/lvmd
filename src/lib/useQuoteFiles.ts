"use client";

import { useState } from "react";
import { FILES_TOO_HEAVY, FILES_TOO_MANY, FILES_WRONG_TYPE, MAX_QUOTE_BYTES, MAX_QUOTE_FILES } from "@/lib/devis";
import { shrinkImage } from "@/lib/shrink-image";

const isAccepted = (file: File) => /^image\/(jpeg|png|webp|heic|heif)$/.test(file.type) || /\.(pdf|heic|heif)$/i.test(file.name);

/** Attachments of a quote form. `add` returns an error message for the visitor, or "" when the files were added.
    `replace` is for forms that cannot remove one file: choosing again starts over. */
export function useQuoteFiles({ replace = false } = {}) {
  const [files, setFiles] = useState<File[]>([]);
  const [preparing, setPreparing] = useState(false);

  const add = async (list: FileList | null): Promise<string> => {
    const picked = Array.from(list ?? []);
    if (picked.length === 0) return "";
    if (!picked.every(isAccepted)) return FILES_WRONG_TYPE;
    setPreparing(true);
    const ready = await Promise.all(picked.map((file) => shrinkImage(file)));
    setPreparing(false);
    const names = new Set(ready.map((file) => file.name));
    const next = replace ? ready : [...files.filter((file) => !names.has(file.name)), ...ready];
    if (next.length > MAX_QUOTE_FILES) return FILES_TOO_MANY;
    if (next.reduce((total, file) => total + file.size, 0) > MAX_QUOTE_BYTES) return FILES_TOO_HEAVY;
    setFiles(next);
    return "";
  };

  const remove = (name: string) => setFiles((current) => current.filter((file) => file.name !== name));
  const clear = () => setFiles([]);

  return { files, preparing, add, remove, clear };
}

export type QuoteResult = { ok: true } | { ok: false; error: string };

/** `phone` is shown to the visitor when sending fails. */
export async function sendQuote(fields: Record<string, string | boolean>, files: File[], phone: string): Promise<QuoteResult> {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.append(key, String(value));
  for (const file of files) body.append("attachments", file, file.name);
  try {
    const response = await fetch("/api/devis", { method: "POST", body });
    const result = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (response.ok && result?.ok) return { ok: true };
    return { ok: false, error: result?.error ?? `L’envoi a échoué. Réessayez ou appelez le ${phone}.` };
  } catch {
    return { ok: false, error: `Impossible de contacter le serveur. Réessayez ou appelez le ${phone}.` };
  }
}
