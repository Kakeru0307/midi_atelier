"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, getSupabaseEnv } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [msg, setMsg] = useState("ログイン処理中…");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!getSupabaseEnv()) {
        setMsg("Supabase 環境変数が未設定です");
        router.replace(
          "/generate?auth=exchange_failed&msg=" +
            encodeURIComponent("Supabase env missing on Vercel"),
        );
        return;
      }
      const supabase = createClient();
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      if (!code) {
        setMsg("code がありません");
        router.replace("/generate?auth=missing_code");
        return;
      }
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (cancelled) return;
      if (error) {
        setMsg(error.message);
        router.replace(
          `/generate?auth=exchange_failed&msg=${encodeURIComponent(error.message)}`,
        );
        return;
      }
      router.replace("/generate");
    })().catch((e: unknown) => {
      const text = e instanceof Error ? e.message : String(e);
      setMsg(text);
      router.replace(
        `/generate?auth=exchange_failed&msg=${encodeURIComponent(text)}`,
      );
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="shell">
      <p className="note">{msg}</p>
    </main>
  );
}
