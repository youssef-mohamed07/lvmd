import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cardClass } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/server/auth";
import { listChangedSections } from "@/lib/server/site-content";
import { sectionGroups } from "@/lib/site-content";

export const metadata: Metadata = { title: "Contenu du site" };

export default async function ContentPage() {
  await requireAdmin();
  const changed = await listChangedSections();
  return (
    <>
      <h1 className="text-[26px] font-extrabold leading-tight">Contenu du site</h1>
      <div className="mt-5 grid gap-6 lg:grid-cols-3 lg:items-start">
        {sectionGroups.map((group) => (
          <section key={group.title}>
            <h2 className="mb-2.5 text-[15px] font-bold">{group.title}</h2>
            <ul className={`${cardClass} divide-y divide-[#202020]/8 overflow-hidden`}>
              {group.sections.map(({ key, title }) => {
                const date = changed.get(key);
                return (
                  <li key={key}>
                    <Link href={`/admin/contenu/${key}`} className="flex min-h-13 items-center gap-3 px-4 py-2.5 transition hover:bg-[#fafafa]">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold">{title}</span>
                        {date && <span className="block text-[13px] text-[#5a5a5a]">Modifié le {formatDate(date)}</span>}
                      </span>
                      <ChevronRight size={17} className="shrink-0 text-[#757575]" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
