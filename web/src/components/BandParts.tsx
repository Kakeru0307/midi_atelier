/** 編成セクション用。商品写真ではなく形を再現した SVG。 */

export function GuitarSvg() {
  return (
    <svg
      className="band-svg"
      viewBox="0 0 640 280"
      role="img"
      aria-label="ギター"
    >
      <defs>
        <linearGradient id="g-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2a2a2a" />
          <stop offset="55%" stopColor="#141414" />
          <stop offset="100%" stopColor="#0a0a0a" />
        </linearGradient>
        <linearGradient id="g-neck" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8d2a8" />
          <stop offset="100%" stopColor="#c9a574" />
        </linearGradient>
        <linearGradient id="g-board" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a3020" />
          <stop offset="100%" stopColor="#2c1a10" />
        </linearGradient>
        <linearGradient id="g-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2f2f0" />
          <stop offset="50%" stopColor="#b8b8b4" />
          <stop offset="100%" stopColor="#8a8a86" />
        </linearGradient>
      </defs>

      {/* body — Strat double-cut */}
      <path
        fill="url(#g-body)"
        stroke="#0a0a0a"
        strokeWidth="1.2"
        d="M198 78
           C168 52 128 48 102 72
           C78 94 72 128 88 152
           C98 168 118 178 138 176
           C128 198 118 228 132 248
           C148 270 188 274 220 258
           C248 244 262 214 268 188
           L272 168
           C286 172 308 168 318 152
           C328 136 326 112 312 98
           C298 84 276 78 258 82
           L248 86
           C252 70 248 52 228 48
           C212 44 198 56 198 78 Z"
      />
      {/* pickguard */}
      <path
        fill="#1a1a1a"
        stroke="#0d0d0d"
        strokeWidth="0.8"
        d="M168 96
           C148 92 128 100 122 118
           C116 136 124 152 140 158
           L152 198
           C158 214 172 224 190 222
           C208 220 220 206 222 188
           L228 148
           C236 132 248 122 262 118
           C248 108 228 102 208 100
           C192 98 178 96 168 96 Z"
      />
      {/* pickups */}
      <rect x="158" y="132" width="36" height="14" rx="2" fill="#0e0e0e" stroke="#3a3a3a" />
      <rect x="178" y="148" width="36" height="14" rx="2" fill="#0e0e0e" stroke="#3a3a3a" />
      <rect x="198" y="164" width="36" height="14" rx="2" fill="#0e0e0e" stroke="#3a3a3a" />
      {/* bridge + trem */}
      <rect x="232" y="168" width="28" height="22" rx="2" fill="url(#g-chrome)" />
      <line x1="246" y1="190" x2="258" y2="228" stroke="url(#g-chrome)" strokeWidth="2.5" strokeLinecap="round" />
      {/* knobs */}
      <circle cx="206" cy="198" r="5.5" fill="#1c1c1c" stroke="#444" />
      <circle cx="218" cy="210" r="5.5" fill="#1c1c1c" stroke="#444" />
      <circle cx="230" cy="198" r="5.5" fill="#1c1c1c" stroke="#444" />
      <rect x="188" y="188" width="4" height="14" rx="1" fill="#888" />

      {/* neck */}
      <path
        fill="url(#g-neck)"
        d="M258 96 L258 118 L548 92 L548 72 Z"
      />
      <path
        fill="url(#g-board)"
        d="M262 100 L262 114 L546 90 L546 78 Z"
      />
      {/* frets + dots */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((i) => {
        const x = 275 + i * 13.2;
        return (
          <line
            key={`gf-${i}`}
            x1={x}
            y1={100 - i * 0.85}
            x2={x}
            y2={112 - i * 0.85}
            stroke="#c9b08a"
            strokeWidth="0.7"
            opacity="0.85"
          />
        );
      })}
      {[3, 5, 7, 9, 12, 15].map((f) => {
        const x = 275 + f * 13.2 - 6;
        const y = 106 - f * 0.85;
        return <circle key={`gd-${f}`} cx={x} cy={y} r="1.6" fill="#d8d0c4" />;
      })}
      {/* strings */}
      {[0, 1, 2, 3, 4, 5].map((s) => (
        <line
          key={`gs-${s}`}
          x1="250"
          y1={172 + s * 3.2}
          x2="546"
          y2={84 + s * 1.5}
          stroke="#c8c4bc"
          strokeWidth="0.55"
          opacity="0.75"
        />
      ))}

      {/* headstock */}
      <path
        fill="url(#g-neck)"
        stroke="#a88858"
        strokeWidth="0.8"
        d="M546 72
           L546 92
           L578 96
           C602 98 622 88 628 72
           C632 58 622 46 602 44
           L568 48
           C554 50 546 58 546 72 Z"
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={`gt-${i}`}>
          <circle cx={568 + i * 9} cy={52 + (i % 2) * 2} r="3.2" fill="url(#g-chrome)" />
          <circle cx={568 + i * 9} cy={52 + (i % 2) * 2} r="1.2" fill="#666" />
        </g>
      ))}
    </svg>
  );
}

export function BassSvg() {
  return (
    <svg
      className="band-svg"
      viewBox="0 0 200 560"
      role="img"
      aria-label="ベース"
    >
      <defs>
        <linearGradient id="b-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9ec8dc" />
          <stop offset="45%" stopColor="#7eb0c8" />
          <stop offset="100%" stopColor="#5a8ea6" />
        </linearGradient>
        <linearGradient id="b-neck" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1a120c" />
          <stop offset="100%" stopColor="#3a2818" />
        </linearGradient>
        <linearGradient id="b-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0f0ee" />
          <stop offset="100%" stopColor="#8e8e8a" />
        </linearGradient>
      </defs>

      {/* body — Jazz Bass */}
      <path
        fill="url(#b-body)"
        stroke="#4a7388"
        strokeWidth="1.2"
        d="M78 318
           C48 310 28 330 32 362
           C36 392 58 408 88 404
           C78 430 72 468 92 492
           C112 516 152 520 172 496
           C188 478 186 448 176 422
           C198 418 214 396 210 368
           C206 340 186 322 158 324
           C148 300 118 292 98 304
           C90 308 84 312 78 318 Z"
      />
      {/* pickguard */}
      <path
        fill="#f4f4f0"
        stroke="#d0d0c8"
        strokeWidth="0.8"
        opacity="0.95"
        d="M96 340
           C84 338 74 348 76 362
           C78 376 90 386 104 384
           L112 420
           C116 436 130 446 146 442
           C158 438 164 424 160 410
           L152 368
           C164 362 172 348 168 334
           C148 328 118 330 96 340 Z"
      />
      {/* pickups */}
      <rect x="108" y="358" width="40" height="12" rx="2" fill="#121212" stroke="#3a3a3a" />
      <rect x="118" y="384" width="40" height="12" rx="2" fill="#121212" stroke="#3a3a3a" />
      {/* control plate */}
      <rect x="132" y="408" width="36" height="48" rx="2" fill="url(#b-chrome)" />
      <circle cx="150" cy="420" r="4.5" fill="#1c1c1c" />
      <circle cx="150" cy="434" r="4.5" fill="#1c1c1c" />
      <circle cx="150" cy="448" r="4.5" fill="#1c1c1c" />
      {/* bridge */}
      <rect x="126" y="456" width="44" height="14" rx="2" fill="url(#b-chrome)" />

      {/* neck */}
      <rect x="88" y="48" width="28" height="278" rx="2" fill="url(#b-neck)" />
      <rect x="92" y="52" width="20" height="270" fill="#2a1c12" />
      {/* frets */}
      {Array.from({ length: 20 }, (_, i) => {
        const y = 58 + i * 12.8;
        return (
          <line
            key={`bf-${i}`}
            x1="92"
            y1={y}
            x2="112"
            y2={y}
            stroke="#8a7860"
            strokeWidth="0.8"
          />
        );
      })}
      {[3, 5, 7, 9, 12, 15, 17].map((f) => (
        <circle key={`bd-${f}`} cx="102" cy={58 + f * 12.8 - 6} r="1.8" fill="#d0c8b8" />
      ))}
      {/* strings */}
      {[0, 1, 2, 3].map((s) => (
        <line
          key={`bs-${s}`}
          x1={96 + s * 4.5}
          y1="48"
          x2={96 + s * 4.5}
          y2="468"
          stroke="#c4c0b8"
          strokeWidth="0.7"
          opacity="0.8"
        />
      ))}

      {/* headstock */}
      <path
        fill="#121212"
        stroke="#2a2a2a"
        strokeWidth="1"
        d="M84 8
           C72 12 68 28 74 40
           L88 48 L116 48
           L128 40
           C138 28 136 10 122 6
           C110 2 96 2 84 8 Z"
      />
      {[0, 1, 2, 3].map((i) => {
        const left = i < 2;
        const cx = left ? 78 : 126;
        const cy = 16 + (i % 2) * 14;
        return (
          <g key={`bt-${i}`}>
            <circle cx={cx} cy={cy} r="4" fill="url(#b-chrome)" />
            <circle cx={cx} cy={cy} r="1.5" fill="#555" />
          </g>
        );
      })}
    </svg>
  );
}

export function DrumsSvg() {
  return (
    <svg
      className="band-svg"
      viewBox="0 0 520 400"
      role="img"
      aria-label="ドラム"
    >
      <defs>
        <linearGradient id="d-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2e2e2e" />
          <stop offset="50%" stopColor="#141414" />
          <stop offset="100%" stopColor="#0a0a0a" />
        </linearGradient>
        <linearGradient id="d-head" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7f7f4" />
          <stop offset="100%" stopColor="#d8d8d2" />
        </linearGradient>
        <linearGradient id="d-cymbal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e8d090" />
          <stop offset="45%" stopColor="#c9a050" />
          <stop offset="100%" stopColor="#8a6828" />
        </linearGradient>
        <linearGradient id="d-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4f4f2" />
          <stop offset="100%" stopColor="#8a8a86" />
        </linearGradient>
      </defs>

      {/* stands (back) */}
      <line x1="78" y1="120" x2="78" y2="340" stroke="url(#d-chrome)" strokeWidth="3" />
      <line x1="420" y1="100" x2="420" y2="330" stroke="url(#d-chrome)" strokeWidth="3" />
      <line x1="300" y1="70" x2="300" y2="200" stroke="url(#d-chrome)" strokeWidth="2.5" />
      <line x1="160" y1="90" x2="160" y2="210" stroke="url(#d-chrome)" strokeWidth="2.5" />

      {/* kick */}
      <ellipse cx="250" cy="300" rx="118" ry="78" fill="url(#d-shell)" stroke="#333" strokeWidth="2" />
      <ellipse cx="250" cy="292" rx="100" ry="64" fill="url(#d-head)" stroke="#bbb" strokeWidth="1.5" />
      <ellipse cx="250" cy="292" rx="72" ry="44" fill="none" stroke="#cfcfc8" strokeWidth="1" opacity="0.7" />
      {/* kick pedal */}
      <path d="M220 368 L250 352 L280 368 L270 378 L230 378 Z" fill="url(#d-chrome)" />
      <rect x="244" y="352" width="12" height="28" rx="2" fill="#888" />

      {/* floor tom */}
      <ellipse cx="390" cy="268" rx="48" ry="34" fill="url(#d-shell)" stroke="#333" />
      <ellipse cx="390" cy="258" rx="42" ry="28" fill="url(#d-head)" stroke="#bbb" />
      <line x1="368" y1="290" x2="360" y2="350" stroke="url(#d-chrome)" strokeWidth="2.5" />
      <line x1="390" y1="300" x2="390" y2="355" stroke="url(#d-chrome)" strokeWidth="2.5" />
      <line x1="412" y1="290" x2="420" y2="350" stroke="url(#d-chrome)" strokeWidth="2.5" />

      {/* snare */}
      <ellipse cx="130" cy="268" rx="46" ry="28" fill="url(#d-shell)" stroke="#333" />
      <ellipse cx="130" cy="258" rx="40" ry="22" fill="url(#d-head)" stroke="#bbb" />
      <line x1="110" y1="288" x2="100" y2="340" stroke="url(#d-chrome)" strokeWidth="2.5" />
      <line x1="130" y1="294" x2="130" y2="345" stroke="url(#d-chrome)" strokeWidth="2.5" />
      <line x1="150" y1="288" x2="160" y2="340" stroke="url(#d-chrome)" strokeWidth="2.5" />

      {/* rack toms */}
      <ellipse cx="210" cy="198" rx="38" ry="26" fill="url(#d-shell)" stroke="#333" />
      <ellipse cx="210" cy="190" rx="33" ry="20" fill="url(#d-head)" stroke="#bbb" />
      <ellipse cx="290" cy="188" rx="42" ry="28" fill="url(#d-shell)" stroke="#333" />
      <ellipse cx="290" cy="180" rx="36" ry="22" fill="url(#d-head)" stroke="#bbb" />
      <line x1="230" y1="210" x2="250" y2="250" stroke="url(#d-chrome)" strokeWidth="2.5" />
      <line x1="270" y1="205" x2="250" y2="250" stroke="url(#d-chrome)" strokeWidth="2.5" />

      {/* hi-hat */}
      <ellipse cx="78" cy="168" rx="42" ry="10" fill="url(#d-cymbal)" stroke="#8a6828" strokeWidth="1" />
      <ellipse cx="78" cy="162" rx="42" ry="10" fill="url(#d-cymbal)" stroke="#8a6828" strokeWidth="1" opacity="0.9" />
      <circle cx="78" cy="165" r="3" fill="#666" />
      <path d="M68 340 L78 320 L88 340 Z" fill="url(#d-chrome)" />

      {/* crash / ride */}
      <ellipse cx="160" cy="98" rx="52" ry="12" fill="url(#d-cymbal)" stroke="#8a6828" />
      <circle cx="160" cy="98" r="3.5" fill="#666" />
      <ellipse cx="300" cy="78" rx="58" ry="13" fill="url(#d-cymbal)" stroke="#8a6828" />
      <circle cx="300" cy="78" r="3.5" fill="#666" />
      <ellipse cx="420" cy="118" rx="48" ry="11" fill="url(#d-cymbal)" stroke="#8a6828" />
      <circle cx="420" cy="118" r="3.5" fill="#666" />

      {/* stand feet */}
      <path d="M60 340 L78 340 L96 340 M58 340 L48 355 M78 340 L78 355 M98 340 L108 355" stroke="#999" strokeWidth="2" fill="none" />
      <path d="M402 330 L420 330 L438 330 M400 330 L390 348 M420 330 L420 348 M440 330 L450 348" stroke="#999" strokeWidth="2" fill="none" />
    </svg>
  );
}
