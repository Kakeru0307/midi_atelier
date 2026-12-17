export type GenerationStatus = "queued" | "running" | "ready" | "failed";

export type Generation = {
  id: string;
  user_id?: string | null;
  participant_id?: string | null;
  text: string;
  status: GenerationStatus;
  error: string | null;
  wav_path: string | null;
  bpm: number | null;
  key: string | null;
  progression: string | null;
  template_id: string | null;
  text_index?: number | null;
  slot?: number | null;
  created_at: string;
};

export type ListenSlot = {
  id: string;
  text: string;
  status: GenerationStatus;
  error: string | null;
  wav_path: string | null;
  text_index: number | null;
  slot: number;
  created_at: string;
};

export type ListenSessionDetail = {
  id: string;
  participant_id: string;
  texts: string[];
  slots: ListenSlot[];
};
