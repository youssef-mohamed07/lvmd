import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Tableau de bord — LVMR Group", template: "%s — Tableau de bord LVMR" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f5f5f5] text-[#202020]">{children}</div>;
}
