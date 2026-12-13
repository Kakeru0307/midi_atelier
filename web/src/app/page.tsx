import Link from "next/link";
import {
  BassIcon,
  DrumsIcon,
  GuitarIcon,
  LeadIcon,
} from "@/components/PartIcons";

const PARTS = [
  {
    id: "guitar",
    name: "ギター",
    role: "バッキング",
    mark: "Gt",
    Icon: GuitarIcon,
  },
  {
    id: "drums",
    name: "ドラム",
    role: "リズム",
    mark: "Dr",
    Icon: DrumsIcon,
  },
  {
    id: "bass",
    name: "ベース",
    role: "低音",
    mark: "Ba",
    Icon: BassIcon,
  },
  {
    id: "lead",
    name: "リード",
    role: "旋律",
    mark: "Ld",
    Icon: LeadIcon,
  },
] as const;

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
        <h2 className="section-title">ギターとドラムから、バンドへ</h2>

        <div className="parts-feature" aria-label="メイン楽器">
          <article className="part-feature">
            <GuitarIcon className="part-icon part-icon-lg" />
            <div>
              <p className="part-mark">Gt</p>
              <h3 className="part-name">ギター</h3>
              <p className="part-role">バッキングの骨格</p>
            </div>
          </article>
          <article className="part-feature">
            <DrumsIcon className="part-icon part-icon-lg" />
            <div>
              <p className="part-mark">Dr</p>
              <h3 className="part-name">ドラム</h3>
              <p className="part-role">リズムの土台</p>
            </div>
          </article>
        </div>

        <ul className="parts-grid">
          {PARTS.map((p) => (
            <li key={p.id} className="part-card">
              <p.Icon className="part-icon" />
              <span className="part-mark" aria-hidden="true">
                {p.mark}
              </span>
              <span className="part-name">{p.name}</span>
              <span className="part-role">{p.role}</span>
            </li>
          ))}
        </ul>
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
