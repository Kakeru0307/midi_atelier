"use client";

import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DeskRack } from "@/components/DeskRack";
import { JobModal } from "@/components/JobModal";
import { MODAL_API_URL, isAllowedEmail } from "@/lib/config";
import { createClient, getSupabaseEnv } from "@/lib/supabase/client";

export default function GeneratePage() {
  const router = useRouter();
  const [text, setText] = useState("夕暮れの港で鳴る、少し速いロック");
  const [busy, setBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [statusLabel, setStatusLabel] = useState("受け付け中…");
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(true);
  const [staffCount, setStaffCount] = useState(3);
  const closeTimer = useRef<number | null>(null);
  const stavesRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = stavesRef.current;
    if (!el) return;
    const fit = () => {
      const styles = getComputedStyle(el);
      const gap = Number.parseFloat(styles.rowGap || styles.gap) || 0;
      const probe = el.querySelector<HTMLElement>(".score-system");
      const staffH = probe?.getBoundingClientRect().height ?? 0;
      if (staffH < 8) return;
      const next = Math.max(
        1,
        Math.min(
          16,
          Math.floor((el.clientHeight + gap) / (staffH + gap)),
        ),
      );
      setStaffCount((prev) => (prev === next ? prev : next));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auth = params.get("auth");
    if (auth === "exchange_failed" || auth === "missing_code") {
      setError("うまくいかなかった。もう一度試して。");
    }

    if (!getSupabaseEnv()) {
      setError("うまくいかなかった。もう一度試して。");
      return () => {
        if (closeTimer.current) window.clearTimeout(closeTimer.current);
      };
    }

    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      const email = data.session?.user.email;
      setReady(true);
      if (data.session && isAllowedEmail(email)) {
        setError(null);
      }
    });
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    const asGuest = !session || !isAllowedEmail(session.user.email);

    setBusy(true);
    setModalOpen(true);
    setStatusLabel("ジョブを開始…");

    try {
      if (asGuest) {
        const res = await fetch(`${MODAL_API_URL}/api/generate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Guest": "1",
          },
          body: JSON.stringify({ text: text.trim() }),
        });
        if (!res.ok) {
          throw new Error("request failed");
        }
        const { id } = (await res.json()) as { id: string };
        setStatusLabel("生成中…");
        const poll = window.setInterval(async () => {
          const statusRes = await fetch(
            `${MODAL_API_URL}/api/generations/${id}/status`,
          );
          if (!statusRes.ok) return;
          const row = (await statusRes.json()) as { status?: string };
          if (row.status === "ready" || row.status === "failed") {
            setStatusLabel(row.status === "ready" ? "受け付けました" : "失敗しました");
            if (row.status === "failed") {
              setError("うまくいかなかった。もう一度試して。");
            }
            window.clearInterval(poll);
            scheduleClose(false);
          }
        }, 2500);
        closeTimer.current = window.setTimeout(() => {
          window.clearInterval(poll);
        }, 60 * 60 * 1000);
        return;
      }

      const res = await fetch(`${MODAL_API_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ text: text.trim() }),
      });
      if (!res.ok) {
        throw new Error("request failed");
      }
      const { id } = (await res.json()) as { id: string };
      setStatusLabel("生成中…");

      const channel = supabase
        .channel(`gen-${id}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "generations",
            filter: `id=eq.${id}`,
          },
          (payload) => {
            const row = payload.new as { status?: string; error?: string };
            if (row.status === "ready") {
              setStatusLabel("履歴へ移しました");
              scheduleClose(true);
              channel.unsubscribe();
            } else if (row.status === "failed") {
              setStatusLabel("失敗しました");
              setError("うまくいかなかった。もう一度試して。");
              scheduleClose(true);
              channel.unsubscribe();
            } else if (row.status === "running") {
              setStatusLabel("生成中…");
            }
          },
        )
        .subscribe();

      const poll = window.setInterval(async () => {
        const { data: row } = await supabase
          .from("generations")
          .select("status,error")
          .eq("id", id)
          .maybeSingle();
        if (!row) return;
        if (row.status === "ready") {
          setStatusLabel("履歴へ移しました");
          window.clearInterval(poll);
          scheduleClose(true);
        } else if (row.status === "failed") {
          setStatusLabel("失敗しました");
          setError("うまくいかなかった。もう一度試して。");
          window.clearInterval(poll);
          scheduleClose(true);
        }
      }, 2500);

      closeTimer.current = window.setTimeout(() => {
        window.clearInterval(poll);
      }, 60 * 60 * 1000);
    } catch {
      setError("うまくいかなかった。もう一度試して。");
      setStatusLabel("開始できませんでした");
      scheduleClose(false);
    } finally {
      setBusy(false);
    }
  }

  function scheduleClose(toHistory: boolean) {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setModalOpen(false);
      if (toHistory) router.push("/history");
    }, 4000);
  }

  return (
    <main className="stand-stage stand-stage-scroll">
      <div className="stand-hall" aria-hidden="true">
        {[5, 4, 3, 2, 1].map((n) => (
          <div key={n} className={`stand-echo stand-echo-${n}`}>
            <DeskRack idPrefix={`echo${n}`} />
            <div className="stand-echo-stem">
              <span className="stand-echo-knob" />
              <span className="stand-echo-column" />
              <div className="stand-echo-tripod">
                <span className="stand-echo-leg a" />
                <span className="stand-echo-leg b" />
                <span className="stand-echo-leg c" />
                <span className="stand-echo-hub" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="music-stand" aria-label="譜面台">
        <div className="desk-scene">
          <div className="desk-rig">
          <DeskRack idPrefix="front" />

          <form
            id="generate-form"
            className="score-sheet"
            onSubmit={onSubmit}
          >
            <header className="score-meta">
              <p className="score-composer">midi atelier</p>
              <p className="score-tempo">♩ = —</p>
            </header>

            <label htmlFor="prompt" className="visually-hidden">
              感情の文
            </label>
            <textarea
              id="prompt"
              className="score-prompt"
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              minLength={2}
              placeholder="夕暮れの港で鳴る、少し速いロック"
              rows={2}
            />

            <div className="score-staves" aria-hidden="true" ref={stavesRef}>
              {Array.from({ length: staffCount }, (_, sys) => (
                <div
                  key={sys}
                  className={`score-system${sys === 0 ? " score-system-first" : ""}`}
                >
                  {sys === 0 ? (
                    <div className="score-clef-wrap">
                      <span className="score-clef">𝄞</span>
                      <span className="score-time">
                        <em>4</em>
                        <em>4</em>
                      </span>
                    </div>
                  ) : null}
                  {/* 小節線は 0/25/50/75/100 — 2本目=ちょうど中央 */}
                  <svg
                    className="score-staff-svg"
                    viewBox="0 0 100 40"
                    preserveAspectRatio="none"
                  >
                    {[0, 10, 20, 30, 40].map((y) => (
                      <line
                        key={`h${y}`}
                        x1="0"
                        y1={y === 0 ? 0.4 : y === 40 ? 39.6 : y}
                        x2="100"
                        y2={y === 0 ? 0.4 : y === 40 ? 39.6 : y}
                        stroke="currentColor"
                        strokeWidth="0.35"
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                    {[0, 25, 50, 75].map((x) => (
                      <line
                        key={`v${x}`}
                        x1={x === 0 ? 0.15 : x}
                        y1="0.4"
                        x2={x === 0 ? 0.15 : x}
                        y2="39.6"
                        stroke="currentColor"
                        strokeWidth="0.35"
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                    <line
                      x1="98.6"
                      y1="0.4"
                      x2="98.6"
                      y2="39.6"
                      stroke="currentColor"
                      strokeWidth="0.35"
                      vectorEffect="non-scaling-stroke"
                    />
                    <line
                      x1="99.7"
                      y1="0.4"
                      x2="99.7"
                      y2="39.6"
                      stroke="currentColor"
                      strokeWidth="0.85"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>
              ))}
            </div>
            {error ? <p className="err">{error}</p> : null}
          </form>

          {/* 譜面を支えるリップ（土台）の上に載せる */}
          <button
            form="generate-form"
            className="btn score-pick-on-lip"
            type="submit"
            disabled={busy || !ready}
            aria-label="弾き始める"
          />

          </div>
        </div>

        <div className="stand-stem" aria-hidden="true">
          <span className="stand-knob" />
          <span className="stand-column">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div id="stand-base" className="stand-tripod" aria-hidden="true">
          <span className="tripod-leg tripod-a" />
          <span className="tripod-leg tripod-b" />
          <span className="tripod-leg tripod-c" />
          <span className="tripod-hub" />
        </div>
      </div>

      <JobModal
        open={modalOpen}
        status={statusLabel}
        onClose={() => setModalOpen(false)}
      />
    </main>
  );
}
