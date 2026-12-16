"use client";

import { createContext, useContext, useMemo } from "react";
import { buildSiteContent, type SiteContent, type SiteOverrides } from "@/lib/site-content";

const SiteContentContext = createContext<SiteContent>(buildSiteContent({}));

/** Only the saved changes travel with each page: the original content is already in the site's code. */
export function SiteContentProvider({ overrides, children }: { overrides: SiteOverrides; children: React.ReactNode }) {
  const content = useMemo(() => buildSiteContent(overrides), [overrides]);
  return <SiteContentContext value={content}>{children}</SiteContentContext>;
}

export const useSiteContent = (): SiteContent => useContext(SiteContentContext);
