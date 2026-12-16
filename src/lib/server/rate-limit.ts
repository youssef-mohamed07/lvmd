import "server-only";
import { createHash } from "node:crypto";
import { query } from "./db";

/** Visitor key for rate limits. Vercel sets x-forwarded-for itself, so visitors cannot forge it there. */
export function visitorKey(headers: Headers): string {
  const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

/** Records one attempt and returns how many this bucket has had in the window, this one included. */
export async function recordAttempt(bucket: string, windowMinutes: number): Promise<number> {
  await query("DELETE FROM rate_events WHERE created_at < now() - interval '1 day'");
  await query("INSERT INTO rate_events (bucket) VALUES ($1)", [bucket]);
  const [row] = await query<{ count: number }>(
    "SELECT count(*)::int AS count FROM rate_events WHERE bucket = $1 AND created_at > now() - make_interval(mins => $2)",
    [bucket, windowMinutes],
  );
  return row.count;
}

export async function clearAttempts(bucket: string): Promise<void> {
  await query("DELETE FROM rate_events WHERE bucket = $1", [bucket]);
}
