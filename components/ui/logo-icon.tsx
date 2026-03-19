interface LogoIconProps {
  className?: string;
}

export default function LogoIcon({ className = "w-10 h-10" }: LogoIconProps) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00a863" />
          <stop offset="100%" stopColor="#006b40" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="url(#logo-bg)" />
      <g transform="translate(256,232)">
        <path
          d="M-40-70 L90-110 C100-114 108-108 108-98 L108 98 C108 108 100 114 90 110 L-40 70Z"
          fill="white"
          opacity="0.95"
        />
        <rect x="-80" y="-50" width="45" height="100" rx="22" fill="white" opacity="0.95" />
        <path d="M130-60 C160-30 160 30 130 60" stroke="white" strokeWidth="16" strokeLinecap="round" fill="none" opacity="0.7" />
        <path d="M155-90 C200-45 200 45 155 90" stroke="white" strokeWidth="14" strokeLinecap="round" fill="none" opacity="0.45" />
        <path d="M178-115 C235-58 235 58 178 115" stroke="white" strokeWidth="12" strokeLinecap="round" fill="none" opacity="0.25" />
        <rect x="-55" y="70" width="18" height="55" rx="9" fill="white" opacity="0.8" />
      </g>
      <rect x="128" y="445" width="85" height="14" rx="7" fill="#008751" />
      <rect x="213" y="445" width="85" height="14" rx="7" fill="#FCD116" />
      <rect x="298" y="445" width="85" height="14" rx="7" fill="#E8112D" />
    </svg>
  );
}
