export const ALLOWED_EMAIL = (
  process.env.NEXT_PUBLIC_ALLOWED_EMAIL ?? ""
).trim().toLowerCase();

export const MODAL_API_URL = (
  process.env.NEXT_PUBLIC_MODAL_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

function isLoopbackUrl(url: string): boolean {
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(url);
}

/** 開発中はページと同じホスト。Next が 127.0.0.1:8000 へ中継する */
export function apiUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (process.env.NODE_ENV !== "production") return p;
  if (PHONE_API_URL && isLoopbackUrl(MODAL_API_URL)) {
    return `${PHONE_API_URL}${p}`;
  }
  return `${MODAL_API_URL}${p}`;
}

/**
 * 公開サイトをスマホで開くと 127.0.0.1 はスマホ自身になる。
 * このPCで繋がるときはそれを使い、届かなければ公開トンネルへ回す。
 */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (process.env.NODE_ENV !== "production") return fetch(p, init);
  const direct = `${MODAL_API_URL}${p}`;
  if (!isLoopbackUrl(MODAL_API_URL) || !PHONE_API_URL) {
    return fetch(direct, init);
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2500);
  try {
    return await fetch(direct, { ...init, signal: ctrl.signal });
  } catch {
    return fetch(`${PHONE_API_URL}${p}`, init);
  } finally {
    clearTimeout(timer);
  }
}

/** 公開サイトをスマホで開いたとき、このPCのAPIへ届く入口 */
export const PHONE_API_URL = "https://systematic-radio-possibilities-affecting.trycloudflare.com";

export function isAllowedEmail(email: string | null | undefined): boolean {
  if (!ALLOWED_EMAIL) return false;
  return (email ?? "").trim().toLowerCase() === ALLOWED_EMAIL;
}
