"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ newQuotes }: { newQuotes: number }) {
  const pathname = usePathname();
  const items = [
    { href: "/admin/demandes", label: "Demandes", badge: newQuotes },
    { href: "/admin/articles", label: "Articles", badge: 0 },
    { href: "/admin/contenu", label: "Contenu", badge: 0 },
  ];
  return (
    <nav aria-label="Tableau de bord" className="flex items-center gap-1">
      {items.map(({ href, label, badge }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-[14px] font-semibold transition ${active ? "bg-white/12 text-white" : "text-white/70 hover:text-white"}`}
          >
            {label}
            {badge > 0 && (
              <span className="rounded-full bg-[#ffc547] px-2 text-[12px] font-bold leading-5 text-[#202020]" aria-label={`${badge} nouvelles`}>{badge}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
