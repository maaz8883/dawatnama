import { useId } from "react";

/** DawatBhejo mark: an envelope whose flap rises as a Mughal arch, closed with an eight-point star seal. */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14706A" />
          <stop offset="1" stopColor="#062523" />
        </linearGradient>
        <linearGradient id={`gd${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6E3B8" />
          <stop offset="0.55" stopColor="#D9B271" />
          <stop offset="1" stopColor="#B8874A" />
        </linearGradient>
        <radialGradient id={`sl${id}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#F2A587" />
          <stop offset="1" stopColor="#B6543A" />
        </radialGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="13" fill={`url(#bg${id})`} />
      <rect x="1.5" y="1.5" width="45" height="45" rx="12.5" fill="none" stroke={`url(#gd${id})`} strokeOpacity="0.45" />
      <g fill="none" stroke={`url(#gd${id})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* envelope */}
        <path d="M10 21.5v14a3 3 0 0 0 3 3h22a3 3 0 0 0 3-3v-14" />
        <path d="M10.6 37.6 20.5 29M37.4 37.6 27.5 29" strokeWidth="1.6" />
        {/* flap as an arch */}
        <path d="M10 21.5c5.2 0 9.6-3.6 11.6-9.2L24 7.5l2.4 4.8c2 5.6 6.4 9.2 11.6 9.2" />
      </g>
      {/* eight-point star seal */}
      <g transform="translate(24 25.5)">
        <rect x="-5" y="-5" width="10" height="10" rx="1.2" fill={`url(#sl${id})`} />
        <rect x="-5" y="-5" width="10" height="10" rx="1.2" fill={`url(#sl${id})`} transform="rotate(45)" />
        <circle r="2.1" fill="#FBEBD3" />
      </g>
    </svg>
  );
}

export default function Logo({ size = 34 }: { size?: number }) {
  return (
    <span className="brand">
      <LogoMark size={size} className="brand-mark" />
      <span className="brand-word">
        Dawat<em>Bhejo</em>
      </span>
    </span>
  );
}
