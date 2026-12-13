"use client";

import { useEffect, useState } from "react";
import { createClient, getSupabaseEnv } from "@/lib/supabase/client";
import { isAllowedEmail } from "@/lib/config";
import type { Generation } from "@/lib/types";

export default function HistoryPage() {
  const [rows, setRows] = useState<Generation[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!getSupabaseEnv()) {
        setError(
          "Supabase 環境変数が未設定です。Vercel Production に NEXT_PUBLIC_SUPABASE_URL / ANON_KEY を入れて Redeploy してください。",
        );
        return;
      }
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const email = sessionData.session?.user.email;
      if (!sessionData.session || !isAllowedEmail(email)) {
        setError("許可された Google アカウントで入ってください");
        return;
      }

      const { data, error: qErr } = await supabase
        .from("generations")
        .select(
          "id,user_id,text,status,error,wav_path,bpm,key,progression,template_id,created_at",
        )
        .order("created_at", { ascending: false });

      if (qErr) {
        setError(qErr.message);
        return;
      }
      if (cancelled) return;
      const list = (data ?? []) as Generation[];
      setRows(list);

      const nextUrls: Record<string, string> = {};
      for (const row of list) {
        if (row.status !== "ready" || !row.wav_path) continue;
        const { data: signed } = await supabase.storage
          .from("generations")
          .createSignedUrl(row.wav_path, 3600);
        if (signed?.signedUrl) nextUrls[row.id] = signed.signedUrl;
      }
      if (!cancelled) setUrls(nextUrls);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="shell">
      <h1 className="page-title">履歴</h1>
      {error ? <p className="err">{error}</p> : null}
      <div className="history-list">
        {rows.map((row) => (
          <article key={row.id} className="history-item">
            <p className="history-text">{row.text}</p>
            <div className="history-meta">
              <span>{new Date(row.created_at).toLocaleString("ja-JP")}</span>
              <span>{row.status}</span>
              {row.bpm != null ? <span>{Math.round(row.bpm)} BPM</span> : null}
              {row.key ? <span>{row.key}</span> : null}
              {row.progression ? <span>{row.progression}</span> : null}
            </div>
            {row.status === "ready" && urls[row.id] ? (
              <audio controls controlsList="nodownload" src={urls[row.id]}>
                再生
              </audio>
            ) : null}
            {row.status === "failed" && row.error ? (
              <p className="err">{row.error}</p>
            ) : null}
          </article>
        ))}
        {!error && rows.length === 0 ? (
          <p className="note">まだありません</p>
        ) : null}
      </div>
    </main>
  );
}
