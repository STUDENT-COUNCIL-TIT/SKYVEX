interface VisorArtworkProps {
  variant?: "alpha" | "beta" | "gamma";
  accent?: string;
  liquidFilterId?: string;
  className?: string;
}

export function VisorArtwork({
  variant = "alpha",
  accent = "#ff8a3d",
  liquidFilterId,
  className = "",
}: VisorArtworkProps) {
  const strokeAccent =
    variant === "alpha" ? "#ff8a3d" : variant === "beta" ? "#5ca8ff" : "#a992ff";

  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      className={`crew-visor-svg ${className}`.trim()}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`visorGlass-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#05060f" />
          <stop offset="55%" stopColor="#0c153b" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id={`visorShell-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b2964" />
          <stop offset="100%" stopColor="#0d1438" />
        </linearGradient>
      </defs>

      {/* Outer Dashed Telemetry Orbit Ring */}
      <circle
        cx="70"
        cy="70"
        r="62"
        stroke={strokeAccent}
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeDasharray="4 6"
        className="crew-visor-orbit-ring"
      />
      <circle
        cx="70"
        cy="70"
        r="53"
        stroke="#818fde"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />

      {/* Helmet Shell + Liquid Visor */}
      <g
        style={
          liquidFilterId ? { filter: `url(#${liquidFilterId})` } : undefined
        }
        className="crew-visor-helmet-group"
      >
        <path
          d="M34 99V66.5C34 56.9 37.8 47.7 44.5 40.9C51.3 34.1 60.5 30.3 70 30.3C79.5 30.3 88.7 34.1 95.5 40.9C102.2 47.7 106 56.9 106 66.5V99L91.4 109H48.6L34 99Z"
          fill={`url(#visorShell-${variant})`}
          stroke="#818fde"
          strokeWidth="1.4"
        />

        {/* Collar Telemetry Module */}
        <path
          d="M47 109H93L88 117H52L47 109Z"
          fill="#090f28"
          stroke={strokeAccent}
          strokeOpacity="0.65"
          strokeWidth="1.1"
        />

        {/* Deep Reflective Visor */}
        <path
          d="M42.2 64.5C60.7 51.3 79.3 51.3 97.8 64.5V82.2C79.3 92.2 60.7 92.2 42.2 82.2V64.5Z"
          fill={`url(#visorGlass-${variant})`}
          stroke={strokeAccent}
          strokeOpacity="0.88"
          strokeWidth="1.35"
        />

        {/* Visor Glint Lines */}
        <path
          d="M52 67.8L74.2 59.4M58.5 76.2L78.4 69.1"
          stroke="#d0daff"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />

        {/* Subtle Variant Constellation Geometry Inside Visor */}
        {variant === "alpha" ? (
          <circle cx="84" cy="70" r="2.8" fill="#ff8a3d" />
        ) : variant === "beta" ? (
          <rect x="81" y="67.5" width="5" height="5" rx="1" fill="#5ca8ff" />
        ) : (
          <polygon points="84,66.5 87.5,73 80.5,73" fill="#b49eff" />
        )}
      </g>

      {/* Beacon Tick */}
      <circle cx="118" cy="34" r="2.8" fill={strokeAccent} />
    </svg>
  );
}
