const key = (sessionId: string) => `ma_heard_${sessionId}`;

export function loadHeardSlots(sessionId: string): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key(sessionId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((n) => Number(n))
      .filter((n) => Number.isInteger(n) && n >= 0 && n <= 2);
  } catch {
    return [];
  }
}

export function markHeardSlot(sessionId: string, slot: number): number[] {
  const next = Array.from(new Set([...loadHeardSlots(sessionId), slot])).sort();
  window.localStorage.setItem(key(sessionId), JSON.stringify(next));
  return next;
}

export function clearHeardSlots(sessionId: string): void {
  window.localStorage.removeItem(key(sessionId));
}

const VOLUME_KEY = "ma_listen_volume";
const DEFAULT_VOLUME = 0.5;

export function loadListenVolume(): number {
  if (typeof window === "undefined") return DEFAULT_VOLUME;
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY);
    if (raw == null) return DEFAULT_VOLUME;
    const n = Number(raw);
    if (!Number.isFinite(n)) return DEFAULT_VOLUME;
    return Math.min(1, Math.max(0, n));
  } catch {
    return DEFAULT_VOLUME;
  }
}

export function saveListenVolume(volume: number): void {
  if (typeof window === "undefined") return;
  const n = Math.min(1, Math.max(0, Number(volume)));
  if (!Number.isFinite(n)) return;
  window.localStorage.setItem(VOLUME_KEY, String(n));
}
