import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminSetupProblem, isAdmin } from "@/lib/server/auth";
import { brandSet } from "@/lib/site";

export const metadata: Metadata = { title: "Connexion" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const problem = adminSetupProblem();
  if (!problem && (await isAdmin())) redirect("/admin/demandes");

  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <div className="w-full max-w-[380px]">
        <img src={brandSet.groupHorizontal} alt="LVMR Group" className="h-10 w-auto" />
        <h1 className="mt-8 text-[26px] font-extrabold leading-tight">Tableau de bord</h1>
        {problem ? (
          <div className="mt-5 rounded-2xl border border-[#b07e2b]/30 bg-[#ffc547]/15 p-4 text-[14px] leading-6">
            <p className="font-bold">Configuration à terminer</p>
            <p className="mt-1">{problem}</p>
            <p className="mt-1">Ajoutez-la dans Vercel, Settings, Environment Variables, puis redéployez le site.</p>
          </div>
        ) : (
          <div className="mt-6"><LoginForm /></div>
        )}
      </div>
    </main>
  );
}
