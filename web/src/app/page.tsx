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
    title: "一文から MIDI",
    body: "雰囲気を書く。フォーム付きのバンド MIDI が返る。",
  },
  {
    id: "genres",
    kicker: "02",
    title: "ジャンルを広げる",
    body: "速いロックから静かな曲まで、同じ入口から足を伸ばす。",
    genres: true,
  },
  {
    id: "daw",
    kicker: "03",
    title: "DAW に載せる",
    body: "バッキング・リード・ドラム・ベース。編集の土台になる。",
  },
  {
    id: "history",
    kicker: "04",
    title: "履歴で聴く",
    body: "生成結果は自分の履歴に残る。その場で WAV 再生。",
  },
  {
    id: "job",
    kicker: "05",
    title: "生成中も閉じる",
    body: "受け付けたらモーダルは閉じられる。続きは履歴で。",
  },
] as const;

export default function HomePage() {
  return (
    <main className="landing">
      <section className="hero" aria-label="導入">
        <p className="brand hero-brand">midi atelier</p>
        <h1>MIDI を、文から取る。</h1>
        <p className="hero-lead">雰囲気の一文から、DAW に載せられる MIDI を。</p>
        <div className="hero-actions">
          <Link href="/generate" className="btn">
            生成する
          </Link>
          <a href="#benefits" className="btn-ghost">
            メリットを見る
          </a>
        </div>
        <a href="#benefits" className="scroll-cue" aria-label="下へスクロール">
          ↓
        </a>
      </section>

      <section id="benefits" className="benefits" aria-label="メリット">
        {BENEFITS.map((b) => (
          <article key={b.id} className="benefit" id={b.id}>
            <p className="benefit-kicker">{b.kicker}</p>
            <h2>{b.title}</h2>
            <p className="benefit-body">{b.body}</p>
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
          生成する
        </Link>
      </section>
    </main>
  );
}
