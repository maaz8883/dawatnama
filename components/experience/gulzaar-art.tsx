/*
 * Art for the Gulzaar design. The doors, garden, lantern, roses and the five event pictures
 * are the owner's own AI-made pictures in public/designs/gulzaar; the rest is drawn here.
 */
import { useId } from "react";

const ART = "/designs/gulzaar";
const PHOTO_EVENTS = new Set(["mayun", "mehndi", "nikah", "baraat", "walima"]);

const SAGE = "#7d9270";
const SAGE_D = "#5e7353";
const SAGE_L = "#a7b89b";
const GOLD = "#c79a55";
const GOLD_L = "#e8cf98";
const ROSE = "#d98f8f";
const ROSE_D = "#b8646c";
const ROSE_L = "#f3c7bf";
const CREAM = "#fbf1e6";

/** A rose seen from above: rings of petals with a soft gradient. */
export function Rose({ size = 40, tone = "pink", className = "", style }: { size?: number; tone?: "pink" | "peach" | "cream"; className?: string; style?: React.CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const [a, b, c] = tone === "peach" ? ["#f7d2b8", "#eea98a", "#c97a5c"] : tone === "cream" ? ["#fff6ea", "#f1dcc4", "#d4b391"] : [ROSE_L, ROSE, ROSE_D];
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id={`r${id}`} cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor={c} />
          <stop offset="0.55" stopColor={b} />
          <stop offset="1" stopColor={a} />
        </radialGradient>
      </defs>
      <path d="M20 70 Q4 84 10 96 Q30 92 36 74Z" fill={SAGE} />
      <path d="M80 70 Q96 84 90 96 Q70 92 64 74Z" fill={SAGE_D} />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <ellipse key={r} cx="50" cy="26" rx="20" ry="24" fill={a} stroke={b} strokeWidth="1" transform={`rotate(${r} 50 50)`} />
      ))}
      {[30, 102, 174, 246, 318].map((r) => (
        <ellipse key={r} cx="50" cy="34" rx="15" ry="17" fill={`url(#r${id})`} transform={`rotate(${r} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="15" fill={b} />
      <path d="M50 38 Q62 44 58 54 Q50 62 42 54 Q40 46 50 44 Q56 48 52 52" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** A garland of real roses (picture). */
export function RoseSpray({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <span className={`gz-spray ${className}`} style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden>
      <img src={`${ART}/roses.webp`} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

/** One leaf of the carved garden doors: each shows its own half of the doors picture. */
export function GardenDoor({ side }: { side: "l" | "r" }) {
  return (
    <div className={`gz-door gz-door-${side}`}>
      <img src={`${ART}/doors.webp`} alt="" className="gz-door-img" fetchPriority="high" decoding="async" />
    </div>
  );
}

/** A brass lantern with roses (picture); the candle glow is added in CSS. */
export function GzLantern({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <span className={`gz-lantern ${className}`} style={style} aria-hidden>
      <img src={`${ART}/lantern.webp`} alt="" loading="lazy" decoding="async" />
      <i className="gz-lantern-flame" />
    </span>
  );
}

export function GardenScene({ variant }: { variant: "hero" | "footer" }) {
  return (
    <div className={`gz-garden gz-garden-${variant}`} aria-hidden>
      <img src={`${ART}/garden.webp`} alt="" loading={variant === "hero" ? "eager" : "lazy"} decoding="async" />
    </div>
  );
}

export function EventIcon({ name }: { name: string }) {
  const n = name.toLowerCase();
  const kind = /may|haldi|ubtan/.test(n) ? "mayun" : /mehnd|mehend|henna/.test(n) ? "mehndi" : /nikah|nikkah/.test(n) ? "nikah" : /bara?at|rukhsati|wedding|shadi/.test(n) ? "baraat" : /walima|valima|reception/.test(n) ? "walima" : /dholki|sangeet|music/.test(n) ? "dholki" : "rose";
  if (PHOTO_EVENTS.has(kind)) {
    return <img className={`gz-icon gz-icon-img gz-icon-${kind}`} src={`${ART}/${kind}.webp`} alt="" loading="lazy" decoding="async" />;
  }
  return (
    <svg className={`gz-icon gz-icon-${kind}`} viewBox="0 0 120 80" aria-hidden>
      {kind === "dholki" && (
        <>
          <ellipse cx="60" cy="62" rx="42" ry="6" fill="#d9bea0" />
          <path d="M26 40 Q60 30 94 40 V58 Q60 68 26 58Z" fill="#c06a4c" stroke={GOLD} strokeWidth="2" />
          <ellipse cx="26" cy="49" rx="6" ry="9" fill="#f4e4cf" stroke={GOLD} strokeWidth="2" />
          <ellipse cx="94" cy="49" rx="6" ry="9" fill="#f4e4cf" stroke={GOLD} strokeWidth="2" />
          <path d="M32 40 L48 60 L64 38 L80 60 L90 42" fill="none" stroke={GOLD_L} strokeWidth="1.5" />
        </>
      )}
      {kind === "rose" && <Rose size={60} />}
    </svg>
  );
}

/** The cap of an arch-topped frame. Width stretches, the stroke keeps its weight. */
export function ArchCap({ className = "" }: { className?: string }) {
  // The big cap over the invitation is a tall Mughal (ogee) arch with a pearl finial; the small ones stay gentle.
  if (className.includes("big"))
    return (
      <svg className={`gz-archcap mughal ${className}`} viewBox="0 0 200 92" preserveAspectRatio="none" aria-hidden>
        <path
          d="M0 92 V62 Q0 48 16 45 C40 40 56 32 70 20 C82 10 92 8 96 4 Q100 0 104 4 C108 8 118 10 130 20 C144 32 160 40 184 45 Q200 48 200 62 V92"
          fill="var(--gz-card)"
          stroke="var(--gz-line)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M9 92 V64 Q9 54 21 52 C44 47 60 39 74 27 C85 18 94 15 98 11 Q100 9 102 11 C106 15 115 18 126 27 C140 39 156 47 179 52 Q191 54 191 64 V92"
          fill="none"
          stroke="#e4c7a3"
          strokeWidth="1"
          strokeDasharray="0.1 5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: 4 }}
        />
      </svg>
    );
  return (
    <svg className={`gz-archcap ${className}`} viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden>
      <path
        d="M0 50 V34 Q0 26 9 26 H58 Q76 26 86 14 Q94 5 100 1 Q106 5 114 14 Q124 26 142 26 H191 Q200 26 200 34 V50"
        fill="var(--gz-card)"
        stroke="var(--gz-line)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export const GZ = { SAGE, SAGE_D, GOLD, ROSE };
