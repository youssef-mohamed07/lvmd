/* Single admin account, set with ADMIN_EMAIL and ADMIN_PASSWORD. Sessions live in the database. */
import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isDatabaseConfigured, query } from "./db";

const COOKIE = "lvmr_admin";
const SESSION_DAYS = 14;
const MIN_PASSWORD_LENGTH = 12;

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const sameText = (a: string, b: string) => timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

const adminEmail = () => (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const adminPassword = () => process.env.ADMIN_PASSWORD ?? "";

/** What still has to be set before anyone can sign in, or null when ready. */
export function adminSetupProblem(): string | null {
  if (!isDatabaseConfigured) return "La base de données n’est pas connectée (DATABASE_URL manquant).";
  if (!adminEmail()) return "L’adresse de connexion n’est pas définie (ADMIN_EMAIL manquant).";
  if (adminPassword().length < MIN_PASSWORD_LENGTH) {
    return `Le mot de passe n’est pas défini ou fait moins de ${MIN_PASSWORD_LENGTH} caractères (ADMIN_PASSWORD).`;
  }
  return null;
}

/** Tied to the session token, so changing ADMIN_PASSWORD signs every session out. */
const passwordCheck = (token: string) => sha256(`${token}:${adminPassword()}`);

export function credentialsMatch(email: string, password: string): boolean {
  if (adminSetupProblem()) return false;
  const emailOk = sameText(email.trim().toLowerCase(), adminEmail());
  const passwordOk = sameText(password, adminPassword());
  return emailOk && passwordOk;
}

export async function startSession(): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await query("DELETE FROM admin_sessions WHERE expires_at < now()");
  await query("INSERT INTO admin_sessions (token_hash, password_check, expires_at) VALUES ($1, $2, $3)", [
    sha256(token),
    passwordCheck(token),
    expires,
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await query("DELETE FROM admin_sessions WHERE token_hash = $1", [sha256(token)]);
  store.delete(COOKIE);
}

export const isAdmin = cache(async (): Promise<boolean> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || adminSetupProblem()) return false;
  const [session] = await query<{ password_check: string }>(
    "SELECT password_check FROM admin_sessions WHERE token_hash = $1 AND expires_at > now()",
    [sha256(token)],
  );
  return Boolean(session) && sameText(session.password_check, passwordCheck(token));
});

/** Call first in every admin page and action: layouts and hidden buttons do not protect anything. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
