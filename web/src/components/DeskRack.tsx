/** 参考: public/ref/mahogany-stand.png — 曲線天・格子・突き出し桟 */

type Props = {
  idPrefix?: string;
  className?: string;
};

export function DeskRack({ idPrefix = "desk", className = "desk-rack" }: Props) {
  const face = `${idPrefix}-woodFace`;
  const lipTop = `${idPrefix}-woodLipTop`;
  const lipFront = `${idPrefix}-woodLipFront`;

  return (
    <div className={className} aria-hidden="true">
      <svg
        className="desk-rack-svg"
        viewBox="0 0 640 400"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={face} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9a5a3c" />
            <stop offset="45%" stopColor="#6a3826" />
            <stop offset="100%" stopColor="#3f2116" />
          </linearGradient>
          <linearGradient id={lipTop} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c48962" />
            <stop offset="100%" stopColor="#8a4f36" />
          </linearGradient>
          <linearGradient id={lipFront} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7a4530" />
            <stop offset="55%" stopColor="#4a2818" />
            <stop offset="100%" stopColor="#24140e" />
          </linearGradient>
        </defs>

        {/*
          外枠 − 桟のあいだの窓（evenodd）。
          縦桟はくり抜かない＝アーチ〜リップまで一体でつながる。
          桟x帯: 102-117 / 162-177 / 222-237 / 310-330 / 398-413 / 458-473 / 518-533
        */}
        <path
          fill={`url(#${face})`}
          fillRule="evenodd"
          d="M52 112
             C52 112 70 48 140 36
             C200 26 250 48 280 58
             C300 64 310 66 320 66
             C330 66 340 64 360 58
             C390 48 440 26 500 36
             C570 48 588 112 588 112
             L588 312
             L612 332
             L604 372
             Q598 384 320 384
             Q42 384 36 372
             L28 332
             L52 312
             Z
             M76 114
             L76 300
             L100 300
             L100 100
             C96 108 88 112 76 114
             Z
             M119 96
             L119 300
             L160 300
             L160 74
             C148 82 132 88 119 96
             Z
             M179 72
             L179 300
             L220 300
             L220 78
             C208 72 192 70 179 72
             Z
             M239 82
             L239 300
             L308 300
             L308 92
             C290 86 260 82 239 82
             Z
             M332 92
             L332 300
             L396 300
             L396 82
             C370 86 348 90 332 92
             Z
             M415 78
             L415 300
             L456 300
             L456 72
             C442 70 426 72 415 78
             Z
             M475 74
             L475 300
             L516 300
             L516 96
             C502 88 488 80 475 74
             Z
             M535 100
             L535 300
             L564 300
             L564 114
             C552 112 542 108 535 100
             Z"
        />

        <path
          fill={`url(#${lipTop})`}
          d="M52 300 H588 L612 332 H28 Z"
        />
        <path
          fill={`url(#${lipFront})`}
          d="M28 332
             H612
             L604 372
             Q598 384 320 384
             Q42 384 36 372
             Z"
        />
        <path
          d="M48 344 H592"
          stroke="#c48962"
          strokeWidth="1.5"
          opacity="0.35"
        />

        <rect x="298" y="356" width="44" height="28" rx="4" fill="#3f2116" />
        <rect
          x="308"
          y="362"
          width="24"
          height="22"
          rx="3"
          fill={`url(#${face})`}
        />
      </svg>
    </div>
  );
}
