import "server-only";
import { cache } from "react";
import { linkPhone } from "@/lib/contact";
import { buildSiteContent, sectionValue, type Field, type Section, type SectionValue, type SiteContent, type SiteOverrides } from "@/lib/site-content";
import { isUuid, publicRead, query } from "./db";
import { deleteUnusedMedia } from "./media";

export const getSiteOverrides = cache(() =>
  publicRead<SiteOverrides>(async () => {
    const rows = await query<{ key: string; value: SectionValue }>("SELECT key, value FROM site_content");
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  }, {}),
);

export const getSiteContent = async (): Promise<SiteContent> => buildSiteContent(await getSiteOverrides());

export async function listChangedSections(): Promise<Map<string, Date>> {
  const rows = await query<{ key: string; updated_at: Date }>("SELECT key, updated_at FROM site_content");
  return new Map(rows.map((row) => [row.key, row.updated_at]));
}

class InvalidField extends Error {}

/* The site shows these texts as one paragraph, so line breaks would be lost silently: turn them into spaces here. */
const oneLine = (value: unknown): string => (typeof value === "string" ? value.replace(/[\s\u0000]+/g, " ").trim() : "");

function cleanField(field: Field, input: unknown, knownImages: string, place = ""): unknown {
  const label = `« ${field.label} »${place}`;
  if (field.kind === "list") {
    const items = Array.isArray(input) ? input : [];
    if (items.length < field.min) throw new InvalidField(`${label} : il en faut au moins ${field.min}.`);
    if (items.length > field.max) throw new InvalidField(`${label} : ${field.max} au maximum.`);
    return items.map((item, index) => cleanFields(field.fields, item, knownImages, ` (${field.item.toLowerCase()} ${index + 1})`));
  }
  if (field.kind === "lines") {
    const lines = (Array.isArray(input) ? input : []).map(oneLine).filter(Boolean);
    if (lines.length === 0) throw new InvalidField(`${label} est vide.`);
    if (lines.length > field.max) throw new InvalidField(`${label} : ${field.max} lignes au maximum.`);
    if (lines.some((line) => line.length > 160)) throw new InvalidField(`${label} : une ligne dépasse 160 caractères.`);
    return lines;
  }
  const text = oneLine(input);
  if (field.kind === "image") {
    if (!text) throw new InvalidField(`${label} : choisissez une image.`);
    /* Only images uploaded here or already part of the site, never an outside address. */
    if (!(text.startsWith("/media/") && isUuid(text.slice(7))) && !knownImages.includes(JSON.stringify(text))) throw new InvalidField(`${label} : image inconnue.`);
    return text;
  }
  if (!text) throw new InvalidField(`${label} est vide.`);
  if (text.length > field.max) throw new InvalidField(`${label} dépasse ${field.max} caractères.`);
  if (field.format === "phone" && !/^\+?[\d .]{9,20}$/.test(text)) throw new InvalidField(`${label} : écrivez un numéro comme 06 12 34 56 78.`);
  if (field.format === "email" && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(text)) throw new InvalidField(`${label} : adresse incorrecte.`);
  return text;
}

function cleanFields(fields: Field[], input: unknown, knownImages: string, place = ""): SectionValue {
  const values = (input && typeof input === "object" ? input : {}) as SectionValue;
  return Object.fromEntries(fields.map((field) => [field.name, cleanField(field, values[field.name], knownImages, place)]));
}

/** Stores only the fields that differ from the original, so the others keep following the site's code. */
export async function saveSection(section: Section, input: unknown): Promise<string | null> {
  const overrides = await getSiteOverrides();
  const content = buildSiteContent(overrides);
  const original = sectionValue(section, buildSiteContent(overrides.coordonnees && section.key !== "coordonnees" ? { coordonnees: overrides.coordonnees } : {}));
  const knownImages = JSON.stringify([original, sectionValue(section, content)]);

  let cleaned: SectionValue;
  try {
    cleaned = cleanFields(section.fields, input, knownImages);
  } catch (error) {
    if (error instanceof InvalidField) return error.message;
    throw error;
  }
  const untouched = cleanFields(section.fields, original, knownImages);
  const changes = Object.fromEntries(Object.entries(cleaned).filter(([name, value]) => JSON.stringify(value) !== JSON.stringify(untouched[name])));

  if (Object.keys(changes).length === 0) {
    await query("DELETE FROM site_content WHERE key = $1", [section.key]);
  } else {
    const stored = section.key === "coordonnees" ? changes : linkPhone(changes, content.contact);
    await query(
      `INSERT INTO site_content (key, value) VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = now()`,
      [section.key, JSON.stringify(stored)],
    );
  }
  await deleteUnusedMedia();
  return null;
}

export async function resetSection(section: Section): Promise<void> {
  await query("DELETE FROM site_content WHERE key = $1", [section.key]);
  await deleteUnusedMedia();
}
