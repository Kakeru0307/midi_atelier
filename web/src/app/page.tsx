import Image from "next/image";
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
  { id: "from-text", kicker: "01", line: "文を書いて、音を集める。" },
  { id: "genres", kicker: "02", line: "ロックから静かな曲まで。", genres: true },
  { id: "daw", kicker: "03", line: "DAW に載せる。" },
  { id: "history", kicker: "04", line: "履歴で聴く。" },
  { id: "job", kicker: "05", line: "生成中でも閉じる。" },
] as const;

export default function HomePage() {
  return (
    <main className="landing">
      <section className="hero hero-compact" aria-label="導入">
        <p className="brand hero-brand">midi atelier</p>
        <h1>
          <span className="headline-unit">文を書く。</span>
          <span className="headline-unit">音を集める。</span>
        </h1>
        <div className="hero-actions">
          <Link href="/generate" className="btn">
            音を集める
          </Link>
          <a href="#parts" className="btn-ghost">
            編成を見る
          </a>
        </div>
      </section>

      <section id="parts" className="parts" aria-label="編成">
        <p className="section-kicker">編成</p>
        <h2 className="section-title">ギター・ベース・ドラム・リード</h2>

        <div className="band-stage">
          <figure className="band-item band-drums">
            <Image
              src="/parts/drums.png"
              alt="ドラム"
              width={900}
              height={700}
              className="band-img"
              priority
            />
            <figcaption>ドラム</figcaption>
          </figure>

          <figure className="band-item band-guitar">
            <Image
              src="/parts/guitar.png"
              alt="ギター"
              width={900}
              height={500}
              className="band-img"
              priority
            />
            <figcaption>ギター</figcaption>
          </figure>

          <figure className="band-item band-bass">
            <Image
              src="/parts/bass.png"
              alt="ベース"
              width={400}
              height={900}
              className="band-img"
            />
            <figcaption>ベース</figcaption>
          </figure>

          <p className="band-lead-tag">リード</p>
        </div>
      </section>

      <section id="benefits" className="benefits benefits-dense" aria-label="できること">
        {BENEFITS.map((b) => (
          <article key={b.id} className="benefit" id={b.id}>
            <p className="benefit-kicker">{b.kicker}</p>
            <h2>{b.line}</h2>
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

      <section className="landing-cta landing-cta-compact" aria-label="はじめる">
        <h2>文を書く。</h2>
        <Link href="/generate" className="btn">
          音を集める
        </Link>
      </section>
    </main>
  );
}
