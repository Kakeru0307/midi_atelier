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
