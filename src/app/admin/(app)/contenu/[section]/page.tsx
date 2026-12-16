import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentForm } from "@/components/admin/ContentForm";
import { requireAdmin } from "@/lib/server/auth";
import { getSiteOverrides } from "@/lib/server/site-content";
import { buildSiteContent, findSection, sectionValue } from "@/lib/site-content";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findSection((await params).section)?.title ?? "Rubrique introuvable" };
}

export default async function ContentSectionPage({ params }: Props) {
  await requireAdmin();
  const section = findSection((await params).section);
  if (!section) notFound();
  const overrides = await getSiteOverrides();
  return <ContentForm section={section} initial={sectionValue(section, buildSiteContent(overrides))} changed={section.key in overrides} />;
}
