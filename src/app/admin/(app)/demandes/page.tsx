import type { Metadata } from "next";
import { Paperclip } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { cardClass, secondaryButton } from "@/components/admin/ui";
import { isQuoteStatus, QUOTE_STATUSES, type QuoteStatus } from "@/lib/devis";
import { formatDateTime } from "@/lib/format";
import { requireAdmin } from "@/lib/server/auth";
import { countQuotes, listQuotes, QUOTES_PER_PAGE } from "@/lib/server/quotes";

export const metadata: Metadata = { title: "Demandes de devis" };

const listUrl = (status: QuoteStatus | null, page = 1) => {
  const params = new URLSearchParams();
  if (status) params.set("statut", status);
  if (page > 1) params.set("page", String(page));
  return `/admin/demandes${params.size ? `?${params}` : ""}`;
};

export default async function QuotesPage({ searchParams }: { searchParams: Promise<{ statut?: string; page?: string }> }) {
  await requireAdmin();
  const { statut, page: rawPage } = await searchParams;
  const status = isQuoteStatus(statut) ? statut : null;
  const page = Math.max(1, Math.min(10_000, Number.parseInt(rawPage ?? "", 10) || 1));
  const [counts, quotes] = await Promise.all([countQuotes(), listQuotes(status, page)]);
  const all = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const total = status ? counts[status] ?? 0 : all;
  const pages = Math.max(1, Math.ceil(total / QUOTES_PER_PAGE));
  const filters: [QuoteStatus | null, string, number][] = [
    [null, "Toutes", all],
    ...(Object.keys(QUOTE_STATUSES) as QuoteStatus[]).map((key): [QuoteStatus, string, number] => [key, QUOTE_STATUSES[key], counts[key] ?? 0]),
  ];

  return (
    <>
      <h1 className="text-[26px] font-extrabold leading-tight">Demandes de devis</h1>

      <nav aria-label="Filtrer par statut" className="-mx-4 mt-5 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map(([key, label, count]) => (
          <Link
            key={label}
            href={listUrl(key)}
            aria-current={key === status ? "page" : undefined}
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition ${key === status ? "border-[#202020] bg-[#202020] text-white" : "border-[#202020]/12 bg-white text-[#424242] hover:border-[#202020]/30"}`}
          >
            {label} <span className={`tabular-nums ${key === status ? "text-white/70" : "text-[#757575]"}`}>{count}</span>
          </Link>
        ))}
      </nav>

      {quotes.length === 0 ? (
        <div className={`${cardClass} mt-5 px-6 py-14 text-center`}>
          <p className="text-[16px] font-bold">{all === 0 ? "Aucune demande pour le moment" : "Aucune demande dans cette liste"}</p>
          <p className="mt-1.5 text-[14px] text-[#5a5a5a]">{all === 0 ? "Les demandes envoyées depuis le site apparaîtront ici." : "Choisissez un autre statut pour voir les autres demandes."}</p>
        </div>
      ) : (
        <ul className={`${cardClass} mt-5 divide-y divide-[#202020]/8 overflow-hidden`}>
          {quotes.map((quote) => (
            <li key={quote.id}>
              <Link href={`/admin/demandes/${quote.id}`} className="grid gap-x-5 gap-y-1.5 px-4 py-4 transition hover:bg-[#fafafa] sm:px-5 md:grid-cols-[1.1fr_1.4fr_1fr_auto] md:items-center">
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-bold">{quote.name}</span>
                  <span className="block truncate text-[13px] text-[#5a5a5a]">{quote.company || quote.phone}</span>
                </span>
                <span className="min-w-0 text-[14px]">
                  <span className="block truncate">{quote.exact_service || quote.service || "Besoin à préciser"}</span>
                  <span className="block truncate text-[13px] text-[#5a5a5a]">{quote.location || "Adresse non précisée"}</span>
                </span>
                <span className="flex items-center gap-3 text-[13px] tabular-nums text-[#5a5a5a]">
                  {formatDateTime(quote.created_at)}
                  {quote.file_count > 0 && <span className="inline-flex items-center gap-1" title="Documents joints"><Paperclip size={14} aria-label="Documents joints" />{quote.file_count}</span>}
                </span>
                <span className="md:justify-self-end"><StatusBadge status={quote.status} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <div className="mt-5 flex items-center justify-between gap-3 text-[14px] text-[#5a5a5a]">
          {page > 1 ? <Link href={listUrl(status, page - 1)} className={secondaryButton}>Plus récentes</Link> : <span />}
          <span>Page {page} sur {pages}</span>
          {page < pages ? <Link href={listUrl(status, page + 1)} className={secondaryButton}>Plus anciennes</Link> : <span />}
        </div>
      )}
    </>
  );
}
