"use client";

import { useEffect } from "react";
import { secondaryButton } from "@/components/admin/ui";

export default function AdminError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto max-w-[520px] px-5 py-24">
      <h1 className="text-[24px] font-extrabold">Impossible d’afficher cette page</h1>
      <p className="mt-3 text-[15px] leading-7 text-[#424242]">La base de données n’a pas répondu. Vos données ne sont pas perdues : réessayez dans un instant.</p>
      <button type="button" onClick={() => retry()} className={`${secondaryButton} mt-6`}>Réessayer</button>
    </main>
  );
}
