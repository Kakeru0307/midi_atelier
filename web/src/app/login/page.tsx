"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { MODAL_API_URL } from "@/lib/config";
import { saveParticipant } from "@/lib/participant";

export default function LoginPage() {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`${MODAL_API_URL}/api/participants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: label.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || `login failed (${res.status})`);
      }
      saveParticipant({ id: data.id, label: data.label });
      router.push("/prompts");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-narrow">
      <h1 className="page-title">ログイン</h1>
      <p className="lede">実験用の ID を入力する。</p>
      <form className="panel stack" onSubmit={onSubmit}>
        <label className="field">
          <span>ID</span>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
            minLength={1}
            maxLength={64}
            autoComplete="username"
            placeholder="例: P001"
          />
        </label>
        <button className="btn" type="submit" disabled={busy || !label.trim()}>
          {busy ? "送信中…" : "入る"}
        </button>
        {error ? <p className="err">{error}</p> : null}
      </form>
    </main>
  );
}
