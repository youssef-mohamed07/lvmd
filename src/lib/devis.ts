/* Rules shared by the quote forms, the API and the dashboard. */

/** Vercel refuses request bodies over 4.5 MB, so the attachments of one request stay under 4 MB. */
export const MAX_QUOTE_BYTES = 4_000_000;
export const MAX_QUOTE_FILES = 10;
export const QUOTE_FILE_ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,.pdf";

export const FILES_TOO_HEAVY =
  "Vos fichiers dépassent 4 Mo au total. Retirez-en un, ou envoyez-les par e-mail après votre demande.";
export const FILES_TOO_MANY = `${MAX_QUOTE_FILES} fichiers maximum par demande.`;
export const FILES_WRONG_TYPE = "Seules les photos (JPG, PNG, WebP, HEIC) et les PDF sont acceptés.";

export const QUOTE_STATUSES = {
  new: "Nouvelle",
  contacted: "Contactée",
  quoted: "Devis envoyé",
  won: "Gagnée",
  lost: "Perdue",
} as const;

export type QuoteStatus = keyof typeof QUOTE_STATUSES;

export const isQuoteStatus = (value: unknown): value is QuoteStatus =>
  typeof value === "string" && Object.hasOwn(QUOTE_STATUSES, value);
