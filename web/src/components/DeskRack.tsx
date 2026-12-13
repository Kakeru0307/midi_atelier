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
             M72 118
             L72 300
             L568 300
             L568 118
             C568 118 556 78 508 68
             C460 58 410 78 380 86
             C355 92 335 94 320 94
             C305 94 285 92 260 86
             C230 78 180 58 132 68
             C84 78 72 118 72 118
             Z"
        />

        {/* 縦桟を内側アーチ下縁まで伸ばす（xごとのアーチ高さに合わせる） */}
        <rect x="310" y="90" width="20" height="210" rx="1" fill={`url(#${face})`} />
        {(
          [
            [102, 92],
            [162, 70],
            [222, 80],
            [398, 80],
            [458, 70],
            [518, 92],
          ] as const
        ).map(([x, top]) => (
          <rect
            key={x}
            x={x}
            y={top}
            width="15"
            height={300 - top}
            rx="1"
            fill={`url(#${face})`}
          />
        ))}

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
