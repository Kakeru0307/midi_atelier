"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isAllowedEmail } from "@/lib/config";

export function SiteHeader() {
  const [email, setEmail] = useState<string | null>(null);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      const e = data.session?.user.email ?? null;
      setEmail(e);
      setAllowed(isAllowedEmail(e));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      const e = session?.user.email ?? null;
      setEmail(e);
      setAllowed(isAllowedEmail(e));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signIn() {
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
        {email && allowed ? (
          <button type="button" className="linkish" onClick={signOut}>
            ログアウト
          </button>
        ) : (
          <button type="button" className="linkish" onClick={signIn}>
            Google で入る
          </button>
        )}
      </nav>
    </header>
  );
}
