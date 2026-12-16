"use client";

import { useActionState } from "react";
import { removeQuote, saveQuoteFollowUp } from "@/app/admin/actions";
import { QUOTE_STATUSES, type QuoteStatus } from "@/lib/devis";
import { ConfirmDelete } from "./ConfirmDelete";
import { cardClass, inputClass, labelClass, primaryButton } from "./ui";

export function QuoteFollowUp({ id, status, notes }: { id: string; status: QuoteStatus; notes: string }) {
  const [message, action, pending] = useActionState(saveQuoteFollowUp.bind(null, id), "");
  return (
    <div className={`${cardClass} p-5`}>
      <h2 className="text-[16px] font-bold">Suivi</h2>
      {/* The key resets the fields to the saved values: React clears a form after its action. */}
      <form key={`${status}:${notes}`} action={action} className="mt-4 space-y-4">
        <label className="block">
          <span className={labelClass}>Statut</span>
          <select name="status" defaultValue={status} className={inputClass}>
            {Object.entries(QUOTE_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={labelClass}>Notes internes</span>
          <textarea name="notes" rows={5} defaultValue={notes} placeholder="Visible uniquement ici." className={inputClass} />
        </label>
        <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
        <p aria-live="polite" className="min-h-5 text-center text-[13px] font-medium text-[#1f5445]">{pending ? "" : message}</p>
      </form>
      <div className="border-t border-[#202020]/8 pt-3">
        <ConfirmDelete
          label="Supprimer la demande"
          question="La demande et ses documents seront effacés définitivement."
          onConfirm={() => removeQuote(id)}
        />
      </div>
    </div>
  );
}
