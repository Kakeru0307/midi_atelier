"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient, getSupabaseEnv } from "@/lib/supabase/client";
import { isAllowedEmail } from "@/lib/config";

export function SiteHeader() {
  const [email, setEmail] = useState<string | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const supabaseConfigured = Boolean(getSupabaseEnv());

  useEffect(() => {
    if (!getSupabaseEnv()) {
      setAuthReady(true);
      return;
    }
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      const e = data.session?.user.email ?? null;
      setEmail(e);
      setAllowed(isAllowedEmail(e));
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      const e = session?.user.email ?? null;
      setEmail(e);
      setAllowed(isAllowedEmail(e));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signIn() {
    if (!getSupabaseEnv()) {
      window.alert(
        "Supabase の環境変数が未設定です。Vercel の Production に NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_ANON_KEY を入れ、Redeploy してください。"
      );
      return;
    }
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        skipBrowserRedirect: false,
      },
    });
    if (error) {
      window.alert(`ログイン開始に失敗: ${error.message}`);
      return;
    }
    if (data.url) {
      window.location.assign(data.url);
    }
  }

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setEmail(null);
    setAllowed(false);
  }

  return (
    <header className="site-header">
      <Link href="/" className="brand">
        midi atelier
      </Link>
      <nav className="nav">
        <Link href="/generate">生成</Link>
        <Link href="/history">履歴</Link>
        {!authReady ? null : email && allowed ? (
          <button type="button" className="linkish" onClick={signOut}>
            ログアウト
          </button>
        ) : (
          <button
            type="button"
            className="linkish"
            onClick={signIn}
            disabled={!supabaseConfigured}
            title={
              supabaseConfigured
                ? undefined
                : "Vercel に Supabase 環境変数を設定して Redeploy"
            }
          >
            Google で入る
          </button>
        )}
      </nav>
    </header>
  );
}
