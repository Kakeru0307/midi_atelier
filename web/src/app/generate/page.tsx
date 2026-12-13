"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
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
  const [ready, setReady] = useState(false);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auth = params.get("auth");
    if (auth === "exchange_failed") {
      setError(`ログイン完了に失敗: ${params.get("msg") || "unknown"}`);
    } else if (auth === "missing_code") {
      setError("ログインの戻りに code がありません（Redirect URL を確認）");
    }

    if (!getSupabaseEnv()) {
      setError(
        "Supabase 環境変数が未設定です。Vercel Production に NEXT_PUBLIC_SUPABASE_URL / ANON_KEY を入れて Redeploy してください。",
      );
      return () => {
        if (closeTimer.current) window.clearTimeout(closeTimer.current);
      };
    }

    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      const email = data.session?.user.email;
      setReady(isAllowedEmail(email));
      if (!data.session) {
        if (!auth) setError("Google で入ってください");
      } else if (!isAllowedEmail(email)) {
        setError("このアカウントでは使えません");
      } else {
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
    if (!session || !isAllowedEmail(session.user.email)) {
      setError("許可された Google アカウントで入ってください");
      return;
    }

    setBusy(true);
    setModalOpen(true);
    setStatusLabel("ジョブを開始…");

    try {
      const res = await fetch(`${MODAL_API_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ text: text.trim() }),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(body || `HTTP ${res.status}`);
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
              scheduleClose();
              channel.unsubscribe();
            } else if (row.status === "failed") {
              setStatusLabel(row.error || "失敗しました");
              setError(row.error || "生成に失敗しました");
              scheduleClose();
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
          scheduleClose();
        } else if (row.status === "failed") {
          setStatusLabel(row.error || "失敗しました");
          setError(row.error || "生成に失敗しました");
          window.clearInterval(poll);
          scheduleClose();
        }
      }, 2500);

      closeTimer.current = window.setTimeout(() => {
        window.clearInterval(poll);
      }, 60 * 60 * 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatusLabel("開始できませんでした");
      scheduleClose();
    } finally {
      setBusy(false);
    }
  }

  function scheduleClose() {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setModalOpen(false);
      router.push("/history");
    }, 4000);
  }

  return (
    <main className="stand-stage stand-stage-scroll">
      <div className="music-stand" aria-label="譜面台">
        <div className="desk-scene">
          <div className="desk-rig">
          <div className="desk-rack" aria-hidden="true">
            <svg
              className="desk-rack-svg"
              viewBox="0 0 640 420"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <linearGradient id="woodFace" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#8a4f36" />
                  <stop offset="45%" stopColor="#6a3826" />
                  <stop offset="100%" stopColor="#3f2116" />
                </linearGradient>
                <linearGradient id="woodEdge" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a86a48" />
                  <stop offset="100%" stopColor="#2c160f" />
                </linearGradient>
                <linearGradient id="woodLip" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9a5a3c" />
                  <stop offset="40%" stopColor="#5c3020" />
                  <stop offset="100%" stopColor="#24140e" />
                </linearGradient>
                <filter id="softShade" x="-10%" y="-10%" width="120%" height="130%">
                  <feDropShadow
                    dx="0"
                    dy="10"
                    stdDeviation="8"
                    floodColor="#1a0c08"
                    floodOpacity="0.35"
                  />
                </filter>
              </defs>

              {/* ornate top rail */}
              <path
                d="M36 118
                   C70 42 140 18 210 34
                   C250 42 280 70 320 70
                   C360 70 390 42 430 34
                   C500 18 570 42 604 118
                   L580 118
                   C552 70 500 52 440 58
                   C400 62 370 88 320 88
                   C270 88 240 62 200 58
                   C140 52 88 70 60 118
                   Z"
                fill="url(#woodFace)"
                filter="url(#softShade)"
              />

              {/* outer frame */}
              <path
                d="M52 118 H588 V330 H52 Z"
                fill="url(#woodFace)"
                opacity="0.96"
              />
              <path
                d="M68 132 H572 V316 H68 Z"
                fill="#2a160f"
                opacity="0.35"
              />

              {/* vertical slats */}
              {[92, 142, 192, 242, 292, 342, 392, 442, 492, 542].map((x) => (
                <rect
                  key={x}
                  x={x}
                  y={132}
                  width="18"
                  height="184"
                  rx="2"
                  fill="url(#woodFace)"
                  stroke="#2a160f"
                  strokeWidth="1"
                />
              ))}

              {/* center spine thicker */}
              <rect
                x="308"
                y="120"
                width="24"
                height="210"
                rx="2"
                fill="url(#woodEdge)"
              />

              {/* bottom shelf / ledge */}
              <path
                d="M28 318
                   H612
                   C620 318 626 326 624 334
                   L612 372
                   C608 384 596 390 320 390
                   C44 390 32 384 28 372
                   L16 334
                   C14 326 20 318 28 318
                   Z"
                fill="url(#woodLip)"
                filter="url(#softShade)"
              />
              <path
                d="M40 330 H600"
                stroke="#c48962"
                strokeWidth="2"
                opacity="0.35"
              />
            </svg>
          </div>

          <form className="score-sheet" onSubmit={onSubmit}>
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

            <div className="score-staves" aria-hidden="true">
              {[0, 1, 2].map((sys) => (
                <div key={sys} className="score-system">
                  <div className="score-clef-wrap">
                    <span className="score-clef">𝄞</span>
                    {sys === 0 ? (
                      <span className="score-time">
                        <em>4</em>
                        <em>4</em>
                      </span>
                    ) : null}
                  </div>
                  <div className="score-staff">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="score-bar" />
                  <span className="score-bar score-bar-mid" />
                  <span className="score-bar score-bar-end" />
                </div>
              ))}
            </div>

            <div className="score-actions">
              <button className="btn" type="submit" disabled={busy || !ready}>
                音を集める
              </button>
            </div>
            {error ? <p className="err">{error}</p> : null}
          </form>
          </div>
        </div>

        <p className="stand-scroll-hint">
          <a href="#stand-base">↓ 脚へ</a>
        </p>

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
