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
            {/* 参考: public/ref/mahogany-stand.png — 曲線天・すき間のある格子・突き出し桟 */}
            <svg
              className="desk-rack-svg"
              viewBox="0 0 640 400"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <linearGradient id="woodFace" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9a5a3c" />
                  <stop offset="45%" stopColor="#6a3826" />
                  <stop offset="100%" stopColor="#3f2116" />
                </linearGradient>
                <linearGradient id="woodSide" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#2c160f" />
                  <stop offset="35%" stopColor="#8a4f36" />
                  <stop offset="100%" stopColor="#4a2818" />
                </linearGradient>
                <linearGradient id="woodLipTop" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c48962" />
                  <stop offset="100%" stopColor="#8a4f36" />
                </linearGradient>
                <linearGradient id="woodLipFront" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7a4530" />
                  <stop offset="55%" stopColor="#4a2818" />
                  <stop offset="100%" stopColor="#24140e" />
                </linearGradient>
              </defs>

              {/*
                枠＋下支えを一枚の外形で描く（別パーツにしない）。
                格子の下端は支えの上面に届かせる。
              */}
              <path
                fill="url(#woodFace)"
                d="M52 112
                   C52 112 70 48 140 36
                   C200 26 250 48 280 58
                   C300 64 310 66 320 66
                   C330 66 340 64 360 58
                   C390 48 440 26 500 36
                   C570 48 588 112 588 112
                   L588 312
                   L612 332
                   L604 372
                   Q598 384 320 384
                   Q42 384 36 372
                   L28 332
                   L52 312
                   Z
                   M72 118
                   L72 300
                   L568 300
                   L568 118
                   C568 118 556 78 508 68
                   C460 58 410 78 380 86
                   C355 92 335 94 320 94
                   C305 94 285 92 260 86
                   C230 78 180 58 132 68
                   C84 78 72 118 72 118
                   Z"
                fillRule="evenodd"
              />

              {/* 格子：下端を支えの上面（y≈300）まで伸ばして接続 */}
              <rect x="310" y="88" width="20" height="216" rx="1" fill="url(#woodFace)" />
              {[102, 162, 222, 398, 458, 518].map((x) => (
                <rect
                  key={x}
                  x={x}
                  y={100}
                  width="15"
                  height="204"
                  rx="1"
                  fill="url(#woodFace)"
                />
              ))}

              {/* 支えの載せ面ハイライト（外形と同一帯の上端） */}
              <path
                fill="url(#woodLipTop)"
                d="M52 300
                   H588
                   L612 332
                   H28
                   Z"
              />
              {/* 支えの前面（外形の下部と同じ輪郭） */}
              <path
                fill="url(#woodLipFront)"
                d="M28 332
                   H612
                   L604 372
                   Q598 384 320 384
                   Q42 384 36 372
                   Z"
              />
              <path
                d="M48 344 H592"
                stroke="#c48962"
                strokeWidth="1.5"
                opacity="0.35"
              />

              {/* 中央の継手座：下の棒がここに刺さる */}
              <rect
                x="298"
                y="356"
                width="44"
                height="28"
                rx="4"
                fill="#3f2116"
              />
              <rect
                x="308"
                y="362"
                width="24"
                height="22"
                rx="3"
                fill="url(#woodFace)"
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
