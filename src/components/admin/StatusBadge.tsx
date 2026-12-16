import { QUOTE_STATUSES, type QuoteStatus } from "@/lib/devis";

const tones: Record<QuoteStatus, string> = {
  new: "bg-[#ffc547] text-[#202020]",
  contacted: "bg-[#e4e9f5] text-[#2b3f6b]",
  quoted: "bg-[#ece6f6] text-[#4d3478]",
  won: "bg-[#d9ece5] text-[#1f5445]",
  lost: "bg-[#ebebeb] text-[#5a5a5a]",
};

export function StatusBadge({ status }: { status: QuoteStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-bold leading-4 ${tones[status]}`}>{QUOTE_STATUSES[status]}</span>;
}
