/** The address visitors and search engines should see. lvmr-group.fr redirects to it. */
const PRODUCTION_URL = "https://www.lvmr-group.fr";

/** Canonical site origin — set NEXT_PUBLIC_SITE_URL on preview/staging (e.g. https://lvmr.build8.dev). */
export function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  /* VERCEL_URL names one deployment, behind Vercel's login: never advertise it in production. */
  if (process.env.VERCEL_URL && process.env.VERCEL_ENV !== "production") {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }
  return PRODUCTION_URL;
}

export const siteName = "LVMR Group";

export const defaultDescription =
  "Propreté premium et interventions environnementales spécialisées en Île-de-France.";

export const ogImagePath = "/og-image.png";
