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
        setMsg("うまくいかなかった。もう一度試して。");
        router.replace("/generate?auth=exchange_failed");
        return;
      }
      const supabase = createClient();
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      if (!code) {
        setMsg("うまくいかなかった。もう一度試して。");
        router.replace("/generate?auth=missing_code");
        return;
      }
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (cancelled) return;
      if (error) {
        setMsg("うまくいかなかった。もう一度試して。");
        router.replace("/generate?auth=exchange_failed");
        return;
      }
      router.replace("/generate");
    })().catch(() => {
      setMsg("うまくいかなかった。もう一度試して。");
      router.replace("/generate?auth=exchange_failed");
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
