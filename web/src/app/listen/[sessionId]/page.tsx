"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { MODAL_API_URL } from "@/lib/config";
import { loadParticipant } from "@/lib/participant";
import { loadHeardSlots, markHeardSlot } from "@/lib/listenProgress";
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
  const slotParam = search.get("slot");
  const slotIndex =
    slotParam === null || slotParam === ""
      ? null
      : Math.min(2, Math.max(0, Number(slotParam) || 0));

  const [detail, setDetail] = useState<ListenSessionDetail | null>(null);
  const [heard, setHeard] = useState<number[]>([]);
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

  // 1本でも ready なら、未聴取の ready 枠へ先に飛ばす
  useEffect(() => {
    if (!detail) return;
    const heardNow = loadHeardSlots(sessionId);
    const readyUnheard = detail.slots
      .filter((s) => s.status === "ready" && !heardNow.includes(s.slot))
      .sort((a, b) => a.slot - b.slot);

    if (readyUnheard.length === 0) return;

    const current =
      slotIndex === null
        ? null
        : detail.slots.find((s) => s.slot === slotIndex) ?? null;
    const currentOk =
      current &&
      current.status === "ready" &&
      !heardNow.includes(current.slot);

    if (currentOk) return;

    const target = readyUnheard[0].slot;
    if (slotIndex !== target) {
      router.replace(`/listen/${sessionId}?slot=${target}`);
    }
  }, [detail, router, sessionId, slotIndex]);

  const slot: ListenSlot | null = useMemo(() => {
    if (!detail || slotIndex === null) return null;
    return detail.slots.find((s) => s.slot === slotIndex) ?? null;
  }, [detail, slotIndex]);

  const heardCount = heard.length;
  const wavUrl =
    slot?.status === "ready"
      ? `${MODAL_API_URL}/api/generations/${slot.id}/wav`
      : null;

  function onEnded() {
    if (slotIndex === null) return;
    const nextHeard = markHeardSlot(sessionId, slotIndex);
    setHeard(nextHeard);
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

  if (!detail) {
    return (
      <main className="page-narrow">
        <h1 className="page-title">聴取</h1>
        <p className="lede">読み込み中…</p>
      </main>
    );
  }

  const anyReady = detail.slots.some(
    (s) => s.status === "ready" && !heard.includes(s.slot),
  );

  if (!slot || slot.status !== "ready") {
    return (
      <main className="page-narrow">
        <h1 className="page-title">聴取</h1>
        <p className="lede">
          {anyReady
            ? "準備できた曲へ移動中…"
            : "1曲でもできたらすぐ聴ける。生成完了を待っている…"}
        </p>
        <p className="muted">
          ready {detail.slots.filter((s) => s.status === "ready").length} / 3
        </p>
      </main>
    );
  }

  return (
    <main className="page-narrow">
      <h1 className="page-title">
        聴取 {heardCount + 1} / 3
      </h1>
      <p className="lede">{slot.text}</p>
      <div className="panel stack">
        {wavUrl ? (
          <audio
            ref={audioRef}
            key={slot.id}
            controls
            autoPlay
            src={wavUrl}
            onEnded={onEnded}
          />
        ) : null}
        <p className="muted">最後まで再生すると、次の画面へ進む。</p>
      </div>
    </main>
  );
}
