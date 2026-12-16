import "server-only";
import { getSiteUrl } from "@/lib/site-url";
import type { QuoteFileInput, QuoteInput } from "./quotes";

export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY);

const htmlEscape = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function buildRows(quote: QuoteInput, files: QuoteFileInput[]): [string, string][] {
  const rows: [string, string][] = [
    ["Nom et prénom", quote.name],
    ["Société / organisme", quote.company],
    ["Téléphone", quote.phone],
    ["E-mail", quote.email],
    ["Adresse du site", quote.location],
    ["Pôle concerné", quote.service],
    ["Prestation recherchée", quote.exactService],
    ["Type de lieu", quote.place],
    ["Surface approximative", quote.surface],
    ["Fréquence / urgence", quote.rhythm],
    ["Documents joints", files.map((file) => file.filename).join(", ")],
    ["Message", quote.message],
    ["Source", quote.source],
  ];
  return rows.filter(([, value]) => value);
}

/** Sends the request to the team inbox with its attachments. `requestId` is null when it could not be stored. */
export async function sendQuoteEmail(quote: QuoteInput, files: QuoteFileInput[], requestId: string | null): Promise<boolean> {
  const rows = buildRows(quote, files);
  const adminLink = requestId ? `${getSiteUrl()}/admin/demandes/${requestId}` : "";
  const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quote.email) ? quote.email : undefined;

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;background:#f5f5f5;padding:24px">
    <div style="max-width:640px;margin:0 auto;background:#202020;color:#ffffff;border-radius:16px;padding:24px 28px">
      <p style="margin:0;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#ffc547">LVMR Group</p>
      <h1 style="margin:10px 0 0;font-size:22px">Nouvelle demande de devis</h1>
      ${adminLink ? `<p style="margin:14px 0 0"><a href="${adminLink}" style="color:#ffc547;font-size:14px">Ouvrir dans le tableau de bord</a></p>` : ""}
    </div>
    <table style="max-width:640px;margin:12px auto 0;width:100%;border-collapse:collapse;background:#ffffff;border-radius:16px;overflow:hidden">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:12px 16px;border-bottom:1px solid #eeeeee;font-size:12px;color:#6b6b6b;white-space:nowrap;vertical-align:top">${htmlEscape(label)}</td><td style="padding:12px 16px;border-bottom:1px solid #eeeeee;font-size:14px;color:#202020">${htmlEscape(value).replace(/\n/g, "<br/>")}</td></tr>`,
        )
        .join("")}
    </table>
    <p style="max-width:640px;margin:16px auto 0;font-size:11px;color:#6b6b6b">Consentement RGPD recueilli sur le site. Répondre directement à ${htmlEscape(quote.email)}.</p>
  </div>`;

  const text = [...rows.map(([label, value]) => `${label} : ${value}`), adminLink].filter(Boolean).join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.DEVIS_FROM_EMAIL || "LVMR Site <devis@lvmr-group.fr>",
        to: process.env.DEVIS_TO_EMAIL || "contact@lvmr-premium.fr",
        reply_to: replyTo,
        subject: `Nouvelle demande de devis — ${quote.name.replace(/\s+/g, " ")}`,
        html,
        text,
        attachments: files.map((file) => ({ filename: file.filename, content: file.data.toString("base64") })),
      }),
    });
    if (response.ok) return true;
    console.error("Resend error", response.status, await response.text().catch(() => ""));
  } catch (error) {
    console.error("Resend unreachable", error);
  }
  return false;
}
