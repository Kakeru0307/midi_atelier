"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { MODAL_API_URL } from "@/lib/config";
import { loadParticipant } from "@/lib/participant";
import { loadHeardSlots } from "@/lib/listenProgress";
import type { ListenSessionDetail } from "@/lib/types";

export default function ListenContinuePage() {
  return (
    <Suspense
      fallback={
        <main className="page-narrow">
          <p className="lede">読み込み中…</p>
        </main>
      }
    >
      <ListenContinueInner />
    </Suspense>
  );
}

function ListenContinueInner() {
  const router = useRouter();
  const params = useParams<{ sessionId: string }>();
  const search = useSearchParams();
  const sessionId = params.sessionId;
  const fromSlot = Math.min(
    2,
    Math.max(0, Number(search.get("from") || "0") || 0),
  );

  const [detail, setDetail] = useState<ListenSessionDetail | null>(null);
  const [heard, setHeard] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetch(`${MODAL_API_URL}/api/listen-sessions/${sessionId}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        typeof data.detail === "string"
          ? data.detail
          : `load failed (${res.status})`,
      );
    }
    setDetail(data as ListenSessionDetail);
    setHeard(loadHeardSlots(sessionId));
  }, [sessionId]);

  const done = heard.length >= 3;

  const nextReadySlot = useMemo(() => {
    if (!detail) return null;
    const candidate = detail.slots
      .filter((s) => s.status === "ready" && !heard.includes(s.slot))
      .sort((a, b) => a.slot - b.slot)[0];
    return candidate ? candidate.slot : null;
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
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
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

  if (error) {
    return (
      <main className="page-narrow">
        <p className="err">{error}</p>
      </main>
    );
  }

  return (
    <main className="page-narrow">
      <h1 className="page-title">聴取フォームへ</h1>
      <p className="lede">
        {done
          ? "三曲の再生が終わった。"
          : `一曲聞き終わった（枠 ${fromSlot + 1}）。次の曲の聴取フォームへ戻る。`}
      </p>
      <div className="panel stack">
        {done ? (
          <button
            type="button"
            className="btn"
            onClick={() => router.push("/prompts")}
          >
            文入力へ戻る
          </button>
        ) : (
          <>
            {nextReadySlot === null ? (
              <p className="muted">
                次に聴ける曲がまだ生成中。1曲でもできたらボタンが押せる。
              </p>
            ) : null}
            <button
              type="button"
              className="btn"
              disabled={nextReadySlot === null}
              onClick={() =>
                router.push(`/listen/${sessionId}?slot=${nextReadySlot}`)
              }
            >
              聴取フォームへ戻る
            </button>
          </>
        )}
      </div>
    </main>
  );
}
