"use client";

import { FormEvent, useState } from "react";
import { MODAL_API_URL } from "@/lib/config";
import { clearHeardSlots, loadHeardSlots } from "@/lib/listenProgress";
import { saveParticipant } from "@/lib/participant";
import type { ListenSessionDetail } from "@/lib/types";

function go(path: string) {
  window.location.assign(path);
}

export default function LoginPage() {
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFailed(false);
    setBusy(true);
    try {
      const res = await fetch(`${MODAL_API_URL}/api/participants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: label.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.id !== "string" || typeof data.label !== "string") {
        setFailed(true);
        return;
      }
      saveParticipant({ id: data.id, label: data.label });

      const sessionId =
        typeof data.active_session_id === "string" ? data.active_session_id : null;
      if (!sessionId) {
        go("/prompts");
        return;
      }

      let heard = loadHeardSlots(sessionId);
      const detailRes = await fetch(
        `${MODAL_API_URL}/api/listen-sessions/${sessionId}`,
      );
      if (!detailRes.ok) {
        go(`/listen/${sessionId}`);
        return;
      }
      const detail = (await detailRes.json()) as ListenSessionDetail;
      const readySlots = [...(detail.slots ?? [])]
        .map((s) => ({ status: s.status, slot: Number(s.slot) }))
        .filter(
          (s) =>
            s.status === "ready" &&
            Number.isInteger(s.slot) &&
            s.slot >= 0 &&
            s.slot <= 2,
        )
        .sort((a, b) => a.slot - b.slot);

      // 三曲とも「聞き済み」扱いになっていたら再開できるようにリセット
      if (readySlots.length > 0 && heard.length >= 3) {
        clearHeardSlots(sessionId);
        heard = [];
      }

      const heardSet = new Set(heard);
      const next = readySlots.find((s) => !heardSet.has(s.slot));
      if (next) {
        go(`/listen/${sessionId}?slot=${next.slot}`);
        return;
      }

      // まだ ready が無い → 待機
      go(`/listen/${sessionId}`);
    } catch {
      setFailed(true);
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
        {failed ? <p className="err">うまくいかなかった。もう一度試して。</p> : null}
      </form>
    </main>
  );
}
