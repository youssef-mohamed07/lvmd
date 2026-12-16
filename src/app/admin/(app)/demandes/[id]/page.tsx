import type { Metadata } from "next";
import { ArrowLeft, FileText, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteFollowUp } from "@/components/admin/QuoteFollowUp";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { cardClass, secondaryButton } from "@/components/admin/ui";
import { formatDateTime, formatSize } from "@/lib/format";
import { requireAdmin } from "@/lib/server/auth";
import { WEB_IMAGE_TYPES } from "@/lib/server/file-type";
import { getQuote } from "@/lib/server/quotes";

export const metadata: Metadata = { title: "Demande de devis" };

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const found = await getQuote((await params).id);
  if (!found) notFound();
  const { quote, files } = found;
  const details: [string, string][] = [
    ["Pôle concerné", quote.service],
    ["Prestation recherchée", quote.exact_service],
    ["Adresse du site", quote.location],
    ["Type de lieu", quote.place],
    ["Surface approximative", quote.surface],
    ["Fréquence / urgence", quote.rhythm],
    ["Origine", quote.source],
  ];

  return (
    <>
      <Link href="/admin/demandes" className="inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#5a5a5a] hover:text-[#202020]"><ArrowLeft size={16} /> Toutes les demandes</Link>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-[26px] font-extrabold leading-tight [overflow-wrap:anywhere]">{quote.name}</h1>
        <StatusBadge status={quote.status} />
      </div>
      <p className="mt-1 text-[14px] text-[#5a5a5a]">{quote.company ? `${quote.company}, reçue` : "Reçue"} le {formatDateTime(quote.created_at)}</p>

      {quote.email_status === "failed" && (
        <p className="mt-4 rounded-xl border border-[#b07e2b]/30 bg-[#ffc547]/15 px-4 py-3 text-[14px]">L’e-mail d’alerte pour cette demande n’est pas parti. La demande est complète ici.</p>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2.5">
            <a href={`tel:${quote.phone.replace(/[^+\d]/g, "")}`} className={secondaryButton}><Phone size={16} /> {quote.phone}</a>
            <a href={`mailto:${quote.email}`} className={`${secondaryButton} max-w-full [overflow-wrap:anywhere]`}><Mail size={16} className="shrink-0" /> {quote.email}</a>
          </div>

          {quote.message && (
            <section className={`${cardClass} p-5`}>
              <h2 className="text-[16px] font-bold">Message</h2>
              <p className="mt-2 whitespace-pre-wrap text-[15px] leading-7 [overflow-wrap:anywhere]">{quote.message}</p>
            </section>
          )}

          <section className={`${cardClass} p-5`}>
            <h2 className="text-[16px] font-bold">Besoin</h2>
            <dl className="mt-3 divide-y divide-[#202020]/8">
              {details.filter(([, value]) => value).map(([label, value]) => (
                <div key={label} className="grid gap-0.5 py-2.5 sm:grid-cols-[200px_1fr] sm:gap-4">
                  <dt className="text-[14px] text-[#5a5a5a]">{label}</dt>
                  <dd className="text-[15px] font-medium [overflow-wrap:anywhere]">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {files.length > 0 && (
            <section className={`${cardClass} p-5`}>
              <h2 className="text-[16px] font-bold">Documents joints</h2>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {files.map((file) => (
                  <li key={file.id}>
                    <a href={`/api/admin/files/${file.id}`} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-[#202020]/10 transition hover:border-[#202020]/35">
                      {WEB_IMAGE_TYPES.includes(file.mime)
                        ? <img src={`/api/admin/files/${file.id}`} alt="" loading="lazy" className="aspect-[4/3] w-full bg-[#eeeeee] object-cover" />
                        : <span className="grid aspect-[4/3] place-items-center bg-[#f5f5f5] text-[#5a5a5a]"><FileText size={30} /></span>}
                      <span className="block px-3 py-2">
                        <span className="block truncate text-[13px] font-semibold">{file.filename}</span>
                        <span className="block text-[12px] text-[#5a5a5a]">{formatSize(file.size)}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <QuoteFollowUp id={quote.id} status={quote.status} notes={quote.notes} />
      </div>
    </>
  );
}
