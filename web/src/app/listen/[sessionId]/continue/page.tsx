"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MODAL_API_URL } from "@/lib/config";
import { clearParticipant, loadParticipant } from "@/lib/participant";
import { clearHeardSlots, loadHeardSlots } from "@/lib/listenProgress";
import type { ListenSessionDetail } from "@/lib/types";

export default function ListenContinuePage() {
  const router = useRouter();
  const params = useParams<{ sessionId: string }>();
  const sessionId = params.sessionId;
  const [detail, setDetail] = useState<ListenSessionDetail | null>(null);
  const [heard, setHeard] = useState<number[]>([]);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch(`${MODAL_API_URL}/api/listen-sessions/${sessionId}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error("load failed");
    }
    setDetail(data as ListenSessionDetail);
    setHeard(loadHeardSlots(sessionId));
    setFailed(false);
  }, [sessionId]);

  const done = heard.length >= 3;

  const nextReadySlot = useMemo(() => {
    if (!detail) return null;
    const heardSet = new Set(heard.map((n) => Number(n)));
    const candidate = detail.slots
      .filter((s) => {
        const slot = Number(s.slot);
        return (
          s.status === "ready" &&
          Number.isInteger(slot) &&
          slot >= 0 &&
          slot <= 2 &&
          !heardSet.has(slot)
        );
      })
      .sort((a, b) => Number(a.slot) - Number(b.slot))[0];
    return candidate ? Number(candidate.slot) : null;
  }, [detail, heard]);

  useEffect(() => {
    if (!loadParticipant()) {
      router.replace("/login");
      return;
    }
    setHeard(loadHeardSlots(sessionId));
    let cancelled = false;
    (async () => {
      try {
        await refresh();
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    const timer = window.setInterval(() => {
      void refresh().catch(() => undefined);
    }, 1500);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [refresh, router, sessionId]);

  if (failed) {
    return (
      <main className="page-narrow">
        <p className="err">うまくいかなかった。もう一度試して。</p>
      </main>
    );
  }

  function finishAndGoHome() {
    clearHeardSlots(sessionId);
    clearParticipant();
    window.location.assign("/");
  }

  return (
    <main className="page-narrow">
      <h1 className="page-title">
        {done ? "完了" : "聴取フォームへ"}
      </h1>
      <p className="lede">
        {done
          ? "ご協力ありがとうございました。"
          : "フォームへの文の入力をお願いします。"}
      </p>
      <div className="panel stack">
        {done ? (
          <button type="button" className="btn" onClick={finishAndGoHome}>
            midi atelier ホームへ
          </button>
        ) : (
          <>
            {nextReadySlot === null ? (
              <p className="muted">少々お待ちください。</p>
            ) : null}
            <button
              type="button"
              className="btn"
              disabled={nextReadySlot === null}
              onClick={() =>
                router.push(`/listen/${sessionId}?slot=${nextReadySlot}`)
              }
            >
              次の曲へ
            </button>
          </>
        )}
      </div>
    </main>
  );
}
