import "server-only";
import type { QuoteStatus } from "@/lib/devis";
import { isUuid, query, transaction } from "./db";

export type QuoteInput = {
  name: string;
  company: string;
  phone: string;
  email: string;
  location: string;
  service: string;
  exactService: string;
  place: string;
  surface: string;
  rhythm: string;
  message: string;
  source: string;
};

export type QuoteFileInput = { filename: string; mime: string; data: Buffer };

export type QuoteRow = {
  id: string;
  created_at: Date;
  status: QuoteStatus;
  name: string;
  company: string;
  phone: string;
  email: string;
  location: string;
  service: string;
  exact_service: string;
  place: string;
  surface: string;
  rhythm: string;
  message: string;
  source: string;
  notes: string;
  email_status: "pending" | "sent" | "failed" | "off";
};

export type QuoteFileRow = { id: string; filename: string; mime: string; size: number };

export function createQuote(quote: QuoteInput, files: QuoteFileInput[]): Promise<string> {
  return transaction(async (client) => {
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO quote_requests
         (name, company, phone, email, location, service, exact_service, place, surface, rhythm, message, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
      [quote.name, quote.company, quote.phone, quote.email, quote.location, quote.service, quote.exactService,
        quote.place, quote.surface, quote.rhythm, quote.message, quote.source],
    );
    const id = rows[0].id;
    for (const file of files) {
      await client.query("INSERT INTO quote_files (request_id, filename, mime, size, data) VALUES ($1, $2, $3, $4, $5)", [
        id, file.filename, file.mime, file.data.length, file.data,
      ]);
    }
    return id;
  });
}

export async function setQuoteEmailStatus(id: string, status: QuoteRow["email_status"]): Promise<void> {
  await query("UPDATE quote_requests SET email_status = $2 WHERE id = $1", [id, status]);
}

export const QUOTES_PER_PAGE = 30;

export type QuoteListRow = Pick<QuoteRow, "id" | "created_at" | "status" | "name" | "company" | "phone" | "location" | "service" | "exact_service"> & {
  file_count: number;
};

export function listQuotes(status: QuoteStatus | null, page: number): Promise<QuoteListRow[]> {
  return query<QuoteListRow>(
    `SELECT id, created_at, status, name, company, phone, location, service, exact_service,
            (SELECT count(*)::int FROM quote_files WHERE request_id = quote_requests.id) AS file_count
       FROM quote_requests
      WHERE $1::text IS NULL OR status = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3`,
    [status, QUOTES_PER_PAGE, (page - 1) * QUOTES_PER_PAGE],
  );
}

export async function countQuotes(): Promise<Partial<Record<QuoteStatus, number>>> {
  const rows = await query<{ status: QuoteStatus; count: number }>(
    "SELECT status, count(*)::int AS count FROM quote_requests GROUP BY status",
  );
  return Object.fromEntries(rows.map((row) => [row.status, row.count]));
}

export async function getQuote(id: string): Promise<{ quote: QuoteRow; files: QuoteFileRow[] } | null> {
  if (!isUuid(id)) return null;
  const [quote] = await query<QuoteRow>("SELECT * FROM quote_requests WHERE id = $1", [id]);
  if (!quote) return null;
  const files = await query<QuoteFileRow>(
    "SELECT id, filename, mime, size FROM quote_files WHERE request_id = $1 ORDER BY filename",
    [id],
  );
  return { quote, files };
}

export async function updateQuote(id: string, status: QuoteStatus, notes: string): Promise<void> {
  await query("UPDATE quote_requests SET status = $2, notes = $3 WHERE id = $1", [id, status, notes]);
}

export async function deleteQuote(id: string): Promise<void> {
  await query("DELETE FROM quote_requests WHERE id = $1", [id]);
}

export async function getQuoteFile(id: string): Promise<(QuoteFileRow & { data: Buffer }) | null> {
  if (!isUuid(id)) return null;
  const [file] = await query<QuoteFileRow & { data: Buffer }>(
    "SELECT id, filename, mime, size, data FROM quote_files WHERE id = $1",
    [id],
  );
  return file ?? null;
}
