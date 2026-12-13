import Link from "next/link";

const GENRES = [
  "ロック",
  "バラード",
  "ジャズ",
  "エレクトロ",
  "クラシカル",
  "エネルギッシュ",
];

const BENEFITS = [
  {
    id: "from-text",
    kicker: "01",
    title: "文を書く。MIDI が返る。",
  },
  {
    id: "genres",
    kicker: "02",
    title: "ロックから、静かな曲まで。",
    genres: true,
  },
  {
    id: "daw",
    kicker: "03",
    title: "DAW に載せる。",
  },
  {
    id: "history",
    kicker: "04",
    title: "履歴で聴く。",
  },
  {
    id: "job",
    kicker: "05",
    title: "生成中でも閉じる。",
  },
] as const;

export default function HomePage() {
  return (
    <main className="landing">
      <section className="hero" aria-label="導入">
        <p className="brand hero-brand">midi atelier</p>
        <h1>文を書く。MIDI を取る。</h1>
        <div className="hero-actions">
          <Link href="/generate" className="btn">
            MIDI を取る
          </Link>
          <a href="#benefits" className="btn-ghost">
            下へ
          </a>
        </div>
        <a href="#benefits" className="scroll-cue" aria-label="下へスクロール">
          ↓
        </a>
      </section>

      <section id="benefits" className="benefits" aria-label="できること">
        {BENEFITS.map((b) => (
          <article key={b.id} className="benefit" id={b.id}>
            <p className="benefit-kicker">{b.kicker}</p>
            <h2>{b.title}</h2>
            {"genres" in b && b.genres ? (
              <div className="genre-row" aria-label="ジャンル例">
                {GENRES.map((g) => (
                  <span key={g} className="genre-chip">
                    {g}
                  </span>
                ))}
              </div>
            ) : null}
          </article>
        ))}
      </section>

      <section className="landing-cta" aria-label="はじめる">
        <h2>文を書く。</h2>
        <Link href="/generate" className="btn">
          MIDI を取る
        </Link>
      </section>
    </main>
  );
}
