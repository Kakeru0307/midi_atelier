"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MODAL_API_URL } from "@/lib/config";
import { clearHeardSlots } from "@/lib/listenProgress";
import { loadParticipant } from "@/lib/participant";

const EMPTY = ["", "", "", "", "", ""];

export default function PromptsPage() {
  const router = useRouter();
  const [texts, setTexts] = useState<string[]>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const p = loadParticipant();
    if (!p) {
      router.replace("/login");
      return;
    }
    setReady(true);
  }, [router]);

  function setAt(i: number, value: string) {
    setTexts((prev) => prev.map((t, idx) => (idx === i ? value : t)));
  }

  const canSubmit = texts.every((t) => t.trim().length >= 2);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const p = loadParticipant();
    if (!p) {
      router.replace("/login");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`${MODAL_API_URL}/api/listen-sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participant_id: p.id,
          texts: texts.map((t) => t.trim()),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : `session failed (${res.status})`,
        );
      }
      clearHeardSlots(data.id);
      router.push(`/listen/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  if (!ready) {
    return (
      <main className="page-narrow">
        <p className="lede">確認中…</p>
      </main>
    );
  }

  return (
    <main className="page-narrow">
      <h1 className="page-title">文を六つ</h1>
      <p className="lede">送信すると、うち三曲を並列生成して聴取へ進む。</p>
      <form className="panel stack" onSubmit={onSubmit}>
        {texts.map((t, i) => (
          <label key={i} className="field">
            <span>文 {i + 1}</span>
            <textarea
              value={t}
              onChange={(e) => setAt(i, e.target.value)}
              required
              minLength={2}
              rows={2}
              placeholder="感情や情景の文"
            />
          </label>
        ))}
        <button className="btn" type="submit" disabled={busy || !canSubmit}>
          {busy ? "生成を開始…" : "三曲を生成して聴く"}
        </button>
        {error ? <p className="err">{error}</p> : null}
      </form>
    </main>
  );
}
