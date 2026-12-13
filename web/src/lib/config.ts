export const ALLOWED_EMAIL = (
  process.env.NEXT_PUBLIC_ALLOWED_EMAIL ?? ""
).trim().toLowerCase();

export const MODAL_API_URL = (
  process.env.NEXT_PUBLIC_MODAL_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

export function isAllowedEmail(email: string | null | undefined): boolean {
  if (!ALLOWED_EMAIL) return false;
  return (email ?? "").trim().toLowerCase() === ALLOWED_EMAIL;
}
