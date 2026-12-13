import Link from "next/link";

const GENRES = [
  "ロック",
  "バラード",
  "ジャズ",
  "エレクトロ",
  "クラシカル",
  "エネルギッシュ",
];

export default function HomePage() {
  return (
    <main className="hero">
      <p className="brand" style={{ color: "var(--signal)" }}>
        midi atelier
      </p>
      <h1>MIDI を、文から取る。</h1>
      <p className="hero-lead">
        DAW に載せられる MIDI を、雰囲気の一文から生成します。ロックから静かな曲まで、複数ジャンルに足を伸ばせます。
      </p>
      <div className="genre-row" aria-label="対応ジャンルの例">
        {GENRES.map((g) => (
          <span key={g} className="genre-chip">
            {g}
          </span>
        ))}
      </div>
      <div>
        <Link href="/generate" className="btn">
          生成する
        </Link>
      </div>
    </main>
  );
}
