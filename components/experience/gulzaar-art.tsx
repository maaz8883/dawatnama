/*
 * Original vector art for the Gulzaar design: garden doors, roses, lanterns, a garden
 * scene and small event icons. Everything is drawn here, nothing is copied or downloaded.
 */
import { useId } from "react";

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

/** A spray of roses and leaves, used on frames and lanterns. */
export function RoseSpray({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <span className={`gz-spray ${className}`} style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden>
      <svg viewBox="0 0 160 70" className="gz-spray-leaves">
        <path d="M10 40 Q50 20 80 36 Q110 50 150 30" fill="none" stroke={SAGE_D} strokeWidth="1.6" />
        {[[22, 34, -30], [44, 28, 20], [66, 34, -20], [96, 44, 30], [120, 40, -25], [140, 32, 15]].map(([x, y, r], i) => (
          <path key={i} d="M0 0 Q8 -8 18 0 Q8 8 0 0Z" fill={i % 2 ? SAGE : SAGE_L} transform={`translate(${x} ${y}) rotate(${r})`} />
        ))}
      </svg>
      <Rose size={30} className="r1" />
      <Rose size={40} tone="peach" className="r2" />
      <Rose size={28} tone="cream" className="r3" />
    </span>
  );
}

/** One carved garden door: sage panel, raised border and a climbing vine in relief. */
export function GardenDoor({ side }: { side: "l" | "r" }) {
  const id = useId().replace(/:/g, "");
  const vine = (
    <g fill="none" stroke="#9fb092" strokeWidth="1.3" strokeLinecap="round">
      <path d="M50 540 C30 480 70 440 50 380 C30 320 70 280 50 220 C34 170 64 140 50 110" />
      {[520, 470, 420, 360, 300, 250, 190, 140].map((y, i) => (
        <g key={y} transform={`translate(${i % 2 ? 58 : 42} ${y}) scale(${i % 2 ? 1 : -1} 1)`}>
          <path d="M0 0 Q14 -12 26 -4 Q14 6 0 0Z" fill="#94a786" stroke="#b3c2a7" strokeWidth="0.8" />
          <path d="M4 -2 Q12 -6 20 -4" strokeWidth="0.6" />
        </g>
      ))}
      {[440, 330, 210].map((y, i) => (
        <g key={y} transform={`translate(${i % 2 ? 36 : 64} ${y})`}>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-6" rx="4.5" ry="7" fill="#a9b99c" stroke="#c3cfb8" strokeWidth="0.6" transform={`rotate(${r})`} />
          ))}
          <circle r="3" fill="#c3cfb8" />
        </g>
      ))}
    </g>
  );
  return (
    <div className={`gz-door gz-door-${side}`}>
      <svg viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={`d${id}`} x1="0" x2="1">
            <stop offset="0" stopColor={side === "l" ? "#6f8463" : "#869a79"} />
            <stop offset="1" stopColor={side === "l" ? "#869a79" : "#6f8463"} />
          </linearGradient>
        </defs>
        <rect width="100" height="600" fill={`url(#d${id})`} />
        <path d="M10 590 V120 Q10 56 50 30 Q90 56 90 120 V590Z" fill="none" stroke="#a7b89b" strokeWidth="2.5" />
        <path d="M16 584 V124 Q16 66 50 42 Q84 66 84 124 V584Z" fill="rgba(255,255,255,0.05)" stroke={SAGE_D} strokeWidth="1.4" />
        {vine}
      </svg>
      <span className="gz-door-knob" />
    </div>
  );
}

/** A lantern hanging from a chain with roses on top. */
export function GzLantern({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <span className={`gz-lantern ${className}`} style={style} aria-hidden>
      <i className="gz-chain" />
      <svg viewBox="0 0 60 110">
        <defs>
          <radialGradient id="gzGlow" cx="50%" cy="58%" r="50%">
            <stop offset="0" stopColor="#fff4d6" />
            <stop offset="0.6" stopColor="#f6d79a" />
            <stop offset="1" stopColor="#e0b46a" />
          </radialGradient>
        </defs>
        <path d="M30 2 L30 14" stroke={GOLD} strokeWidth="2" />
        <path d="M14 26 Q30 8 46 26Z" fill={GOLD} />
        <path d="M16 26 H44 L48 76 Q30 90 12 76Z" fill="url(#gzGlow)" stroke={GOLD} strokeWidth="2" />
        <path d="M30 26 V84 M22 27 L20 80 M38 27 L40 80" stroke={GOLD} strokeWidth="1" opacity="0.7" />
        <path d="M12 76 Q30 92 48 76 L44 86 Q30 98 16 86Z" fill={GOLD} />
        <path d="M30 96 V106" stroke={GOLD} strokeWidth="1.6" />
        <circle cx="30" cy="107" r="2.5" fill={GOLD} />
      </svg>
      <Rose size={18} className="gz-lantern-rose a" />
      <Rose size={14} tone="peach" className="gz-lantern-rose b" />
    </span>
  );
}

/** Draped curtains for the top corners of the hero. */
export function Drapes() {
  const drape = (flip: boolean) => (
    <svg viewBox="0 0 120 260" className={`gz-drape ${flip ? "r" : "l"}`} aria-hidden>
      <defs>
        <linearGradient id={`dr${flip ? "r" : "l"}`} x1="0" x2="1">
          <stop offset="0" stopColor="#f3e2cf" />
          <stop offset="0.5" stopColor="#fbf1e6" />
          <stop offset="1" stopColor="#e9d3bb" />
        </linearGradient>
      </defs>
      <path d="M0 0 H120 Q96 60 60 110 Q40 140 46 260 H0Z" fill={`url(#dr${flip ? "r" : "l"})`} />
      <path d="M20 0 Q30 120 26 260 M50 0 Q60 70 48 140 M80 0 Q74 50 60 104" fill="none" stroke="#dcc2a4" strokeWidth="2" />
      <path d="M40 150 Q58 140 70 152 Q58 166 40 158Z" fill={GOLD} />
      <circle cx="56" cy="154" r="4" fill={GOLD_L} />
    </svg>
  );
  return (
    <>
      {drape(false)}
      {drape(true)}
    </>
  );
}

/** A small garden: cypress trees, a balustrade, a fountain, rose bushes and a petal path. */
export function GardenScene({ variant }: { variant: "hero" | "footer" }) {
  const id = useId().replace(/:/g, "");
  const tall = variant === "footer";
  const H = tall ? 300 : 250;
  const baseY = tall ? 150 : 130;
  return (
    <svg className={`gz-garden gz-garden-${variant}`} viewBox={`0 0 400 ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbefe2" stopOpacity="0" />
          <stop offset="1" stopColor="#f4dcc6" />
        </linearGradient>
        <linearGradient id={`path${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1ddc9" />
          <stop offset="1" stopColor="#e7c6ad" />
        </linearGradient>
        <pattern id={`bal${id}`} width="14" height="30" patternUnits="userSpaceOnUse">
          <path d="M7 2 Q2 8 5 14 Q2 20 7 28 Q12 20 9 14 Q12 8 7 2Z" fill="#fbf3ea" stroke="#dcc6ae" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="400" height={H} fill={`url(#sky${id})`} />
      {/* cypress trees */}
      {[[40, 1], [78, 0.8], [322, 0.8], [360, 1]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} ${baseY}) scale(${s})`}>
          <path d="M0 0 Q-14 -40 -2 -96 Q0 -104 2 -96 Q14 -40 0 0Z" fill={SAGE_D} />
          <path d="M0 -6 Q-8 -40 0 -86" fill="none" stroke={SAGE} strokeWidth="2" />
        </g>
      ))}
      {/* balustrade */}
      <rect x="0" y={baseY - 30} width="400" height="30" fill={`url(#bal${id})`} />
      <rect x="0" y={baseY - 34} width="400" height="6" rx="2" fill="#fbf3ea" stroke="#dcc6ae" />
      <rect x="0" y={baseY} width="400" height="6" fill="#efdcc8" />
      {/* fountain */}
      <g transform={`translate(200 ${baseY + 4})`}>
        <ellipse cx="0" cy="0" rx="62" ry="10" fill="#efe2d3" stroke="#d6bea4" />
        <path d="M-6 0 V-30 H6 V0Z" fill="#f7ede2" stroke="#d6bea4" />
        <ellipse cx="0" cy="-30" rx="30" ry="6" fill="#f7ede2" stroke="#d6bea4" />
        <path d="M-3 -30 V-52 H3 V-30Z" fill="#f7ede2" stroke="#d6bea4" />
        <ellipse cx="0" cy="-52" rx="14" ry="3.5" fill="#f7ede2" stroke="#d6bea4" />
        <g className="gz-water" fill="none" stroke="#b9d3d6" strokeWidth="1.6" strokeLinecap="round">
          <path d="M0 -56 Q-10 -66 -14 -52" />
          <path d="M0 -56 Q10 -66 14 -52" />
          <path d="M-14 -30 Q-26 -26 -30 -6" />
          <path d="M14 -30 Q26 -26 30 -6" />
        </g>
      </g>
      {/* path with petals */}
      {(
        <>
          <path d={`M168 ${baseY + 10} L232 ${baseY + 10} L400 ${H} L0 ${H}Z`} fill={`url(#path${id})`} />
          {Array.from({ length: 26 }, (_, i) => {
            const t = (i * 37) % 100 / 100;
            const y = baseY + 16 + t * (H - baseY - 20);
            const spread = 30 + t * 170;
            const x = 200 + (((i * 53) % 100) / 100 - 0.5) * spread * 1.6;
            return <ellipse key={i} cx={x} cy={y} rx={2 + t * 3} ry={1.2 + t * 1.8} fill={i % 3 ? ROSE : ROSE_L} opacity="0.85" transform={`rotate(${i * 29} ${x} ${y})`} />;
          })}
        </>
      )}
      {/* rose bushes */}
      {[[18, 1.1], [92, 0.8], [308, 0.8], [382, 1.1]].map(([x, s], i) => (
        <g key={i} transform={`translate(${x} ${baseY + (tall ? 30 : 6)}) scale(${s})`}>
          <ellipse cx="0" cy="0" rx="40" ry="26" fill={SAGE} />
          <ellipse cx="-14" cy="-8" rx="24" ry="16" fill={SAGE_L} opacity="0.7" />
          {[[-22, -6, ROSE_L], [-4, -16, ROSE], [16, -6, ROSE_L], [6, 6, CREAM], [-16, 8, ROSE], [26, 8, ROSE_L]].map(([cx, cy, f], j) => (
            <g key={j} transform={`translate(${cx} ${cy})`}>
              <circle r="7" fill={f as string} />
              <circle r="3.5" fill={ROSE_D} opacity="0.55" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/** A small picture for each kind of event. Unknown names get a rose. */
export function EventIcon({ name }: { name: string }) {
  const n = name.toLowerCase();
  const kind = /may|haldi|ubtan/.test(n) ? "mayun" : /mehnd|mehend|henna/.test(n) ? "mehndi" : /nikah|nikkah/.test(n) ? "nikah" : /bara?at|rukhsati|wedding|shadi/.test(n) ? "baraat" : /walima|valima|reception/.test(n) ? "walima" : /dholki|sangeet|music/.test(n) ? "dholki" : "rose";
  return (
    <svg className={`gz-icon gz-icon-${kind}`} viewBox="0 0 120 80" aria-hidden>
      {kind === "mayun" && (
        <>
          <ellipse cx="60" cy="58" rx="40" ry="10" fill="#c98b3c" />
          <path d="M20 50 Q60 86 100 50Z" fill="#e0a64a" stroke={GOLD} strokeWidth="2" />
          <ellipse cx="60" cy="50" rx="40" ry="9" fill="#f2c84b" stroke={GOLD} strokeWidth="2" />
          {[[34, 40], [50, 34], [70, 36], [86, 42]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => <ellipse key={r} cx="0" cy="-5" rx="3" ry="5" fill={i % 2 ? "#f29b2e" : "#f7c23a"} transform={`rotate(${r})`} />)}
              <circle r="2.5" fill="#d9771a" />
            </g>
          ))}
        </>
      )}
      {kind === "mehndi" && (
        <>
          <ellipse cx="60" cy="64" rx="44" ry="8" fill="#c9a777" />
          <path d="M22 62 Q60 40 98 62" fill="#d8b98c" />
          {[[30, 50, -40], [44, 42, -10], [74, 42, 20], [90, 50, 40]].map(([x, y, r], i) => (
            <path key={i} d="M0 0 Q10 -14 22 -4 Q10 6 0 0Z" fill={i % 2 ? SAGE : SAGE_D} transform={`translate(${x} ${y}) rotate(${r})`} />
          ))}
          <g transform="translate(60 52) rotate(-28)">
            <path d="M0 -38 L7 4 H-7Z" fill="#8a5a2b" />
            <path d="M-7 4 H7 L5 14 H-5Z" fill={GOLD} />
            <path d="M0 -38 L3 -18 M0 -38 L-3 -18" stroke="#b07a45" strokeWidth="1" />
          </g>
          <Rose size={22} className="gz-icon-rose" />
        </>
      )}
      {kind === "nikah" && (
        <>
          <path d="M28 62 L60 44 L92 62 L60 74Z" fill="#b98a4e" />
          <path d="M32 60 L60 30 L60 46Z" fill="#fbf1e6" stroke={GOLD} strokeWidth="1.5" />
          <path d="M88 60 L60 30 L60 46Z" fill="#f3e2cf" stroke={GOLD} strokeWidth="1.5" />
          <path d="M60 30 V46" stroke={GOLD} strokeWidth="1.5" />
          <path d="M78 14 A10 10 0 1 0 86 28 A8 8 0 1 1 78 14Z" fill={GOLD} />
          <circle cx="40" cy="22" r="7" fill="none" stroke={GOLD} strokeWidth="2.5" />
          <circle cx="48" cy="24" r="7" fill="none" stroke={GOLD_L} strokeWidth="2.5" />
        </>
      )}
      {kind === "baraat" && (
        <>
          <path d="M14 70 H106" stroke="#a06a3c" strokeWidth="4" strokeLinecap="round" />
          <path d="M34 70 V40 H86 V70" fill="#f4d9c2" stroke={GOLD} strokeWidth="2" />
          <path d="M30 40 Q60 6 90 40Z" fill={ROSE} stroke={GOLD} strokeWidth="2" />
          <path d="M60 10 V2" stroke={GOLD} strokeWidth="2" />
          <circle cx="60" cy="2" r="3" fill={GOLD} />
          <path d="M44 44 V68 M60 44 V68 M76 44 V68" stroke={ROSE_D} strokeWidth="1.5" strokeDasharray="2 3" />
          {[34, 50, 66, 82].map((x) => <circle key={x} cx={x + 4} cy="40" r="2.5" fill={GOLD_L} />)}
        </>
      )}
      {kind === "walima" && (
        <>
          <path d="M60 0 V12" stroke={GOLD} strokeWidth="1.5" />
          <path d="M30 24 Q60 6 90 24 Q60 30 30 24Z" fill={GOLD} />
          {[34, 46, 60, 74, 86].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 26 V${36 + (i % 2) * 8}`} stroke={GOLD_L} strokeWidth="1" />
              <path d={`M${x} ${38 + (i % 2) * 8} l-3 6 h6z`} fill="#f7e2b3" stroke={GOLD} strokeWidth="0.8" />
            </g>
          ))}
          <ellipse cx="60" cy="68" rx="40" ry="7" fill="#efe0cf" stroke={GOLD} />
          <path d="M44 66 Q60 52 76 66" fill="#fbf1e6" stroke={GOLD} strokeWidth="1.2" />
        </>
      )}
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
