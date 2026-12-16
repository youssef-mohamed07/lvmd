/* LVMR Group — quote request intake: stores the request for the dashboard and emails it to the team.
   One of the two is enough to accept it, so a database or email outage never loses a lead. */
import { FILES_TOO_HEAVY, FILES_TOO_MANY, FILES_WRONG_TYPE, MAX_QUOTE_BYTES, MAX_QUOTE_FILES } from "@/lib/devis";
import { isDatabaseConfigured } from "@/lib/server/db";
import { detectFileType } from "@/lib/server/file-type";
import { isEmailConfigured, sendQuoteEmail } from "@/lib/server/quote-email";
import { createQuote, setQuoteEmailStatus, type QuoteFileInput, type QuoteInput } from "@/lib/server/quotes";
import { recordAttempt, visitorKey } from "@/lib/server/rate-limit";
import { getSiteContent } from "@/lib/server/site-content";
import { defaultContact } from "@/lib/contact";

const MAX_REQUESTS_PER_HOUR = 10;

const clean = (value: unknown, max = 800): string =>
  typeof value === "string" ? value.replace(/\r\n/g, "\n").replace(/[<>\u0000]/g, "").trim().slice(0, max) : "";

const refuse = (error: string, status: number) => Response.json({ ok: false, error }, { status });

const phone = (): Promise<string> => getSiteContent().then((content) => content.contact.phone, () => defaultContact.phone);

/** The forms send multipart. JSON is what pages opened before this version still send. */
async function readBody(request: Request): Promise<{ fields: Record<string, unknown>; files: File[] }> {
  if (request.headers.get("content-type")?.includes("application/json")) {
    return { fields: (await request.json()) as Record<string, unknown>, files: [] };
  }
  const form = await request.formData();
  const files = form.getAll("attachments").filter((entry): entry is File => entry instanceof File && entry.size > 0);
  form.delete("attachments");
  return { fields: Object.fromEntries(form), files };
}

async function readFiles(files: File[]): Promise<QuoteFileInput[] | string> {
  if (files.length > MAX_QUOTE_FILES) return FILES_TOO_MANY;
  if (files.reduce((total, file) => total + file.size, 0) > MAX_QUOTE_BYTES) return FILES_TOO_HEAVY;
  const ready: QuoteFileInput[] = [];
  for (const file of files) {
    const data = Buffer.from(await file.arrayBuffer());
    const mime = detectFileType(data);
    if (!mime) return FILES_WRONG_TYPE;
    const filename = file.name.replace(/[\u0000-\u001f\u007f"\\/<>]/g, "_").slice(-120) || "document";
    ready.push({ filename, mime, data });
  }
  return ready;
}

export async function POST(request: Request) {
  let body: Awaited<ReturnType<typeof readBody>>;
  try {
    body = await readBody(request);
  } catch {
    return refuse("Corps de requête invalide.", 400);
  }
  const { fields } = body;

  /* Honeypot: silently accept bots so they never adapt. */
  if (fields.website) return Response.json({ ok: true });

  const quote: QuoteInput = {
    name: clean(fields.name),
    company: clean(fields.company),
    phone: clean(fields.phone),
    email: clean(fields.email),
    location: clean(fields.location),
    service: clean(fields.service),
    exactService: clean(fields.exactService),
    place: clean(fields.place),
    surface: clean(fields.surface),
    rhythm: clean(fields.rhythm),
    message: clean(fields.message, 5000),
    source: clean(fields.source) || "Site lvmr-group.fr",
  };
  const consent = fields.consent === true || fields.consent === "true";
  if (!quote.name || !quote.phone || !quote.email || !consent) {
    return refuse("Renseignez les champs obligatoires et acceptez la politique de confidentialité.", 400);
  }

  const files = await readFiles(body.files);
  if (typeof files === "string") return refuse(files, 400);

  const canEmail = isEmailConfigured();
  if (!isDatabaseConfigured && !canEmail) {
    console.error("Quote refused: neither DATABASE_URL nor RESEND_API_KEY is set.");
    return refuse(`Le service d’envoi n’est pas encore configuré. Appelez le ${await phone()}.`, 503);
  }

  let requestId: string | null = null;
  if (isDatabaseConfigured) {
    try {
      if ((await recordAttempt(`devis:${visitorKey(request.headers)}`, 60)) > MAX_REQUESTS_PER_HOUR) {
        return refuse(`Trop de demandes envoyées. Réessayez dans une heure ou appelez le ${await phone()}.`, 429);
      }
      requestId = await createQuote(quote, files);
    } catch (error) {
      console.error("Quote not stored", error);
    }
  }

  const emailed = canEmail && (await sendQuoteEmail(quote, files, requestId));
  if (!requestId && !emailed) return refuse("L’envoi a échoué. Réessayez ou contactez-nous par téléphone.", 502);

  if (requestId) {
    await setQuoteEmailStatus(requestId, emailed ? "sent" : canEmail ? "failed" : "off").catch((error) =>
      console.error("Quote email status not saved", error),
    );
  }
  return Response.json({ ok: true });
}
