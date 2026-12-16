"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { dangerButton, secondaryButton } from "./ui";

/** Two-step delete: the first click only asks. */
export function ConfirmDelete({ label, question, confirm = "Supprimer", onConfirm }: { label: string; question: string; confirm?: string; onConfirm: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return <button type="button" onClick={() => setAsking(true)} className={`${dangerButton} w-full`}><Trash2 size={16} /> {label}</button>;
  }
  return (
    <div role="alertdialog" aria-label={label} className="rounded-xl bg-[#b42318]/6 p-3.5">
      <p className="text-[14px] leading-6">{question}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={pending} onClick={() => startTransition(onConfirm)} className="inline-flex min-h-11 items-center rounded-xl bg-[#b42318] px-4 text-[14px]! font-bold! text-white transition hover:bg-[#8f1b12] disabled:opacity-60">
          {pending ? "Un instant…" : confirm}
        </button>
        <button type="button" autoFocus disabled={pending} onClick={() => setAsking(false)} className={secondaryButton}>Annuler</button>
      </div>
    </div>
  );
}
