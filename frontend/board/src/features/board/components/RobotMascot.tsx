interface Props {
  speaking?: boolean
  className?: string
}

export default function RobotMascot({ speaking = false, className = '' }: Props) {
  return (
    <svg viewBox="0 0 220 270" className={className} role="img" aria-label="EduBot robot">
      <defs>
        <linearGradient id="rb-head" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dbeafe" />
        </linearGradient>
        <linearGradient id="rb-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#164e7e" />
          <stop offset="1" stopColor="#0b2540" />
        </linearGradient>
        <linearGradient id="rb-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="0.55" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id="rb-ball" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde047" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="rb-ear" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fda4af" />
          <stop offset="1" stopColor="#fb7185" />
        </linearGradient>
      </defs>

      <ellipse className="robot-shadow" cx="110" cy="256" rx="54" ry="10" fill="#0f172a" opacity="0.3" />

      <g className="robot-bob">
        <rect x="106" y="16" width="8" height="18" rx="4" fill="#94a3b8" />
        {speaking && <circle className="robot-glow" cx="110" cy="12" r="17" fill="#7dd3fc" opacity="0.4" />}
        <circle cx="110" cy="12" r="10" fill="url(#rb-ball)" />
        <circle cx="106.5" cy="8.5" r="3" fill="#ffffff" opacity="0.8" />

        {speaking && (
          <g stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" fill="none">
            <path className="robot-glow" d="M24 66 Q12 84 24 102" />
            <path className="robot-glow" d="M196 66 Q208 84 196 102" style={{ animationDelay: '0.3s' }} />
          </g>
        )}

        <circle cx="34" cy="86" r="15" fill="url(#rb-ear)" />
        <circle cx="34" cy="86" r="6" fill="#ffffff" opacity="0.55" />
        <circle cx="186" cy="86" r="15" fill="url(#rb-ear)" />
        <circle cx="186" cy="86" r="6" fill="#ffffff" opacity="0.55" />

        <rect x="42" y="26" width="136" height="112" rx="36" fill="url(#rb-head)" stroke="#e2e8f0" strokeWidth="2" />
        <ellipse cx="86" cy="44" rx="38" ry="13" fill="#ffffff" opacity="0.7" transform="rotate(-10 86 44)" />

        <rect x="58" y="44" width="104" height="76" rx="22" fill="url(#rb-face)" />

        <g className="robot-eyes">
          <circle cx="88" cy="74" r="12" fill="#7dd3fc" />
          <circle cx="84.5" cy="70.5" r="3.5" fill="#ffffff" />
          <circle cx="132" cy="74" r="12" fill="#7dd3fc" />
          <circle cx="128.5" cy="70.5" r="3.5" fill="#ffffff" />
        </g>

        <circle cx="70" cy="106" r="5.5" fill="#fda4af" opacity="0.85" />
        <circle cx="150" cy="106" r="5.5" fill="#fda4af" opacity="0.85" />

        {speaking ? (
          <rect className="robot-mouth-talk" x="95" y="97" width="30" height="14" rx="7" fill="#7dd3fc" />
        ) : (
          <path d="M94 99 Q110 113 126 99" stroke="#7dd3fc" strokeWidth="5.5" fill="none" strokeLinecap="round" />
        )}

        <rect x="34" y="160" width="20" height="52" rx="10" fill="url(#rb-body)" transform="rotate(14 44 166)" />
        <rect x="166" y="160" width="20" height="52" rx="10" fill="url(#rb-body)" transform="rotate(-14 176 166)" />

        <rect x="62" y="146" width="96" height="84" rx="26" fill="url(#rb-body)" stroke="#e0f2fe" strokeWidth="2" />
        <ellipse cx="90" cy="160" rx="24" ry="9" fill="#ffffff" opacity="0.5" transform="rotate(-8 90 160)" />

        <rect x="84" y="166" width="52" height="42" rx="14" fill="#ffffff" opacity="0.95" />
        <path
          d="M110 197 C101 189 98 184 98 179.5 C98 175 101.5 172.5 105 172.5 C107.5 172.5 109.2 174 110 176 C110.8 174 112.5 172.5 115 172.5 C118.5 172.5 122 175 122 179.5 C122 184 119 189 110 197 Z"
          fill="#fb7185"
        />

        <rect x="80" y="228" width="24" height="16" rx="8" fill="#475569" />
        <rect x="116" y="228" width="24" height="16" rx="8" fill="#475569" />
      </g>
    </svg>
  )
}

