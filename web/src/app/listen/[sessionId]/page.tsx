"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { apiFetch, apiUrl } from "@/lib/config";
import { loadParticipant } from "@/lib/participant";
import {
  loadHeardSlots,
  loadListenVolume,
  markHeardSlot,
  saveListenVolume,
} from "@/lib/listenProgress";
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
  const [failed, setFailed] = useState(false);
  const [pickedSlot, setPickedSlot] = useState<number | null>(slotIndex);
  const finishingRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const wiredElRef = useRef<HTMLAudioElement | null>(null);
  const [volume, setVolume] = useState(0.5);
  const [showVolume, setShowVolume] = useState(false);

  useEffect(() => {
    setPickedSlot(slotIndex);
  }, [slotIndex]);

  const refresh = useCallback(async () => {
    const res = await apiFetch(`/api/listen-sessions/${sessionId}`);
    if (!res.ok) {
      throw new Error("load failed");
    }
    const data = (await res.json()) as ListenSessionDetail;
    setDetail(data);
    setFailed(false);
  }, [sessionId]);

  useEffect(() => {
    if (!loadParticipant()) {
      router.replace("/login");
      return;
    }
    setHeard(loadHeardSlots(sessionId));
    finishingRef.current = false;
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

  const goContinue = useCallback(
    (fromSlot: number) => {
      if (finishingRef.current) return;
      finishingRef.current = true;
      const nextHeard = markHeardSlot(sessionId, fromSlot);
      setHeard(nextHeard);
      router.replace(`/listen/${sessionId}/continue?from=${fromSlot}`);
    },
    [router, sessionId],
  );

  // slot 未指定: 未聴取の ready を state+URL で確定。曲間の自動送りはしない
  useEffect(() => {
    if (!detail || finishingRef.current) return;
    const heardNow = loadHeardSlots(sessionId);
    const active = pickedSlot;

    if (active !== null) {
      if (heardNow.includes(active)) {
        router.replace(`/listen/${sessionId}/continue?from=${active}`);
      }
      return;
    }

    const readyUnheard = detail.slots
      .filter((s) => {
        const slot = Number(s.slot);
        return (
          s.status === "ready" &&
          Number.isInteger(slot) &&
          slot >= 0 &&
          slot <= 2 &&
          !heardNow.includes(slot)
        );
      })
      .sort((a, b) => Number(a.slot) - Number(b.slot));

    if (readyUnheard.length > 0) {
      const target = Number(readyUnheard[0].slot);
      setPickedSlot(target);
      router.replace(`/listen/${sessionId}?slot=${target}`);
      return;
    }

    if (heardNow.length > 0) {
      router.replace(`/listen/${sessionId}/continue`);
    }
  }, [detail, router, sessionId, pickedSlot]);

  const slot: ListenSlot | null = useMemo(() => {
    if (!detail || pickedSlot === null) return null;
    return (
      detail.slots.find((s) => Number(s.slot) === pickedSlot) ?? null
    );
  }, [detail, pickedSlot]);

  const heardCount = heard.length;
  const wavUrl =
    slot?.status === "ready"
      ? apiUrl(`/api/generations/${slot.id}/wav`)
      : null;

  function applyVolume(v: number) {
    if (gainRef.current) gainRef.current.gain.value = v;
    const el = audioRef.current;
    if (!el || gainRef.current) return;
    try {
      el.volume = v;
    } catch {
      /* iOS は要素の volume を変えられない */
    }
  }

  function wirePhoneVolume(el: HTMLAudioElement, v: number) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) {
      try {
        el.volume = v;
      } catch {
        /* ignore */
      }
      return;
    }
    if (!audioCtxRef.current) {
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      audioCtxRef.current = ctx;
      gainRef.current = gain;
    }
    if (wiredElRef.current !== el && gainRef.current) {
      const source = audioCtxRef.current.createMediaElementSource(el);
      source.connect(gainRef.current);
      wiredElRef.current = el;
    }
    if (gainRef.current) gainRef.current.gain.value = v;
  }

  function onAudioReady(el: HTMLAudioElement | null) {
    audioRef.current = el;
    if (!el) return;
    el.playbackRate = 1;
    const saved = loadListenVolume();
    setVolume(saved);
    const coarse = window.matchMedia("(pointer: coarse), (max-width: 900px)").matches;
    setShowVolume(coarse);
    if (coarse) wirePhoneVolume(el, saved);
    else applyVolume(saved);
  }

  async function onAudioPlay() {
    const ctx = audioCtxRef.current;
    if (ctx?.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        /* ignore */
      }
    }
  }

  if (failed) {
    return (
      <main className="page-narrow">
        <h1 className="page-title">聴取</h1>
        <p className="err">うまくいかなかった。もう一度試して。</p>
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

  if (!slot || slot.status !== "ready") {
    return (
      <main className="page-narrow">
        <h1 className="page-title">聴取</h1>
        <p className="lede">少々お待ちください。</p>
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
            ref={onAudioReady}
            key={slot.id}
            controls
            controlsList="nodownload noplaybackrate noremoteplayback"
            crossOrigin="anonymous"
            autoPlay
            preload="auto"
            src={wavUrl}
            onContextMenu={(e) => e.preventDefault()}
            onPlay={() => {
              void onAudioPlay();
            }}
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = 1;
              if (!showVolume) applyVolume(loadListenVolume());
            }}
            onVolumeChange={(e) => {
              if (showVolume) return;
              const v = e.currentTarget.volume;
              setVolume(v);
              saveListenVolume(v);
            }}
            onRateChange={(e) => {
              if (e.currentTarget.playbackRate !== 1) {
                e.currentTarget.playbackRate = 1;
              }
            }}
            onTimeUpdate={(e) => {
              const a = e.currentTarget;
              if (
                Number.isFinite(a.duration) &&
                a.duration > 0 &&
                a.currentTime >= a.duration - 0.35
              ) {
                if (pickedSlot !== null) goContinue(pickedSlot);
              }
            }}
            onEnded={() => {
              if (pickedSlot !== null) goContinue(pickedSlot);
            }}
          />
        ) : null}
        {showVolume ? (
          <label className="listen-volume">
            <span>音量</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              aria-label="音量"
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                saveListenVolume(v);
                applyVolume(v);
              }}
            />
          </label>
        ) : null}
        <p className="muted">最後まで再生するか、下のボタンで待機画面へ進む。</p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (pickedSlot !== null) goContinue(pickedSlot);
          }}
        >
          聞き終わった
        </button>
      </div>
    </main>
  );
}
