"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearParticipant,
  loadParticipant,
  type ParticipantLocal,
} from "@/lib/participant";

export function SiteHeader() {
  const router = useRouter();
  const [participant, setParticipant] = useState<ParticipantLocal | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setParticipant(loadParticipant());
    setReady(true);
    function onStorage() {
      setParticipant(loadParticipant());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function refreshLocal() {
    setParticipant(loadParticipant());
  }

  function signOut() {
    clearParticipant();
    setParticipant(null);
    router.push("/login");
  }

  return (
    <header className="site-header">
      <Link href="/" className="brand" onClick={refreshLocal}>
        midi atelier
      </Link>
      <nav className="nav">
        {participant ? (
          <Link href="/prompts">文入力</Link>
        ) : (
          <Link href="/login">生成</Link>
        )}
        {!ready ? null : participant ? (
          <>
            <span className="nav-id" title={participant.id}>
              {participant.label}
            </span>
            <button type="button" className="linkish" onClick={signOut}>
              ログアウト
            </button>
          </>
        ) : (
          <Link href="/login" className="linkish">
            ログイン
          </Link>
        )}
      </nav>
    </header>
  );
}
