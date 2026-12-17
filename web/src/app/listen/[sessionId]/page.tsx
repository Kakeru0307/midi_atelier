"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { MODAL_API_URL } from "@/lib/config";
import { loadParticipant } from "@/lib/participant";
import type { ListenSessionDetail, ListenSlot } from "@/lib/types";

export default function ListenPage() {
  return (
    <Suspense
      fallback={
        <main className="page-narrow">
          <p className="lede">読み込み中…</p>
        </main>
      }
    >
      <ListenPageInner />
    </Suspense>
  );
}

function ListenPageInner() {
  const router = useRouter();
  const params = useParams<{ sessionId: string }>();
  const search = useSearchParams();
  const sessionId = params.sessionId;
  const slotIndex = Math.min(
    2,
    Math.max(0, Number(search.get("slot") || "0") || 0),
  );

  const [detail, setDetail] = useState<ListenSessionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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
  }, [sessionId]);

  useEffect(() => {
    if (!loadParticipant()) {
      router.replace("/login");
      return;
    }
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
    }, 2500);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [refresh, router]);

  const slot: ListenSlot | null = useMemo(() => {
    if (!detail) return null;
    return detail.slots.find((s) => s.slot === slotIndex) ?? null;
  }, [detail, slotIndex]);

  const wavUrl =
    slot?.status === "ready"
      ? `${MODAL_API_URL}/api/generations/${slot.id}/wav`
      : null;

  function onEnded() {
    router.push(`/listen/${sessionId}/continue?from=${slotIndex}`);
  }

  if (error) {
    return (
      <main className="page-narrow">
        <h1 className="page-title">聴取</h1>
        <p className="err">{error}</p>
      </main>
    );
  }

  if (!detail || !slot) {
    return (
      <main className="page-narrow">
        <h1 className="page-title">聴取</h1>
        <p className="lede">読み込み中…</p>
      </main>
    );
  }

  return (
    <main className="page-narrow">
      <h1 className="page-title">聴取 {slotIndex + 1} / 3</h1>
      <p className="lede">{slot.text}</p>
      <div className="panel stack">
        {slot.status === "ready" && wavUrl ? (
          <audio
            ref={audioRef}
            key={slot.id}
            controls
            autoPlay
            src={wavUrl}
            onEnded={onEnded}
          />
        ) : slot.status === "failed" ? (
          <p className="err">
            この枠は失敗し、別の文で差し替え中…（{slot.error || "error"}）
          </p>
        ) : (
          <p className="lede">生成中（{slot.status}）… 完了まで待つ。</p>
        )}
        <p className="muted">
          最後まで再生すると、次の画面へ進む。
        </p>
      </div>
    </main>
  );
}
