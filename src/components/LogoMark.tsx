type LogoMarkProps = {
  size?: number;
  title?: string;
};

export function LogoMark({ size = 72, title = "Perfect Angel" }: LogoMarkProps) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id="pearlHeart" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f4fbff" />
          <stop offset="100%" stopColor="#d7eef6" />
        </linearGradient>
        <linearGradient id="heartEdge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#9fd0de" />
        </linearGradient>
      </defs>
      <path
        d="M60 102 C28 80 14 62 14 42 C14 26 26 16 40 16 C49 16 56 21 60 28 C64 21 71 16 80 16 C94 16 106 26 106 42 C106 62 92 80 60 102 Z"
        fill="url(#pearlHeart)"
        stroke="url(#heartEdge)"
        strokeWidth="3"
      />
      <text
        x="60"
        y="62"
        textAnchor="middle"
        fontFamily="Nunito, sans-serif"
        fontWeight="700"
        fontSize="28"
        fill="#4f8ea0"
      >
        PA
      </text>
    </svg>
  );
}
