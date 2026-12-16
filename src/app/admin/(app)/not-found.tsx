import Link from "next/link";
import { secondaryButton } from "@/components/admin/ui";

export default function AdminNotFound() {
  return (
    <div className="py-16">
      <h1 className="text-[24px] font-extrabold">Introuvable</h1>
      <p className="mt-2 text-[15px] text-[#424242]">Cet élément n’existe pas ou a été supprimé.</p>
      <Link href="/admin/demandes" className={`${secondaryButton} mt-6`}>Retour aux demandes</Link>
    </div>
  );
}
