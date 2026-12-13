export type GenerationStatus = "queued" | "running" | "ready" | "failed";

export type Generation = {
  id: string;
  user_id: string;
  text: string;
  status: GenerationStatus;
  error: string | null;
  wav_path: string | null;
  bpm: number | null;
  key: string | null;
  progression: string | null;
  template_id: string | null;
  created_at: string;
};
