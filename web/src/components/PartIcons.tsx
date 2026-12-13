type IconProps = { className?: string };

export function GuitarIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="38" cy="48" rx="22" ry="18" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="58" cy="42" rx="16" ry="14" stroke="currentColor" strokeWidth="2" />
      <circle cx="48" cy="45" r="5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M70 36 L108 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M104 10 L112 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M100 12 L107 8 M106 16 L113 12 M102 20 L109 16" stroke="currentColor" strokeWidth="1.4" />
      <path d="M72 34 L74 38 M76 32 L78 36 M80 30 L82 34" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function BassIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M28 52 C28 38 42 30 54 34 C62 36 68 42 72 48 C66 58 52 64 40 60 C32 58 28 56 28 52 Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="48" cy="48" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M70 44 L110 22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M106 18 L114 26" stroke="currentColor" strokeWidth="2" />
      <path d="M103 20 L109 16 M108 24 L114 20" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function DrumsIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* kick */}
      <ellipse cx="52" cy="54" rx="26" ry="16" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="52" cy="50" rx="26" ry="10" stroke="currentColor" strokeWidth="1.5" />
      {/* snare */}
      <ellipse cx="78" cy="36" rx="16" ry="8" stroke="currentColor" strokeWidth="2" />
      <path d="M62 36 V48 M94 36 V48" stroke="currentColor" strokeWidth="1.5" />
      {/* hi-hat */}
      <ellipse cx="28" cy="28" rx="12" ry="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M28 32 V58" stroke="currentColor" strokeWidth="1.5" />
      {/* crash */}
      <ellipse cx="96" cy="22" rx="14" ry="4.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M96 26 V44" stroke="currentColor" strokeWidth="1.5" />
      {/* sticks */}
      <path d="M18 18 L40 34" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M102 12 L84 30" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function LeadIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M24 52 C28 28 44 18 58 22 C66 24 70 34 66 42 C74 36 88 38 94 50 C86 62 60 66 42 60 C30 56 22 58 24 52 Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="52" cy="44" r="5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M68 34 L108 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M22 62 C34 54 48 68 62 58 C72 50 84 64 98 56"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
