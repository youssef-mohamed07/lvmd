/* Company details shown all over the site. Texts refer to them with {telephone} and {ville}, so one change updates every page. */

export type SiteContact = {
  phone: string;
  emailPremium: string;
  emailEnvironnement: string;
  street: string;
  postalCode: string;
  city: string;
  hoursWeek: string;
  hoursSaturday: string;
  legalIdentity: string;
  legalPublisher: string;
  legalHost: string;
};

export const defaultContact: SiteContact = {
  phone: "06 71 84 93 41",
  emailPremium: "contact@lvmr-premium.fr",
  emailEnvironnement: "contact@lvmr-environnement.fr",
  street: "30 bis rue du Vieil Abreuvoir",
  postalCode: "78100",
  city: "Saint-Germain-en-Laye",
  hoursWeek: "Lundi au vendredi · 8 h – 20 h",
  hoursSaturday: "Samedi · 10 h – 18 h",
  legalIdentity: "Forme juridique, capital social et immatriculation : informations à compléter avant publication définitive.",
  legalPublisher: "Le responsable de la publication est le représentant légal de LVMR Group.",
  legalHost: "Coordonnées de l’hébergeur de production (nom, adresse, site web) à insérer après confirmation du prestataire retenu.",
};

/** "06 71 84 93 41" → "+33671849341", the form phones and Google expect. */
export function internationalPhone(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return /^0\d{9}$/.test(digits) ? `+33${digits.slice(1)}` : digits;
}

export const fullAddress = (contact: SiteContact): string => `${contact.street}, ${contact.postalCode} ${contact.city}`;

function replaceInTexts<T>(value: T, replace: (text: string) => string): T {
  if (typeof value === "string") return replace(value) as T;
  if (Array.isArray(value)) return value.map((item) => replaceInTexts(item, replace)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceInTexts(item, replace)])) as T;
  }
  return value;
}

export const fillContact = <T>(value: T, contact: SiteContact): T =>
  replaceInTexts(value, (text) => text.replaceAll("{telephone}", contact.phone).replaceAll("{ville}", contact.city));

/** The opposite, before saving: a phone number typed in a text keeps following the company number. */
export const linkPhone = <T>(value: T, contact: SiteContact): T =>
  replaceInTexts(value, (text) => text.replaceAll(contact.phone, "{telephone}"));
