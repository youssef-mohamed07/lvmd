import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/server/auth";
import { countQuotes } from "@/lib/server/quotes";
import { brandSet } from "@/lib/site";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const counts = await countQuotes();
  const action = "inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-[14px]! font-semibold! text-white/70 transition hover:text-white";

  return (
    <>
      <header className="bg-[#202020] text-white">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5 sm:px-6">
          <Link href="/admin/demandes" className="mr-auto shrink-0 sm:mr-0">
            <img src={brandSet.groupHorizontalWhite} alt="LVMR Group" className="h-8 w-auto" />
          </Link>
          <div className="order-last w-full sm:order-none sm:w-auto"><AdminNav newQuotes={counts.new ?? 0} /></div>
          <div className="flex items-center sm:ml-auto">
            <a href="/" target="_blank" rel="noreferrer" className={action} aria-label="Voir le site (nouvel onglet)">
              <ExternalLink size={16} /> <span className="hidden sm:inline">Voir le site</span>
            </a>
            <form action={logout}>
              <button type="submit" className={action} aria-label="Se déconnecter"><LogOut size={16} /> <span className="hidden sm:inline">Se déconnecter</span></button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6">{children}</main>
    </>
  );
}
