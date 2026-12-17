const ID_KEY = "ma_participant_id";
const LABEL_KEY = "ma_participant_label";

export type ParticipantLocal = {
  id: string;
  label: string;
};

export function loadParticipant(): ParticipantLocal | null {
  if (typeof window === "undefined") return null;
  const id = window.localStorage.getItem(ID_KEY);
  const label = window.localStorage.getItem(LABEL_KEY);
  if (!id || !label) return null;
  return { id, label };
}

export function saveParticipant(p: ParticipantLocal): void {
  window.localStorage.setItem(ID_KEY, p.id);
  window.localStorage.setItem(LABEL_KEY, p.label);
}

export function clearParticipant(): void {
  window.localStorage.removeItem(ID_KEY);
  window.localStorage.removeItem(LABEL_KEY);
}
